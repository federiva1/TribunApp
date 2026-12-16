"""Arma data/campanas/previa-trofeo-2026.json: la previa del Trofeo de Campeones 2026 (Belgrano vs River, sáb 19/12
en el Kempes): el campeón del Apertura contra el del Clausura.

Cinco River–Belgrano (los eligió Fede, 2026-12-14). Como en la previa de la final (scripts/previa-final.py), el hincha
elige su equipo y juega los cinco con el 11 de su club: cada partido va dos veces en la colección,
`{id}-river` y `{id}-belgrano`, y `previa.partido` es el id común (las camisetas de kits.json van por él).

  - 26/6/2011  River 1-1 Belgrano  (Promoción 2011, vuelta, Monumental, marcador de campo)
  - 10/2/2013  Belgrano 1-2 River  (Torneo Final 2013, F1, Kempes)
  - 18/3/2018  River 3-1 Belgrano  (Superliga 2017-18, F20, Monumental)
  - 3/12/2023  River 2-1 Belgrano  (cuartos de final de la Copa de la Liga 2023, Kempes)
  - 24/5/2026  River 2-3 Belgrano  (final del Apertura 2026, Kempes)

Fuentes: la ficha pública de ESPN (summary API) para los cuatro últimos. La Promoción de 2011 no está en ESPN: va a
mano (PROMOCION_2011) con las fichas de Goal, AS y Transfermarkt. El desafío usa los goles en cancha.
Correcciones, con su fuente, en CORRECCIONES: en 2013 ESPN da los puestos solo por línea y van los de FotMob (partido 1273460:
River 3-4-1-2, Belgrano 4-4-2); los dorsales de River 2013 son los de ESPN, que coinciden con el plantel del
Torneo Final en es.wikipedia (FotMob tiene a Barovero con el 18 y a Lanzini con el 20, los del Inicial 2012).

    python scripts/previa-trofeo.py            # baja las fichas de ESPN y escribe el JSON
"""
import json
import sys
import urllib.request
from collections import Counter
from datetime import datetime, timezone, timedelta
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / "data" / "campanas" / "previa-trofeo-2026.json"
UA = "TribunApp-kit-research/1.0"
API = "https://site.api.espn.com/apis/site/v2/sports/soccer/{liga}/summary?event={id}"

TROFEO = "belgrano-riverplate"
CLUBES = [("riverplate", "river", "River"), ("belgrano", "belgrano", "Belgrano")]

# En orden cronológico. `historia` cuenta el resultado: la tarjeta la muestra recién cuando el partido ya se jugó.
PARTIDOS = [
    {"manual": "promocion-2011-vuelta", "zone": "Promoción 2011 · Vuelta", "stadium": "Monumental",
     "historia": "Pavone abrió el marcador, Farré empató y Olave le atajó un penal a Pavone. Belgrano ascendió en el Monumental."},
    {"espn": "361040", "liga": "arg.1", "zone": "Torneo Final 2013 · Fecha 1", "stadium": "Mario Alberto Kempes",
     "historia": "Vangioni y el Chino Luna en el arranque del Torneo Final"},
    {"espn": "493216", "liga": "arg.1", "zone": "Superliga 2017-18 · Fecha 20", "stadium": "Monumental",
     "historia": "Gol del Pity a los 2 minutos y doblete de Scocco desde el banco"},
    {"espn": "690425", "liga": "arg.copa_lpf", "zone": "Copa de la Liga 2023 · Cuartos de final",
     "stadium": "Mario Alberto Kempes", "historia": "Colidio en el último minuto y River a semifinales"},
    {"espn": "401873392", "liga": "arg.1", "zone": "Apertura 2026 · Final", "stadium": "Mario Alberto Kempes",
     "historia": "Doblete de Nico Fernández y primer título de Belgrano en Primera"},
]

ESPN_A_SLUG = {"River Plate": "riverplate", "Belgrano (Córdoba)": "belgrano"}
# Cómo se lo nombra en la tarjeta y el marcador ("Belgrano", no "Belgrano (Córdoba)" como en ESPN).
NOMBRE_EQUIPO = {"riverplate": "River Plate", "belgrano": "Belgrano"}

FOTMOB_2013 = "puestos de FotMob (partido 1273460); ESPN los da solo por línea"
CORRECCIONES = {
    "361040": {
        "home": {"xi": [1, 25, 37, 6, 3, 14, 32, 5, 19, 7, 13],
                 "slots": ["G", "RB", "CD-R", "CD-L", "LB", "RM", "CM-R", "CM-L", "LM", "CF-R", "CF-L"],
                 "evidencia": f"titulares de la ficha de ESPN; {FOTMOB_2013} (4-4-2)"},
        "away": {"xi": [1, 25, 3, 27, 8, 23, 28, 21, 10, 11, 7],
                 "slots": ["G", "CD-R", "CD", "CD-L", "RM", "CM-R", "CM-L", "LM", "AM", "CF-R", "CF-L"],
                 "evidencia": f"titulares y dorsales de la ficha de ESPN (iguales al plantel del Torneo Final 2013 en "
                              f"es.wikipedia); {FOTMOB_2013} (3-4-1-2; Sánchez y Vangioni de carrileros)"},
    },
}

# Nombres: apellido con el que se lo conoce, nombre completo como se lo nombra en la Argentina y, si hace falta,
# otras respuestas que valen (apodos). Las claves son el nombre de ESPN (o el de PROMOCION_2011).
NOMBRES = {
    "Juan Carlos Olave": ("Olave", "Juan Carlos Olave"),
    "Ribair Rodríguez": ("Rodríguez", "Ribair Rodríguez", ["Ribair"]),
    "Martin Zapata": ("Zapata", "Martín Zapata"),
    "Carlos Luna": ("Luna", "Carlos Luna", ["Chino Luna"]),
    "Rogelio Funes Mori": ("Funes Mori", "Rogelio Funes Mori"),
    "Ramiro Funes Mori": ("Funes Mori", "Ramiro Funes Mori"),
    "Gonzalo Martínez": ("Martínez", "Gonzalo Martínez", ["Pity Martínez"]),
    "Ignacio Fernández": ("Fernández", "Ignacio Fernández", ["Nacho Fernández"]),
    "Nacho Scocco": ("Scocco", "Ignacio Scocco", ["Nacho Scocco"]),
    "Juan Fernando Quintero": ("Quintero", "Juan Fernando Quintero", ["Juanfer Quintero"]),
    "Nicolás de la Cruz": ("De la Cruz", "Nicolás de la Cruz"),
    "Jonathan Ramis Persincula": ("Ramis", "Jonathan Ramis"),
    "Leandro González Pírez": ("González Pírez", "Leandro González Pírez"),
    "Matias Ibacache": ("Ibacache", "Alex Ibacache"),
    "Matias Ariel Garcia": ("García", "Matías García"),
    "Lautaruo Rivero": ("Rivero", "Lautaro Rivero"),
    "Joaquin Freitas": ("Freitas", "Joaquín Freitas"),
    "Lucas Martínez Quarta": ("Martínez Quarta", "Lucas Martínez Quarta"),
    "Marcos Acuña": ("Acuña", "Marcos Acuña", ["Huevo Acuña"]),
    "Adrián Sporle": ("Spörle", "Adrián Spörle", ["Sporle"]),
    "Juan Velazquez": ("Velázquez", "Juan Velázquez"),
    "Ramiro Hernandes": ("Hernandes", "Ramiro Hernandes"),
    "Nicolás Fernández": ("Fernández", "Nicolás Fernández", ["Nico Fernández"]),
    "Franco Vázquez": ("Vázquez", "Franco Vázquez", ["Mudo Vázquez"]),
    "Salomón Rondón": ("Rondón", "Salomón Rondón"),
    "Kendry Páez": ("Páez", "Kendry Páez"),
}

# Marcador al suspenderse el partido. El fallo posterior de la AFA (0-1) no describe los goles en cancha.
# https://www.eldia.com/nota/2011-8-11-a-river-le-dieron-por-perdido-el-partido-frente-a-belgrano/amp
# Dorsales y esquemas contrastados con https://www.transfermarkt.com.ar/ca-river-plate_ca-belgrano/index/spielbericht/1120823
# Se conservan los ids conocidos. Los identificadores river11-* son locales para esta ficha.
PROMOCION_2011 = {
    "dateISO": "2011-06-26T18:00Z",
    "source": "https://www.goal.com/es-ar/noticias/river-belgrano-promocion-descenso-2011-formaciones-resumen-partidos-videos-fotos-incidentes/mczwcby48ug414asbtswuulw7",
    "sourceApi": "https://as.com/futbol/2011/06/26/mas_futbol/1309039243_850215.html",
    "home": {
        "slug": "riverplate", "goles": 1,
        "evidencia": "Goal y AS, vuelta del 26/6. Esquema 3-4-1-2 de Transfermarkt, posiciones aproximadas.",
        "xi": [(25735, 1, "Juan Pablo Carrizo", "G"), (69288, 6, "Jonatan Maidana", "CD-R"),
               (122011, 2, "Alexis Ferrero", "CD"), ("river11-diaz", 13, "Juan Manuel Díaz", "CD-L"),
               ("river11-affranchino", 15, "Facundo Affranchino", "RM"), ("river11-acevedo", 5, "Walter Acevedo", "CM-R"),
               (5222, 3, "Carlos Arano", "CM-L"), (210278, 37, "Roberto Pereyra", "LM"),
               (174850, 10, "Erik Lamela", "AM"), (18164, 7, "Mariano Pavone", "CF-R"),
               (146807, 11, "Leandro Caruso", "CF-L")],
        "subs": [("river11-villalva", 34, "Daniel Villalva"), ("river11-bordagaray", 8, "Fabián Bordagaray")],
    },
    "away": {
        "slug": "belgrano", "goles": 1,
        "evidencia": "Goal y AS, vuelta del 26/6. Olave confirmado por AS. Esquema 4-4-1-1 y dorsales de Transfermarkt.",
        "xi": [(270769, 1, "Juan Carlos Olave", "G"), (270770, 2, "Gastón Turus", "RB"),
               (238464, 4, "Claudio Pérez", "CD-R"), (270771, 6, "Luciano Lollo", "CD-L"),
               (115699, 3, "Cristian Tavio", "LB"), (270772, 11, "César Mansanelli", "RM"),
               (270773, 5, "Guillermo Farré", "CM-R"), (57082, 9, "Ribair Rodríguez", "CM-L"),
               (105342, 8, "Juan Carlos Maldonado", "LM"), (270774, 10, "Franco Vázquez", "AM"),
               (28913, 7, "César Pereyra", "CF")],
        "subs": [(18701, 16, "Martín Andrizzi"), (270777, 15, "Lucas Parodi")],
    },
    "goles": [(18164, "home", "5'", False), (270773, "away", "61'", False)],
    "cambios": [("46'", 18701, 105342), ("64'", "river11-villalva", "river11-acevedo"),
                ("70'", "river11-bordagaray", "river11-affranchino"), ("86'", 270777, 270772)],
}

MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"]


def bajar(meta):
    pedido = urllib.request.Request(API.format(liga=meta["liga"], id=meta["espn"]), headers={"User-Agent": UA})
    with urllib.request.urlopen(pedido, timeout=30) as r:
        return json.load(r)


def ficha(pid, nombre, dorsal, pos, slot=None):
    apellido, completo, *extra = NOMBRES.get(nombre, (nombre.split()[-1], nombre))
    respuestas = list(dict.fromkeys([apellido, completo, nombre] + (extra[0] if extra else [])))
    j = {"playerId": str(pid), "n": dorsal, "name": apellido, "fullName": completo,
         "accepted_answers": respuestas, "pos": pos}
    if slot:
        j["slot"] = slot
    return j


def jugador(p, slot=None):
    dorsal = int(p["jersey"]) if str(p.get("jersey", "")).isdigit() else None
    return ficha(p["athlete"]["id"], p["athlete"]["displayName"], dorsal,
                 (p.get("position") or {}).get("abbreviation") or "SUB", slot)


def sin_repetidos(xi):
    """Dos con el mismo apellido en un 11 (Paulo y Enzo Díaz): los dos con nombre y apellido."""
    veces = Counter(j["name"] for j in xi)
    for j in xi:
        if veces[j["name"]] > 1:
            j["name"] = j["fullName"]
            j["accepted_answers"] = [a for a in j["accepted_answers"] if " " in a.strip()] or [j["fullName"]]


def lado(roster, corr):
    """Once y suplentes que entraron. Sin corrección: los titulares de ESPN en su orden de formación."""
    unicos, entro = {}, set()
    for p in roster["roster"]:
        pid = str(p["athlete"]["id"])
        unicos.setdefault(pid, p)
        if p.get("subbedIn"):
            entro.add(pid)
    gente = list(unicos.values())
    if corr:
        por_dorsal = {}
        for p in gente:
            por_dorsal.setdefault(int(p["jersey"]), p)
        xi = [jugador(por_dorsal[n], s) for n, s in zip(corr["xi"], corr["slots"])]
    else:
        tit = sorted([p for p in gente if p.get("starter")], key=lambda p: int(p.get("formationPlace") or 99))
        xi = [jugador(p) for p in tit]
    ids = {j["playerId"] for j in xi}
    subs = [jugador(p) for p in gente if str(p["athlete"]["id"]) in entro and str(p["athlete"]["id"]) not in ids]
    for s in subs:
        s["pos"] = "SUB"
    assert len(xi) == 11, f"once de {len(xi)}"
    sin_repetidos(xi)
    return xi, subs


def fecha_ar(iso):
    d = datetime.fromisoformat(iso.replace("Z", "+00:00")).astimezone(timezone(timedelta(hours=-3)))
    return f"{d.day:02d} de {MESES[d.month - 1]} de {d.year}"


def base(meta, mid, date_iso, source, source_api):
    return {"id": mid, "dateISO": date_iso, "date": fecha_ar(date_iso), "zone": meta["zone"],
            "stadium": meta["stadium"], "source": source, "sourceApi": source_api,
            "retrievedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z")}


def cerrar(m, goles, incidencias, nombres):
    for g in goles:  # en contra (no hay en estos cinco): el autor queda en SU equipo
        if g["ownGoal"]:
            g["team"] = nombres[g["playerId"]][1]
    m["score"] = f"{m['homeGoals']} — {m['awayGoals']}"
    m["scorers"] = [nombres[g["playerId"]][0] for g in goles]
    m["scorerTeams"] = [nombres[g["playerId"]][1] for g in goles]
    m["goalEvents"] = goles
    m["incidents"] = incidencias
    assert len(goles) == m["homeGoals"] + m["awayGoals"], f"{m['id']}: goles {len(goles)} vs marcador {m['score']}"
    m["qualityWarnings"] = []
    m["availability"] = {"formation": True, "scorers": True, "result": True}
    return m


def partido_manual(meta):
    p = PROMOCION_2011
    m = base(meta, meta["manual"], p["dateISO"], p["source"], p["sourceApi"])
    nombres = {}
    for side in ("home", "away"):
        t = p[side]
        equipo = NOMBRE_EQUIPO[t["slug"]]
        xi = [ficha(pid, nombre, n, slot, slot) for pid, n, nombre, slot in t["xi"]]
        subs = [ficha(pid, nombre, n, "SUB") for pid, n, nombre in t["subs"]]
        assert len(xi) == 11
        sin_repetidos(xi)
        m[side] = equipo
        m[side + "Slug"] = t["slug"]
        m[side + "Goals"] = t["goles"]
        m[side + "XI"] = xi
        m[side + "LineupEvidence"] = t["evidencia"]
        m[side + "Subs"] = subs
        for j in xi + subs:
            nombres[j["playerId"]] = (j["name"], equipo)
    goles = [{"playerId": str(pid), "team": m[side], "minute": minuto, "ownGoal": False, "penalty": penal}
             for pid, side, minuto, penal in p["goles"]]
    incidencias = [{"type": "goal", "minute": g["minute"], "playerIds": [g["playerId"]]} for g in goles]
    incidencias.extend({"type": "substitution", "minute": minuto, "playerIds": [str(entra), str(sale)]}
                       for minuto, entra, sale in p["cambios"])
    incidencias.sort(key=lambda e: int(e["minute"].rstrip("'")))
    return cerrar(m, goles, incidencias, nombres)


def partido(meta):
    if meta.get("manual"):
        return partido_manual(meta)
    s = bajar(meta)
    comp = s["header"]["competitions"][0]
    equipos = {c["homeAway"]: c for c in comp["competitors"]}
    rosters = {r["homeAway"]: r for r in s["rosters"]}
    corr = CORRECCIONES.get(meta["espn"], {})
    m = base(meta, "espn-" + meta["espn"], comp["date"], f"https://www.espn.com/soccer/match/_/gameId/{meta['espn']}",
             API.format(liga=meta["liga"], id=meta["espn"]))
    nombres = {}
    for side in ("home", "away"):
        slug = ESPN_A_SLUG[equipos[side]["team"]["displayName"]]
        nombre = NOMBRE_EQUIPO[slug]
        c = corr.get(side)
        xi, subs = lado(rosters[side], c)
        m[side] = nombre
        m[side + "Slug"] = slug
        m[side + "Goals"] = int(equipos[side]["score"])
        m[side + "XI"] = xi
        m[side + "LineupEvidence"] = (c or {}).get("evidencia") or "titulares de la ficha de ESPN"
        m[side + "Subs"] = subs
        for j in xi + subs:
            nombres[j["playerId"]] = (j["name"], nombre)
    goles, incidencias = [], []
    for e in s.get("keyEvents", []):
        tipo = (e.get("type") or {}).get("text", "")
        minuto = (e.get("clock") or {}).get("displayValue", "")
        ids = [str(p["athlete"]["id"]) for p in e.get("participants", [])]
        equipo = NOMBRE_EQUIPO.get(ESPN_A_SLUG.get((e.get("team") or {}).get("displayName")))
        if tipo.startswith("Goal") or tipo in ("Penalty - Scored", "Own Goal"):
            goles.append({"playerId": ids[0], "team": equipo, "minute": minuto, "ownGoal": tipo == "Own Goal",
                          "penalty": tipo == "Penalty - Scored"})
            incidencias.append({"type": "goal", "minute": minuto, "playerIds": ids})
        elif tipo == "Substitution":
            incidencias.append({"type": "substitution", "minute": minuto, "playerIds": ids})
        elif tipo in ("Yellow Card", "Red Card"):
            incidencias.append({"type": "yellow-card" if tipo == "Yellow Card" else "red-card", "minute": minuto,
                                "playerIds": ids})
    return cerrar(m, goles, incidencias, nombres)


def main():
    base_ = [partido(p) for p in PARTIDOS]
    matches = []
    for slug, corto, nombre in CLUBES:
        for meta, m in zip(PARTIDOS, base_):
            copia = json.loads(json.dumps(m))
            copia["id"] = f"{m['id']}-{corto}"
            copia["previa"] = {"club": slug, "cruce": TROFEO, "partido": m["id"], "historia": meta["historia"]}
            matches.append(copia)
    coleccion = {
        "id": "previa-trofeo-2026", "title": "Previa del Trofeo de Campeones 2026", "version": 1,
        "year": 2026, "achievement": "Trofeo de Campeones 2026",
        "description": "¿Te acordás del once? Cinco River–Belgrano para recordar antes del Trofeo de Campeones. "
                       "Elegí tu equipo y jugá con su 11.",
        "provenance": "Fichas públicas de ESPN y, para la Promoción 2011, Goal, AS y Transfermarkt, con las "
                      "correcciones de scripts/previa-trofeo.py.",
        "previa": {
            "nombre": "Previa del Trofeo de Campeones",
            "clubes": [{"slug": slug, "nombre": nombre} for slug, _, nombre in CLUBES],
            "cruces": [
                {"id": TROFEO, "fase": "Trofeo de Campeones", "home": "belgrano", "away": "riverplate",
                 "homeName": "Belgrano", "awayName": "River", "stadium": "Mario Alberto Kempes",
                 "kickoff": "2026-12-19T22:00:00Z"},
            ],
        },
        "matches": matches,
    }
    coleccion["expectedMatches"] = len(matches)
    SALIDA.write_text(json.dumps(coleccion, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    for m in base_:
        print(m["id"], m["home"], m["score"], m["away"], "· goles:", ", ".join(m["scorers"]) or "—")
    return 0


if __name__ == "__main__":
    sys.exit(main())
