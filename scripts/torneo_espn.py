"""Ficha común para los torneos con planteles y onces de ESPN."""
from collections import Counter


def jugador(pid, plantel, pos, dorsal=None):
    j = plantel[pid]
    numero = j["n"] if dorsal is None else int(dorsal)
    return {"playerId": pid, "n": numero, "name": j["nombre"], "fullName": j["completo"],
            "accepted_answers": list(dict.fromkeys([j["nombre"], j["completo"]] + j.get("alias", []))), "pos": pos}


def sin_repetidos(xi):
    """Dos del mismo apellido en un once: van con nombre y apellido, y el apellido solo no alcanza."""
    veces = Counter(j["name"] for j in xi)
    for j in xi:
        if veces[j["name"]] > 1:
            j["accepted_answers"] = [a for a in j["accepted_answers"] if a != j["name"]]
            j["name"] = j["fullName"]


def ficha(p, equipos, racing, prefijo, titulo):
    m = {"id": f"{prefijo}-f{p['fecha']:02d}-{p['local']}-{p['visitante']}", "fecha": p["fecha"], "dateISO": p["dia"],
         "date": racing.fecha_ar(p["dia"]), "stadium": p["cancha"],
         "source": f"https://www.espn.com/soccer/match/_/gameId/{p['espn']}"}
    lados = (("local", "home"), ("visitante", "away"))
    for i, (clave, side) in enumerate(lados):
        slug = p[clave]
        plantel = equipos[slug]["jugadores"]
        xi = [jugador(t[0], plantel, t[1], t[2] if len(t) > 2 else None)
              for t in (x.split(":") for x in p["onces"][clave].split())]
        assert len({j["playerId"] for j in xi}) == 11, m["id"]
        sin_repetidos(xi)
        racing.tres_puntas(xi)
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
    # Un jugador puede cambiar de número entre fechas. Dentro de un equipo y
    # partido, cada dorsal debe identificar a un único jugador.
    for _, side in lados:
        usados = {}
        for j in m[side + "XI"] + m[side + "Subs"]:
            n = j["n"]
            if type(n) is not int or not 1 <= n <= 99:
                raise ValueError(f"{m['id']} · {m[side]} · dorsal inválido de {j['fullName']} ({n})")
            if n in usados:
                raise ValueError(f"{m['id']} · {m[side]} · dorsal {n} repetido en {usados[n]} y {j['fullName']}")
            usados[n] = j["fullName"]
    m["scorers"], m["scorerTeams"] = [e.pop("_n") for e in eventos], [e["team"] for e in eventos]
    m["goalEvents"], m["incidents"], m["qualityWarnings"] = eventos, [], []
    m["score"] = f"{m['homeGoals']} — {m['awayGoals']}"
    m["availability"] = {"formation": True, "scorers": True, "result": True}
    m["zone"] = f"{titulo} · Fecha {p['fecha']}"
    m["previa"] = {"corta": f"F{p['fecha']}"}
    return m
