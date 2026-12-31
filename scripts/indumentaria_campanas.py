"""Asigna los modelos de campo del Clausura 2007 y la Libertadores 2014 por partido."""

import csv
import json
from pathlib import Path
import re

import camisetas_2007
import camisetas_libertadores

DATOS = Path(__file__).parent / "datos"

# Mantener las referencias de la portada y las variantes de Lotto de la primera prueba.
CASLA = {
    "clausura-2007": {
        "inicial": "titular-2005-sin-walmart",
        "recuadro": "titular-2005",
        "titular": "titular-2007",
        "suplente": "suplente-2007",
        "santafe": "titular-2005-santafe",
    },
    "libertadores-2014": {
        "azul13": "alternativa-azul-2013",
        "blanca13": "alternativa-blanca-2013",
        "titular13": "titular-2013",
        "titular": "titular-2014",
        "portoalegre": "titular-2014-portoalegre",
        "suplente": "suplente-2014",
        "ida": "final-ida-2014",
        "vuelta": "final-vuelta-2014",
    },
}
ETIQUETAS = {
    "torreon": "Blanca de Torreón",
    "todablanca": "Con pantalón blanco",
    "caracas": "Blanca con medias blancas en Caracas",
    "portoalegre": "Con medias azules en Porto Alegre",
    "torreonceleste": "Mangas celestes en Torreón",
    "shortrojo": "Suplente con pantalón rojo",
    "montevideo": "Short y medias blancos",
    "rosario": "Con pantalón blanco",
    "plata": "Gris plata",
    "titular": "Titular",
    "suplente": "Suplente",
    "tricolor": "Tricolor",
    "blanca": "Blanca",
    "bastones": "Naranja y verde a bastones",
    "roja": "Roja",
    "pechera": "Celeste con pechera bordó",
    "final": "Blanca de la final",
    "inicial": "Debut sin publicidad",
    "santafe": "Lotto en Santa Fe",
    "recuadro": "Wal-Mart sobre fondo blanco",
    "azul13": "Azul de 2013",
    "blanca13": "Blanca de 2013",
    "titular13": "Titular de 2013",
    "ida": "Final en Asunción",
    "vuelta": "Final en el Nuevo Gasómetro",
}


def clave(torneo, equipo, variante):
    if equipo == "sanlorenzo":
        return "casla-lotto-" + CASLA[torneo][variante]
    return ("cl07-" if torneo == "clausura-2007" else "lib14-") + equipo + "-" + variante


def aplicar(kits, datos, fuentes):
    torneo = datos["id"]
    prendas = kits["kits"]
    referencias = json.loads((DATOS / "fuentes-camisetas.json").read_text(encoding="utf-8"))[torneo]
    modelos = camisetas_2007.modelos() if torneo == "clausura-2007" else camisetas_libertadores.modelos(prendas)
    nombres = {m[s + "Slug"]: m[s] for m in datos["matches"] for s in ("home", "away")}
    assert nombres.keys() == modelos.keys() == referencias.keys()
    titulares = {}
    for equipo, variantes in modelos.items():
        assert {"titular", "suplente"}.issubset(variantes), equipo
        assert referencias[equipo] and all(url.startswith("https://") for url in referencias[equipo])
        titulares[equipo] = clave(torneo, equipo, "titular")
        for tipo, k in variantes.items():
            cid = clave(torneo, equipo, tipo)
            prendas[cid] = {
                **k,
                "confeccion": True,
                "equipo": nombres[equipo],
                "temporada": str(datos["year"]),
                "nombre": ETIQUETAS[tipo],
                "fuente": referencias[equipo][1 if tipo == "vuelta" else 0]
                if equipo == "sanlorenzo" and tipo in ("ida", "vuelta")
                else "Referencias del club en scripts/datos/fuentes-camisetas.json",
            }
    with (DATOS / f"camisetas-{torneo}.csv").open(encoding="utf-8", newline="") as f:
        filas = list(csv.DictReader(f))
    por_id = {int(f["espn"]): f for f in filas}
    assert len(filas) == len(por_id) == len(fuentes)
    usos = {}
    for m, p in zip(datos["matches"], fuentes, strict=True):
        fila = por_id[p["espn"]]
        assert int(fila["fecha"]) == p["fecha"]
        usos[m["id"]] = lados = {}
        video = fila["youtube"]
        assert not video or re.fullmatch("[a-zA-Z0-9_-]{11}", video)
        for lado in ("local", "visitante"):
            equipo = fila[lado]
            assert equipo == p[lado]
            valor = fila["camiseta_" + lado]
            tipo = valor.removesuffix("?")
            assert tipo in modelos[equipo], (p["espn"], equipo, valor)
            cid = clave(torneo, equipo, tipo)
            visto = not valor.endswith("?")
            uso = lados[equipo] = {"kit": cid, "estado": "confirmado" if visto else "probable"}
            if equipo == "sanlorenzo":
                assert visto and (p["camiseta"] in cid or tipo in ("ida", "vuelta")), m["id"]
                uso["fuente"] = p["casla"]
            elif visto:
                assert video, m["id"]
                uso["fuente"] = "https://www.youtube.com/watch?v=" + video
    kits["campanas"][torneo] = {"porDefecto": titulares, "partidos": usos}
    for c in datos["previa"]["clubes"]:
        c["kit"] = titulares[c["slug"]]
    n = sum(u["estado"] == "confirmado" for par in usos.values() for u in par.values())
    print(torneo, n, "camisetas identificadas en partido,", 2 * len(usos) - n, "probables")
