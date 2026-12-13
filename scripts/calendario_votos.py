"""Emite SQL para el entorno de prueba. No abre conexiones ni modifica la base."""
from datetime import datetime, timedelta, timezone
from pathlib import Path
import argparse
import json

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'data'
AR = timezone(timedelta(hours=-3))


def cargar(ruta):
    return json.loads((DATA / ruta).read_text('utf-8'))


def calendario():
    fichas = {}
    for item in cargar('partidos/index.json'):
        d = cargar(f"partidos/{item['id']}.json")
        codigo = d['partido'].get('api_id')
        if codigo:
            fichas[str(codigo)] = (item['id'], d)
    planteles = {}
    for archivo in (DATA / 'planteles').glob('*.json'):
        planteles[archivo.stem] = sorted({str(j['fid']) for j in cargar(archivo)
                                        if j.get('fid') and int(j['fid']) > 0})
    partidos = cargar('fixtures/liga.json')
    for copa in cargar('fixtures/copas.json').values():
        partidos.extend(copa.get('partidos') or [])
    extensiones = cargar('puntajes_abiertos.json')
    filas = {}
    for partido in partidos:
        estado = partido.get('status') or partido
        if estado.get('short') not in ('NS','FT','AET','PEN') or not estado.get('utcTime'):
            continue
        inicio = datetime.fromisoformat(estado['utcTime'])
        if inicio.tzinfo is None:
            raise ValueError('Se necesita la zona horaria del partido')
        dia = inicio.astimezone(AR).date().isoformat()
        codigo = str(partido['api_id'])
        nombre, ficha = fichas.get(codigo, (None, None))
        fin = inicio + timedelta(hours=48)
        if nombre and extensiones.get(nombre):
            fin = max(fin, datetime.fromisoformat(extensiones[nombre]))
        terminado = estado['short'] in ('FT','AET','PEN')
        for lado in ('home','away'):
            club = partido[lado].get('slug')
            if club not in planteles:
                continue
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


def generar():
    payload = json.dumps(calendario(), separators=(',',':'),ensure_ascii=True)
    if '$datos$' in payload:
        raise ValueError('Datos no válidos')
    carga = """-- Este esquema es exclusivo del calendario generado. Nunca se modifican votos.
delete from tribunapp_privado.partidos;
insert into tribunapp_privado.partidos
select * from jsonb_populate_recordset(null::tribunapp_privado.partidos, $datos$""" + payload + "$datos$::jsonb);"
    base = (ROOT / 'db/003_validacion_partidos.sql').read_text('utf8')
    assert base.count('-- CALENDARIO_GENERADO') == 1
    return base.replace('-- CALENDARIO_GENERADO', carga)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('destino',type=Path,help='Archivo SQL nuevo fuera del sitio')
    path = parser.parse_args().destino.resolve()
    if ROOT in path.parents or path.suffix.lower() != '.sql':
        parser.error('Elegí un archivo .sql fuera del repositorio')
    sql = generar()
    with path.open('x',encoding='utf8') as salida:
        salida.write(sql)
