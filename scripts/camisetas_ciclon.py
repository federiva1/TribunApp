"""San Lorenzo. Modelos según las fichas de Estadísticas CASLA y variantes de partido."""

from copy import deepcopy

from indumentaria import BLANCO as B, cuello, emblema_copa, letras, listas, marca, modelo, pano, vivo

AZUL, ROJO = "#15244b", "#ca1930"


def clausura(tipo):
    # Lotto 2005, sin el RCA del año anterior. El recuadro de Walmart aparece en la F3.
    anterior = tipo in ("inicial", "santafe", "recuadro")
    blanca = tipo == "suplente"
    azul = "#21478c" if anterior else AZUL
    k = modelo(
        "sanlorenzo",
        B if blanca else azul,
        AZUL if blanca else B,
        AZUL,
        escudo=(32, 18 if anterior else 20, 7.7),
        cuello=cuello(
            ROJO if anterior or blanca else AZUL, "redondo" if anterior or blanca else "v", ancho=1.6, hondo=9.4
        ),
        marca=marca(
            "lotto-etiqueta",
            azul,
            32,
            13.8,
            pecho=not anterior,
            tam=0.72,
            mangas=True,
            mangasFondo=ROJO,
            colorMangas=B,
            mangasEn=[8.9, 17, 0.72],
        ),
    )
    if anterior:
        k["dibujo"] = listas((ROJO, 3.8), (azul, 9.3), (ROJO, 8), (azul, 9.3))
        k["piezas"] += [
            pano("M11,6 L25,4 26,7 14,10 22,42 27,50 H12Z", azul, True),
            vivo("M26,6 L14,9 Q19,40 27,50 M14,9 L4,22", B, 0.4, True),
        ]
        k["puños"] = {"color": B, "grosor": 0.055}
        k["textos"] += [
            letras("lotto", B, 8.3, 6.2, 1.8, x, giro=a, estilo="italic") for x, a in [(18.9, -14), (45.1, 14)]
        ]
        if tipo == "santafe":
            k["piezas"].append(pano("M19,24 H45 V30 H19Z", "#121928"))
            k["piezas"].append(pano("M20,26 l3,-2 3,2 -3,2 Z", ROJO))
            k["piezas"].append(vivo("M20.8,26.5 l1.8,-1 1.9,1 -1.9,1Z", B, 0.38))
            k["textos"].append(letras("lotto", B, 28.5, 14, 4, x=34.5, estilo="italic"))
        if tipo == "recuadro":
            k["piezas"].append(pano("M16.9,23.6 H47.1 V30 H16.9Z", B))
            k["textos"].append(letras("WAL★MART", azul, 28.6, 27, 4.8))
    elif blanca:
        k["piezas"] += [
            pano("M19,5 H22.6 V52 H19Z", ROJO),
            pano("M22.6,5 H26 V52 H22.6Z", AZUL),
            vivo("M25,5 Q15,13 16,29 L16,50 M13,7 Q13,12 10,18", AZUL, 0.35, True),
        ]
        k["textos"].append(letras("WAL★MART", AZUL, 30.8, 26.8, 5.2, contorno=B, contornoAncho=0.4))
    else:
        k["dibujo"] = listas(
            (ROJO, 3.5), (AZUL, 4.8), (ROJO, 4.7), (AZUL, 4.5), (ROJO, 4.8), (AZUL, 4.5), (ROJO, 4.7), (AZUL, 4.8)
        )
        k["piezas"] += [
            pano("M12,7 L25,4 26,14 21,18 14,10Z", ROJO, True),
            pano("M13,9 L22,15 V22 L14,26Z", AZUL, True),
            vivo("M14,8 L22,15 M14,26 L22,22 M19,50 L22,36 23,50", B, 0.45, True),
            pano("M29.5,9 H34.5 L32,12.7Z", B),
        ]
        k["textos"].append(letras("WAL★MART", B, 30.2, 28, 5.4))
    if not blanca:
        k["mediasFranjas"] = dict(colores=[ROJO, AZUL], n=8, desde=1, alto=1.95, paso=0.12)
    else:
        k["mediasFranjas"] = dict(color=ROJO, n=3, desde=1, alto=1.2, paso=1.5)
    return k


def copa(prendas, tipo):
    blanca = tipo in ("blanca13", "suplente")
    k = deepcopy(prendas["sanlorenzo-2014" + ("-blanca" if blanca else "")])
    for campo in ("nombre", "equipo", "temporada", "fuente", "arquero"):
        k.pop(campo, None)
    if tipo in ("vuelta", "suplente"):
        # Buzo gris de Torrico, visto en Belo Horizonte y en la definición.
        k["arquero"] = deepcopy(prendas["sanlorenzo-2014"]["arquero"])
    if tipo in ("azul13", "titular13", "blanca13"):
        # Aro dorado del campeón del Inicial. Dos líneas en la azul, pechera en la blanca.
        k.update(
            camiseta=B if blanca else AZUL,
            mangas=AZUL,
            corte="raglan",
            escudo={"img": "escudos/sanlorenzo.png", "ancho": 8.6, "x": 41.5, "y": 17.7},
            cuello=cuello(AZUL if blanca else ROJO, hondo=9.9, suave=True),
            piezas=k["piezas"][-6:],
            short=B,
            medias=B,
        )
        k["puños"] = dict(color=ROJO if tipo != "titular13" else AZUL, grosor=0.16)
        for old in ("laterales", "ruedo", "dibujo", "mediasFranjas"):
            k.pop(old, None)
        if blanca:
            k["piezas"][:0] = [pano("M14,13 H50 V17 H14Z", ROJO, trama=True), pano("M14,17 H50 V20.8 H14Z", AZUL)]
        elif tipo == "azul13":
            k["piezas"].insert(0, pano("M18,5 h1.5 V52 H18Z M20.6,5 h1.3 V52 h-1.3Z", ROJO))
        else:
            k["dibujo"] = listas((ROJO, 1), (AZUL, 1), (ROJO, 1), (AZUL, 1), (ROJO, 1), (AZUL, 1))
        k["piezas"].append(
            vivo("M37,13.3 C36.5,10.7 46.4,10.7 46,13.3 C45.7,15 37.2,15 37,13.3", "#e6be69", 0.77)
        )
    else:
        k["ruedo"] = ROJO
        if not blanca:
            # El renderer agrega el primer bastón al final de la lista.
            k["dibujo"] = listas(
                (AZUL, 1.1),
                (ROJO, 0.4),
                (AZUL, 0.75),
                (ROJO, 1),
                (AZUL, 1.15),
                (ROJO, 1.75),
                (AZUL, 1.15),
                (ROJO, 1),
                (AZUL, 0.75),
                (ROJO, 0.4),
            )
    # La placa va arriba del rombo, en el brazo derecho del jugador.
    # En la Copa se usó el monograma circular blanco sin el escudo a bastones.
    k.pop("escudo", None)
    k["piezas"] += [
        pano("M37.65,17.8 a3.85,3.85 0 1,0 7.7,0 a3.85,3.85 0 1,0 -7.7,0Z", AZUL, borde=B, grosor=0.42),
        vivo(
            "M39.55,15.4 C37.9,16.1 37.9,19.55 39.55,20.2 M39.5,19.65 V16 Q39.5,15 40,15 Q40.5,15 40.5,16 V20.65 M39.6,17.55 H40.5 M41.95,16 V15.25 Q41.95,14.7 41.4,14.7 Q40.9,14.7 40.9,15.4 V17.05 Q40.9,17.45 41.4,17.6 Q41.9,17.75 41.9,18.2 V20.3 Q41.9,20.85 41.4,20.85 Q40.9,20.85 40.9,20.3 V19.3 M42.45,15 V20.5 L43.3,20.3 M43.35,19.5 V15.45 Q44.7,16.15 44.45,18.7 M43.4,17.7 H44.4",
            B,
            0.34,
        ),
    ]
    if tipo == "suplente":
        k.update(short=AZUL, medias=AZUL)
        k.pop("mediasFranjas", None)
    if tipo in ("titular13", "blanca13", "azul13"):
        k["piezas"] = [p for p in k["piezas"] if not p["d"].startswith(("M17.01,", "M45.62,"))]
    k["marca"]["mangasEn"] = [7.3, 18.9, 0.65]
    for t in k["textos"]:
        if t["t"] == "despegar" and t["x"] < 32:
            t.update(x=16.8, y=10.4, ancho=6.5, giro=-21)
    emblema_copa(k, 11.3, 14.1, 0.94)
    if tipo == "portoalegre":
        k["medias"] = AZUL
        k.pop("mediasFranjas", None)
    if tipo == "ida":
        k.update(short=AZUL, medias=AZUL)
        k.pop("mediasFranjas", None)
    if tipo in ("ida", "vuelta"):
        # Las fotos de la 20 de Ortigoza y la 6 de Gentiletti muestran leyendas diferentes.
        ida = tipo == "ida"
        casa, visita = (30.2, 33.8)
        nac, ciclon = (casa, visita) if ida else (visita, casa)
        tinta = "#fff1d6"
        for x, color in ((nac, B), (ciclon, ROJO)):
            k["piezas"].append(
                pano(
                    f"M{x - 1.1},16.7 h2.2 q0,1.9 -1.1,2.5 q-1.1,-.6 -1.1,-2.5Z", color, borde=tinta, grosor=0.13
                )
            )
        k["piezas"] += [
            pano(f"M{nac - 1},16.8 h1.9 l-1.7,1.1Z", ROJO),
            pano(f"M{nac + 1},17.05 l-1.7,1.45 .7,.62 .82,-.95Z", "#284ea7"),
            vivo(f"M{ciclon - 0.64},16.9 v1.4 M{ciclon},16.9 v2 M{ciclon + 0.64},16.9 v1.4", AZUL, 0.32),
            pano(f"M{ciclon - 0.45},17.7 a.45,.45 0 1,0 .9,0 a.45,.45 0 1,0 -.9,0Z", tinta),
            pano("M46.1,39 h1.4 v1.4 h-1.4Z", tinta),
            pano("M46.35,39.7 l.45,-.37 .45,.37 -.45,.37Z", ROJO),
        ]
        k["textos"] += [
            letras("COPA BRIDGESTONE LIBERTADORES", tinta, 16.15, 10.6, 0.81, letra="serif"),
            letras("VS", tinta, 18.15, 0.92, 0.57),
            letras("FINAL IDA" if ida else "FINAL VUELTA", tinta, 20.2, 5.15, 0.81, letra="serif"),
            letras(("06" if ida else "13") + " DE AGOSTO DE 2014", tinta, 21.2, 8.45, 0.85, letra="serif"),
        ]
    return k
