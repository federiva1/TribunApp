"""Red de seguridad ANTES de commitear datos: compara el working tree contra un
commit de git y falla si algo se perdió.

Con el deploy por GitHub (push a master → Vercel publica solo) ya no hay un paso
intermedio donde frenar: lo que se pushea, sale. Este chequeo es ese freno.

    python scripts/check_datos.py            # contra HEAD
    python scripts/check_datos.py origin/master

Falla (exit 1) si, respecto de la base:
  - un archivo de data/fixtures tiene MENOS partidos, o menos partidos jugados;
  - liga.json tiene menos partidos finalizados;
  - data/partidos/index.json perdió entradas;
  - se borró una ficha de data/partidos/ o un plantel;
  - algún .json tocado dejó de ser JSON válido.

Casos reales que ataja: un agregado de api-sports que devuelve el partido como
NS y "des-termina" un resultado, un refresco de copas que reescribe fichas
viejas, o un script que corta a la mitad y deja un JSON truncado.
"""
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def git(*args: str) -> str:
    return subprocess.check_output(['git', *args], cwd=ROOT, stderr=subprocess.DEVNULL).decode('utf-8')


def en_base(base: str, rel: str):
    """JSON del archivo en el commit base, o None si no existía ahí."""
    try:
        return json.loads(git('show', f'{base}:{rel}'))
    except Exception:
        return None


def cambio_de_temporada(base: str) -> bool:
    """Comparar la temporada saliente contra su copia íntegra, nunca contra ceros.

    Solo se acepta la transición 2026 → 2027. En cuanto la base ya tiene
    calendario 2027 se aplican todas las comparaciones normales.
    """
    if git('ls-tree', base, 'data/calendario_2027.json').strip():
        return False
    if not (ROOT / 'data/calendario_2027.json').is_file():
        return False
    liga = en_base(base, 'data/fixtures/liga.json')
    if not liga or not all((p.get('status', {}).get('utcTime') or '').startswith('2026-') for p in liga):
        raise ValueError('La base no corresponde a Liga 2026')
    # Comparar los blobs completos (no solo cantidades). Se exige que la copia
    # esté en Git y que no haya ediciones locales sin guardar en el respaldo.
    archivados = {}
    for linea in git('ls-files', '--stage', '--', '2026/data').splitlines():
        meta, ruta = linea.split('\t', 1)
        archivados[ruta] = meta.split()[1]
    for linea in git('ls-tree', '-r', base, 'data').splitlines():
        meta, ruta = linea.split('\t', 1)
        if archivados.get('2026/' + ruta) != meta.split()[2]:
            raise ValueError(f'Falta la copia idéntica de {ruta} en 2026/')
    if git('diff', '--name-only', '--', '2026/data').strip():
        raise ValueError('El respaldo 2026 tiene cambios sin comprobar')
    return True


def main() -> int:
    # En Windows, con la salida por pipe, stdout es cp1252 y los '→'/'✗' tiran
    # UnicodeEncodeError: el chequeo se caía (exit 1) sin haber encontrado nada.
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding='utf-8', errors='replace')
        except Exception:
            pass
    base = sys.argv[1] if len(sys.argv) > 1 else 'HEAD'
    problemas: list[str] = []
    avisos: list[str] = []

    from temporada_2027 import validar
    try:
        validar()
        transicion = cambio_de_temporada(base)
        if transicion:
            avisos.append('Cambio de temporada: copia completa de data/ 2026 verificada en Git y fixture 2027 validado')
    except (ValueError, OSError, TypeError, KeyError, IndexError) as e:
        print(f'NO COMMITEAR — calendario o respaldo incorrecto: {e}')
        return 1

    # 1) Borrados: fichas de partidos, planteles y fixtures nunca deberían desaparecer.
    borrados = [l[3:].strip().strip('"') for l in git('status', '--porcelain').splitlines() if l[:2].strip() == 'D']
    borrados += git('diff', '--name-only', '--diff-filter=D', base).split()
    for rel in sorted(set(borrados)):
        if rel.startswith(('data/partidos/', 'data/planteles/', 'data/fixtures/')):
            if not transicion or not (ROOT / '2026' / rel).is_file():
                problemas.append(f'BORRADO  {rel}')

    # 2) JSON válido en todo lo tocado bajo data/.
    tocados = set(git('diff', '--name-only', base).split())
    tocados |= {l[3:].strip().strip('"') for l in git('status', '--porcelain').splitlines()}
    for rel in sorted(t for t in tocados if t.startswith('data/') and t.endswith('.json')):
        p = ROOT / rel
        if not p.exists():
            continue
        try:
            json.loads(p.read_text(encoding='utf-8'))
        except Exception as e:
            problemas.append(f'JSON ROTO  {rel}: {e}')

    # 3) Fixtures: ni menos partidos ni menos jugados.
    comparados = 0
    for p in sorted((ROOT / 'data' / 'fixtures').glob('*.json')):
        rel = p.relative_to(ROOT).as_posix()
        viejo = None if transicion else en_base(base, rel)
        if viejo is None:
            continue
        try:
            nuevo = json.loads(p.read_text(encoding='utf-8'))
        except Exception:
            continue                      # ya reportado arriba
        comparados += 1
        if isinstance(viejo, list) and isinstance(nuevo, list):
            if len(nuevo) < len(viejo):
                problemas.append(f'ACHICÓ  {rel}: {len(viejo)} → {len(nuevo)} partidos')
            if rel.endswith('/liga.json'):
                ft = lambda d: sum(1 for x in d if (x.get('status') or {}).get('finished'))
                if ft(nuevo) < ft(viejo):
                    problemas.append(f'DES-TERMINÓ  {rel}: finalizados {ft(viejo)} → {ft(nuevo)}')
                else:
                    avisos.append(f'liga.json: {len(nuevo)} partidos, finalizados {ft(viejo)} → {ft(nuevo)}')
            else:
                jug = lambda d: sum(1 for x in d if isinstance(x, dict) and x.get('goles') is not None)
                if jug(nuevo) < jug(viejo):
                    problemas.append(f'PERDIÓ RESULTADOS  {rel}: jugados {jug(viejo)} → {jug(nuevo)}')
        elif isinstance(viejo, dict) and isinstance(nuevo, dict):
            for k in viejo:
                if k not in nuevo:
                    problemas.append(f'CLAVE PERDIDA  {rel}: {k}')
                    continue
                if not isinstance(viejo[k], dict) or not isinstance(nuevo[k], dict):
                    continue              # p.ej. standings.json: valores que no son copas
                pv, pn = (viejo[k] or {}).get('partidos'), (nuevo[k] or {}).get('partidos')
                # copas.json solo trae la ronda en curso: al avanzar de ronda la lista
                # cambia entera, así que acá solo se avisa, no se bloquea.
                if isinstance(pv, list) and isinstance(pn, list) and len(pn) < len(pv):
                    avisos.append(f'{rel} [{k}]: {len(pv)} → {len(pn)} partidos (¿cambio de ronda?)')

    # 4) Índice de fichas: no pierde entradas.
    rel = 'data/partidos/index.json'
    viejo = None if transicion else en_base(base, rel)
    if viejo is not None and (ROOT / rel).exists():
        try:
            nuevo = json.loads((ROOT / rel).read_text(encoding='utf-8'))
            ids_n = {e.get('id') for e in nuevo}
            perdidos = [e.get('id') for e in viejo if e.get('id') not in ids_n]
            if perdidos:
                problemas.append(f'ÍNDICE PERDIÓ  {len(perdidos)} fichas: {", ".join(map(str, perdidos[:5]))}')
            else:
                avisos.append(f'index.json: {len(viejo)} → {len(nuevo)} fichas')
        except Exception:
            pass

    # Los cierres manuales también deben incluir el ranking actualizado.
    from build_lideres import SALIDA, resumen
    try:
        if json.loads(SALIDA.read_text(encoding='utf8')) != resumen():
            problemas.append('Destacados desactualizados. Ejecutar python scripts/build_lideres.py')
    except (OSError, ValueError, KeyError, TypeError) as error:
        problemas.append(f'No se pudieron verificar los destacados de liga: {error}')
    for a in avisos:
        print('  ·', a)
    if not transicion:
        print(f'{comparados} fixtures comparados contra {base}')
    if problemas:
        print('\nNO COMMITEAR — se perderían datos:')
        for x in problemas:
            print('  ✗', x)
        return 1
    print('OK: no se pierde nada.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
