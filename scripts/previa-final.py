"""Arma data/campanas/previa-final-2026.json: la previa de la final del Clausura 2026 (River vs Rosario Central).

Cinco River–Central (los eligió Fede, 2026-12-08). El hincha elige su equipo y juega los cinco con el 11 de su club,
así que cada partido va dos veces en la colección: `espn-{id}-river` (el 11 de River) y `espn-{id}-central`
(el de Central), cada uno con su progreso. `previa.partido` es el id común (las camisetas de kits.json van por él).

  - 30/9/2007  River 3-3 Rosario Central  (Apertura 2007, F11, Monumental)
  - 15/2/2009  Rosario Central 1-2 River  (Clausura 2009, F2, Gigante de Arroyito)
  - 15/12/2016 River 4-3 Rosario Central  (final de la Copa Argentina, Kempes)
  - 16/10/2022 River 1-2 Rosario Central  (Liga Profesional 2022, F26, Monumental)
  - 9/12/2023  River 0-0 Rosario Central  (semifinal de la Copa de la Liga, Kempes; Central 2-0 por penales)

Fuente: la ficha pública de ESPN (summary API, cada partido con su liga). Correcciones a mano, con su fuente, en
CORRECCIONES: en 2007 y 2009 ESPN da los puestos solo por línea (G/D/M/F) y van puestos aproximados (`slot`); en
2009 lista 12 titulares en River (Barrado figura también entre los que entraron, y entró en el segundo tiempo); en
la final de 2016 lista 12 en Central (Villagra y Aguirre de lateral izquierdo: jugó Aguirre, según la ficha de la
final en en.wikipedia, "2016 Copa Argentina final").

    python scripts/previa-final.py            # baja las fichas de ESPN y escribe el JSON
"""
import json
import sys
import urllib.request
from collections import Counter
from datetime import datetime, timezone, timedelta
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / "data" / "campanas" / "previa-final-2026.json"
UA = "TribunApp-kit-research/1.0"
API = "https://site.api.espn.com/apis/site/v2/sports/soccer/{liga}/summary?event={id}"

FINAL = "riverplate-rosariocentral"
CLUBES = [("riverplate", "river", "River"), ("rosariocentral", "central", "Central")]

# En orden cronológico. `historia` es la frase de Fede: cuenta el resultado, así que la tarjeta la muestra recién
# cuando el partido ya se jugó (antes sería la respuesta del resultado y de los goleadores).
PARTIDOS = [
    {"espn": "223346", "liga": "arg.1", "zone": "Apertura 2007 · Fecha 11", "stadium": "Monumental",
     "historia": "Empate agónico de Falcao y polémico descuento de Lunati"},
    {"espn": "261137", "liga": "arg.1", "zone": "Clausura 2009 · Fecha 2", "stadium": "Gigante de Arroyito",
     "historia": "Gol del Ogro Fabbiani en el Gigante de Arroyito"},
    {"espn": "468782", "liga": "arg.copa", "zone": "Copa Argentina 2016 · Final", "stadium": "Mario Alberto Kempes",
     "historia": "Triplete de Alario y consagración de River"},
    {"espn": "635615", "liga": "arg.1", "zone": "Liga Profesional 2022 · Fecha 26", "stadium": "Monumental",
     "historia": "Despedida de Gallardo del Monumental en su primer ciclo"},
    {"espn": "690686", "liga": "arg.copa_lpf", "zone": "Copa de la Liga 2023 · Semifinal", "stadium": "Mario Alberto Kempes",
     "historia": "Broun figura y clasificación del Canalla a la final", "penales": {"home": 0, "away": 2}},
]

ESPN_A_SLUG = {"River Plate": "riverplate", "Rosario Central": "rosariocentral"}

LINEAS = "puestos aproximados: ESPN los da solo por línea"
CORRECCIONES = {
    "223346": {
        "home": {"xi": [29, 4, 6, 2, 3, 35, 28, 8, 15, 11, 23],
                 "slots": ["G", "RB", "CD-R", "CD-L", "LB", "DM", "CM-R", "CM-L", "AM", "CF-R", "CF-L"],
                 "evidencia": f"titulares de la ficha de ESPN; {LINEAS}"},
        "away": {"xi": [1, 26, 22, 6, 7, 21, 8, 5, 10, 19, 9],
                 "slots": ["G", "RB", "CD-R", "CD-L", "LB", "DM", "CM-R", "CM-L", "AM", "CF-R", "CF-L"],
                 "evidencia": f"titulares de la ficha de ESPN; {LINEAS}"},
    },
    "261137": {
        "home": {"xi": [1, 23, 20, 6, 15, 16, 32, 22, 10, 7, 17],
                 "slots": ["G", "RB", "CD-R", "CD-L", "LB", "DM", "CM-R", "CM-L", "AM", "CF-R", "CF-L"],
                 "evidencia": f"titulares de la ficha de ESPN; {LINEAS}"},
        "away": {"xi": [1, 4, 24, 2, 3, 5, 21, 11, 30, 7, 9],
                 "slots": ["G", "RB", "CD-R", "CD-L", "LB", "DM", "CM-R", "CM-L", "AM", "CF-R", "CF-L"],
                 "evidencia": "ESPN lista 12 titulares (Barrado entró en el segundo tiempo: figura también entre los "
                              f"cambios); {LINEAS}"},
    },
    "468782": {
        "away": {"xi": [1, 32, 14, 6, 27, 5, 8, 11, 10, 9, 29],
                 "slots": ["G", "RB", "CD-R", "CD-L", "LB", "DM", "CM-R", "CM-L", "AM", "CF-R", "CF-L"],
                 "evidencia": "ESPN lista 12 titulares (Villagra y Aguirre de lateral izquierdo); el once es el de la "
                              "ficha de la final en en.wikipedia (2016 Copa Argentina final)"},
    },
}

# Nombres: apellido con el que se lo conoce, nombre completo como se lo nombra en la Argentina y, si hace falta,
# otras respuestas que valen (apodos).
NOMBRES = {
    "Eduardo Nicolás Tuzzio": ("Tuzzio", "Eduardo Tuzzio"),
    "Matias Abelairas": ("Abelairas", "Matías Abelairas"),
    "Cristian Alvarez": ("Álvarez", "Cristian Álvarez"),
    "Eduardo Farias": ("Farías", "Eduardo Farías"),
    "Tomas Costa": ("Costa", "Tomás Costa"),
    "Kily González": ("Kily González", "Cristian González", ["González", "Kily"]),
    "Juan Azconzabal": ("Azconzábal", "Juan Manuel Azconzábal"),
    "Martín Garcia": ("García", "Martín García"),
    "Pablo Alvarez": ("Álvarez", "Pablo Álvarez"),
    "Pablo Martín Lima": ("Lima", "Pablo Lima"),
    "Iván Moreno y Fabianesi": ("Moreno y Fabianesi", "Iván Moreno y Fabianesi", ["Moreno"]),
    "Gonzalo Choy González": ("Choy González", "Gonzalo Choy González", ["Choy"]),
    "Ezequiel Nicolás González": ("González", "Ezequiel González", ["Equi González"]),
    "Cristian Gastón Fabbiani": ("Fabbiani", "Cristian Fabbiani"),
    "Lucas Martínez Quarta": ("Martínez Quarta", "Lucas Martínez Quarta"),
    "Ignacio Fernández": ("Fernández", "Ignacio Fernández", ["Nacho Fernández"]),
    "Gonzalo Martínez": ("Martínez", "Gonzalo Martínez", ["Pity Martínez"]),
    "Joaquin Arzura": ("Arzura", "Joaquín Arzura"),
    "Victor Salazar": ("Salazar", "Víctor Salazar"),
    "Giovani Lo Celso": ("Lo Celso", "Giovani Lo Celso"),
    "José Luis Fernández": ("Fernández", "José Luis Fernández"),
    "Teófilo Gutiérrez": ("Gutiérrez", "Teófilo Gutiérrez", ["Teo Gutiérrez"]),
    "Leandro González Pírez": ("González Pírez", "Leandro González Pírez"),
    "Elias Gomez": ("Gómez", "Elías Gómez"),
    "Juan Fernando Quintero": ("Quintero", "Juan Fernando Quintero", ["Juanfer Quintero"]),
    "Nicolás de la Cruz": ("De la Cruz", "Nicolás de la Cruz"),
    "Kevin Ortíz": ("Ortiz", "Kevin Ortiz"),
    "Alejo Veliz": ("Véliz", "Alejo Véliz"),
    "Víctor Malcorra": ("Malcorra", "Ignacio Malcorra", ["Víctor Malcorra"]),
    "Francis Mac Allister": ("Mac Allister", "Francis Mac Allister"),
    "Ramiro Funes Mori": ("Funes Mori", "Ramiro Funes Mori"),
    "Luca Martinez": ("Martínez", "Luca Martínez"),
    "Tomas O'Connor": ("O'Connor", "Tomás O'Connor"),
    "Jáminton Campaz": ("Campaz", "Jáminton Campaz"),
    "Dannovi Quinones": ("Quiñones", "Dannovi Quiñones"),
}

MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"]


def bajar(meta):
    pedido = urllib.request.Request(API.format(liga=meta["liga"], id=meta["espn"]), headers={"User-Agent": UA})
    with urllib.request.urlopen(pedido, timeout=30) as r:
        return json.load(r)


def jugador(p, slot=None):
    nombre = p["athlete"]["displayName"]
    apellido, completo, *extra = NOMBRES.get(nombre, (nombre.split()[-1], nombre))
    respuestas = list(dict.fromkeys([apellido, completo, nombre] + (extra[0] if extra else [])))
    j = {"playerId": str(p["athlete"]["id"]), "n": int(p["jersey"]) if str(p.get("jersey", "")).isdigit() else None,
         "name": apellido, "fullName": completo, "accepted_answers": respuestas,
         "pos": (p.get("position") or {}).get("abbreviation") or "SUB"}
    if slot:
        j["slot"] = slot
    return j


def sin_repetidos(xi):
    """Dos con el mismo apellido en un 11 (Paulo y Enzo Díaz): los dos con nombre y apellido. Escribir solo
    "Díaz" queda ambiguo y el juego pide el nombre."""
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


def partido(meta):
    s = bajar(meta)
    comp = s["header"]["competitions"][0]
    equipos = {c["homeAway"]: c for c in comp["competitors"]}
    rosters = {r["homeAway"]: r for r in s["rosters"]}
    corr = CORRECCIONES.get(meta["espn"], {})
    m = {"id": "espn-" + meta["espn"], "dateISO": comp["date"], "date": fecha_ar(comp["date"]),
         "zone": meta["zone"], "stadium": meta["stadium"],
         "source": f"https://www.espn.com/soccer/match/_/gameId/{meta['espn']}",
         "sourceApi": API.format(liga=meta["liga"], id=meta["espn"]),
         "retrievedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z")}
    nombres = {}
    for side in ("home", "away"):
        nombre = equipos[side]["team"]["displayName"]
        c = corr.get(side)
        xi, subs = lado(rosters[side], c)
        m[side] = nombre
        m[side + "Slug"] = ESPN_A_SLUG[nombre]
        m[side + "Goals"] = int(equipos[side]["score"])
        m[side + "XI"] = xi
        m[side + "LineupEvidence"] = (c or {}).get("evidencia") or "titulares de la ficha de ESPN"
        m[side + "Subs"] = subs
        for j in xi + subs:
            nombres[j["playerId"]] = (j["name"], nombre)
    m["score"] = f"{m['homeGoals']} — {m['awayGoals']}"
    if meta.get("penales"):
        m["penalties"] = meta["penales"]
    goles, incidencias = [], []
    for e in s.get("keyEvents", []):
        tipo = (e.get("type") or {}).get("text", "")
        minuto = (e.get("clock") or {}).get("displayValue", "")
        ids = [str(p["athlete"]["id"]) for p in e.get("participants", [])]
        equipo = (e.get("team") or {}).get("displayName")
        if tipo.startswith("Goal") or tipo in ("Penalty - Scored", "Own Goal"):
            goles.append({"playerId": ids[0], "team": equipo, "minute": minuto, "ownGoal": tipo == "Own Goal",
                          "penalty": tipo == "Penalty - Scored"})
            incidencias.append({"type": "goal", "minute": minuto, "playerIds": ids})
        elif tipo == "Substitution":
            incidencias.append({"type": "substitution", "minute": minuto, "playerIds": ids})
        elif tipo in ("Yellow Card", "Red Card"):
            incidencias.append({"type": "yellow-card" if tipo == "Yellow Card" else "red-card", "minute": minuto, "playerIds": ids})
    # En contra (no hay en estos cinco): el autor queda en SU equipo, como en previa-semis.py.
    for g in goles:
        if g["ownGoal"]:
            g["team"] = nombres[g["playerId"]][1]
    m["scorers"] = [nombres[g["playerId"]][0] for g in goles]
    m["scorerTeams"] = [nombres[g["playerId"]][1] for g in goles]
    m["goalEvents"] = goles
    m["incidents"] = incidencias
    assert len(goles) == m["homeGoals"] + m["awayGoals"], f"{m['id']}: goles {len(goles)} vs marcador {m['score']}"
    m["qualityWarnings"] = []
    m["availability"] = {"formation": True, "scorers": True, "result": True}
    return m


def main():
    base = [partido(p) for p in PARTIDOS]
    matches = []
    for slug, corto, nombre in CLUBES:
        for meta, m in zip(PARTIDOS, base):
            copia = json.loads(json.dumps(m))
            copia["id"] = f"{m['id']}-{corto}"
            copia["previa"] = {"club": slug, "cruce": FINAL, "partido": m["id"], "historia": meta["historia"]}
            matches.append(copia)
    coleccion = {
        "id": "previa-final-2026", "title": "Previa de la final · Clausura 2026", "version": 1,
        "year": 2026, "achievement": "Final del Clausura 2026",
        "description": "¿Te acordás del once? Cinco River–Central para recordar antes de la final. "
                       "Elegí tu equipo y jugá con su 11.",
        "provenance": "Fichas públicas de ESPN, con las correcciones de scripts/previa-final.py.",
        "previa": {
            "nombre": "Previa de la final",
            "clubes": [{"slug": slug, "nombre": nombre} for slug, _, nombre in CLUBES],
            "cruces": [
                {"id": FINAL, "fase": "Final", "home": "riverplate", "away": "rosariocentral",
                 "homeName": "River", "awayName": "Central", "stadium": "Estadio Único de La Plata",
                 "kickoff": "2026-12-12T22:00:00Z", "armar": "river-central"},
            ],
        },
        "matches": matches,
    }
    coleccion["expectedMatches"] = len(matches)
    SALIDA.write_text(json.dumps(coleccion, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    for m in base:
        print(m["id"], m["home"], m["score"], m["away"], "· goles:", ", ".join(m["scorers"]) or "—")
    return 0


if __name__ == "__main__":
    sys.exit(main())
