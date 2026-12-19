"""Batch: procesa TODOS los partidos FT de la Liga Profesional → data/partidos/.

Para cada partido finalizado:
  1. Base (lineup/eventos/top_stats) desde api-sports  → fetch_mundial_match.process_fixture
  2. Resuelve la URL de FotMob (por fotmob_id del club, vía clubes_map)
  3. Enriquece jugadores (top/ataque/defensa/duelos) desde FotMob → scrape_fotmob_mundial

Idempotente: saltea los que ya tienen stats de FotMob (salvo --force).

Uso:
    python scripts/fetch_liga_partidos.py                 # FT de Clausura no procesados
    python scripts/fetch_liga_partidos.py --force         # reprocesa también los hechos
    python scripts/fetch_liga_partidos.py --torneo apertura
    python scripts/fetch_liga_partidos.py --torneo all
    python scripts/fetch_liga_partidos.py --date 2026-07-26
    python scripts/fetch_liga_partidos.py --limit 3       # solo los primeros N (probar)
"""
from __future__ import annotations

import argparse
import json
import re
import sys
import time
from datetime import date, datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'scripts'))

import fetch_mundial_match as fmm       # noqa: E402
import scrape_fotmob_mundial as sfm     # noqa: E402
from clubes_map import CLUBES           # noqa: E402

SEASON = 2026
FINISHED = ('FT', 'AET', 'PEN')

# Copa: NADA de recorrido histórico. Solo se cargan partidos de esta fecha en
# adelante (octavos y siguientes); la fase de grupos ya jugada NO se backfillea.
# Overridable con --desde.
COPA_DESDE = '2026-08-01'

# Clubes argentinos vivos en la copa (octavos). Doble filtro con COPA_DESDE:
# solo estos clubes y solo de la fecha de corte en adelante. Los eliminados no
# aparecen con sección de copa. Actualizar si cambia el set de clasificados.
COPA_CLUBS = {
    # Libertadores — octavos
    'rosariocentral', 'independienterivadavia', 'clubatleticoplatense', 'estudiantes',
    # Sudamericana — octavos
    'bocajuniors', 'tigre', 'riverplate',
    # Trofeo de Campeones 2026 (River-Belgrano, 19/12)
    'belgrano',
}

# Competiciones soportadas → league id de api-sports + label + si es copa.
# En copa solo se procesan los partidos que involucran a un club argentino
# (el rival extranjero se resuelve por nombre y la URL de FotMob por el fotmob_id
# del club argentino).
COMPS = {
    'liga':         {'league': 128, 'label': None,                       'copa': False},
    'libertadores': {'league': 13,  'label': 'Copa Libertadores 2026',   'copa': True},
    'sudamericana': {'league': 11,  'label': 'Copa Sudamericana 2026',    'copa': True},
    'copaargentina': {'league': 130, 'label': 'Copa Argentina 2026',      'copa': True},
    # Partido único entre argentinos, como la Copa Argentina; api-sports lo tiene en la season 2027.
    'trofeo':       {'league': 517, 'label': 'Trofeo de Campeones 2026', 'copa': True, 'season': 2027},
}


def resolve_fotmob_url(fotmob_id: int, date_str: str):
    """Baja la página de fixtures del equipo en FotMob y devuelve la URL del
    partido de esa fecha (o None)."""
    d = sfm._next_data_http(f'https://www.fotmob.com/teams/{fotmob_id}/fixtures')
    if not d:
        return None
    try:
        fx = d['props']['pageProps']['fallback'][f'team-{fotmob_id}']['fixtures']
    except Exception:
        return None
    fixtures = fx.get('allFixtures', {}).get('fixtures', fx) if isinstance(fx, dict) else fx
    for m in fixtures or []:
        utc = (m.get('status') or {}).get('utcTime', '') or m.get('utcTime', '')
        if date_str in str(utc):
            page = m.get('pageUrl', '')
            if page:
                return f'https://www.fotmob.com{page}'
    return None


# Dias tras los cuales un partido sin stats individuales se da por cerrado y no se
# vuelve a escribir (FotMob ya no las va a publicar).
VENTANA_REPROCESO_DIAS = 5


# Playoffs del torneo local: el id de la ficha es "{local}-{visitante}", igual que en la fase
# regular. Si ese cruce ya se jugó con el mismo local (caso real: Vélez-Independiente F3 y
# cuartos del Clausura 2026), la ficha del playoff pisaba o se salteaba por la vieja. En ese caso
# va con sufijo de instancia ("velezsarsfield-independiente-cuartos"); la web busca la ficha
# por local + visitante + día en index.json, así que el id solo tiene que ser único.
_SUFIJO_PLAYOFF = (('round of 16', 'octavos'), ('quarter', 'cuartos'), ('semi', 'semis'), ('final', 'final'))


def _oid_partido(ls: str, vs: str, date: str, rnd: str, copa: bool) -> str:
    base = f'{ls}-{vs}'
    r = (rnd or '').lower()
    suf = next((v for k, v in _SUFIJO_PLAYOFF if k in r), None) if not copa else None
    if not suf:
        return base
    f = fmm.PARTIDOS_DIR / f'{base}.json'
    if not f.exists():
        return base
    try:
        fecha_vieja = json.loads(f.read_text(encoding='utf-8'))['partido'].get('fecha')
    except Exception:
        return base
    return base if fecha_vieja == date else f'{base}-{suf}'


def already_enriched(out_id: str) -> bool:
    f = fmm.PARTIDOS_DIR / f'{out_id}.json'
    if not f.exists():
        return False
    try:
        d = json.loads(f.read_text(encoding='utf-8'))
    except Exception:
        return False
    jugs = [j for jj in d.get('jugadores', {}).values() for j in jj if j.get('tipo') != 'dt']
    if not any(j.get('top') is not None for j in jugs):
        # Sin stats individuales: se reprocesa solo si el partido es RECIENTE (FotMob
        # suele publicarlas con demora). Pasados VENTANA_REPROCESO_DIAS ya no las va a
        # traer, y volver a escribir el archivo solo degrada los datos: el lineup de
        # api-sports abrevia los nombres ("S. Ascacibar" por "Santiago Ascacibar") y
        # pisa los completos que dejo FotMob. Casos reales: Torque-Tigre (20/8) y
        # Recoleta-Boca (18/8), que se re-degradaban en cada corrida de copas.
        fecha = (d.get('partido') or {}).get('fecha') or ''
        try:
            dias = (datetime.now(timezone.utc).date() - date.fromisoformat(fecha[:10])).days
        except Exception:
            dias = 0          # sin fecha legible: comportamiento previo (reprocesar)
        return dias > VENTANA_REPROCESO_DIAS
    # Partidos escritos antes de la política "top_stats siempre FotMob" (o por
    # un camino que no la aplicó) no llevan el flag de procedencia → el cron los
    # reprocesa para re-derivar las stats. 'apisports' también cuenta como
    # procesado: significa que FotMob no tenía stats de equipo y ya se intentó.
    return d.get('top_stats_fuente') in ('fotmob', 'apisports')


def competicion_de(round_str: str) -> str:
    from clubes_map import ronda_liga
    r = ronda_liga(round_str).lower()
    if 'clausura' in r:
        return 'Clausura 2026'
    if 'apertura' in r:
        return 'Apertura 2026'
    return round_str or 'Liga Profesional 2026'


def _norm_nombre(s):
    import unicodedata
    s = unicodedata.normalize('NFD', str(s or '')).encode('ascii', 'ignore').decode().lower()
    return ' '.join(s.split())


def _dias(a: str, b: str) -> int:
    """Diferencia en días entre dos 'YYYY-MM-DD' (0 si alguna no parsea)."""
    from datetime import date
    try:
        pa = date(*map(int, a.split('-')[:3]))
        pb = date(*map(int, b.split('-')[:3]))
        return (pa - pb).days
    except Exception:
        return 0


def completar_nums_desde_plantel(payload):
    """api-sports no trae el dorsal de los suplentes en el lineup (quedan num='');
    se completa desde data/planteles/{slug}.json matcheando por nombre. Así los
    'Ingresaron' de la ficha/Formaciones no quedan con el chip sin número."""
    for slug, js in (payload.get('jugadores') or {}).items():
        pth = ROOT / 'data' / 'planteles' / f'{slug}.json'
        if not pth.exists():
            continue
        by = {}
        for p in json.loads(pth.read_text(encoding='utf-8')):
            if str(p.get('num') or '').strip():
                by[_norm_nombre(p['name'])] = str(p['num'])
        for j in js:
            if j.get('tipo') == 'dt' or str(j.get('num') or '').strip():
                continue
            k = _norm_nombre(j.get('nombre'))
            n = by.get(k)
            if not n:
                # El nombre del partido suele venir abreviado ("L. Beltran") y el
                # del plantel completo ("Lucas Beltran"): la inicial se compara como
                # PREFIJO, no por igualdad. Sin esto, dos hermanos de apellido
                # (Santiago y Lucas Beltran) se anulaban entre si y quedaba sin dorsal.
                toks = k.replace('.', ' ').split()
                ape = toks[-1] if toks else ''
                ini = toks[0][0] if len(toks) > 1 and toks[0] else ''
                c = [(nm, v) for nm, v in by.items()
                     if ape and ape in nm.replace('.', ' ').split()]
                if len(c) > 1 and ini:
                    c = [(nm, v) for nm, v in c
                         if nm.replace('.', ' ').split()[0].startswith(ini)]
                n = c[0][1] if len(c) == 1 else None
            if n:
                j['num'] = n
    return payload


def _faltan_titulares(payload, slugs) -> bool:
    """¿Algún equipo se quedó sin XI? Pasa cuando api-sports nunca publica
    /fixtures/lineups (caso real: IndRiv-Racing F7 — el payload quedó con los 4
    suplentes que asomaron por los eventos de cambio y ningún titular)."""
    for slug in slugs:
        js = (payload.get('jugadores') or {}).get(slug) or []
        if len([j for j in js if j.get('tipo') == 'titular']) < 11:
            return True
    return False


def reconstruir_jugadores_desde_fotmob(nd, payload, ls, vs) -> bool:
    """Arma los planteles del partido desde el lineup de FotMob.

    Sin el lineup de api-sports el JSON queda sin jugadores, y de ahí salen el
    gate de puntajes, la placa y las stats individuales. FotMob tiene el XI, el
    banco y los minutos, así que se reconstruye con él (misma regla de siempre:
    hueco de api-sports ⇒ lo tapa FotMob). Devuelve True si reconstruyó algo.
    """
    content = ((nd.get('props') or {}).get('pageProps') or {}).get('content') or {}
    lu = content.get('lineup') or {}
    if not lu:
        return False
    home_id = sfm.fotmob_home_id(nd)
    fid_loc = (CLUBES.get(ls) or {}).get('fotmob')
    fid_vis = (CLUBES.get(vs) or {}).get('fotmob')
    if home_id not in (fid_loc, fid_vis):
        return False                      # orientación no confiable: no tocar

    # stats por jugador (minutos/goles/asistencias) indexadas por id de FotMob
    ps = content.get('playerStats') or {}
    flat_by_id = {}
    for p in ps.values():
        if p.get('id') is not None:
            flat_by_id[p['id']] = (sfm.flatten_stats(p.get('stats', [])),
                                   p.get('isGoalkeeper', False))

    goles = payload.get('partido', {})
    hecho = False
    for side in ('homeTeam', 'awayTeam'):
        t = lu.get(side) or {}
        if not t.get('starters'):
            continue
        es_local = (t.get('id') == fid_loc) if fid_loc else (t.get('id') != fid_vis)
        slug = ls if es_local else vs
        recibidos = goles.get('goles_visitante' if es_local else 'goles_local') or 0

        def armar(p, tipo):
            flat, is_gk = flat_by_id.get(p.get('id'), ({}, False))
            mins = sfm.to_int(flat.get('Minutes played'))
            if not mins:
                # FotMob a veces publica los playerStats SIN "Minutes played" (caso real:
                # Boca-Platense, final de la Copa Argentina 2026): los minutos salen de los
                # cambios del propio lineup (performance.substitutionEvents).
                evs = ((p.get('performance') or {}).get('substitutionEvents')) or []
                t_in = next((e.get('time') for e in evs if e.get('type') == 'subIn'), None)
                t_out = next((e.get('time') for e in evs if e.get('type') == 'subOut'), None)
                if tipo == 'titular':
                    mins = int(t_out) if t_out else 90
                elif t_in is not None:
                    mins = max(1, (int(t_out) if t_out else 90) - int(t_in))
            if tipo == 'suplente' and not mins:
                return None               # suplentes que no ingresaron: fuera
            h = p.get('horizontalLayout') or {}
            pos = ({'x': round(h['x'] * 100, 1), 'y': round(h['y'] * 100, 1)}
                   if tipo == 'titular' and h.get('x') is not None and h.get('y') is not None
                   else None)
            j = {
                'nombre': p.get('name') or '', 'id': p.get('id'), 'tipo': tipo,
                'portero': bool(is_gk), 'mvp': False,
                'num': str(p.get('shirtNumber') or ''),
                'min': mins, 'goles': sfm.to_int(flat.get('Goals')) or 0,
                'asist': sfm.to_int(flat.get('Assists')) or 0,
                'top': None, 'ataque': None, 'defensa': None, 'duelos': None,
                'portero_stats': ({'paradas': None, 'goles_contra': recibidos,
                                   'goles_evitados': None} if is_gk else None),
            }
            if pos:
                j['pos'] = pos
            return j

        jugs = [j for j in (armar(p, 'titular') for p in t['starters']) if j]
        jugs += [j for j in (armar(p, 'suplente') for p in (t.get('subs') or [])) if j]
        coach = t.get('coach') or {}
        nombre_dt = coach.get('name') if isinstance(coach, dict) else None
        if isinstance(coach, list) and coach:
            nombre_dt = (coach[0] or {}).get('name')
        # api-sports tarda en registrar los cambios de DT (caso real: seguia dando
        # Israel Damonte en Aldosivi con Sanguinetti ya dirigiendo). data/dt_overrides.json
        # corrige por club y sobrevive a cualquier reproceso del partido.
        nombre_dt = _dt_override(slug, (payload.get('partido') or {}).get('fecha')) or nombre_dt
        if nombre_dt:
            jugs.append({'nombre': nombre_dt, 'id': None, 'tipo': 'dt', 'portero': False,
                         'mvp': False, 'num': '', 'min': None, 'goles': 0, 'asist': 0,
                         'top': None, 'ataque': None, 'defensa': None, 'duelos': None,
                         'portero_stats': None})
        if len([j for j in jugs if j['tipo'] == 'titular']) >= 11:
            _sincronizar_goles(jugs, goles.get('goles_detalle', {}).get(
                'local' if es_local else 'visitante') or [])
            payload.setdefault('jugadores', {})[slug] = jugs
            payload.setdefault('partido', {}).setdefault('formacion', {})[slug] = \
                t.get('formation') or ''
            hecho = True
    return hecho


def _match_por_nombre(nombre, jugs):
    """"M. Pellegrini" (api-sports) ↔ "Matías Pellegrini" (FotMob): mismo último
    token y primer token igual o inicial. Solo vale si identifica a uno solo."""
    a = _norm_nombre(str(nombre).replace('.', ' ')).split()
    if not a:
        return None
    cand = []
    for j in jugs:
        n = _norm_nombre(j.get('nombre')).split()
        if not n or n[-1] != a[-1]:
            continue
        if len(a) < 2 or n[0] == a[0] or (len(a[0]) == 1 and n[0].startswith(a[0])):
            cand.append(j)
    return cand[0] if len(cand) == 1 else None



def _dt_override(slug, fecha=None):
    """Delegado: una sola implementacion, en fetch_mundial_match."""
    return fmm._dt_override(slug, fecha)

def _sincronizar_goles(jugs, detalle):
    """Los playerStats de FotMob a veces no acreditan un gol que su propio
    timeline sí registra (caso real: Pellegrini en Riestra-Vélez F7, events lo
    daba 76' y playerStats 0). `goles_detalle` es la fuente verificada — si la
    suma no coincide, manda el detalle."""
    reales = [g for g in detalle if not g.get('en_contra')]
    if sum(j.get('goles') or 0 for j in jugs) == len(reales):
        return
    for j in jugs:
        j['goles'] = 0
        j['asist'] = 0
    for g in reales:
        j = _match_por_nombre(g.get('jugador') or '', jugs)
        if j:
            j['goles'] = (j.get('goles') or 0) + 1
        if g.get('asist'):
            a = _match_por_nombre(g['asist'], jugs)
            if a:
                a['asist'] = (a.get('asist') or 0) + 1


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument('--force', action='store_true', help='Reprocesar aunque ya tenga stats FotMob')
    ap.add_argument('--date', default=None, help='Solo el/los partido(s) de esta fecha YYYY-MM-DD')
    ap.add_argument('--torneo', default='clausura', help='(liga) clausura | apertura | all')
    ap.add_argument('--competicion', default='liga',
                    help='liga | libertadores | sudamericana | copaargentina | trofeo | copas | all')
    ap.add_argument('--desde', default=COPA_DESDE,
                    help=f'(copa) fecha mínima YYYY-MM-DD; no carga partidos anteriores (default {COPA_DESDE})')
    ap.add_argument('--limit', type=int, default=0, help='Procesar solo los primeros N (probar)')
    args = ap.parse_args()

    if args.competicion == 'all':
        comps = list(COMPS.keys())
    elif args.competicion == 'copas':
        comps = ['libertadores', 'sudamericana', 'copaargentina', 'trofeo']
    else:
        comps = [args.competicion]

    todo = []
    for cname in comps:
        cfg = COMPS[cname]
        season = cfg.get('season', SEASON)
        print(f'GET fixtures {cname} (league={cfg["league"]}) season={season}...')
        data = fmm.api_get(f'fixtures?league={cfg["league"]}&season={season}')
        fixtures = data.get('response', [])
        for f in fixtures:
            if f['fixture']['status']['short'] not in FINISHED:
                continue
            rnd = f['league'].get('round', '') or ''
            if not cfg['copa']:
                from clubes_map import ronda_liga
                rnd = ronda_liga(rnd)        # playoffs del Clausura: "Round of 16" a secas
            # En liga se filtra por torneo (clausura/apertura); en copa no aplica.
            if not cfg['copa'] and args.torneo != 'all' and args.torneo not in rnd.lower():
                continue
            date = f['fixture']['date'][:10]
            if args.date and date != args.date:
                continue
            # Copa: solo de --desde en adelante (no backfillear fase de grupos vieja).
            if cfg['copa'] and args.desde and date < args.desde:
                continue
            home, away = f['teams']['home'], f['teams']['away']
            ls = fmm.team_slug(home['id'], home['name'])
            vs = fmm.team_slug(away['id'], away['name'])
            # En copa: solo partidos de los clubes vivos en la copa (whitelist).
            if cfg['copa'] and not (ls in COPA_CLUBS or vs in COPA_CLUBS):
                continue
            comp_label = cfg['label'] if cfg['copa'] else competicion_de(rnd)
            todo.append({
                'fid': f['fixture']['id'], 'oid': _oid_partido(ls, vs, date, rnd, cfg['copa'] and cname not in ('copaargentina', 'trofeo')), 'ls': ls, 'vs': vs,
                'comp': comp_label, 'date': date,
            })

    todo.sort(key=lambda m: m['date'])
    if args.limit:
        todo = todo[:args.limit]
    print(f'{len(todo)} partidos FT objetivo ({args.competicion})\n')

    ok = skip = err = nourl = 0
    for i, m in enumerate(todo, 1):
        tag = f"[{i}/{len(todo)}] {m['oid']} ({m['date']})"
        if not args.force and already_enriched(m['oid']):
            skip += 1
            print(f'{tag}  -> skip (ya procesado)')
            continue
        print(tag)
        try:
            # 1. Base api-sports (lineup/eventos/top_stats) + index.json
            fmm.process_fixture(m['fid'], m['oid'], m['ls'], m['vs'], m['comp'])

            # 2. URL FotMob — por fotmob_id del local; fallback al visitante
            url = None
            for slug in (m['ls'], m['vs']):
                fid = (CLUBES.get(slug) or {}).get('fotmob')
                if fid:
                    url = resolve_fotmob_url(fid, m['date'])
                    if url:
                        break
            if not url:
                nourl += 1
                print('   sin URL FotMob (queda con base api-sports, sin stats individuales)')
                ok += 1
                continue

            # 3. Enriquecer jugadores desde FotMob
            out_file = fmm.PARTIDOS_DIR / f"{m['oid']}.json"
            payload = json.loads(out_file.read_text(encoding='utf-8'))
            nd = sfm._fetch_next_data(url)

            # 3b. Si api-sports nunca publicó los lineups, el payload viene sin
            #     XI (de ahí salen puntajes, placa y stats individuales): se
            #     reconstruyen los planteles desde el lineup de FotMob ANTES de
            #     enriquecer, así el enrich tiene a quién pegarle las stats.
            if _faltan_titulares(payload, (m['ls'], m['vs'])):
                if reconstruir_jugadores_desde_fotmob(nd, payload, m['ls'], m['vs']):
                    print('   planteles reconstruidos con FotMob (api-sports no dio lineups)')

            payload = sfm._enrich_payload_from_nd(nd, payload)

            # 4. top_stats: SIEMPRE FotMob cuando están disponibles. api-sports
            #    sirvió dos veces un snapshot congelado de mitad de partido que
            #    pasaba el detector de "incompletas" (ERC-San Lorenzo F6: "2 vs 7
            #    pases"; Boca-Lanús F7: xG 0.36-0.17 cuando el real era
            #    1.16-0.91, con 8 tiros que eran 19). No hay forma barata de
            #    distinguir un snapshot "creíble" de datos reales, y FotMob es la
            #    misma fuente de las stats individuales → consistencia total
            #    (la suma de xG por jugador cuadra con el xG del equipo).
            #    api-sports queda solo como fallback si FotMob no trae stats.
            home_id = str(sfm.fotmob_home_id(nd) or '')
            away_id = str(sfm.fotmob_away_id(nd) or '')
            fid_loc = str((CLUBES.get(m['ls']) or {}).get('fotmob') or '')
            fid_vis = str((CLUBES.get(m['vs']) or {}).get('fotmob') or '')
            # Orientación de los arrays de FotMob. Alcanza con reconocer UNO de los
            # dos equipos: en copa el rival es extranjero y no está en clubes_map,
            # así que exigir que el fotmob_id del LOCAL estuviera en el mapa dejaba
            # todos los partidos de local-extranjero con las stats de api-sports
            # (sin xG y con "toques en área rival" distinto). Se pide igual que el
            # club conocido aparezca en el partido de FotMob, para no orientar mal
            # si la URL resolvió a otro partido.
            home_es_local = None
            if fid_loc and fid_loc in (home_id, away_id):
                home_es_local = (home_id == fid_loc)
            elif fid_vis and fid_vis in (home_id, away_id):
                home_es_local = (away_id == fid_vis)
            # Guarda de fecha: el resolver de FotMob busca por equipo y puede
            # devolver OTRO partido contra el mismo rival. En las series de copa
            # ida/vuelta eso hacía que la IDA se quedara con las stats de la
            # VUELTA (confirmado: Boca-Recoleta 11/08 mostraba 18 tiros y 48% de
            # posesión, que son los de la revancha del 18/08). Si el día no
            # coincide, se conservan las de api-sports, que sí son por fixture.
            fm_dia = sfm.fotmob_match_date(nd)
            dia_ok = (not fm_dia) or abs(_dias(fm_dia, m['date'])) <= 1
            if not dia_ok:
                print(f'   OJO: FotMob devolvio el partido del {fm_dia} y este es del {m["date"]}'
                      f' -> se conservan las stats de api-sports')
            if home_es_local is not None and dia_ok:
                ts = sfm.team_stats_from_nd(nd, home_es_local=home_es_local)
                ven = sfm.venue_from_nd(nd)
                if ven and not (payload.get('partido') or {}).get('estadio', '').split(',')[0].strip():
                    payload['partido']['estadio'] = ven
                    print('   estadio desde FotMob:', ven)
                if ts:
                    # Partidos viejos de FotMob pueden venir sin xG (caso real:
                    # Instituto-Platense 30/7): se conserva el de api-sports para
                    # no dejar al partido fuera de la tabla xG.
                    if not any(s.get('label') == 'xG' for s in ts):
                        prev = next((s for s in (payload.get('top_stats') or [])
                                     if s.get('label') == 'xG'), None)
                        if prev:
                            ts.insert(1, prev)
                    payload['top_stats'] = ts
                    payload['top_stats_fuente'] = 'fotmob'
                    print('   top_stats desde FotMob')
            payload.setdefault('top_stats_fuente', 'apisports')

            completar_nums_desde_plantel(payload)
            out_file.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding='utf-8')
            print(f'   enriquecido ({url.split("#")[0]})')

            # 5. Mapas de calor por jugador → data/mapas/{id}.json (los usa el
            #    tab Formaciones de estadisticas.html). Reusa la página ya bajada:
            #    un pedido más. Si FotMob devolvió OTRO partido (guarda de fecha),
            #    no se le pasa: fetch_mapas lo resuelve solo por el día exacto.
            #    Nunca frena el cierre.
            import fetch_mapas
            fetch_mapas.generar(m['oid'], url=url if dia_ok else None, nd=nd if dia_ok else None)
            ok += 1
        except Exception as e:
            err += 1
            print(f'   ERROR: {e}')
        time.sleep(1.5)

    if ok:
        from build_lideres import generar
        generar()
    print(f'\nOK {ok} · skip {skip} · sin-URL {nourl} · error {err}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
