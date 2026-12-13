"""Emite SQL para el entorno de prueba. No abre conexiones ni modifica la base."""
from datetime import datetime, timedelta, timezone
from pathlib import Path
import argparse
import json
import re

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'data'
AR = timezone(timedelta(hours=-3))


def cargar(ruta):
    return json.loads((DATA / ruta).read_text('utf-8'))


def duracion():
    fuente = (ROOT / 'js/clubes.js').read_text('utf8')
    valores = re.findall(r'^\s*(?:var|const|let)\s+PUNTAJES_VENTANA_H\s*=\s*(\d+)\s*;', fuente, re.M)
    if len(valores) != 1 or int(valores[0]) <= 0:
        raise ValueError('Revisá PUNTAJES_VENTANA_H en js/clubes.js')
    return timedelta(hours=int(valores[0]))


def calendario():
    ventana = duracion()
    fichas = {}
    for item in cargar('partidos/index.json'):
        d = cargar(f"partidos/{item['id']}.json")
        codigo = d['partido'].get('api_id')
        if codigo:
            if str(codigo) in fichas:
                raise ValueError(f'Dos fichas para el partido {codigo}')
            fichas[str(codigo)] = (item['id'], d)
    planteles = {}
    for archivo in (DATA / 'planteles').glob('*.json'):
        planteles[archivo.stem] = sorted({str(j['fid']) for j in cargar(archivo)
                                        if j.get('fid') and int(j['fid']) > 0})
    partidos = list(cargar('fixtures/liga.json'))
    if not partidos:
        raise ValueError('Fixture de liga vacío')
    for partido in partidos:
        for lado in ('home', 'away'):
            club = partido[lado].get('slug')
            if not planteles.get(club):
                raise ValueError(f'Falta un plantel de liga para {club}')
    for copa in cargar('fixtures/copas.json').values():
        partidos.extend(copa.get('partidos') or [])
    extensiones = cargar('puntajes_abiertos.json')
    filas = {}
    for partido in partidos:
        estado = partido.get('status') or partido
        if estado.get('short') not in ('NS','FT','AET','PEN'):
            continue
        if not estado.get('utcTime'):
            raise ValueError(f"Falta la hora del partido {partido.get('api_id')}")
        inicio = datetime.fromisoformat(estado['utcTime'])
        if inicio.tzinfo is None:
            raise ValueError('Se necesita la zona horaria del partido')
        dia = inicio.astimezone(AR).date().isoformat()
        codigo = str(partido.get('api_id') or '')
        if not codigo:
            # Playoffs armados en fetch_liga_fixtures antes de que la API les asigne ID.
            if not partido.get('manual') or estado['short'] != 'NS':
                raise ValueError(f'Partido sin identificador el {dia}')
            codigo = f"manual-{dia}-{partido['home']['slug']}-{partido['away']['slug']}"
        nombre, ficha = fichas.get(codigo, (None, None))
        fin = inicio + ventana
        if nombre and extensiones.get(nombre):
            extra = datetime.fromisoformat(extensiones[nombre])
            if extra.tzinfo is None:
                raise ValueError(f'La extensión de {nombre} debe indicar zona horaria')
            fin = max(fin, extra)
        terminado = estado['short'] in ('FT','AET','PEN')
        for lado in ('home','away'):
            club = partido[lado].get('slug')
            if club not in planteles:
                continue
            posicion = 'local' if lado == 'home' else 'visitante'
            if ficha and ficha['partido'].get(posicion) != club:
                raise ValueError(f'La ficha de {codigo} no coincide con el fixture de {club}')
            jug = ficha['jugadores'].get(club, []) if ficha and terminado else []
            ids = sorted({str(j['id']) for j in jug if j.get('id') is not None and
                          (j['tipo'] in ('titular','dt') or (j['tipo']=='suplente' and (j.get('min') or 0)>0))})
            if (club,dia) in filas:
                raise ValueError(f'Dos partidos para {club} el {dia}')
            filas[club,dia] = dict(club=club,fecha=dia,partido=codigo,inicio=inicio.isoformat(),
                cierre=fin.isoformat(),terminado=terminado,plantel=[] if terminado else planteles[club],
                participantes=ids)
    if not filas:
        raise ValueError('Calendario vacío')
    return list(filas.values())


def generar(solo_calendario=False):
    payload = json.dumps(calendario(), separators=(',',':'),ensure_ascii=True)
    if '$datos$' in payload:
        raise ValueError('Datos no válidos')
    plantilla = (ROOT / 'db/actualizar_calendario.sql').read_text('utf8')
    if plantilla.count('__FILAS__') != 1:
        raise ValueError('Plantilla de calendario inválida')
    carga = plantilla.replace('__FILAS__', payload)
    if solo_calendario:
        return "begin;\nset local lock_timeout = '3s';\n" + carga + "commit;\n"
    base = (ROOT / 'db/003_validacion_partidos.sql').read_text('utf8')
    inicio, fin = '-- CALENDARIO_GENERADO', '-- FIN_CALENDARIO'
    if base.count(inicio) != 1 or base.count(fin) != 1 or base.index(inicio) >= base.index(fin):
        raise ValueError('Revisá los marcadores de la plantilla 003')
    return base.split(inicio)[0] + carga + base.split(fin)[1]


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('destino',type=Path,help='Archivo SQL nuevo fuera del sitio')
    parser.add_argument('--solo-calendario', action='store_true',
                        help='Actualizar partidos sin reinstalar las reglas de 003')
    args = parser.parse_args()
    path = args.destino.resolve()
    if ROOT in path.parents or path.suffix.lower() != '.sql':
        parser.error('Elegí un archivo .sql fuera del repositorio')
    sql = generar(solo_calendario=args.solo_calendario)
    with path.open('x',encoding='utf8') as salida:
        salida.write(sql)
