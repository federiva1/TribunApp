"""Baja/actualiza los planteles de los 30 clubes de la Liga Profesional desde FotMob.

Escribe data/planteles/{slug}.json con el slug del app (sin guiones), como lista de
jugadores {num, name, fid, nationality, position}. Reutiliza fetch_squad + EQUIPOS de
scraper_planteles.py (que ya tiene los 30 FotMob IDs).

Flujo: scrapea FotMob → los que quedan sin dorsal se completan con api-sports
(backfill_plantel_nums.fill_blanks) → se escriben TODOS los jugadores. Los que igual
quedan sin número (juveniles/reserva que ninguna fuente tiene) se conservan en blanco.
Los dorsales no cambian durante el torneo: se corre una vez (o ante altas/bajas).

Uso:
    python scripts/fetch_planteles_liga.py                       # todos los clubes
    python scripts/fetch_planteles_liga.py --dry-run             # no escribe, solo reporta
    python scripts/fetch_planteles_liga.py velezsarsfield racingclub   # solo esos (slug app)
"""
import json
import sys
import time
from pathlib import Path

# La consola de Windows usa cp1252: sin esto, un print con "→" o "✗" corta el
# script a mitad de camino (pasó al cerrar Est. Río Cuarto - Sarmiento el 4/9).
# En los runners de CI la salida ya es UTF-8, así que allá no cambia nada.
try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    sys.stderr.reconfigure(encoding='utf-8', errors='replace')
except (AttributeError, ValueError):   # stdout redirigido a algo sin reconfigure
    pass

sys.path.insert(0, str(Path(__file__).resolve().parent))
import scraper_planteles as sp
from registro_jugadores import aplicar_registro
import backfill_plantel_nums as backfill
from clubes_map import lookup

ROOT = Path(__file__).resolve().parent.parent
PLANTELES = ROOT / 'data' / 'planteles'
OVERRIDES = ROOT / 'data' / 'planteles_overrides.json'


def app_slug(scraper_slug: str) -> str:
    """velez-sarsfield -> velezsarsfield (el slug que usa el frontend)."""
    return scraper_slug.replace('-', '')


def _norm(s: str) -> str:
    import unicodedata
    s = unicodedata.normalize('NFD', str(s or '')).encode('ascii', 'ignore').decode()
    return ' '.join(s.lower().split())


def aplicar_overrides(slug: str, players: list) -> str:
    """Aplica los ajustes manuales de data/planteles_overrides.json.

    FotMob deja a los jugadores a préstamo en el club de origen, así que algunos
    no aparecen en el squad del club donde realmente juegan. Este archivo los
    corrige y se aplica en cada refresco (si no, se perderían).
    """
    if not OVERRIDES.exists():
        return ''
    try:
        ov = json.loads(OVERRIDES.read_text(encoding='utf-8')).get(slug) or {}
    except Exception as e:
        print(f'    (overrides ilegibles: {e})')
        return ''

    notas = []
    quitar = {_norm(n) for n in ov.get('quitar', [])}
    if quitar:
        antes = len(players)
        players[:] = [p for p in players
                      if not any(q in _norm(p.get('name')) for q in quitar)]
        if antes != len(players):
            notas.append(f'-{antes - len(players)} manual')

    for nuevo in ov.get('agregar', []):
        if any(_norm(p.get('name')) == _norm(nuevo.get('name')) for p in players):
            continue                      # ya lo trajo FotMob: no duplicar
        players.append(dict(nuevo))
        notas.append(f"+{nuevo.get('name')}")

    # Corrección de nombre: FotMob a veces escribe distinto al club (romanización
    # del japonés en Ryoga/Ryouga Kida). Match por substring, sin tildes.
    for viejo, correcto in (ov.get('nombres') or {}).items():
        clave = _norm(viejo)
        for p in players:
            if clave in _norm(p.get('name')) and p.get('name') != correcto:
                p['name'] = correcto
                notas.append(f'nombre={correcto}')
                break

    # Corrección de dorsal: FotMob a veces trae el número viejo y dos jugadores
    # quedan con el mismo. El match es por apellido (o nombre completo), sin tildes.
    for nombre, num in (ov.get('numeros') or {}).items():
        clave = _norm(nombre)
        for p in players:
            if clave in _norm(p.get('name')):
                if str(p.get('num') or '') != str(num):
                    p['num'] = str(num)
                    notas.append(f"{p.get('name')}={num}")
                break

    # Corrección de puesto: FotMob a veces agrupa mal (un volante que en su ficha figura
    # como extremo queda entre los delanteros: Andrada en River). El jugador pasa a su
    # grupo, ubicado por dorsal, porque el banco de la formación arma las cajas así.
    for nombre, puesto in (ov.get('posiciones') or {}).items():
        clave = _norm(nombre)
        p = next((x for x in players if clave in _norm(x.get('name'))), None)
        if not p or p.get('position') == puesto:
            continue
        players.remove(p)
        p['position'] = puesto
        players.insert(_lugar_en_grupo(players, puesto, p.get('num')), p)
        notas.append(f"{p.get('name')}→{puesto}")

    return ('  [manual: ' + ', '.join(notas) + ']') if notas else ''


def _lugar_en_grupo(players: list, puesto: str, num) -> int:
    """Índice donde va un jugador dentro de su grupo de puesto, ordenado por dorsal."""
    def n(v):
        try:
            return int(str(v).strip())
        except ValueError:
            return 10 ** 6                # sin dorsal: al final del grupo
    grupo = [i for i, x in enumerate(players) if x.get('position') == puesto]
    if not grupo:
        return len(players)
    for i in grupo:
        if n(players[i].get('num')) > n(num):
            return i
    return grupo[-1] + 1


def main() -> int:
    dry = '--dry-run' in sys.argv
    only = {a for a in sys.argv[1:] if not a.startswith('--')}

    escritos = 0
    total_fuera = 0
    for team in sp.EQUIPOS:
        slug = app_slug(team['slug'])
        if only and slug not in only:
            continue
        try:
            players = sp.fetch_squad(team['fid'])
        except Exception as e:
            print(f'  ✗ {slug:26s} ERROR: {e}')
            continue

        # Backfill: FotMob a veces no da el dorsal → lo completamos con api-sports
        # ANTES de escribir. Los que igual quedan sin número se conservan en blanco.
        filled = []
        try:
            filled = backfill.fill_blanks(lookup(slug)['apisports'], players)
        except Exception as e:
            print(f'    (backfill api-sports falló para {slug}: {e})')

        # Ajustes manuales (jugadores a préstamo que FotMob deja en el club de origen)
        nota_ov = aplicar_overrides(slug, players)
        aplicar_registro(slug, players)

        # Orden: primero los que tienen dorsal (en su orden actual, agrupado por
        # posición), y al final los que quedaron sin número. Estable.
        players.sort(key=lambda p: 1 if not str(p.get('num') or '').strip() else 0)

        sin_num = [p['name'] for p in players if not str(p.get('num') or '').strip()]
        total_fuera += len(sin_num)

        nota = (f'  (+{len(filled)} de api-sports)' if filled else '') + nota_ov
        if sin_num:
            nota += f'  ({len(sin_num)} en blanco: {", ".join(sin_num[:3])}{"…" if len(sin_num) > 3 else ""})'
        prefix = '[dry] ' if dry else '      '
        print(f'{prefix}{slug:26s} {len(players):2d} jugadores{nota}')

        if not dry:
            (PLANTELES / f'{slug}.json').write_text(
                json.dumps(players, ensure_ascii=False, indent=2), encoding='utf-8')
            escritos += 1
        time.sleep(0.6)  # cortesía con FotMob

    if dry:
        print(f'\n[dry-run] no se escribió nada. Total sin número tras backfill: {total_fuera}')
    else:
        print(f'\n{escritos} planteles escritos. Sin número (en blanco) tras backfill: {total_fuera}')
    if escritos and not dry:
        # Importar las nuevas identidades sin recrear las existentes.
        import subprocess
        subprocess.run([sys.executable, str(ROOT / 'scripts/registro_jugadores.py'),
                        '--importar', '--aplicar'], check=True)
    return 0


if __name__ == '__main__':
    sys.exit(main())
