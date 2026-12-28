"""Arma data/campanas/transicion-2014.json (los 190 partidos de la Transición 2014, para jugar con cualquiera de los 20
equipos) y le asigna las camisetas en data/campanas/kits.json -> campanas["transicion-2014"].

  - Partidos: scripts/datos/transicion-2014-base.json (ver `fuentes` y `formato` en el archivo).
  - Las frases de los 19 de Racing son las de scripts/previa-racing.py.
  - Camisetas: scripts/torneos-kits.py, con la que usó cada equipo en cada fecha.

Cada partido se guarda una sola vez; js/campanas-ui.js arma el de cada club (`previa.porClub`). Correr después de
scripts/previa-racing.py, que deja las camisetas en kits.json.

    python scripts/transicion-2014.py
"""
import importlib.util
import json
import sys
from collections import Counter
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / "data" / "campanas" / "transicion-2014.json"
KITS_JSON = RAIZ / "data" / "campanas" / "kits.json"
COLECCION = "transicion-2014"


def modulo(nombre, archivo):
    spec = importlib.util.spec_from_file_location(nombre, RAIZ / "scripts" / archivo)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def jugador(pid, plantel, pos, dorsal=None):
    j = plantel[pid]
    return {"playerId": pid, "n": int(dorsal) if dorsal else j["n"], "name": j["nombre"], "fullName": j["completo"],
            "accepted_answers": list(dict.fromkeys([j["nombre"], j["completo"]] + j.get("alias", []))), "pos": pos}


def sin_repetidos(xi):
    """Dos del mismo apellido en un once: van con nombre y apellido, y el apellido solo no alcanza."""
    veces = Counter(j["name"] for j in xi)
    for j in xi:
        if veces[j["name"]] > 1:
            j["accepted_answers"] = [a for a in j["accepted_answers"] if a != j["name"]]
            j["name"] = j["fullName"]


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


def partido(p, equipos, fecha_ar, historias):
    m = {"id": f"tr14-f{p['fecha']:02d}-{p['local']}-{p['visitante']}", "fecha": p["fecha"], "dateISO": p["dia"],
         "date": fecha_ar(p["dia"]), "stadium": p["cancha"],
         "source": f"https://www.espn.com/soccer/match/_/gameId/{p['espn']}"}
    lados = (("local", "home"), ("visitante", "away"))
    for i, (clave, side) in enumerate(lados):
        slug = p[clave]
        plantel = equipos[slug]["jugadores"]
        xi = [jugador(t[0], plantel, t[1], t[2] if len(t) > 2 else None)
              for t in (x.split(":") for x in p["onces"][clave].split())]
        assert len({j["playerId"] for j in xi}) == 11, m["id"]
        sin_repetidos(xi)
        tres_puntas(xi)
        assert len({j["name"] for j in xi}) == 11, (m["id"], "dos con el mismo nombre")
        m[side], m[side + "Slug"], m[side + "Goals"] = equipos[slug]["nombre"], slug, p["goles"][i]
        m[side + "XI"], m[side + "Subs"] = xi, []
    eventos, cuenta = [], [0, 0]
    for pid, minuto, *marcas in p["autores"]:
        i, side = next((i, s) for i, (c, s) in enumerate(lados) if pid in equipos[p[c]]["jugadores"]
                       and (pid in {j["playerId"] for j in m[s + "XI"]} or pid not in equipos[p[lados[1 - i][0]]]["jugadores"]))
        j = next((x for x in m[side + "XI"] + m[side + "Subs"] if x["playerId"] == pid), None)
        if not j:  # entró desde el banco
            j = jugador(pid, equipos[m[side + "Slug"]]["jugadores"], "SUB")
            if any(x["name"] == j["name"] for x in m[side + "XI"] + m[side + "Subs"]):
                j["name"] = j["fullName"]
            m[side + "Subs"].append(j)
        contra = "ec" in marcas
        cuenta[1 - i if contra else i] += 1
        eventos.append({"playerId": pid, "minute": minuto, "ownGoal": contra, "penalty": "pen" in marcas,
                        "team": m[side], "_n": j["name"]})
    assert cuenta == p["goles"], (m["id"], cuenta)
    m["scorers"], m["scorerTeams"] = [e.pop("_n") for e in eventos], [e["team"] for e in eventos]
    m["goalEvents"], m["incidents"], m["qualityWarnings"] = eventos, [], []
    m["score"] = f"{m['homeGoals']} — {m['awayGoals']}"
    m["availability"] = {"formation": True, "scorers": True, "result": True}
    m["zone"] = f"Transición 2014 · Fecha {p['fecha']}"
    m["previa"] = {"corta": f"F{p['fecha']}"}
    if "racingclub" in (p["local"], p["visitante"]):
        m["previa"]["historias"] = {"racingclub": historias[p["fecha"]]}
    return m


def main():
    sys.path.insert(0, str(RAIZ / "scripts"))
    base = json.loads((RAIZ / "scripts" / "datos" / "transicion-2014-base.json").read_text(encoding="utf-8"))
    equipos, racing = base["equipos"], modulo("previa_racing", "previa-racing.py")
    historias = dict(racing.F2014)
    matches = [partido(p, equipos, racing.fecha_ar, historias) for p in base["partidos"]]
    matches.sort(key=lambda m: (m["dateISO"], m["fecha"], m["id"]))
    assert len({m["id"] for m in matches}) == 190
    veces = Counter(s for m in matches for s in (m["homeSlug"], m["awaySlug"]))
    assert len(veces) == 20 and set(veces.values()) == {19}
    clubes = [{"slug": s, "club": s, "nombre": e["nombre"], "subtitulo": "Transición 2014",
               "cierre": f"{e['nombre']} terminó {e['puesto']}º, con {e['puntos']} puntos." if e["puesto"] > 1
               else "El título del regreso de Milito."}
              for s, e in sorted(equipos.items(), key=lambda x: x[1]["nombre"].replace("é", "e"))]
    coleccion = {
        "id": COLECCION, "title": "Transición 2014", "version": 1, "year": 2014, "achievement": "Transición 2014",
        "description": "Los 20 equipos, partido por partido. Escribí el once de memoria y sumá con el resultado y los "
                       "goleadores.",
        "provenance": base["fuentes"],
        "previa": {"nombre": "Transición 2014", "tipo": "campanas", "porClub": True, "ruta": "/transicion-2014.html",
                   "portada": {"ribbon": "Transición 2014", "titulo": "Elegí tu equipo"}, "clubes": clubes, "cruces": []},
        "matches": matches,
    }
    SALIDA.write_text(json.dumps(coleccion, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")

    kits = json.loads(KITS_JSON.read_text(encoding="utf-8"))
    modulo("torneos_kits", "torneos-kits.py").aplicar_2014(kits, matches)
    KITS_JSON.write_text(json.dumps(kits, ensure_ascii=False), encoding="utf-8")
    argv, sys.argv = sys.argv, ["formatear-kits", str(KITS_JSON)]
    modulo("formatear", "kits/formatear-kits.py")
    sys.argv = argv
    print(f"{len(matches)} partidos -> {SALIDA.relative_to(RAIZ)}")


if __name__ == "__main__":
    main()
