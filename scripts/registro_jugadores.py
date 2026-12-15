"""Registro independiente de jugadores. Los JSON versionados son la fuente persistente."""
import argparse
import json
import sqlite3
from datetime import date, datetime, timezone, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FICHAS = ROOT / 'db/jugadores.json'
EVENTOS = ROOT / 'db/movimientos.json'
PL = ROOT / 'data/planteles'
HOY = datetime.now(timezone(timedelta(hours=-3))).date()


def leer(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))


def guardar(path, obj):
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix('.tmp')
    tmp.write_text(json.dumps(obj, ensure_ascii=False, indent=2)+'\n', encoding='utf8')
    tmp.replace(path)


def indice(fichas, campo):
    ids = {}
    for clave, ficha in fichas.items():
        valor = ficha.get(campo)
        if valor is None:
            continue
        if type(valor) != int or valor <= 0 or valor in ids:
            raise ValueError(f'{campo} inválido o repetido: {valor}')
        ids[valor] = clave
    return ids


def importar(fichas, planteles):
    # Nunca se regenera un ID ni se identifica a una persona por su nombre.
    ids = indice(fichas, 'fotmob')
    ultimo = max((int(k.removeprefix('TA-J-')) for k in fichas), default=0)
    for club, jugadores in planteles.items():
        for j in jugadores:
            fid = j.get('fid')
            if not fid:
                raise ValueError(f"Vincular manualmente a {j['name']} de {club}")
            if fid not in ids:
                ultimo += 1
                ids[fid] = f'TA-J-{ultimo:06}'
                fichas[ids[fid]] = dict(nombre=j['name'], fotmob=fid, apisports=None,
                    puesto=j['position'], nacionalidad=j['nationality'], observado_en=club)
            ficha = fichas[ids[fid]]
            if j['name'] != ficha['nombre'] and j['name'] not in ficha.get('alias', []):
                ficha.setdefault('alias', []).append(j['name'])
    return fichas


def vigentes(fichas, eventos, hoy=HOY):
    indice(fichas, 'fotmob')
    indice(fichas, 'apisports')
    activos = {}
    usados = set()
    fechas = set()
    for e in sorted(eventos, key=lambda x:x['desde']):
        dia = date.fromisoformat(e['desde'])
        k = e['jugador']
        if k not in fichas or e['id'] in usados or e['estado'] not in ('confirmado','pendiente','descartado'):
            raise ValueError(e)
        usados.add(e['id'])
        if e['estado'] != 'confirmado':
            continue
        if (not e['fuente'].startswith('https://') or not e['titular'] or not e['actual']
                or e['tipo'] not in ('prestamo','regreso','transferencia')
                or (e['tipo']=='prestamo') != (e['titular']!=e['actual'])
                or (k,dia) in fechas):
            raise ValueError(e)
        fechas.add((k,dia))
        if dia <= hoy:
            activos[k] = e
    return activos


def aplicar(slug, jugadores, fichas, activos):
    ids = indice(fichas,'fotmob')
    vistos = set()
    salida = []
    for j in jugadores:
        k = ids.get(j.get('fid'))
        if k and (k in vistos or (k in activos and activos[k]['actual'] != slug)):
            continue
        if k:
            vistos.add(k)
        salida.append(j)
    for k,e in activos.items():
        if e['actual'] != slug or k in vistos:
            continue
        f = fichas[k]
        if not f.get('fotmob'):
            raise ValueError(f'{k}: falta vincular el ID para el plantel web legado')
        salida.append(dict(name=f['nombre'], fid=f['fotmob'], num=e.get('dorsal',''),
                           position=f['puesto'], nationality=f['nacionalidad']))
    return salida


def aplicar_registro(slug, jugadores):
    fichas = leer(FICHAS)
    jugadores[:] = aplicar(slug, jugadores, fichas, vigentes(fichas,leer(EVENTOS)))


def construir(fichas,eventos,activos):
    # Copia de consulta local reconstruible. No contiene cuentas de hinchas.
    destino = ROOT / 'export/tribunapp.sqlite3'
    destino.parent.mkdir(exist_ok=True)
    tmp = destino.with_suffix('.tmp')
    if tmp.exists():
        raise FileExistsError(tmp)
    db = sqlite3.connect(tmp)
    try:
        db.executescript("""
        PRAGMA foreign_keys=ON;
        CREATE TABLE jugadores(id TEXT PRIMARY KEY, nombre TEXT, fotmob INTEGER UNIQUE,
          apisports INTEGER UNIQUE, puesto TEXT, nacionalidad TEXT, observado_en TEXT);
        CREATE TABLE alias(jugador TEXT REFERENCES jugadores, nombre TEXT, PRIMARY KEY(jugador,nombre));
        CREATE TABLE movimientos(id TEXT PRIMARY KEY, jugador TEXT REFERENCES jugadores,
          desde TEXT, tipo TEXT, titular TEXT, actual TEXT, estado TEXT, fuente TEXT, detalle TEXT);
        CREATE TABLE vigentes(jugador TEXT PRIMARY KEY REFERENCES jugadores, movimiento TEXT REFERENCES movimientos);
        CREATE VIEW situacion AS SELECT j.*, m.titular, m.actual, m.tipo, m.desde, m.fuente
          FROM jugadores j LEFT JOIN vigentes v ON j.id=v.jugador LEFT JOIN movimientos m ON v.movimiento=m.id;
        """)
        for k,f in fichas.items():
            db.execute("INSERT INTO jugadores VALUES(?,?,?,?,?,?,?)",
                       [k]+[f.get(c) for c in ('nombre','fotmob','apisports','puesto','nacionalidad','observado_en')])
            db.executemany("INSERT INTO alias VALUES(?,?)",[(k,a) for a in f.get('alias',[])])
        for e in eventos:
            db.execute("INSERT INTO movimientos VALUES(?,?,?,?,?,?,?,?,?)",
                [e.get(c) for c in ('id','jugador','desde','tipo','titular','actual','estado','fuente','detalle')])
        db.executemany("INSERT INTO vigentes VALUES(?,?)",[(k,e['id']) for k,e in activos.items()])
        db.commit()
    finally:
        db.close()
    tmp.replace(destino)


def main():
    p = argparse.ArgumentParser()
    p.add_argument('--importar',action='store_true')
    p.add_argument('--aplicar',action='store_true')
    args = p.parse_args()
    planteles = {f.stem:leer(f) for f in sorted(PL.glob('*.json'))}
    fichas = leer(FICHAS)
    eventos = leer(EVENTOS)
    if args.importar:
        importar(fichas,planteles)
    activos = vigentes(fichas,eventos)
    cambios = {}
    for slug, original in planteles.items():
        nuevo = aplicar(slug,original,fichas,activos)
        if nuevo != original:
            cambios[slug] = nuevo
            print(slug,len(original),'->',len(nuevo))
    construir(fichas,eventos,activos)
    if args.importar:
        guardar(FICHAS,fichas)
    if args.aplicar:
        for slug,nuevo in cambios.items():
            guardar(PL/(slug+'.json'),nuevo)
        guardar(ROOT/'data/cedidos.json',[
            dict(id=k,nombre=fichas[k]['nombre'],titular=e['titular'],destino=e['actual'],
                 detalle=e['detalle'], fuente=e['fuente']) for k,e in activos.items() if e['tipo']=='prestamo'])
    print(len(fichas),'fichas,',len(activos),'movimientos vigentes')


if __name__ == '__main__':
    main()
