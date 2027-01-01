"""Arma data/campanas/previa-racing.json (las dos campañas campeonas de Racing) y sus camisetas en
data/campanas/kits.json -> campanas["previa-racing"].

  - Transición 2014 (19 partidos): scripts/datos/racing-2014-base.json, la ficha de ESPN de cada partido (es la
    colección `racing-primera-2014` de la rama login). Acá se corrigen nombres, escudos, equipos, estadios, los goles
    duplicados de Racing 0-2 Rafaela y el número de fecha (es.wikipedia: Boca fue la 7ª, jugada después de Newell's).
  - Apertura 2001 (19 partidos): scripts/datos/racing-2001-base.json, los dos onces según la nota de La Nación de cada
    fecha (la 19 con el palmarés de racingclub.com.ar; ver el campo `fuentes` del archivo).
    Los números faltantes salen de scripts/datos/dorsales-apertura-2001.json.

Las camisetas salen de cuadros de videos en YouTube, del partido o de otro del mismo torneo; `probable` = armada con
menos imagen.

    python scripts/previa-racing.py
"""
import importlib.util
import json
import sys
from collections import Counter
from datetime import datetime, timedelta, timezone
from pathlib import Path

from dorsales_2001 import completar_dorsales

RAIZ = Path(__file__).resolve().parent.parent
DATOS = RAIZ / "scripts" / "datos"
SALIDA = RAIZ / "data" / "campanas" / "previa-racing.json"
KITS_JSON = RAIZ / "data" / "campanas" / "kits.json"
COLECCION = "previa-racing"
MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"]

SLUGS = {"espn-2635": "arsenal", "espn-4": "belgrano", "espn-9747": "atleticorafaela", "espn-2636": "olimpo",
         "espn-2741": "quilmes", "espn-6756": "godoycruz"}
EQUIPOS = {"Arsenal Sarandi": "Arsenal", "Belgrano (Córdoba)": "Belgrano", "Atletico Rafaela": "Atlético de Rafaela",
           "Estudiantes de La Plata": "Estudiantes", "Gimnasia La Plata": "Gimnasia", "Newell's Old Boys": "Newell's",
           "Vélez Sarsfield": "Vélez", "Godoy Cruz Antonio Tomba": "Godoy Cruz", "Racing Club": "Racing"}
ESTADIOS = {"Presidente Perón (Cilindro de Avellaneda)": "Cilindro de Avellaneda",
            "Alberto José Armando (La Bombonera)": "La Bombonera", "Estadio Libertadores de América": "Libertadores de América",
            "Monumental de Victoria (José Dellagiovanna)": "José Dellagiovanna",
            "Estadio Centenario Ciudad de Quilmes": "Centenario de Quilmes"}
ACENTOS = {"Rodriguez": "Rodríguez", "Fernandez": "Fernández", "Centurion": "Centurión", "Dominguez": "Domínguez",
           "Gomez": "Gómez", "Sebastian": "Sebastián", "Joaquin": "Joaquín", "Elias": "Elías", "Ivan": "Iván",
           "Adrian": "Adrián"}
# Casos en que ESPN no usa el apellido con el que se conoce al jugador (por id).
NOMBRES = {
    "106495": ("Mateo", "Diego Mateo", ["Alustiza"]),
    "154035": ("Scocco", "Ignacio Scocco", ["Nacho Scocco"]),
    "206682": ("Gómez", "Yeimar Gómez", []),
    "206679": ("García", "Rolando García", []),
    "161600": ("Fernández", "José Luis Fernández", []),
    "195663": ("Marchesín", "Agustín Marchesín", []),
}
# Apodos que valen como respuesta.
APODOS = {"154034": ["Chino Saja"], "33582": ["Príncipe Milito"], "83587": ["Demonio Hauche"],
          "117830": ["Pantera Bou"], "193851": ["Ricky Centurión"]}

# Número de fecha y frase de cada partido de 2014, en orden cronológico (la frase aparece recién al terminar).
F2014 = [
    (1, "Arranque con goleada en Florencio Varela: dos de Hauche y uno de Milito."),
    (2, "Triunfo contra el campeón de la Libertadores, con goles de Lollo y Castillón."),
    (3, "El golpe del torneo: Tigre ganó 4 a 0 en Victoria."),
    (4, "Milito, de penal y sobre el final."),
    (5, "El clásico fue para Independiente: 2 a 1 en Avellaneda."),
    (6, "Lanús lo dio vuelta en el Cilindro."),
    (8, "Scocco para Newell's y Bou para el empate."),
    (7, "La noche de Bou en la Bombonera: dos goles para darlo vuelta."),
    (9, "Goleada en Córdoba: dos de Bou y dos de Acuña."),
    (10, "Rafaela se lo llevó en el final."),
    (11, "Cuatro en La Plata: Milito, dos de Bou y Hauche."),
    (12, "Centurión y Bou para vencer a Vélez."),
    (13, "Empate en Bahía Blanca, con gol de Hauche."),
    (14, "Hauche sobre el final en el Bosque."),
    (15, "Bou a los 7 minutos alcanzó contra Banfield."),
    (16, "Bou en el final para ganar en Quilmes."),
    (17, "Un gol en contra de Funes Mori y Racing superó a River."),
    (18, "Tres en Arroyito: Gastón Díaz y dos de Milito."),
    (19, "Gol de Centurión y Racing campeón después de 13 años."),
]


def fecha_ar(iso):
    d = datetime.fromisoformat(iso.replace("Z", "+00:00")).astimezone(timezone(timedelta(hours=-3)))
    return f"{d.day:02d} de {MESES[d.month - 1]} de {d.year}"


def acentuar(texto):
    return " ".join(ACENTOS.get(w, w) for w in texto.split())


def jugador(j):
    pid = j["playerId"]
    if pid in NOMBRES:
        nombre, completo, extra = NOMBRES[pid]
    else:
        nombre, completo, extra = acentuar(j["name"]), acentuar(j["fullName"]), []
    j = dict(j, name=nombre, fullName=completo)
    j["accepted_answers"] = list(dict.fromkeys([nombre, completo] + extra + APODOS.get(pid, [])))
    return j


def sin_repetidos(xi):
    veces = Counter(j["name"] for j in xi)
    for j in xi:
        if veces[j["name"]] > 1:
            j["name"] = j["fullName"]
            j["accepted_answers"] = [a for a in j["accepted_answers"] if " " in a.strip()] or [j["fullName"]]


def tres_puntas(xi):
    """Tres delanteros juntos: los de los costados son extremos y los interiores van a los lados del cinco, como en el
    resto de los 4-3-3. Con «CF-L» y «CF-R» quedaban los tres amontonados en el medio y los nombres se pisaban."""
    puestos = {j["pos"] for j in xi}
    if not {"CF-L", "F", "CF-R"} <= puestos:
        return
    cambio = {"CF-L": "LF", "CF-R": "RF"}
    if "CM" in puestos and not puestos & {"LM", "RM"}:
        cambio |= {"CM-L": "LM", "CM-R": "RM"}
    for j in xi:
        j["pos"] = cambio.get(j["pos"], j["pos"])


def preparar(m, corta, zona, grupo, historia):
    m = json.loads(json.dumps(m))
    nombres = {}
    for side in ("home", "away"):
        slug = SLUGS.get(m[side + "Slug"], m[side + "Slug"])
        equipo = EQUIPOS.get(m[side], m[side])
        m[side], m[side + "Slug"] = equipo, slug
        m.pop(side + "Crest", None)  # todos salen de escudos/{slug}.png
        xi = [jugador(p) for p in m[side + "XI"]]
        subs = [jugador(p) for p in m.get(side + "Subs", [])]
        sin_repetidos(xi)
        if grupo == "2014":
            tres_puntas(xi)
        m[side + "XI"], m[side + "Subs"] = xi, subs
        for j in xi + subs:
            nombres[j["playerId"]] = (j["name"], equipo)
    goles = m["goalEvents"]
    for g in goles:
        nombre, equipo = nombres[g["playerId"]]
        g["team"] = equipo  # en contra: el autor queda en su equipo (ownGoal lo marca)
    m["scorers"] = [nombres[g["playerId"]][0] for g in goles]
    m["scorerTeams"] = [g["team"] for g in goles]
    m["score"] = f"{m['homeGoals']} — {m['awayGoals']}"
    assert len(goles) == m["homeGoals"] + m["awayGoals"], f"{m['id']}: goles {len(goles)} vs {m['score']}"
    assert len(m["homeXI"]) == 11 and len(m["awayXI"]) == 11, f"{m['id']}: once incompleto"
    m["qualityWarnings"] = []
    m["availability"] = {"formation": True, "scorers": True, "result": True}
    m["zone"] = zona
    m["stadium"] = ESTADIOS.get(m.get("stadium"), m.get("stadium"))
    m["previa"] = {"club": "racingclub", "grupo": grupo, "partido": m["id"], "corta": corta, "historia": historia}
    return m


def campana_2014():
    base = json.loads((DATOS / "racing-2014-base.json").read_text(encoding="utf-8"))["matches"]
    assert len(base) == 19
    base.sort(key=lambda m: m["dateISO"])
    out = []
    for (fecha, historia), m in zip(F2014, base):
        if m["id"] == "espn-399415":  # ESPN repite dos veces los goles de Rafaela
            vistos, goles = set(), []
            for g in m["goalEvents"]:
                if (g["playerId"], g["minute"]) not in vistos:
                    vistos.add((g["playerId"], g["minute"]))
                    goles.append(g)
            m["goalEvents"] = goles
            vistas, inc = set(), []
            for i in m["incidents"]:
                clave = (i["type"], i.get("minute"), tuple(i.get("playerIds", [])))
                if clave not in vistas:
                    vistas.add(clave)
                    inc.append(i)
            m["incidents"] = inc
        if m["id"] == "espn-399430":  # es.wikipedia y los cuadros (pista de atletismo): se jugó en el Kempes
            m["stadium"] = "Mario Alberto Kempes"
        m["date"] = fecha_ar(m["dateISO"])
        out.append(preparar(m, f"F{fecha}", f"Transición 2014 · Fecha {fecha}", "2014", historia))
    return out


def campana_2001():
    ruta = DATOS / "racing-2001-base.json"
    if not ruta.exists():
        return []
    base = json.loads(ruta.read_text(encoding="utf-8"))
    out = []
    for m in base["matches"]:
        out.append(preparar(m, f"F{m['fecha']}", f"Apertura 2001 · Fecha {m['fecha']}", "2001", m["historia"]))
    completar_dorsales(out)
    return out


def main():
    sys.path.insert(0, str(RAIZ / "scripts"))
    spec = importlib.util.spec_from_file_location("previa_racing_kits", RAIZ / "scripts" / "previa-racing-kits.py")
    kits_mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(kits_mod)

    c2001, c2014 = campana_2001(), campana_2014()
    matches = c2001 + c2014
    campanas = []
    if c2001:
        campanas.append({"slug": "2001", "club": "racingclub", "nombre": "Apertura 2001",
                         "kit": "racing-2001-celeste", "subtitulo": "El fin de 35 años", "cierre": "El Apertura que cortó 35 años sin títulos."})
    campanas.append({"slug": "2014", "club": "racingclub", "nombre": "Transición 2014",
                     "kit": "racing-2014-titular", "subtitulo": "El campeón de Cocca y Milito", "cierre": "El título del regreso de Milito."})
    coleccion = {
        "id": COLECCION, "title": "Las campañas de Racing", "version": 1, "year": 2014,
        "achievement": "Racing campeón",
        "description": "Reviví los campeonatos de Racing partido por partido: escribí el once de memoria y sumá con "
                       "el resultado y los goleadores.",
        "provenance": "Fichas públicas de ESPN y es.wikipedia, con las correcciones de scripts/previa-racing.py.",
        "previa": {
            "nombre": "Las campañas de Racing", "tipo": "campanas", "ruta": "/previa-racing.html",
            "portada": {"ribbon": "Racing campeón", "titulo": "Elegí una campaña"},
            "clubes": campanas, "cruces": [],
        },
        "matches": matches,
    }
    SALIDA.write_text(json.dumps(coleccion, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")

    kits = json.loads(KITS_JSON.read_text(encoding="utf-8"))
    kits_mod.aplicar(kits, matches)
    KITS_JSON.write_text(json.dumps(kits, ensure_ascii=False), encoding="utf-8")
    formatear = importlib.util.spec_from_file_location("formatear", RAIZ / "scripts" / "kits" / "formatear-kits.py")
    argv = sys.argv
    sys.argv = ["formatear-kits", str(KITS_JSON)]
    formatear.loader.exec_module(importlib.util.module_from_spec(formatear))
    sys.argv = argv
    print(f"{len(matches)} partidos -> {SALIDA.relative_to(RAIZ)}")


if __name__ == "__main__":
    main()
