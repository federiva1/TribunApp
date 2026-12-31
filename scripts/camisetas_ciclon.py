"""Camisetas del Ciclón. Modelos y fechas según las fichas de Estadísticas CASLA.
Los colores de pantalón y medias son orientativos. Sin buzo documentado se usa el neutro.
"""
from copy import deepcopy

AZUL, ROJO, BLANCO = "#192751", "#c41b31", "#ffffff"


def clausura(modelo, fecha):
    blanca = modelo == "lotto-suplente-2007"
    anterior = modelo == "lotto-titular-2005"
    kit = {
        "camiseta": BLANCO if blanca else AZUL, "mangasLisas": True,
        "cuello": {"tipo": "redondo" if blanca or anterior else "v", "color": ROJO if blanca or anterior else AZUL},
        "marca": {"tipo": "lotto-etiqueta", "x": 32, "y": 13, "tam": .74, "color": AZUL,
                  "pecho": not anterior, "mangas": True, "mangasFondo": ROJO, "colorMangas": BLANCO},
        "escudo": {"img": "escudos/sanlorenzo.png", "ancho": 7, "y": 17 if anterior else 19.5},
        "short": AZUL, "medias": AZUL, "piezas": [], "textos": [],
    }
    if blanca:
        kit["piezas"] = [{"d": "M19,5 h3.6 V52 H19Z", "color": ROJO},
                         {"d": "M22.6,5 h3 V52 h-3Z", "color": AZUL},
                         {"d": "M21,6 Q14,12 16,48", "borde": AZUL, "grosor": .35, "espejo": True}]
    elif anterior:
        kit["dibujo"] = {"tipo": "bastones", "color": ROJO, "n": 7}
        kit["piezas"] = [{"d": "M24,5 L14,9 18,24 27,50", "borde": BLANCO, "grosor": .38, "espejo": True}]
        kit["textos"] = [{"t": "lotto", "d": "lotto", "x": x, "y": 10, "giro": a, "color": BLANCO, "ancho": 6}
                         for x, a in [(17, -21), (47, 21)]]
    else:
        kit["dibujo"] = {"tipo": "bastones", "color": ROJO, "n": 7}
        kit["piezas"] = [
            {"d": "M11,6 L23,4 28,12 22,14 14,9Z", "color": ROJO, "espejo": True},
            {"d": "M14,7 L24,15 M14,24 L23,20 M20,50 L23,35 24,50", "borde": BLANCO,
             "grosor": .48, "espejo": True},
            {"d": "M29,7 H35 L32,11Z", "color": BLANCO},
        ]
    if fecha >= 3:
        kit["textos"].append({"t": "WAL★MART", "color": AZUL if blanca else BLANCO,
                              "y": 29.7, "ancho": 25, "gordo": True, "tam": 4.7})
    return kit


def libertadores(prendas, modelo):
    # Partir de las piezas de Lotto compartidas, sin cambiar los originales de la Transición.
    blanca = "blanca" in modelo or modelo == "lotto-suplente-2014"
    kit = deepcopy(prendas["sanlorenzo-2014" + ("-blanca" if blanca else "")])
    kit.pop("arquero", None)
    if modelo.endswith("2013"):
        kit["escudo"] = {"img": "escudos/sanlorenzo.png", "lugar": "izquierda", "ancho": 8.5, "y": 17.4}
        kit["piezas"] = kit["piezas"][-6:]
        kit["puños"] = {"color": ROJO, "grosor": .14}
        if blanca:
            kit["piezas"][:0] = [{"d": "M13,13 H51 V17 H13Z", "color": ROJO},
                                 {"d": "M13,17 H51 V21 H13Z", "color": AZUL}]
            kit["cuello"]["color"] = AZUL
        elif "azul" in modelo:
            kit.pop("dibujo")
            kit["piezas"].insert(0, {"d": "M19,6 h1.6 V52 H19Z M22,6 h1 V52 H22Z", "color": ROJO})
        else:
            kit["dibujo"] = {"tipo": "bastones", "color": ROJO, "n": 7}
    return kit


def aplicar(kits, datos, fuentes):
    prendas = kits["kits"]
    copa = datos["year"] == 2014
    titular = "casla-lotto-titular-" + str(datos["year"])
    usos = {}
    for m, p in zip(datos["matches"], fuentes, strict=True):
        if "casla" not in p:
            continue
        modelo = p["camiseta"]
        clave = "casla-" + modelo
        if not copa and p["fecha"] < 3:
            clave += "-sin-walmart"
        prenda = libertadores(prendas, modelo) if copa else clausura(modelo, p["fecha"])
        prenda.update(equipo="San Lorenzo", temporada=str(datos["year"]), nombre=modelo.replace("-", " ").capitalize(),
                      fuente=f"https://estadisticascasla.com/camiseta/{modelo}/")
        prendas[clave] = prenda
        usos[m["id"]] = {"sanlorenzo": {"kit": clave, "estado": "aproximado", "fuente": p["casla"]}}
    assert len(usos) == (14 if copa else 19) and titular in prendas
    kits["campanas"][datos["id"]] = {"porDefecto": {"sanlorenzo": titular}, "partidos": usos}
    next(c for c in datos["previa"]["clubes"] if c["slug"] == "sanlorenzo")["kit"] = titular
