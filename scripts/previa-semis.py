"""Arma data/campanas/previa-semis-2026.json: la previa de las semis del Clausura 2026 en Futbolero.

Cuatro partidos, la última victoria de cada semifinalista en la cancha donde se juega su semi:
  - River 2-0 Independiente (8/2/2025, Más Monumental)        → se juega el 11 de River
  - River 1-3 Independiente (12/10/2009, Monumental)           → el 11 de Independiente
  - Rosario Central 1-0 Boca (8/12/2019, Gigante de Arroyito)  → el 11 de Central
  - Rosario Central 1-2 Boca (4/9/2021, Gigante de Arroyito)   → el 11 de Boca

Fuente: la ficha pública de ESPN (summary API). Correcciones a mano, con su fuente, en CORRECCIONES:
en 2009 ESPN lista 12 titulares por equipo (Gallardo en River y Busse en Independiente figuran como
titulares y como suplentes) y da los puestos solo por línea (G/D/M/F). El once y los puestos salen de
las crónicas del partido (El Ancasti y La Página Millonaria, 13/10/2009: "Navarro; Ferrari, Sánchez,
Coronel y Villagra; Galmarini, Almeyda y Archubi; Buonanotte; Bou y Fabbiani" e "Gabbarini; Vella,
Matheu, Galeano y Mareque; Piatti, Acevedo y Mancuello; Núñez y Gandín; Silvera").

    python scripts/previa-semis.py            # baja las fichas de ESPN y escribe el JSON
"""
import json
import sys
import urllib.request
from datetime import datetime, timezone, timedelta
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / "data" / "campanas" / "previa-semis-2026.json"
UA = "TribunApp-kit-research/1.0"
API = "https://site.api.espn.com/apis/site/v2/sports/soccer/arg.1/summary?event={}"

SEMI_RIVER = "riverplate-independiente"
SEMI_CENTRAL = "rosariocentral-bocajuniors"

# En el orden en que se juegan: primero la semi de las 19, después la de las 22.
PARTIDOS = [
    {"espn": "728007", "club": "riverplate", "semi": SEMI_RIVER, "zone": "Apertura 2025 · Fecha 4",
     "stadium": "Más Monumental", "titulo": "La última de River ante Independiente en el Monumental"},
    {"espn": "276727", "club": "independiente", "semi": SEMI_RIVER, "zone": "Apertura 2009 · Fecha 8",
     "stadium": "Monumental", "titulo": "La última de Independiente en el Monumental"},
    {"espn": "551827", "club": "rosariocentral", "semi": SEMI_CENTRAL, "zone": "Superliga 2019-20 · Fecha 16",
     "stadium": "Gigante de Arroyito", "titulo": "La última de Central ante Boca en el Gigante"},
    {"espn": "610130", "club": "bocajuniors", "semi": SEMI_CENTRAL, "zone": "Liga Profesional 2021 · Fecha 10",
     "stadium": "Gigante de Arroyito", "titulo": "La última de Boca en el Gigante"},
]

ESPN_A_SLUG = {"River Plate": "riverplate", "Independiente": "independiente",
               "Rosario Central": "rosariocentral", "Boca Juniors": "bocajuniors"}

# 2009: once y puestos de las crónicas (ESPN no los trae bien). Dorsal → slot (puesto aproximado).
CORRECCIONES = {
    "276727": {
        "home": {"xi": [27, 4, 6, 16, 3, 21, 25, 8, 30, 22, 23],
                 "slots": ["G", "RB", "CD-R", "CD-L", "LB", "CM-R", "DM", "CM-L", "AM", "CF-R", "CF-L"]},
        "away": {"xi": [12, 4, 25, 27, 3, 22, 5, 28, 9, 19, 11],
                 "slots": ["G", "RB", "CD-R", "CD-L", "LB", "RM", "DM", "LM", "AM-R", "AM-L", "F"]},
        "evidencia": "once de las crónicas (El Ancasti y La Página Millonaria, 13/10/2009); ESPN lista 12",
    },
}

# Nombres: apellido con el que se lo conoce y nombre completo como se lo nombra en la Argentina.
NOMBRES = {
    "Nicolás Gastón Navarro": ("Navarro", "Nicolás Navarro"),
    "Matias Jesús Almeyda": ("Almeyda", "Matías Almeyda"),
    "Cristian Gastón Fabbiani": ("Fabbiani", "Cristian Fabbiani"),
    "Néstor Silvera": ("Silvera", "Andrés Silvera"),
    "Leonel Jorge Núñez": ("Núñez", "Leonel Núñez"),
    "Lucas Martínez Quarta": ("Martínez Quarta", "Lucas Martínez Quarta"),
    "Leandro González Pírez": ("González Pírez", "Leandro González Pírez"),
    "Alexis Mac Allister": ("Mac Allister", "Alexis Mac Allister"),
    "Daniele De Rossi": ("De Rossi", "Daniele De Rossi"),
    "Juan Edgardo Ramírez": ("Ramírez", "Juan Ramírez"),
    "Adrián Sporle": ("Spörle", "Adrián Spörle"),
    "Emmanuel Ojeda": ("Ojeda", "Emmanuel Ojeda"),
    "Ruben Martinez": ("Martínez", "Rubén Martínez"),
    "Luca Martinez": ("Martínez", "Luca Martínez"),
    "Martín Gomez": ("Gómez", "Martín Gómez"),
    "Matias Abelairas": ("Abelairas", "Matías Abelairas"),
}

MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"]


def bajar(espn_id):
    pedido = urllib.request.Request(API.format(espn_id), headers={"User-Agent": UA})
    with urllib.request.urlopen(pedido, timeout=30) as r:
        return json.load(r)


def jugador(p, slot=None):
    nombre = p["athlete"]["displayName"]
    apellido, completo = NOMBRES.get(nombre, (nombre.split()[-1], nombre))
    respuestas = list(dict.fromkeys([apellido, completo, nombre]))
    j = {"playerId": str(p["athlete"]["id"]), "n": int(p["jersey"]) if str(p.get("jersey", "")).isdigit() else None,
         "name": apellido, "fullName": completo, "accepted_answers": respuestas,
         "pos": (p.get("position") or {}).get("abbreviation") or "SUB"}
    if slot:
        j["slot"] = slot
    return j


def lado(roster, corr):
    """Once y suplentes que entraron. Sin corrección: los titulares de ESPN en su orden de formación."""
    unicos = {}
    for p in roster["roster"]:
        unicos.setdefault(str(p["athlete"]["id"]), p)
    gente = list(unicos.values())
    if corr:
        por_dorsal = {}
        for p in gente:
            por_dorsal.setdefault(int(p["jersey"]), p)
        xi = [jugador(por_dorsal[n], s) for n, s in zip(corr["xi"], corr["slots"])]
        ids = {j["playerId"] for j in xi}
        subs = [jugador(p) for p in gente if p.get("subbedIn") and str(p["athlete"]["id"]) not in ids]
    else:
        tit = sorted([p for p in gente if p.get("starter")], key=lambda p: int(p.get("formationPlace") or 99))
        xi = [jugador(p) for p in tit]
        subs = [jugador(p) for p in gente if not p.get("starter") and p.get("subbedIn")]
    for s in subs:
        s["pos"] = "SUB"
    assert len(xi) == 11, f"once de {len(xi)}"
    return xi, subs


def fecha_ar(iso):
    d = datetime.fromisoformat(iso.replace("Z", "+00:00")).astimezone(timezone(timedelta(hours=-3)))
    return f"{d.day:02d} de {MESES[d.month - 1]} de {d.year}"


def partido(meta):
    s = bajar(meta["espn"])
    comp = s["header"]["competitions"][0]
    equipos = {c["homeAway"]: c for c in comp["competitors"]}
    rosters = {r["homeAway"]: r for r in s["rosters"]}
    corr = CORRECCIONES.get(meta["espn"], {})
    m = {"id": "espn-" + meta["espn"], "dateISO": comp["date"], "date": fecha_ar(comp["date"]),
         "zone": meta["zone"], "stadium": meta["stadium"],
         "source": f"https://www.espn.com/soccer/match/_/gameId/{meta['espn']}",
         "sourceApi": API.format(meta["espn"]),
         "retrievedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z")}
    nombres = {}
    for side in ("home", "away"):
        nombre = equipos[side]["team"]["displayName"]
        xi, subs = lado(rosters[side], corr.get(side))
        m[side] = nombre
        m[side + "Slug"] = ESPN_A_SLUG[nombre]
        m[side + "Goals"] = int(equipos[side]["score"])
        m[side + "XI"] = xi
        m[side + "LineupEvidence"] = corr.get("evidencia") or "titulares de la ficha de ESPN"
        m[side + "Subs"] = subs
        for j in xi + subs:
            nombres[j["playerId"]] = (j["name"], nombre)
    m["score"] = f"{m['homeGoals']} — {m['awayGoals']}"
    # Goles e incidencias, de los eventos clave de la ficha.
    goles, incidencias = [], []
    for e in s.get("keyEvents", []):
        tipo = (e.get("type") or {}).get("text", "")
        minuto = (e.get("clock") or {}).get("displayValue", "")
        ids = [str(p["athlete"]["id"]) for p in e.get("participants", [])]
        equipo = (e.get("team") or {}).get("displayName")
        if tipo.startswith("Goal") or tipo in ("Penalty - Scored", "Own Goal"):
            en_contra = tipo == "Own Goal"
            goles.append({"playerId": ids[0], "team": equipo, "minute": minuto, "ownGoal": en_contra,
                          "penalty": tipo == "Penalty - Scored"})
            incidencias.append({"type": "goal", "minute": minuto, "playerIds": ids})
        elif tipo == "Substitution":
            incidencias.append({"type": "substitution", "minute": minuto, "playerIds": ids})
        elif tipo in ("Yellow Card", "Red Card"):
            incidencias.append({"type": "yellow-card" if tipo == "Yellow Card" else "red-card", "minute": minuto, "playerIds": ids})
    # En contra: como en las campañas de la rama login, el autor queda en SU equipo (ownGoal: true en el evento).
    # Si figurara del lado del que lo festejó, en la ronda de goleadores la ayuda sería obvia (pedido de Fede, 5/12).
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
    m["previa"] = {"club": meta["club"], "semi": meta["semi"], "titulo": meta["titulo"]}
    return m


def main():
    coleccion = {
        "id": "previa-semis-2026", "title": "Previa de semis · Clausura 2026", "version": 1,
        "year": 2026, "achievement": "Semifinales del Clausura 2026",
        "description": "¿Te acordás del once? Las últimas victorias de River, Independiente, Central y Boca "
                       "en la cancha donde se juega su semi.",
        "provenance": "Fichas públicas de ESPN; el once de 2009, de las crónicas del partido (ver scripts/previa-semis.py).",
        "previa": {
            "semis": [
                {"id": SEMI_RIVER, "home": "riverplate", "away": "independiente",
                 "homeName": "River", "awayName": "Independiente", "stadium": "Más Monumental",
                 "kickoff": "2026-12-06T22:00:00Z", "armar": "river-independiente"},
                {"id": SEMI_CENTRAL, "home": "rosariocentral", "away": "bocajuniors",
                 "homeName": "Central", "awayName": "Boca", "stadium": "Gigante de Arroyito",
                 "kickoff": "2026-12-07T01:00:00Z", "armar": "central-boca"},
            ]
        },
        "matches": [partido(p) for p in PARTIDOS],
    }
    coleccion["expectedMatches"] = len(coleccion["matches"])
    SALIDA.write_text(json.dumps(coleccion, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    for m in coleccion["matches"]:
        print(m["id"], m["home"], m["score"], m["away"], "· goles:", ", ".join(m["scorers"]) or "—")
    return 0


if __name__ == "__main__":
    sys.exit(main())
