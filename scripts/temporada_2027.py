"""Calendario de Liga 2027. La fecha de LPF es de referencia, nunca un kickoff."""
import json
from collections import Counter, defaultdict
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

from clubes_map import CLUBES

DATA = Path(__file__).resolve().parents[1] / 'data'
AR = timezone(timedelta(hours=-3))
TORNEOS = ('Apertura', 'Clausura')


def calendario():
    fuente = json.loads((DATA / 'calendario_2027.json').read_text(encoding='utf8'))
    filas = []
    cruces, localias = Counter(), Counter()
    for i, jornada in enumerate(fuente['fechas']):
        torneo = TORNEOS[i // 15]
        fecha = i % 15 + 1
        dia = jornada['referencia']
        if date.fromisoformat(dia).year != 2027 or jornada['torneo'] != torneo or jornada['fecha'] != fecha:
            raise ValueError(f'Jornada incorrecta: {torneo} {fecha}')
        participantes = Counter()
        for local, visita in jornada['partidos']:
            participantes.update([local, visita])
            cruces[local, visita] += 1
            localias[local] += 1
            filas.append({
                'round': f'{torneo} - {fecha}', 'torneo': torneo, 'fecha': fecha,
                'referencia': dia, 'fase': None, 'api_id': '',
                'home': equipo(local), 'away': equipo(visita),
                'home_score': None, 'away_score': None, 'home_pen': None, 'away_pen': None,
                'winner': None, 'status': {'utcTime': '', 'started': False, 'finished': False,
                                           'short': 'TBD', 'elapsed': None},
            })
        if participantes != Counter(CLUBES.keys()):
            raise ValueError(f'Club ausente o repetido en {torneo} {fecha}')
    if len(filas) != 450 or len(cruces) != 450 or set(localias.values()) != {15}:
        raise ValueError('Revisar cantidad de cruces o localías')
    if len({frozenset(par) for par in cruces}) != 435:
        raise ValueError('Faltan rivales')
    return filas


def equipo(slug):
    club = CLUBES[slug]
    return {'slug': slug, 'id': str(club['apisports']), 'name': club['nombre']}


def clave(p):
    return p['torneo'], p['fecha'], p['home']['slug'], p['away']['slug']


def por_club(liga):
    resultado = defaultdict(list)
    for p in liga:
        utc = p['status']['utcTime']
        dia = datetime.fromisoformat(utc).astimezone(AR).date().isoformat() if utc else p.get('referencia')
        for local in (True, False):
            lado, rival = ('home', 'away') if local else ('away', 'home')
            lista = resultado[p[lado]['slug']]
            lista.append({'num': len(lista) + 1, 'torneo': p['torneo'], 'jornada': p['fecha'],
                          'fecha': dia, 'provisoria': not utc, 'rival': p[rival]['name'],
                          'slug': p[rival]['slug'], 'local': local,
                          'goles': [p[lado + '_score'], p[rival + '_score']] if p['status']['finished'] else None})
    return resultado


def guardar_clubes(liga):
    for slug, lista in por_club(liga).items():
        (DATA / 'fixtures' / (slug + '.json')).write_text(
            json.dumps(lista, ensure_ascii=False, indent=2) + '\n', encoding='utf8')


def validar():
    liga = json.loads((DATA / 'fixtures/liga.json').read_text(encoding='utf8'))
    copas = json.loads((DATA / 'fixtures/copas.json').read_text(encoding='utf8'))
    copa = copas.get('copaargentina', {})
    if not copa.get('ronda'):
        raise ValueError('Falta el sorteo de Copa Argentina')
    if copa['ronda'] == '32avos de final':
        llaves = copa['partidos']
        clubes = [p[l]['slug'] for p in llaves for l in ('home','away') if p[l]['slug']]
        if len(llaves) != 32 or Counter(clubes) != Counter(CLUBES.keys()):
            raise ValueError('El sorteo de Copa Argentina está incompleto')
    equipos = json.loads((DATA / 'equipos.json').read_text(encoding='utf8'))
    if Counter(c['slug'] for c in equipos) != Counter(CLUBES.keys()):
        raise ValueError('Los equipos de estadísticas no coinciden con los de Liga')
    for slug in CLUBES:
        plantel = json.loads((DATA / 'planteles' / (slug + '.json')).read_text(encoding='utf8'))
        if not plantel:
            raise ValueError(f'Plantel vacío: {slug}')
    indice = json.loads((DATA / 'partidos/index.json').read_text(encoding='utf8'))
    if not isinstance(indice, list) or any(not p['fecha'].startswith('2027-') for p in indice):
        raise ValueError('El índice de partidos debe contener solo fichas de 2027')
    oficiales = {clave(p): p for p in calendario()}
    regulares = [p for p in liga if not p.get('fase')]
    if Counter(map(clave, regulares)) != Counter(oficiales.keys()):
        raise ValueError('El fixture no coincide con las 30 fechas de LPF')
    for p in regulares:
        if p['referencia'] != oficiales[clave(p)]['referencia']:
            raise ValueError(f"Fecha de referencia alterada: {clave(p)}")
        if any(p[l]['id'] != equipo(p[l]['slug'])['id'] for l in ('home', 'away')):
            raise ValueError(f"ID de club incorrecto: {clave(p)}")
        if p['status']['finished'] and (not p['status']['utcTime'] or None in (p['home_score'], p['away_score'])):
            raise ValueError(f"Resultado incompleto: {clave(p)}")
    for slug, partidos in por_club(liga).items():
        archivo = DATA / 'fixtures' / (slug + '.json')
        if json.loads(archivo.read_text(encoding='utf8')) != partidos:
            raise ValueError(f'Fixture de {slug} desactualizado. Ejecutar python scripts/fetch_fixtures.py --liga')


if __name__ == '__main__':
    validar()
    print('Liga 2027: 450 cruces, 30 fechas, 15 localías por club. OK')
