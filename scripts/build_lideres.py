"""Genera los destacados de Liga en cada cierre, sin depender de una API."""
from collections import Counter
import json
from pathlib import Path

DATA = Path(__file__).resolve().parents[1] / 'data'
SALIDA = DATA / 'lideres_liga.json'
TORNEO = 'Clausura 2026'


def resumen():
    fichas = DATA / 'partidos'
    indice = json.loads((fichas / 'index.json').read_text(encoding='utf8'))
    liga = [p for p in indice if p.get('competicion') == TORNEO]
    if len({p['id'] for p in liga}) != len(liga):
        raise ValueError('Hay fichas duplicadas en el índice')
    goles, asists, info, clubes = Counter(), Counter(), {}, set()
    for p in liga:
        ficha = json.loads((fichas / (p['id'] + '.json')).read_text(encoding='utf8'))
        partido = ficha['partido']
        if any(p[k] != partido[k] for k in ('local', 'visitante', 'fecha', 'competicion')):
            raise ValueError(f"Ficha distinta del índice: {p['id']}")
        for equipo in (p['local'], p['visitante']):
            clubes.add(equipo)
            for j in ficha['jugadores'][equipo]:
                nombre = j.get('nombre') or ''
                key = 'id' + str(j['id']) if j.get('id') is not None else equipo + ':' + nombre
                persona = info.setdefault(key, {'equipo': equipo, 'nombre': nombre})
                if len(nombre) > len(persona['nombre']):
                    persona['nombre'] = nombre
                for campo, total in (('goles', goles), ('asist', asists)):
                    valor = int(j.get(campo) or 0)
                    if valor > 0:
                        total[key] += valor

    g, a = dict(goles.most_common(5)), dict(asists.most_common(5))
    return {'torneo': TORNEO, 'partidos': len(liga), 'clubes': sorted(clubes),
            'ultimaFecha': max((p['fecha'] for p in liga), default=None),
            'goles': g, 'asists': a, 'info': {k: info[k] for k in dict.fromkeys([*g, *a])}}


def generar():
    datos = resumen()
    SALIDA.write_text(json.dumps(datos, ensure_ascii=False, indent=2) + '\n', encoding='utf8')
    print(f"Destacados de {TORNEO} · {datos['partidos']} partidos")


if __name__ == '__main__':
    generar()
