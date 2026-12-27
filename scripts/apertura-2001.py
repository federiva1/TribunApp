"""Arma data/campanas/apertura-2001.json (los partidos del Apertura 2001, para jugar con cualquiera de los 20 equipos)
y le asigna las camisetas en data/campanas/kits.json -> campanas["apertura-2001"].

  - Partidos: scripts/datos/apertura-2001-base.json. Los once salen de la nota de La Nación de cada partido (`fuente`);
    el fixture, los días y las canchas, de es.wikipedia (Anexo: Torneo Apertura 2001). Ver el campo `fuentes`.
  - Los 19 de Racing salen de scripts/datos/racing-2001-base.json, la misma fuente que previa-racing.
  - Camisetas: las de scripts/previa-racing-kits.py. Cada equipo va con la titular en todos los partidos;
    Independiente cambia de titular desde la fecha 7 y Lucchetti (Banfield) lleva otro buzo ante Boca.

Cada partido se guarda una sola vez; js/campanas-ui.js arma el de cada club (`previa.porClub`). Correr después de
scripts/previa-racing.py, que deja las camisetas en kits.json.

    python scripts/apertura-2001.py
"""
import importlib.util
import json
import re
import sys
import unicodedata
from collections import Counter
from datetime import datetime, timedelta, timezone
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
DATOS = RAIZ / "scripts" / "datos"
SALIDA = RAIZ / "data" / "campanas" / "apertura-2001.json"
KITS_JSON = RAIZ / "data" / "campanas" / "kits.json"
COLECCION = "apertura-2001"
MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"]
AR = timezone(timedelta(hours=-3))


def modulo(nombre, archivo):
    spec = importlib.util.spec_from_file_location(nombre, RAIZ / "scripts" / archivo)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def slugid(s):
    s = unicodedata.normalize("NFD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def codigos(lineas):
    """Puesto de cada titular según las líneas de la formación publicada, que se escribe de derecha a izquierda."""
    out = [["G"], {1: ["SW"], 2: ["CD-R", "CD-L"], 3: ["CD-R", "CD", "CD-L"], 4: ["RB", "CD-R", "CD-L", "LB"],
                   5: ["RWB", "CD-R", "CD", "CD-L", "LWB"]}[len(lineas[1])]]
    medios, atras = lineas[2:-1], len(lineas[1])
    for i, linea in enumerate(medios):
        n, arriba = len(linea), i > 0
        if n == 1:
            out.append(["AM"] if arriba else ["DM"])
        elif n == 2:
            out.append(["AM-R", "AM-L"] if arriba else ["CM-R", "CM-L"])
        elif n == 3:
            out.append(["AM-R", "AM", "AM-L"] if arriba else ["RM", "CM", "LM"] if atras == 3 else ["CM-R", "CM", "CM-L"])
        elif n == 4:
            out.append(["RM", "CM-R", "CM-L", "LM"])
        else:
            out.append(["RM", "CM-R", "CM", "CM-L", "LM"])
    out.append({1: ["CF"], 2: ["CF-R", "CF-L"], 3: ["RF", "CF", "LF"], 4: ["RW", "CF-R", "CF-L", "LW"]}[len(lineas[-1])])
    return out


def jugador(slug, clave, plantel, pos):
    j = plantel[clave]
    nombre, completo = j["nombre"], clave   # la clave del plantel es el nombre completo, si se sabe
    return {"playerId": f"{slug}-{slugid(clave)}", "n": j.get("n"), "name": nombre, "fullName": completo,
            "accepted_answers": list(dict.fromkeys([nombre, completo] + j.get("alias", []))), "pos": pos}


def sin_repetidos(xi):
    """Dos del mismo apellido en un once: van con nombre y apellido, y el apellido solo no alcanza."""
    veces = Counter(j["name"] for j in xi)
    for j in xi:
        if veces[j["name"]] > 1 and j["fullName"] != j["name"]:
            j["accepted_answers"] = [a for a in j["accepted_answers"] if a != j["name"]]
            j["name"] = j["fullName"]


def once(slug, texto, plantel):
    lineas = [[c.strip() for c in l.split(",")] for l in texto.split(";")]
    xi = [jugador(slug, c, plantel, p) for fila, ps in zip(lineas, codigos(lineas)) for c, p in zip(fila, ps)]
    assert len(xi) == 11 and len({j["playerId"] for j in xi}) == 11, (slug, texto)
    sin_repetidos(xi)
    assert len({j["name"] for j in xi}) == 11, (slug, "dos con el mismo nombre", texto)
    return xi


# de dónde sale el once: el número de la nota de La Nación, o uno de estos dos sitios
FUENTES = {"estadisticasderiverplate": "https://estadisticasderiverplate.blogspot.com/",
           "pasiongranate": "https://pasiongranate.com.ar/temporada-2001-02/"}


def partido(p, equipos):
    dt = datetime.fromisoformat(f"{p['dia']}T{p['hora']}").replace(tzinfo=AR)
    m = {"id": f"ap01-f{p['fecha']:02d}-{p['local']}-{p['visitante']}", "fecha": p["fecha"],
         "dateISO": dt.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%MZ"),
         "date": f"{dt.day:02d} de {MESES[dt.month - 1]} de {dt.year}", "stadium": p["cancha"],
         "source": FUENTES.get(p["fuente"]) or f"https://www.lanacion.com.ar/deportes/futbol/-nid{p['fuente']}/"}
    lado = {"L": "home", "V": "away"}
    for clave, side, goles in (("local", "home", p["goles"][0]), ("visitante", "away", p["goles"][1])):
        slug = p[clave]
        m[side], m[side + "Slug"], m[side + "Goals"] = equipos[slug]["nombre"], slug, goles
        m[side + "XI"], m[side + "Subs"] = once(slug, p["onces"][clave], equipos[slug]["jugadores"]), []
    eventos = []
    for autor in p.get("autores") or []:
        que, clave, minuto = autor[0], autor[1], autor[2]
        side, marcas = lado[que], autor[3:]
        slug = m[side + "Slug"]
        j = next((x for x in m[side + "XI"] + m[side + "Subs"] if x["playerId"] == f"{slug}-{slugid(clave)}"), None)
        if not j:  # entró desde el banco
            j = jugador(slug, clave, equipos[slug]["jugadores"], "SUB")
            m[side + "Subs"].append(j)
        eventos.append({"playerId": j["playerId"], "minute": minuto, "ownGoal": "ec" in marcas, "penalty": "pen" in marcas,
                        "team": m[side], "_n": j["name"]})
    return m, eventos


def cerrar(m, eventos, historias):
    """Goleadores: solo si están los de todos los goles; si no, el partido se juega sin esa ronda."""
    total = m["homeGoals"] + m["awayGoals"]
    completos = len(eventos) == total
    if completos:
        local = sum((e["team"] == m["home"]) != e["ownGoal"] for e in eventos)
        assert local == m["homeGoals"], (m["id"], "los goles no dan", m["homeGoals"], m["awayGoals"])
    eventos = eventos if completos else []
    m["scorers"], m["scorerTeams"] = [e.pop("_n") for e in eventos], [e["team"] for e in eventos]
    m["goalEvents"], m["incidents"], m["qualityWarnings"] = eventos, [], []
    m["score"] = f"{m['homeGoals']} — {m['awayGoals']}"
    m["availability"] = {"formation": True, "scorers": completos, "result": True}
    m["zone"] = f"Apertura 2001 · Fecha {m['fecha']}"
    m["previa"] = {"corta": f"F{m['fecha']}", **({"historias": historias} if historias else {})}
    return m


def de_racing(kits_racing, equipos):
    """Los de Racing, tal como los arma scripts/previa-racing.py, con el nombre corto de cada equipo."""
    out = []
    for m in kits_racing.campana_2001():
        historia = m["previa"]["historia"]
        corto = {m[s]: equipos[m[s + "Slug"]]["nombre"] for s in ("home", "away")}
        eventos = [dict(g, _n=n, team=corto[g["team"]]) for g, n in zip(m["goalEvents"], m["scorers"])]
        m = {k: v for k, v in m.items() if k not in ("historia", "retrievedAt")}
        m["id"] = f"ap01-f{m['fecha']:02d}-{m['homeSlug']}-{m['awaySlug']}"
        m["home"], m["away"] = corto[m["home"]], corto[m["away"]]
        out.append(cerrar(m, eventos, {"racingclub": historia}))
    return out


def main():
    sys.path.insert(0, str(RAIZ / "scripts"))
    base = json.loads((DATOS / "apertura-2001-base.json").read_text(encoding="utf-8"))
    equipos = base["equipos"]
    matches = [cerrar(*partido(p, equipos), None) for p in base["partidos"]] + de_racing(modulo("previa_racing", "previa-racing.py"), equipos)
    matches.sort(key=lambda m: (m["dateISO"], m["fecha"], m["id"]))
    assert len({m["id"] for m in matches}) == len(matches)
    clubes = []
    for slug, e in sorted(equipos.items(), key=lambda x: slugid(x[1]["nombre"])):
        puesto, puntos = e["puesto"], e["puntos"]
        cuantos = sum(slug in (m["homeSlug"], m["awaySlug"]) for m in matches)
        clubes.append({"slug": slug, "club": slug, "nombre": e["nombre"], "subtitulo": "Apertura 2001",
                       "cierre": f"{e['nombre']} terminó {puesto}º, con {puntos} puntos." if puesto > 1
                       else "El Apertura que cortó 35 años sin títulos."})
        assert cuantos, slug
    coleccion = {
        "id": COLECCION, "title": "Apertura 2001", "version": 1, "year": 2001, "achievement": "Apertura 2001",
        "description": "Los 20 equipos, partido por partido. Escribí el once de memoria y sumá con el resultado y los "
                       "goleadores.",
        "provenance": base["fuentes"],
        "previa": {"nombre": "Apertura 2001", "tipo": "campanas", "porClub": True, "ruta": "/apertura-2001.html",
                   "portada": {"ribbon": "Apertura 2001", "titulo": "Elegí tu equipo"}, "clubes": clubes, "cruces": []},
        "matches": matches,
    }
    SALIDA.write_text(json.dumps(coleccion, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")

    kits = json.loads(KITS_JSON.read_text(encoding="utf-8"))
    camisetas = modulo("previa_racing_kits", "previa-racing-kits.py")
    por_partido = camisetas.POR_PARTIDO_2001
    ropa = {"racingclub": "racing-2001-celeste"}
    for m in modulo("previa_racing", "previa-racing.py").campana_2001():
        rival = m["awaySlug"] if m["homeSlug"] == "racingclub" else m["homeSlug"]
        ropa[rival] = por_partido[m["id"]][1]
    assert set(ropa) == set(equipos) and all(k in kits["kits"] for k in ropa.values())
    # Desde la fecha 7 Independiente cambió de camiseta. Ante Boca, el arquero de Banfield jugó con otro buzo.
    partidos = {}
    for m in matches:
        lados = (m["homeSlug"], m["awaySlug"])
        if "independiente" in lados and m["fecha"] >= 7:
            partidos.setdefault(m["id"], {})["independiente"] = {"kit": "independiente-2001-estrellas", "estado": "confirmado", "fuente": camisetas.V01}
        if set(lados) == {"banfield", "bocajuniors"}:
            partidos.setdefault(m["id"], {})["banfield"] = {"kit": ropa["banfield"], "estado": "confirmado", "fuente": camisetas.V01,
                                                            "arquero": camisetas.arquero_suelto(camisetas.LAUCHA_2001, "banfield", ropa["banfield"])}
    kits["campanas"][COLECCION] = {"porDefecto": ropa, "partidos": partidos}
    KITS_JSON.write_text(json.dumps(kits, ensure_ascii=False), encoding="utf-8")
    argv, sys.argv = sys.argv, ["formatear-kits", str(KITS_JSON)]
    modulo("formatear", "kits/formatear-kits.py")
    sys.argv = argv
    con = sum(m["availability"]["scorers"] for m in matches)
    print(f"{len(matches)} partidos ({con} con goleadores) -> {SALIDA.relative_to(RAIZ)}")


if __name__ == "__main__":
    main()
