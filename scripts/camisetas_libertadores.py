"""Uniformes de campo de la Libertadores 2014. El torneo local conserva sus propios modelos."""

from copy import deepcopy

from camisetas_ciclon import copa
from indumentaria import (
    BLANCO as B,
    NEGRO as N,
    ROJO as R,
    bastones,
    cuello,
    emblema_copa,
    estrellas,
    letras,
    mangas,
    marca,
    modelo,
    pano,
    umbro,
    vivo,
)

AZ = "#182551"
CELESTE = "#6ebbe8"
AMARILLO = "#ffca08"


def directv(fondo, y):
    return [
        pano(f"M26.4,{y} h11.2 v9.2 h-11.2Z", fondo, borde=fondo, grosor=0.25),
        pano(f"M27.1,{y + 0.45} h4.5 c6,0 6,5.2 -4.5,5.2Z M36.9,{y + 0.45} v5.2 h-5.2 q6,-1.9 4.1,-5.2Z", B),
    ]


def tigo(tinta, y):
    return [
        pano(
            f"M35.5,{y - 6.2} q2.75,-5.1 6.12,0 q-3,-2.1 -6.12,0Z M31.5,{y + 1.55} q4.6,2.18 9.3,-1 q-3.1,6.1 -9.3,1Z",
            tinta,
        )
    ]


def antel(tinta):
    return [pano("M26.8,26.9 q1.6,-3.3 4,-.7 q-1.9,-.5 -4,.7Z", tinta)]


def modelos(prendas):
    def local(clave):
        k = deepcopy(prendas[clave])
        for campo in ("nombre", "fuente", "arquero", "equipo", "temporada"):
            k.pop(campo, None)
        return k

    d = {
        "sanlorenzo": {
            s: copa(prendas, s)
            for s in ("titular", "suplente", "titular13", "azul13", "blanca13", "portoalegre", "ida", "vuelta")
        }
    }
    for suplente, tipo in enumerate(("titular", "suplente")):

        def sumar(club, *args, **kwargs):
            k = modelo(club, *args, **kwargs)
            d.setdefault(club, {})[tipo] = k
            return k

        # Placa frontal en lugar del distintivo de Julio Grondona de la Transición.
        arse = local("arsenal-2014" if suplente else "arsenal-2014-titular")
        # En octavos contra Unión Española se ven los costados y los puños rojos.
        arse["textos"] = [t for t in arse["textos"] if t["d"].startswith("nueva-")]
        arse["textos"] += mangas("CBSé", R, 5.04, 1.96, x=9.08, y=16.9, d="CBSé")
        arse["textos"] += [
            letras("EL SURCO", N, 20.8, 5.9, 1.6, x, giro=g, d="EL SURCO") for x, g in ((6.48, 46), (57.52, -46))
        ]
        arse["marca"].update(x=22.8, y=20.5, tam=0.65, mangasEn=[12.45, 12.6, 0.56])
        arse.update(
            mangas=arse["camiseta"],
            puños=dict(color=CELESTE if suplente else R, grosor=0.15),
            shortMarca=marca("lotto", B, 43, 56, tam=0.58, fondo=R),
        )
        insignia = [p for p in arse["piezas"] if p.get("color") in ("#1c2a52", "#e9edf5")]
        if suplente:
            arse["cuello"].update(color="#8ebfe2", tipo="redondo", ancho=1.5)
            arse["piezas"] = [
                pano("M44,12 L48,16 19,49 14,49 14,45Z", R),
                vivo("M42.2,13 L14,44 M47.6,18 L20,49", CELESTE, 0.68),
                vivo("M41.7,13 L14,43 M47.8,19 L21,49", CELESTE, 0.22),
            ]
        else:
            arse["piezas"] = [
                pano("M43.5,11 L49,16 18,49 13,49 13,43Z", R),
                vivo("M43.1,11 L13,42", "#eb566c", 0.34),
                pano("M6,24 L14,17 Q20,25 17.6,49 H13 V21Z", R, True),
            ]
        arse["piezas"] += insignia
        emblema_copa(arse, 23, 15.3, 1.12, 0)
        d.setdefault("arsenal", {})[tipo] = arse

        nob = local("newells-2014" + ("-blanca" if suplente else ""))
        nob["textos"] = nob["textos"][:1]
        nob.update(short=B if suplente else N, medias=N)
        if suplente:
            nob["piezas"][0]["d"] = "M12.5,8 L25,4 31,9 Q23,17 14,30 V20.5Z"
            nob["piezas"][1]["d"] = "M50,21 V50 H28 Q30,43 40,35 Q48,28 50,21Z"
            nob["mediasFranjas"] = dict(color=R, n=1, desde=9.5, alto=1.4)
        else:
            nob["piezas"].append(vivo("M25,5 Q16,10 14,21 M14,45 Q18,46 21,46", "#7f1a27", 0.35, True))
        nob["shortEscudo"] = [42.3, 56.4, 4.7]
        emblema_copa(nob)
        d.setdefault("newellsoldboys", {})[tipo] = nob

        azul = "#195aae"
        color, tinta = (azul, B) if suplente else (B, azul)
        velez = sumar(
            "velezsarsfield",
            color,
            azul,
            color,
            mediasFranjas=dict(color=tinta, n=3, desde=1, alto=0.61, paso=0.6),
            cuello=cuello(color, "redondo"),
            escudo=(41, 17, 6),
            marca=marca("topper", color, 21.5, 15.4, tam=0.86, d="topper-2014"),
            piezas=[
                pano("M12,12 L17.5,6.2 32,16.2 46.5,6.2 52,12 32,26.8Z", tinta),
                estrellas(41, 12.9, 1),
                *[vivo(f"M14,{22 + i * 2} l6,3", tinta, 0.26, True) for i in range(8)],
            ],
            textos=[
                letras("SAMSUNG", tinta, 33.5, 23, 5.2, d="samsung"),
                letras("UM", tinta, 15.4, 7.3, 3.6, 53.8, giro=43, d="UM"),
                letras("UNIVERSIDAD", tinta, 17, 6.1, 1, 52.1, giro=43),
                letras("DE MORÓN", tinta, 17.72, 5.5, 1, 51.4, giro=43),
            ],
        )
        # Se ve UM en ambas mangas ante Paranaense.
        velez.update(shortEscudo=[43, 56, 4.8], shortRuedo=tinta if suplente else B)
        velez["textos"].append(letras("UM", tinta, 19.3, 6.2, 3.4, 8.7, giro=-43, d="UM"))
        emblema_copa(velez, 12.3, 13.4, 0.82)

        # KDY de Lanús. El emblema de la Fundación ocupó el pecho antes de Yamaha.
        granate = "#4b2035"
        color, tinta = (B, granate) if suplente else (granate, B)
        lanus = sumar(
            "lanus",
            color,
            granate,
            granate,
            escudo=(32, 17.75, 7.8),
            cuello=cuello(tinta, ancho=1.3, hondo=9.8, suave=True),
            marca=marca("kdy", tinta, 21.1, 13, tam=0.8),
            corte="raglan",
            costura=tinta,
            costuraAncho=0.29,
            puños=dict(color=tinta, grosor=0.08),
            piezas=[
                estrellas(39.65, 10.95, 1, tinta, r=0.78),
                estrellas(37.8, 11.81, 1, tinta, r=0.69),
                estrellas(41.5, 10.27, 1, tinta, r=0.69),
                pano(
                    "M19,27 Q21,24 23.2,26 L28.9,24.7 Q28.2,27.8 23.1,28.4 L20.4,30.4 21.5,27.3Z M19.6,31.6 L27.7,27.7 Q26.2,30.4 23.2,30.8 L20.4,34Z M23,34.5 Q23,31.5 27.5,30.3 L26.1,33.5Z"
                    if not suplente
                    else "M19,22.5 Q21,20 23.2,21.7 L28.9,20.7 Q28.2,23 23.1,23.8 L20.4,25.6 21.5,22.8Z M19.6,26.5 L27.7,23.2 Q26,25.9 23.2,26 L20.4,29Z M23,29 Q23,26.6 27.5,25.5 L26.1,28Z",
                    B,
                ),
                vivo("M14,22 Q16,31 15,42 L18,48 M14,46 Q32,48 50,46", tinta, 0.42, True),
            ],
            textos=[
                letras("Fundación", tinta, 28, 14, 3.3, 35.4),
                letras("Club Atlético", tinta, 31, 15, 3, 36.5),
                letras("LANÚS", tinta, 34.6, 12, 3.8, 36, d="LANÚS"),
                *[
                    letras("Sinteplast", tinta, 18.05, 7.45, 2.32, x, giro=giro, d="Sinteplast")
                    for x, giro in ((8.95, 46), (55.05, -46))
                ],
            ],
            mediasFranjas={"color": B, "n": 7, "desde": 1, "alto": 0.56, "paso": 2.3},
        )
        if suplente:
            lanus["piezas"].insert(0, pano("M14,19.2 H50 V30.55 H14Z", granate))
            lanus["escudo"]["y"] = 15.25
            lanus["escudo"]["gris"] = 0.97
            lanus["escudo"]["ancho"] = 7.1
            for t in lanus["textos"][:3]:
                t.update(color=B, y=round(t["y"] - 5.35, 2), tam=round(t["tam"] * 0.89, 2))
        else:
            lanus["escudo"]["gris"] = 1.47
        lanus["shortEscudo"] = [20.5, 56, 4.7]
        emblema_copa(lanus, 11.6, 13.2, 0.87)
        color, tinta = (B, R) if suplente else ("#ab1b27", B)
        sumar(
            "caracas",
            color,
            color,
            color,
            cuello=cuello(tinta, "redondo" if suplente else "v"),
            corte="raglan",
            tiras=dict(color=tinta, hasta="hombro"),
            marca=marca("adidas", "#8c1422", 22.5, 12.2, tam=0.66),
            piezas=[
                pano(
                    "M13,19 H51 V28 H13Z"
                    if suplente
                    else "M0,4 H64 V17 H53 Q50,7 41,10 L25,16 17,11 Q14,11 10,17 H0Z",
                    tinta,
                ),
                pano("M15.35,10.6 a2.15,2.15 0 1,0 4.3,0 a2.15,2.15 0 1,0 -4.3,0Z", R, borde=B, grosor=0.27),
                pano(
                    "M15.6,11 Q18,11.6 19.4,9.7 Q19.95,12.1 17.6,12.6 Q16,12.6 15.6,11Z",
                    "#204fa8",
                    borde=B,
                    grosor=0.3,
                ),
                *directv("#166cb1", 18.95),
                pano(
                    "M28.55,39 a3.45,3.35 0 1,0 6.9,0 a3.45,3.35 0 1,0 -6.9,0Z", "#2059a3", borde=B, grosor=0.33
                ),
                pano(
                    "M30.1,40 L30,38.7 31,38.55 Q33,37.1 34.2,38.8 L34,40.6 33.5,40.6 33,39.8 31.7,40 31,40.7Z", B
                ),
            ],
            textos=[
                letras("DIRECTV", B, 27.2, 9.6, 2.2, d="DIRECTV"),
                letras("maltín", AMARILLO, 34.6, 23, 7, estilo="italic", contorno=AZ, giro=-5),
                letras("POLAR", R, 38, 7, 1.92, contorno=B, contornoAncho=0.61),
            ],
        )
        dorado = "#c19756"
        color, tinta = ("#25222b", dorado) if suplente else (B, N)
        sumar(
            "botafogo",
            color,
            N,
            B,
            cuello=cuello(N, ribetes=[dorado]),
            dibujo=None if suplente else bastones(N, B, 5),
            mangas=N if suplente else B,
            piezas=[
                pano("M13,5 H51 V22.6 H13Z", dorado),
                vivo("M13,9 L24,9.3 M13,10 L24.5,10.4 M13,11 L25,11.5", N, 0.4, True),
            ]
            if suplente
            else [pano("M5,22 L13.2,13 14,21 8,26Z", N, True), vivo("M25,5 L32,12 39,5", dorado, 1.1)],
            puños=dict(color=N, ribetes=[dorado], grosor=0.09),
            shortEscudo=[42.2, 56.5, 4.7],
            marca=marca("puma", N if suplente else dorado, mangas=bool(suplente)),
            textos=[letras("GUARAVITON", N, 28, 27.4, 4.45, fondo=dorado if suplente else AMARILLO, forma="rect")]
            + (
                []
                if suplente
                else [
                    *mangas("GUARAVITON", N, 8.3, 1.8, x=9.35, y=16.45, fondo="#eab548", forma="rect"),
                    letras("TelexFREE", N, 43.7, 20.4, 3.9, fondo=B, forma="rect"),
                ]
            ),
        )
        verde = "#006544"
        color, tinta = ("#22282d", "#c9ef42") if suplente else (verde, B)
        sumar(
            "santoslaguna",
            color,
            N,
            B if not suplente else tinta,
            escudo=(32, 16, 8.6),
            mangas=color if suplente else B,
            cuello=cuello(tinta, ancho=1.2),
            marca=marca("puma", B, 21, 14),
            piezas=[
                pano("M17.9,26.6 Q18.5,24.6 19.58,26.4 Q21.7,24.8 21.65,26.85 L19.65,29.2Z", B),
                pano("M39,13 l2,-1.3 2,1.3 -2,1.3Z M39,14.1 l2,1.25 2,-1.25 v1.1 l-2,1.3 -2,-1.3Z", B),
            ]
            + (
                [vivo("M25,5 L13,9 3,18", tinta, 1.4, True), pano("M14,19 Q19,24 17,42 L14,48Z", tinta, True)]
                if suplente
                else [
                    pano(f"M14,{y} H50 v{g} H14Z", B)
                    for y, g in [(20.8, 1.7), (23, 1.6), (32, 1.5), (37, 1.3), (41.3, 1.2), (45, 0.7)]
                ]
            ),
            shortRibete=tinta if suplente else B,
            textos=[
                letras("SORIANA", B, 29.6, 21, 4.25, 33.3),
                letras("Peñoles", B, 19.5, 8, 2.2, 41),
                letras("P", B, 20, 4.4, 4.65, 22, estilo="italic"),
            ],
        )
        crema, vino = "#fff6df", "#89142b"
        color, tinta = (vino, crema) if suplente else (crema, vino)
        sumar(
            "universitario",
            color,
            color,
            vino if suplente else N,
            cuello=cuello(tinta, "mao" if suplente else "boton", ancho=1.5),
            puños=dict(color=color, grosor=0.11),
            piezas=umbro(tinta)
            + [pano("M3,17 L9.7,24.2 11.9,22.3 5.1,15Z", tinta, True), pano("M30.85,9 L32,15 33.15,9Z", tinta)],
            shortRibete=tinta,
            textos=[
                *mangas("CRISTAL", B, 8, 2.3, fondo=vino, forma="rect"),
                *[letras("HYUNDAI", tinta, 36, 14, 2.4, x, giro=ang) for x, ang in [(16, -90), (48, 90)]],
            ],
        )
        color = N if suplente else "#3199db"
        ohiggins = sumar(
            "ohiggins",
            color,
            color,
            color,
            cuello=cuello(color, "redondo"),
            piezas=[
                pano("M22,4 H27 V50 H22Z M37,4 H42 V50 H37Z", "#202329" if suplente else "#3da1e1"),
                estrellas(41.5, 12.3, 1, B),
                pano(
                    "M18,28 C15,23 21,21 22.9,26 L25,30 Q21,32 18,28Z M21,31 L24.3,24 Q26,21 29,23 Q31,24 29.2,27 L25.6,34 Q23.4,37 21.1,35 Q19.7,34 21,31Z M27.3,33.7 a1.7,1.7 0 1,0 3.4,0 a1.7,1.7 0 1,0 -3.4,0Z",
                    B,
                ),
                pano("M40,21 L41,20.3 43.6,24 42.5,24.3Z M43,21 L42,20.3 39.5,24 40.7,24.3Z", N),
            ],
            marca=marca("DIADORA", B, 22, 16),
            textos=[letras("vtr", B, 33.2, 14, 10, 38.7)],
        )
        emblema_copa(ohiggins, 10.2, 15, 0.94)
        verde = "#129943"
        color, tinta = (N, "#383c43") if suplente else (verde, B)
        sumar(
            "atleticonacional",
            color,
            N if suplente else B,
            N if suplente else B,
            cuello=cuello(color, "redondo"),
            dibujo=dict(tipo="aros", colores=[N, tinta], n=12) if suplente else bastones(verde, B, 9),
            mangasLisas=False,
            marca=marca("nike", verde if suplente else N),
            shortMarca=marca("nike", verde, 20.5, 56, tam=0.63),
            piezas=(
                [pano(f"M0,{4.94 + 7.5 * i} H64 v3.68 H0Z", tinta, trama="#2b3036") for i in range(6)]
                if suplente
                else [pano(f"M{x},5 h4 V50 h-4Z", B, trama="#e2e5e3") for x in (18, 26, 34, 42)]
            ),
            textos=[
                letras(
                    "POSTOBÓN",
                    B if suplente else AZ,
                    29.5,
                    27,
                    5.5,
                    contorno=N if suplente else B,
                    contornoAncho=1.16,
                )
            ],
        )
        color, tinta = (B, "#1262ac") if suplente else ("#c3132d", B)
        paranaense = sumar(
            "atleticoparanaense",
            color,
            B if suplente else N,
            B if suplente else N,
            escudo=None,
            cuello=cuello(N, "solapa", abierto=1.9),
            dibujo=None if suplente else bastones(N, color, 11),
            mangasLisas=False,
            piezas=umbro(N if suplente else B)
            + [
                pano("M33,26.2 L36.4,26.2 41.2,32.1 37.75,32.1Z", tinta),
                pano("M38.35,26.2 H41.6 L38.1,29.2 H35.2Z M35.45,29.45 H38.35 L35.3,32.1 H32Z", "#f69625"),
                *(
                    [
                        vivo(
                            "M41.7,13.7 Q38,13.7 38.4,17.5 Q38.7,21.4 41.6,19.6 M39.6,20 L41.45,14.1 L42.6,20.5 M40.1,17.9 H42.9 M42.7,14.2 V20 M42,14.1 Q45.75,13.5 44.7,16.7 Q44.3,18 42.85,17.6",
                            N,
                            0.61,
                        )
                    ]
                    if suplente
                    else [
                        pano("M37.5,17.4 a4,4 0 1,0 8,0 a4,4 0 1,0 -8,0Z", N, borde=B, grosor=0.3),
                        vivo("M39,15 l5,4 M39,16.5 l4.2,3.6 M40,14 l4.5,4", R, 0.85),
                        estrellas(41.5, 12.4, 1),
                    ]
                ),
            ],
            textos=[
                *([] if suplente else [letras("CAP", B, 18.5, 5.9, 3.2, 41.5, letra="serif")]),
                letras("CAI", tinta, 32, 13.7, 8, 25.9, estilo="italic"),
                letras("A", tinta, 32, 5.8, 8, 43.2, estilo="italic"),
                letras("umbro", N if suplente else B, 20.8, 7, 2, 22),
            ],
        )
        if not suplente:
            emblema_copa(paranaense)
        color, tinta = (B, R) if suplente else (R, AMARILLO)
        sumar(
            "anzoategui",
            color,
            color,
            color,
            cuello=cuello(tinta, "redondo"),
            piezas=[pano("M14,19 Q18,23 17,39 L14,48Z", tinta, True)]
            if suplente
            else [
                pano(f"M6,{round(7.5 + j * 2.78, 2)} H58 v{round(2.49 - j * 0.17, 2)} H6Z", tinta)
                for j in range(12)
            ],
            shortRibete=tinta,
            shortRuedo=tinta,
            marca=marca("SKYROS", N if not suplente else R),
            puños=tinta,
            textos=[letras("Gobierno de", N, 28, 13, 2.6), letras("Anzoátegui", N, 33, 22, 4.9)],
        )
        color, tinta = (B, AZ) if suplente else (AZ, B)
        cerro = sumar(
            "cerroporteno",
            color,
            B,
            B,
            cuello=cuello(AZ, "v"),
            marca=marca("DIADORA", tinta, 22, 20.5 if suplente else 16, tam=0.79),
            dibujo=None if suplente else bastones(R, AZ, 5),
            piezas=(
                [
                    pano("M37,5 H42 V50 H37Z", AZ),
                    pano("M42,5 H47 V50 H42Z", R),
                    pano("M14,20 Q19,22 17,48 H14Z", AZ, True),
                ]
                if suplente
                else [
                    pano("M13,6 L25,5 Q18,10 18.7,22 L18.7,50 H17 L14,20Z", AZ, True),
                    vivo("M25,5 L13,8 3,17", R, 0.7, True),
                ]
            ),
            textos=[
                letras("VISIÓN", tinta, 24, 12, 2.6),
                letras("tigo", tinta, 33.3, 20, 9.35, contorno=B if suplente else AZ, contornoAncho=0.32),
            ],
            puños=AZ,
            shortEscudo=[42, 56, 4.8],
        )
        cerro["piezas"] += tigo(tinta, 33.3)
        if suplente:
            emblema_copa(cerro, 22, 14.8, 1.08, 0)
        else:
            # En la ida contra Lanús la placa aparece en la manga, debajo de Tramontina.
            emblema_copa(cerro, 10.7, 17.75, 0.79)
        cerro["textos"] += mangas("TRAMONTINA", tinta, 8.2, 1.64, x=11.92, y=12.08)
        color, tinta = ("#ec3687", N) if suplente else ("#102341", "#f4da14")
        sumar(
            "independientedelvalle",
            color,
            color,
            color,
            cuello=cuello(tinta, ancho=1.2),
            dibujo=None if suplente else bastones("#11213a", "#164696", 7),
            puños=tinta,
            ruedo=tinta,
            marca=marca("marathon", N if suplente else B),
            piezas=[
                *directv(N if suplente else color, 22.5),
                pano("M14,19 Q19,26 17,48 H13Z", N if suplente else color, True),
            ],
            textos=[
                letras("DIRECTV", B, 30.85, 10.35, 2.38, d="DIRECTV"),
                *([] if suplente else [letras("MEDIAS", B, 34.1, 8, 2.3, 34), letras("ROLAND", B, 37, 14, 3.3)]),
            ],
        )

        azul = "#104ba1"
        color, tinta = (R, B) if suplente else (B, azul)
        sumar(
            "nacionaluy",
            color,
            azul,
            B,
            cuello=cuello(azul if suplente else B, "solapa", ribetes=[R, azul]),
            puños=azul if suplente else dict(color=azul, ribetes=[B, R], paso=0.06, grosor=0.055),
            piezas=umbro(tinta if suplente else R)
            + antel(tinta)
            + [
                estrellas(41, 12.5, 3, r=0.65),
                pano("M28,8 H36 L32,14Z", azul if suplente else B),
                vivo("M29,9 L34,11 M35,9 L30,11 M30,11 L33,12.4 M34,11 L31,12.4", B if suplente else R, 0.45),
            ],
            textos=[letras("antel", tinta, 31, 21, 7.55)]
            + (
                []
                if suplente
                else [
                    *mangas("TRAMONTINA", R, 8.6, 1.77, x=11.6, y=12.32),
                    *mangas("turil", azul, 6.5, 2.62, x=10.7, y=18.3, estilo="italic"),
                ]
            ),
            shortEscudo=[42.4, 56.3, 4.62],
        )
        color, tinta = (B, AZ) if suplente else (AMARILLO, B)
        sumar(
            "thestrongest",
            color,
            B if suplente else N,
            B if suplente else N,
            cuello=cuello(B if suplente else N, "boton", ancho=1.4),
            dibujo=None if suplente else bastones(N, AMARILLO, 7),
            mangasLisas=True,
            piezas=(
                []
                if suplente
                else [
                    pano("M14,21.8 H50 V34 H14Z M12,8 L22,5 14,20 10,24 4,16Z", N),
                    pano("M52,8 L42,5 50,20 54,24 60,16Z", N),
                    vivo("M7,20 L12,14 M9,22 L13,17", AMARILLO, 1.1, True),
                ]
            )
            + tigo(tinta, 30.3)
            + [pano("M26.8,36.95 L32,33.6 37.2,36.95 H35 L32,35.05 29,36.95Z", "#1f53ac", borde=B, grosor=0.28)],
            textos=[
                letras("tigo", tinta, 30.3, 18.45, 8.66),
                letras(
                    "Bagó", "#9e1450" if suplente else N, 21, 8.6, 3, contorno=AMARILLO if not suplente else B
                ),
                letras("ACEROS", AZ, 39, 9, 2.2, contorno=B),
                letras("AREQUIPA", AZ, 41.6, 12, 2.6, contorno=B),
            ],
        )
        color, tinta = (B, R) if suplente else (R, AMARILLO)
        union = sumar(
            "unionespanola",
            color,
            AZ,
            R,
            cuello=cuello(tinta, "redondo"),
            marca=marca("Joma", N if suplente else B),
            puños=tinta,
            piezas=[
                pano("M14,12 H50 V17 H14Z", AMARILLO, trama="#eeb840"),
                vivo("M25,6 L13,9 4,18", R, 0.4, True),
            ]
            if suplente
            else [pano("M16,6 L25,4 24,8 13,13 21,7Z M13,19 Q20,28 18,50 H13Z", AMARILLO, True)],
            textos=[
                letras("UNIVERSIDAD", tinta, 25, 21, 2.7),
                letras("SEK", tinta, 33, 25, 9),
                *([letras("Bruno Fritsch", N, 38, 17, 2.6)] if suplente else []),
                *[
                    letras("vtr", R if suplente else B, y, 5.8, 2.82, x, giro=g)
                    for x, y, g in ((19.75, 13.11, -16), (49, 13.91, 16))
                ],
            ],
        )
        # Símbolo de VTR en los dos hombros, independiente de las fuentes del dispositivo.
        union["piezas"] += [
            pano(
                f"M{x},{y} c-1.1,-1.9 1,-2 1.1,-.89 c.67,-1.85 2.5,-.9 1.55,.5 l-1,1.27 q-.6,.66 -1.08,0Z",
                R if suplente else B,
            )
            for x, y in ((13.6, 13.68), (42.65, 11.72))
        ]
        sumar(
            "penarol",
            AMARILLO,
            N,
            AMARILLO,
            cuello=cuello(N),
            mangas=N if suplente else AMARILLO,
            dibujo=None if suplente else bastones(AMARILLO, N, 5),
            corte="raglan",
            puños=N,
            marca=marca("puma", N if suplente else AMARILLO, 24, 16),
            piezas=antel(N if suplente else B)
            + [
                pano(
                    "M13,20 L17,24 17,48 H13Z M13,7 L25,5 21,7 14,10Z"
                    if suplente
                    else "M12,7 L25,5 24,12 13,12 4,21 1,18Z M6,21 L14,17 14,21 8,26Z",
                    AMARILLO if suplente else N,
                    True,
                )
            ],
            textos=[
                letras("antel", N if suplente else B, 31, 19, 7),
                *mangas("TRAMONTINA", B, 7.7, 1.9, x=10, y=13.6),
                letras("redpagos", AMARILLO if suplente else N, 35, 13, 2.5, 15.9, giro=-90, estilo="italic"),
            ],
        )
        cel = "#72b5ee"
        zig = "M10,24 L15.5,16.5 21,24 26.5,16.5 32,24 37.5,16.5 43,24 48.5,16.5 54,24"
        sumar(
            "gremio",
            B if suplente else cel,
            N,
            B,
            dibujo=None
            if suplente
            else dict(tipo="bastones", franjas=[(cel, 4), (B, 0.7), (N, 4), (B, 0.7)], repetir=4),
            mangasLisas=False,
            cuello=cuello(cel, "redondo", ancho=1),
            puños=cel if suplente else N,
            marca=marca("topper", N, 21.5, 14, tam=0.78),
            escudo=(41, 15, 6.2),
            piezas=[
                estrellas(38.8, 11.2, 1, "#be833a", r=0.73),
                estrellas(41, 10.8, 1, "#c1cbd5", r=0.83),
                estrellas(43.2, 11.2, 1, r=0.75),
            ]
            + ([vivo(zig, "#a9aaac", 5), vivo(zig, B, 3.2), vivo(zig, cel, 1.95)] if suplente else []),
            textos=[
                letras("Banrisul", N, 32.6, 26.6, 7.25, contorno=B if suplente else cel, contornoAncho=1.22),
                *mangas("TRAMONTINA", N, 9, 2),
            ],
        )
        verde = "#008049"
        color, tinta = (B, verde) if suplente else (verde, B)
        cali = sumar(
            "deportivocali",
            color,
            B,
            verde,
            cuello=cuello(tinta, "boton"),
            puños=dict(color=color, grosor=0.1),
            piezas=umbro(tinta)
            + [pano("M3.1,16.7 L9.8,24 12,22 5.3,14.6Z", tinta, True), vivo("M32,9.4 V16", tinta, 0.6)]
            + ([] if suplente else [vivo("M18.4,25.7 H45.6 M18.4,31.4 H45.6", B, 0.39)]),
            textos=[letras("INGENIO", tinta, 25, 10, 2.3, 26), letras("SAN CARLOS", tinta, 30, 26, 4.9)]
            if not suplente
            else [],
        )
        emblema_copa(cali)
        color, tinta = ("#70b5ef", B) if suplente else (B, AZ)
        sumar(
            "nacionalpy",
            color,
            B,
            B,
            cuello=cuello(color if suplente else R, "solapa", tapeta=azul),
            puños=azul,
            marca=marca("kappa", tinta, 21, 15.1, tam=0.72),
            piezas=[
                pano("M3,19 L10,26 11,25 4,18Z", R if not suplente else B),
                pano("M18,21.8 H46 V30 H18Z", AZ),
                pano("M40,27 l2,-3.5 2,3.5Z", AMARILLO),
                vivo("M39.3,25.8 a2.7,2.7 0 1,0 5.4,0 a2.7,2.7 0 1,0 -5.4,0Z", B, 0.25),
                pano("M28,8 H36 L32,12Z", azul),
            ],
            textos=[
                letras("NSA", tinta, 19.8, 5.8, 2.5, 21, estilo="italic"),
                letras("BANCO", B, 24.5, 8, 2, 24.5),
                letras("CONTINENTAL", B, 28, 19, 3.3, 29.5),
                letras("Personal", tinta, 35.2, 14.4, 4.2, estilo="italic", letra="serif"),
                letras("KIA", tinta if suplente else R, 40, 9, 3.8, fondo=color, borde=tinta if suplente else R),
            ],
        )
        azul = "#193f94"
        color, tinta = (B, azul) if suplente else (azul, B)
        cruzeiro = sumar(
            "cruzeiro",
            color,
            azul if suplente else B,
            B,
            escudo=None,
            cuello=cuello(tinta, "redondo", ancho=1.65, ribetes=["#c6a05b"]),
            marca=marca("olympikus", tinta, 23.4, 17.4, tam=0.84),
            piezas=[
                estrellas(x, y, 1, tinta, r=r)
                for x, y, r in [
                    (42, 12, 1.3),
                    (39, 16.2, 1.5),
                    (46, 15, 1.3),
                    (42.5, 20.7, 1.48),
                    (43.6, 16.6, 0.75),
                ]
            ]
            + [
                pano(
                    "M21,19 L25,21.3 26.4,18.9 29.2,21 32,17.9 34.8,21 37.6,18.9 39,21.3 43,19 41.5,23.8 Q32,22.5 22.5,23.8Z",
                    "#f4f4ee" if suplente else "#264ba1",
                ),
                vivo("M22.7,24.2 Q32,23 41.3,24.2", "#ecede8" if suplente else "#3257a8", 0.54),
            ],
            textos=[
                *[
                    letras(t, tinta, y, ancho, 2.58, xx, giro=g, estilo="italic")
                    for t, x, y, ancho in (("GUARÁ", 14.7, 11.6, 7.5), ("MIX", 15.7, 13.65, 5.0))
                    for xx, g in ((x, -24), (64 - x, 24))
                ],
                letras("BANCO", "#ff7821", 26.8, 11, 3.4, 25.1),
                letras("BMG", "#ff7821", 35.4, 24, 9.5, contorno=tinta, contornoAncho=1.53),
                letras("BMG", "#ff7821", 35.4, 24, 9.5, contorno=color, contornoAncho=0.53),
            ],
        )
        if not suplente:
            emblema_copa(cruzeiro, 9.3, 16.6, 0.93)
        color, tinta = (N, CELESTE) if suplente else ("#84c7ef", AZ)
        sumar(
            "bolivar",
            color,
            color,
            color,
            cuello=cuello(tinta, "solapa", abierto=1.5),
            laterales=tinta,
            puños=tinta,
            marca=marca("marathon", tinta),
            piezas=[
                pano(
                    "M18.2,28 Q21,26 21,24 L22.1,27 24.2,26 Q22.3,28 24.4,30 L21.8,29.7 21,32 20,29 17.9,30 19.6,28Z",
                    tinta,
                ),
                estrellas(41.5, 12.3, 1, r=0.81),
                pano("M14,20 L18,23 18,48 H14Z", tinta, True, trama="#2a405a" if not suplente else "#5caad8"),
            ],
            shortEscudo=[20.6, 56.25, 4.5],
            shortRibete=tinta,
            textos=[
                letras("Brightstar", tinta, 29.8, 20, 4.4, 35),
                letras("Serving wireless", tinta, 32.8, 13, 1.8, 36),
                *mangas("TRAMONTINA", tinta, 9, 2.2),
            ],
        )
    # En Montevideo Newell’s combinó la camiseta habitual con short y medias blancos.
    montevideo = deepcopy(d["newellsoldboys"]["titular"])
    montevideo.update(short=B, medias=B)
    montevideo.pop("mediasDetalle", None)
    d["newellsoldboys"]["montevideo"] = montevideo
    # En la visita a Santos Laguna la manga de Arsenal es celeste.
    arse = deepcopy(d["arsenal"]["titular"])
    arse["puños"] = dict(color=arse["camiseta"], grosor=0.09)
    arse["textos"] = [t for t in arse["textos"] if t["t"] not in ("CBSé", "EL SURCO")]
    d["arsenal"]["torreonceleste"] = arse
    # La blanca de Lanús se vio con pantalón blanco en Torreón y granate en Asunción.
    d["lanus"]["torreon"] = deepcopy(d["lanus"]["suplente"])
    d["lanus"]["torreon"]["short"] = B
    d["nacionaluy"]["rosario"] = deepcopy(d["nacionaluy"]["titular"])
    d["nacionaluy"]["rosario"]["short"] = B
    # Versiones que se ven en los partidos con Botafogo y Nacional de Paraguay.
    d["botafogo"]["blanca"] = modelo(
        "botafogo",
        B,
        B,
        B,
        cuello=cuello("#bf9c5c"),
        marca=marca("puma", N, mangas=True),
        piezas=[vivo(f"M14,{y} Q32,{y - 2} 50,{y}", "#bcaa87", 0.29) for y in (20, 27, 34, 41, 48)]
        + [vivo("M25,6 L13,9 4,18", "#bf9c5c", 0.45, True)],
        puños="#bf9c5c",
        textos=[letras("GUARAVITON", N, 29, 27.8, 5.6, fondo=AMARILLO, forma="rect")],
    )
    roja = deepcopy(d["nacionalpy"]["suplente"])
    roja.update(camiseta="#af1c2a", short="#234fa5", medias="#af1c2a", cuello=cuello(B, "redondo"), puños=B)
    roja["piezas"].pop()  # La roja tiene cuello redondo sin la tapeta azul.
    roja["piezas"][1].update(color=roja["camiseta"], borde=B, grosor=0.33)
    roja["piezas"][2].update(color=B)
    roja["piezas"].append(vivo("M13,21 Q17,11 25,6", B, 0.24, True))
    roja["marca"].update(mangas=True, mangasEn=[[13, 11, 0.58], [9.5, 14.5, 0.55]])
    for t in roja["textos"]:
        if t["t"] == "KIA":
            t["fondo"] = roja["camiseta"]
    d["nacionalpy"]["roja"] = roja
    d["nacionalpy"]["final"] = deepcopy(d["nacionalpy"]["titular"])
    d["nacionalpy"]["final"].update(short="#224795", medias=R)
    # La blanca del Caracas con la pechera bordó en la primera fase de 2014.
    d["caracas"]["suplente"]["piezas"][0]["color"] = "#8f1728"
    d["caracas"]["suplente"]["tiras"]["color"] = "#8f1728"
    d["caracas"]["titular"]["tiras"]["color"] = "#7f1d2b"
    d["lanus"]["caracas"] = deepcopy(d["lanus"]["suplente"])
    d["lanus"]["caracas"].update(
        short=B, medias=B, mediasFranjas=dict(color=granate, n=7, desde=1, alto=0.45, paso=1.95)
    )
    d["velezsarsfield"]["todablanca"] = deepcopy(d["velezsarsfield"]["titular"])
    d["velezsarsfield"]["todablanca"]["short"] = B
    return d
