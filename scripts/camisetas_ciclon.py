"""San Lorenzo. Modelos según las fichas de Estadísticas CASLA y variantes de partido."""

from copy import deepcopy

from indumentaria import BLANCO as B, cuello, emblema_copa, estrellas, letras, listas, marca, modelo, pano, vivo

AZUL, ROJO = "#15244b", "#ca1930"


def monograma(x, y, invertido=False):
    # Las letras siguen la curva del aro, igual en la blanca de 2007 y la Lotto de Copa.
    fondo, tinta = (B, AZUL) if invertido else (AZUL, B)
    return [
        pano(f"M{x - 3.9},{y} a3.9,3.9 0 1,0 7.8,0 a3.9,3.9 0 1,0 -7.8,0Z", fondo, borde=tinta, grosor=0.37),
        vivo(f"M{x - 3.48},{y} a3.48,3.48 0 1,0 6.96,0 a3.48,3.48 0 1,0 -6.96,0Z", tinta, 0.16),
        vivo(
            f"M{x},{y} m-2.13,-2.06 c-1.42,.8 -1.42,3.32 0,4.12 m.28,-.15 v-3.65 q0,-.94 .43,-.94 q.44,0 .44,.94 v4.49 m-.83,-2.91 h.83 "
            f"M{x},{y} m.39,-1.71 v-.78 q0,-.49 -.46,-.49 q-.47,0 -.47,.49 v1.82 q0,.45 .47,.57 q.46,.11 .46,.57 v2.02 q0,.49 -.46,.49 q-.47,0 -.47,-.49 v-.94 "
            f"M{x},{y} m.9,-2.65 v5.25 l.84,-.35 m.06,-.47 v-4.07 q1.43,.75 1.01,3.41 m-1.01,-1.16 h1.12",
            tinta,
            0.33,
        ),
    ]


def walmart(k, color, y, borde=None):
    # La estrella entre las palabras es más chica que una mayúscula.
    filete = dict(contorno=borde, contornoAncho=0.48) if borde else {}
    k["textos"] += [
        letras("WAL", color, y, 10.7, 5.1, 23.85, **filete),
        letras("MART", color, y, 13.7, 5.1, 38.95, **filete),
    ]
    k["piezas"].append(estrellas(30.7, y - 1.75, 1, color, r=1.42))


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
        k["dibujo"] = listas((azul, 1), (ROJO, 0.52))
        k["piezas"] += [
            pano("M13.5,9 L21.2,7 21.2,38 13.5,17Z", ROJO, True),
            pano("M11,6 L25,4 26,7 13.8,10 Q19,40 27,50 H12Z", azul, True),
            vivo("M26,6.8 L13.8,10 Q19,40 27,50 M13.8,10 L4,22", B, 0.4, True),
        ]
        k["piezas"].append(pano("M15.2,8.15 l.64,-.64 .68,.42 -.65,.72Z", B, True))
        k["textos"] += [
            letras("lotto", B, 8.02, 4.88, 1.8, x, giro=a, estilo="italic")
            for x, a in [(19.14, -14), (44.86, 14)]
        ]
        if tipo == "santafe":
            k["piezas"].append(pano("M19,24 H45 V30 H19Z", "#121928"))
            k["piezas"].append(pano("M20,26 l3,-2 3,2 -3,2 Z", ROJO))
            k["piezas"].append(vivo("M20.8,26.5 l1.8,-1 1.9,1 -1.9,1Z", B, 0.38))
            k["textos"].append(letras("lotto", B, 28.5, 14, 4, x=34.5, estilo="italic"))
        if tipo == "recuadro":
            k["piezas"].append(pano("M16.9,23.6 H47.1 V30 H16.9Z", B))
            walmart(k, azul, 28.65)
    elif blanca:
        k["piezas"] += [
            pano("M19,5 H22.6 V52 H19Z", ROJO),
            pano("M22.6,5 H26 V52 H22.6Z", AZUL),
            vivo("M25,5 Q15,13 16,29 L16,50 M13,7 Q13,12 10,18", AZUL, 0.35, True),
        ]
        k.pop("escudo")
        k["piezas"] += monograma(32, 20, True)
        walmart(k, AZUL, 30.6, B)
    else:
        k["dibujo"] = listas(
            (ROJO, 3.5), (AZUL, 4.8), (ROJO, 4.7), (AZUL, 4.5), (ROJO, 4.8), (AZUL, 4.5), (ROJO, 4.7), (AZUL, 4.8)
        )
        k["piezas"] += [
            pano("M12,7 L25,4 26,14 21,18 14,10Z", ROJO, True),
            pano("M13,9 L22,15 V22 L14,26Z", AZUL, True),
            pano("M17.8,50 Q20,46 21.6,35 L23.2,50Z", ROJO, True),
            vivo("M14,7.2 L22,14.8 M14,26 L22,22 M17.8,50 Q20,46 21.6,35 L23.2,50", B, 0.46, True),
            pano("M29.5,9 H34.5 L32,12.7Z", B),
        ]
        walmart(k, B, 30.5)
    k["shortMarca"] = marca("lotto", B, 43, 56.8, fondo=ROJO, tam=0.63)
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
            k["piezas"][:0] = [
                pano("M14,13 H50 V17 H14Z", ROJO, trama="#eaa2ae"),
                pano("M14,17 H50 V20.8 H14Z", AZUL),
            ]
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
    k["piezas"] += monograma(41.5, 17.8)
    if not blanca:
        k["piezas"].insert(0, pano("M13,6 L26,3 32,8 V9 Q19,8 14,16.3Z", k["camiseta"], True))
    k["piezas"].append(estrellas(22.4, 19.55, 1, "#e4ad39", r=0.37))
    if tipo == "suplente":
        # El paño del hombro termina sobre las cinco líneas del frente.
        k["piezas"].append(pano("M37,9 Q45,11 50,20.5 V8 L39,5Z", k["mangas"]))
        k.update(short=AZUL, medias=AZUL)
        k.pop("mediasFranjas", None)
    k["piezas"] = [p for p in k["piezas"] if not p["d"].startswith(("M17.01,", "M45.62,"))]
    k["shortMarca"] = marca("lotto", B, 43.6, 56.6, fondo=ROJO, tam=0.62)
    k["shortPiezas"] = [
        pano("M18.1,56.6 a2.15,2.15 0 1,0 4.3,0 a2.15,2.15 0 1,0 -4.3,0Z", AZUL, borde=B, grosor=0.23)
    ]
    k["shortTextos"] = [letras("CASLA", B, 57.42, 3.45, 2.3, 20.25)]
    if tipo == "ida":
        k["textos"] = [t for t in k["textos"] if t["t"] != "despegar" or t["x"] > 32]
    k["marca"]["mangasEn"] = [7.3, 18.9, 0.65]
    for t in k["textos"]:
        if t["t"] == "despegar":
            izquierda = t["x"] < 32
            # Dejar el texto paralelo al parche sin tocarlo. Del otro lado baja hasta el rombo.
            t.update(
                x=17.7 if izquierda else 50.5,
                y=10.35 if izquierda else 12.2,
                ancho=7.8 if izquierda else 9.45,
                giro=-25 if izquierda else 39,
            )
            k["piezas"].append(
                pano(
                    "M21.1,7.7 l.37,-.96 .27,-.12 .01,.8 .8,-.25 q.37,.09 .12,.33 l-.78,.4 .52,.62 -.32,.08 -.82,-.44 -.61,.22Z"
                    if izquierda
                    else "M54.2,14.22 l1.32,-.16 .25,.19 -.87,.39 .64,.73 q.03,.3 -.31,.24 l-.77,-.55 -.33,.94 -.24,-.16 .04,-1.38 -.35,-.51Z",
                    B,
                )
            )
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
            pano(
                f"M{ciclon - 0.45},17.7 a.45,.45 0 1,0 .9,0 a.45,.45 0 1,0 -.9,0Z", AZUL, borde=tinta, grosor=0.13
            ),
            pano("M46.1,39 h1.4 v1.4 h-1.4Z", tinta),
            pano("M46.35,39.7 l.45,-.37 .45,.37 -.45,.37Z", ROJO),
        ]
        k["textos"] += [
            letras("COPA BRIDGESTONE LIBERTADORES", tinta, 16.15, 10.6, 0.81, letra="serif"),
            letras("CAN", AZUL, 17.93, 1.69, 0.51, nac, giro=-31),
            letras("VS", tinta, 18.15, 0.92, 0.57),
            letras("FINAL IDA" if ida else "FINAL VUELTA", tinta, 20.2, 5.15, 0.81, letra="serif"),
            letras(("06" if ida else "13") + " DE AGOSTO DE 2014", tinta, 21.2, 8.45, 0.85, letra="serif"),
        ]
    return k
