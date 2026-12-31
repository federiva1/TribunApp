"""Frentes del Clausura 2007. Referencias por club en datos/fuentes-camisetas.json."""

from copy import deepcopy
from camisetas_ciclon import clausura
from indumentaria import (
    BLANCO as B,
    NEGRO as N,
    ROJO as R,
    ORO,
    bastones,
    cuello,
    estrellas,
    letras,
    mangas,
    marca,
    modelo,
    pano,
    umbro,
    vivo,
)

AZ = "#17274a"
VERDE = "#116345"


def paladini():
    turquesa = "#008d99"
    return [
        pano("M32,21 L44.8,26 V32 L32,37 19.2,32 V26Z", turquesa, borde=B, grosor=0.48),
        pano("M19.4,26 Q32,24.9 44.6,26 V32 Q32,33.2 19.4,32Z", B),
    ]


def flecha(color):
    return [
        letras("", color, 26, 19, 0.01, 32.7, d="flecha-2001", huecos=True),
        letras("", color, 30, 21, 0.01, 31.4, d="bus-2001", huecos=True),
    ]


def signia(color):
    return [
        pano(
            "M13,9 Q15,6.6 17.9,8.2 Q14.6,7.9 15.6,10.8Z M18,8.3 Q20,10.7 16.8,12.3 Q18.2,10.4 16,8.6Z M16.6,12.4 Q13.3,13.1 13,9.5 Q14.5,11.2 16.8,10.5Z",
            color,
        ),
    ]


def bingo(x, color):
    # Los dos bingos usan la misma marca con los fuegos artificiales.
    return [
        vivo(
            f"M{x},35 v-4 l-2.7,-4 m2.7,4 2.7,-4 M{x - 1.6},35 v-3 l-1.5,-2 M{x + 1.6},35 v-3 l1.5,-2",
            color,
            0.52,
        ),
        vivo(
            f"M{x},28 v-2 m0,-1 v-.5 m0,-1 v-.3 M{x - 3},26 l-.5,-.48 m-.66,-.7 l-.2,-.25 M{x + 3},26 l.5,-.48 m.66,-.7 l.2,-.25",
            color,
            0.54,
        ),
        estrellas(x, 25.1, 3, color, r=0.51, paso=2.4),
    ]


def mendoza():
    return [
        pano("M16.2,25.7 a2.45,2.45 0 1,1 4.9,0Z", "#f49631"),
        pano("M15.9,27 L18.7,23.4 20.4,25 21.9,24.3 23.6,27Z", AZ, borde=B, grosor=0.22),
        pano("M17.8,25 L18.7,23.4 20.2,25 18.7,24.4Z", B),
    ]


def modelos():
    d = {"sanlorenzo": {s: clausura(s) for s in ["inicial", "santafe", "recuadro", "suplente", "titular"]}}
    for suplente, tipo in enumerate(("titular", "suplente")):

        def sumar(club, *args, **kwargs):
            d.setdefault(club, {})[tipo] = modelo(club, *args, **kwargs)

        # Topper de Estudiantes. La bandera al centro y las estrellas alrededor del escudo.
        tela, tinta = (N, B) if suplente else (B, N)
        rojas = (
            [
                vivo("M20,5 V50 M28,5 V50 M13,18 L1,14", "#be2d38", 0.34, True),
                vivo("M24,5 V50 M13,13 L2,9", B, 0.35, True),
                vivo("M26,5 Q19,7 14,24 M13,20 L7,16", "#9d9b9b", 0.32, True),
            ]
            if suplente
            else [
                vivo("M18,6 V49 M22,6 V49 M26,6 V49 M30,6 V49", "#c5954e", 0.19, True),
                pano("M14,21 Q20,24 19,34 Q15,35 14,46Z", B, True),
            ]
        )
        sumar(
            "estudiantes",
            tela,
            N,
            N,
            escudo=(32, 19, 6.1),
            mangasLisas=True,
            cuello=cuello(R, "redondo", ancho=1.15),
            shortRibete=B,
            dibujo=None if suplente else bastones(R, B, 9),
            piezas=rojas
            + ([] if suplente else [pano("M1,17 L12,8 15,6 15,9 4,19.2Z M6,22 L14,14 V17.5 L8,24Z", R, True)])
            + [
                pano(
                    "M20.5,25 H43.5 V32.6 H20.5Z"
                    if not suplente
                    else "M20,26 Q32,22.8 44,26 L42.1,27.4 V30.1 L44,31.7 Q32,29.3 20,31.7 L21.9,30.1 V27.4Z",
                    N,
                    borde=B,
                    grosor=0.33,
                ),
                vivo(
                    "M21.2,25.6 H42.8 M21.2,32 H42.8"
                    if not suplente
                    else "M22,26.2 Q32,23.8 42,26.2 M22,31 Q32,29 42,31",
                    B,
                    0.21,
                ),
                estrellas(32, 22.7, 5, r=0.57, paso=1.6),
                estrellas(27.5, 18, 1, r=0.6),
                estrellas(36.5, 18, 1, r=0.6),
            ],
            textos=[
                letras("TOPPER", tinta, 14.2, 9.2, 2, d="TOPPER"),
                letras("Bieckert", B, 29.65 if suplente else 30.8, 18.1, 5.4 if suplente else 6.4, letra="serif"),
                *([letras("CERVEZA", B, 32.5, 8.5, 1.34)] if suplente else []),
            ],
        )

        # El azul de Independiente, con recortes plateados, se ve ante Newell’s y Argentinos.
        azul = "#214b9a"
        color = azul if suplente else "#ce1027"
        acento = "#afbdcf" if suplente else B
        sumar(
            "independiente",
            color,
            color,
            B if suplente else color,
            escudo=None if suplente else (41.55, 17.12, 7.65),
            cuello=cuello(color, "redondo", ancho=1.13, ribetes=[acento] if suplente else []),
            piezas=[
                *umbro(B, 32 if suplente else 22, 12.55 if suplente else 17),
                *(
                    [
                        pano("M25,6.3 Q15,9 9,11 Q14,11 15,24 Q16,30 16,39 Q20,18 16,10Z", acento, True),
                        pano(
                            "M28.4,18.9 a3.6,3.6 0 1,0 7.2,0 a3.6,3.6 0 1,0 -7.2,0Z",
                            "#842938",
                            borde=B,
                            grosor=0.32,
                        ),
                        vivo("M28.9,18.9 a3.1,3.1 0 1,0 6.2,0 a3.1,3.1 0 1,0 -6.2,0Z", acento, 0.2),
                    ]
                    if suplente
                    else [
                        # En las fechas 5 y 13 se ve el frente sin el filete de la azul.
                        pano("M15,8.6 L24.7,5 26.1,7.9 25.1,9 22,7.7Z M20.5,8.1 L25,10.3 21.7,9.68Z", B, True),
                        pano("M15.6,14 Q15,21 13.8,22 V41 Q14.3,30 15.7,25 L16.2,22.2Z", B, True),
                    ]
                ),
                *([pano("M13,22 Q16,38 24,49 L21,49 Q16,44 13,35Z", acento, True)] if suplente else []),
            ],
            textos=[
                letras("Marquez", B, 29.25, 24, 6.2, estilo="italic" if suplente else "normal"),
                *mangas("Marquez", B, 8.35, 2.34, x=9.3, y=16.1),
                *([letras("CAI", acento, 20.3, 5, 4.1, letra="serif")] if suplente else []),
            ],
        )

        # El recuadro vertical de Paladini es compartido por los dos clubes de Rosario.
        color, tinta = (B, N) if suplente else (R, B)
        sumar(
            "newellsoldboys",
            color,
            B if suplente else N,
            B if suplente else N,
            escudo=(32, 17.7, 6.7),
            dibujo=None if suplente else {"tipo": "mitades", "color": N},
            mangasLisas=False,
            cuello=cuello(N, "redondo", ribetes=[R], ancho=1.4),
            piezas=[
                pano("M12,7 L25,4 25,6 13,11Z M13,31 Q21,34 16,49 H13Z", R),
                pano("M52,7 L39,4 39,6 51,11Z M51,31 Q43,34 48,49 H51Z", N),
                pano("M1,17 L9,25.5 7,26 0,18Z", R),
                pano("M63,17 L55,25.5 57,26 64,18Z", N),
                vivo("M13.5,46.6 Q32,49.5 50.5,46.6", R, 0.66),
                *paladini(),
            ],
            textos=[letras("TOPPER", tinta, 13.1, 9.8, 2.2, d="TOPPER"), letras("PALADINI", R, 30.9, 23, 5.2)],
        )
        oro, azul = "#ffbe23", "#17388a"
        sumar(
            "rosariocentral",
            oro,
            azul,
            azul,
            corte="raglan",
            mangas=azul,
            cuello=cuello(oro, "redondo"),
            marca=marca("kappa", B, mangas=True, pecho=False),
            dibujo=None if suplente else bastones(azul, oro, 7),
            shortRibete=oro,
            shortEscudo=[42, 56.3, 4.6],
            mediasDetalle=oro,
            piezas=[
                pano("M4,21 Q10,16 14,16 L14,24 9,27Z", oro, True),
                vivo("M24,6 Q17,11 14,20 Q18,30 14,42 M14,47 L20,47", oro, 0.57, True),
                vivo("M23.8,5.7 Q16.5,11.3 13.6,20 Q17.3,30 13.7,42", B, 0.21, True),
                *paladini(),
                estrellas(41.5, 12.2, 1),
            ],
            textos=[
                letras("Kappa", azul if suplente else B, 18, 8, 2.5, 22, contorno=oro if suplente else azul),
                letras("PALADINI", R, 31, 23, 5.1),
            ],
        )

        color, tinta = (B, N) if suplente else (R, B)
        sumar(
            "colon",
            color,
            B,
            B,
            escudo=None,
            mangasLisas=False,
            cuello=cuello(N, "redondo", ribetes=[R]),
            marca=marca("puma", tinta, 44, 12.4, tam=0.86, mangas=True, mangasEn=[7.2, 18, 0.56], colorMangas=B),
            dibujo=None if suplente else {"tipo": "mitades", "color": N},
            piezas=[
                pano("M24,4 L12,6 0,17 4,21 14,12 26,6Z", R if suplente else N),
                pano("M40,4 L52,6 64,17 60,21 50,12 38,6Z", N if suplente else R),
                pano("M32,12.3 a3.17,4.1 0 1,0 0,8.2 Z", R),
                pano("M32,12.3 a3.17,4.1 0 1,1 0,8.2Z", N),
                pano("M29.15,15 Q32,10.8 34.85,15Z", B),
                vivo("M32,12.3 a3.17,4.1 0 1,0 0,8.2 a3.17,4.1 0 1,0 0,-8.2Z", tinta, 0.36),
                vivo("M32,12 a3.5,4.41 0 1,0 0,8.82 a3.5,4.41 0 1,0 0,-8.82Z", "#a7a6a8", 0.22),
                vivo("M14,21 Q15,11 25,7", tinta, 0.35, True),
                vivo("M23,22 H28.9 M35.1,22 H41", tinta, 0.25),
            ],
            textos=flecha(tinta)
            + [
                letras("C.A.C.", N, 14.84, 3.9, 1.4),
                letras("100", tinta, 23.2, 5, 2.6, letra="serif"),
                letras("1905", tinta, 21.7, 4.1, 1, 26),
                letras("2005", tinta, 21.7, 4.1, 1, 38),
            ],
        )
        color, tinta = (AZ, B) if suplente else (B, AZ)
        sumar(
            "gimnasialp",
            color,
            color,
            color,
            escudo=(32, 18.6, 5),
            dibujo=dict(tipo="franja", color=tinta, desde=39, hasta=61),
            cuello=cuello(color, "redondo", ancho=1.45),
            marca=marca("puma", tinta, 45.8, 11.8),
            piezas=[
                pano("M39,5 Q48,8 52,15 L60,17 52,6Z", tinta),
                vivo("M12,19 Q16,12 26,11 M38,11 Q46,12 50,19 M43,8 Q52,9 54,17", tinta, 0.36),
                estrellas(32, 22, 2, r=0.65, paso=2.8),
            ],
            textos=mangas("Flecha", tinta, 7.5, 1.95, x=9.4, y=15.8, estilo="italic")
            + mangas("BUS", color, 5.8, 1.45, x=11.15, y=17.55, fondo=tinta, forma="rect", estilo="italic"),
        )

        azul = "#161e35"
        color, tinta = (azul, B) if suplente else (B, azul)
        sumar(
            "velezsarsfield",
            color,
            azul,
            B,
            escudo=(32, 17.6, 6.5),
            cuello=cuello(tinta, "redondo", ancho=1.15),
            piezas=[
                pano("M13,12 L18,7 32,22 46,7 51,12 32,30Z", tinta),
                pano("M13,30 Q21,33 19,38 L14,48Z M7,25 L14,19 V22Z", tinta, True),
                vivo("M25,5 Q15,10 14,22", "#9d9ea4", 0.27, True),
                estrellas(32, 14.3, 1, r=0.7),
            ],
            textos=[
                letras("TOPPER", tinta, 13, 9.4, 2.1, d="TOPPER"),
                *mangas("", tinta, 5, 2.1, d="topper"),
                letras("TARJETA", tinta, 34, 17.2, 4, estilo="italic", giro=-5),
                letras("SHOPPING", tinta, 37.45, 19.4, 4, estilo="italic", giro=-5),
            ],
        )

        # Nike de Boca. La alternativa de bastones finitos apareció ante Central.
        azul, oro = "#182348", "#ffc122"
        color, tinta = (B, azul) if suplente else (azul, oro)
        sumar(
            "bocajuniors",
            color,
            color,
            color,
            escudo=(32, 17.3, 7.7),
            mangasLisas=True,
            shortEscudo=[43, 56.1, 4.85],
            shortMarca=marca("nike", tinta, 21, 56.3, tam=0.61),
            dibujo=dict(tipo="bastones", franjas=[(B, 1.4), (azul, 0.42)], repetir=23) if suplente else None,
            cuello=cuello(azul, "redondo", ribetes=[] if suplente else [oro, oro]),
            marca=marca("nike", tinta, 22, 14.5),
            piezas=[
                pano("M13.8,21.45 H50.2 V33 H13.8Z", B if suplente else oro),
                *(
                    [vivo(" ".join(f"M1,{y} H13.7" for y in range(10, 26)), azul, 0.28, True)]
                    if suplente
                    else [pano("M.5,18 L5,14 7.4,16.5 3,21Z", oro, True)]
                ),
                pano("M25,4 L12,7 0,18 3,21 14,11 26,7Z", color, True),
                pano("M1,18.6 L8.1,26 9.2,24.3 2.6,17.2Z", azul, True),
                *([] if suplente else [vivo("M2.5,17.9 L8.5,24.7 M3.1,17.28 L9.15,24.2", oro, 0.33, True)]),
                estrellas(32, 12, 1, r=0.68),
                estrellas(29.9, 12.48, 1, r=0.68),
                estrellas(34.1, 12.48, 1, r=0.68),
            ],
            textos=[
                letras("MEGATONE", azul, 29.4, 24, 5.3),
                *mangas("GOODYEAR", tinta, 8.3, 1.95, x=12.8, y=11.52, estilo="italic"),
            ],
            mediasFranjas={"color": tinta, "n": 2, "desde": 2.1, "alto": 0.7, "paso": 1.3},
        )

        # Banda blanca y tercera tricolor. La negra también figura en el catálogo.
        color, tinta = (N, B) if suplente else (B, N)
        panel = (
            [
                pano(
                    "M15,9 L24,5 Q27,11 32,10 V12 L23,9 11,15Z M14,20 Q24,29 17,44 L15,47 Q20,31 14,25Z",
                    R,
                    True,
                ),
                vivo("M17,8 L24,7 28,12 M14,17 Q23,27 16,42", R, 0.55, True),
            ]
            if suplente
            else [
                vivo("M12,19 Q18,14 26,10 M14,23 Q17,26 15,36", "#e2e4e6", 0.23, True),
                pano("M30.2,10 H33.8 L32,11.8Z", N),
            ]
        )
        sumar(
            "riverplate",
            color,
            N,
            B,
            escudo=(42.4, 16.9, 7.65),
            corte="raglan",
            dibujo=None if suplente else dict(tipo="bandaR", color="#d61026", ancho=8.4),
            cuello=cuello(color, "redondo", ribetes=[R if suplente else tinta], ancho=1.35),
            tiras=dict(color=tinta, hasta="hombro", grosor=0.72),
            marca=marca("adidas", tinta, 32, 15.7),
            piezas=panel,
            textos=[
                letras("PETROBRAS", tinta, 30.5, 26, 4.5, estilo="italic", contorno=color, contornoAncho=0.48)
            ],
            shortRibete=B,
            shortEscudo=[42, 56, 5.1],
            shortMarca=marca("adidas", B, 21.4, 56, tam=0.63),
            shortTiras=3,
            mediasFranjas={"color": N, "n": 3, "alto": 0.6, "paso": 1.2},
        )
        color, tinta = (AZ, B) if suplente else (B, AZ)
        sumar(
            "quilmes",
            color,
            color,
            color,
            escudo=(32, 19, 7),
            cuello=cuello(tinta, hondo=10, ancho=1.45),
            marca=marca(
                "lotto-etiqueta",
                tinta,
                32,
                13.4,
                tam=0.6,
                mangas=True,
                tipoMangas="lotto",
                mangasFondo=tinta,
                colorMangas=color,
                mangasEn=[10, 15, 0.69],
            ),
            piezas=[
                pano(
                    "M14,6 H19.7 L18,15.5Z M14,18 Q17,21 23,21 Q19,25 14,24Z M18.8,31 L19.5,50 H14Z", tinta, True
                )
            ],
            textos=[letras("Quilmes", tinta, 30.4, 21.2, 5.6, d="quilmes-2014", huecos=True, giro=-13)],
            mediasFranjas=None if suplente else dict(color=AZ, n=1, alto=2.55, desde=1.15),
        )

        # El Arse también jugó de bordó con mangas celestes.
        cielo, vino = "#82c7e9", "#732339"
        color, tinta = (vino, B) if suplente else (cielo, R)
        sumar(
            "arsenal",
            color,
            cielo if suplente else B,
            cielo if suplente else R,
            corte="raglan",
            mangas=cielo,
            cuello=cuello(cielo if suplente else R, suave=True, ancho=1.3),
            dibujo=None if suplente else dict(tipo="bandaR", color=R, ancho=7.8),
            piezas=[
                pano("M30.8,11 H33.2 V15 H30.8Z", B if suplente else cielo),
                vivo("M14,46.4 Q32,48 50,46.4", cielo if suplente else R, 0.55),
            ]
            + ([] if suplente else [pano("M3,16 Q32,3 61,16 L61,19 Q32,8.4 3,19Z", B)]),
            puños=vino if suplente else R,
            marca=marca("Mitre", tinta, 21, 14, tam=0.93),
            textos=[
                letras(
                    "LIDERAR", B, 30, 23.6, 4.5, d="LIDERAR", fondo=None if suplente else "#52213f", forma="rect"
                )
            ],
            ruedo=tinta,
        )
        cielo, negro = "#83c7ee", "#131827"
        color, tinta = (negro, B) if suplente else (B, negro)
        cuadros = [
            pano(f"M{39 + i * 2.1},{y + j * 2.1}h2.1v2.1h-2.1Z", B if (i + j) % 2 else cielo)
            for y, alto in [(4, 4), (36, 7)]
            for j in range(alto)
            for i in range(3)
        ]
        sumar(
            "racingclub",
            color,
            negro,
            negro if suplente else B,
            cuello=cuello(negro, "redondo") if suplente else cuello(B, "polo", tapeta=B),
            puños=cielo if suplente else B,
            escudo=(42, 17.25, 7.3),
            marca=marca("nike", ORO if suplente else negro, 22, 17, tam=0.84),
            shortEscudo=[42, 56, 4.75],
            dibujo=None if suplente else bastones(cielo, B, 7),
            mangasLisas=False,
            piezas=(
                cuadros
                if suplente
                else [
                    vivo("M25,5 L22.3,11.4 29,10", "#c1c8d0", 0.33, True),
                    pano("M13,7 L1,18 8,25 14,20Z", B, True),
                    vivo("M3.5,17.3 L13.15,8.6 M7.35,21 L13.8,15.2", cielo, 2.4, True),
                ]
            )
            + [
                estrellas(42, 12.5, 1, r=0.86),
                pano("M25.3,27.8 A6.7,6.7 0 0 1 38.7,27.8 h-2 a4.7,4.7 0 0 0 -9.4,0Z", tinta),
                pano("M27.72,27.8 A4.28,4.28 0 0 1 36.28,27.8 h-1.95 a2.33,2.33 0 0 0 -4.66,0Z", tinta),
                pano("M30.1,27.8 a1.9,1.9 0 1,0 3.8,0 a1.9,1.9 0 1,0 -3.8,0Z", tinta),
            ],
            textos=[letras("Macro", tinta, 34.25, 21.6, 6.1, d="Macro")],
        )
        # Signia 2006/07. El símbolo está en el hombro derecho del jugador.
        # Los recortes de la blanca nacen debajo de la manga (F8 y F13).
        rojo, azul = "#c31425", "#17377d"
        color, tinta = (B, rojo) if suplente else (rojo, B)
        sumar(
            "argentinosjuniors",
            color,
            B,
            B if suplente else rojo,
            escudo=(41.3, 17.4, 8.2),
            cuello=cuello(
                tinta,
                ancho=1.72,
                suave=True,
                hondo=10.65,
                interior="#f5f3ee" if suplente else "#8a0a18",
                triangulo="#d7d4ce" if suplente else "#f1e7d9",
            ),
            piezas=[
                *signia(tinta),
                estrellas(41.3, 11.35, 2, azul, r=0.78, paso=2.35),
                estrellas(41.3, 12.22, 2, azul, r=0.78, paso=6.8),
                pano("M1.8,17.9 L8.45,25.05 10.05,23.8 3.3,16.6Z", tinta, True),
            ]
            + ([pano("M10.1,23.7 L14,18.8 V20.6Z M14,24 Q18.6,35 18,49 H14Z", rojo, True)] if suplente else []),
            textos=[
                letras("signia", tinta, 17.5, 7.5, 2.95, 21.5, d="signia"),
                letras("LIDERAR", tinta, 28.1, 20.4, 4.65, d="LIDERAR"),
                *mangas("Inquinat", tinta, 8.2, 2.0, x=8.55, y=15.6, letra="serif"),
            ],
            mediasDetalle=rojo if suplente else B,
        )
        if suplente:
            # Se ve el short rojo en Sarandí y ante Belgrano, Boca y Banfield.
            # Ante Central (F15) usaron la misma camiseta con short blanco.
            equipos = d["argentinosjuniors"]
            equipos["shortrojo"] = deepcopy(equipos["suplente"])
            equipos["shortrojo"].update(short=rojo, shortRibete=B)
        color, tinta = (B, N) if suplente else ("#078548", B)
        sumar(
            "nuevachicago",
            color,
            B,
            B,
            cuello=cuello(VERDE if suplente else N, ancho=1.5),
            mangas=color,
            corte="raglan",
            marca=marca("TBS", B, 22, 16, tam=0.82),
            puños=N,
            dibujo=None if suplente else bastones(N, color, 5),
            piezas=(
                [pano("M21,6 Q32,18 31,39 L27,36 17,16Z", N), pano("M17,11 Q18,20 28,24 L26,42 16,29Z", VERDE)]
                if suplente
                else []
            )
            + [
                vivo("M26,6 Q15,10 16,18 L18,49", VERDE if suplente else N, 0.39, True),
                estrellas(41.5, 12, 3, N, r=0.85),
                pano("M26.5,22 H37.5 V26.3 H45 V33.2 H19 V26.3 H26.5Z", AZ, borde=ORO, grosor=0.46),
                pano("M20,33.55 H44 V36.5 H20Z", ORO),
                *[
                    vivo(f"M19,{y} h.45 m.8,0 h.45 m.8,0 h.45 m.8,0 h.45 m.8,0 h.45", B, 0.38)
                    for y in (18, 19, 20, 21)
                ],
            ],
            textos=[
                letras("LA", ORO, 25.6, 8, 3.85),
                letras("NUEVA", ORO, 32, 23, 6.5),
                letras("SEGUROS", AZ, 35.71, 19.8, 2.3),
            ],
        )

        # Banco Córdoba y Tersuave. El óvalo del pecho lleva su propio borde.
        celeste = "#90c5e9"
        color, tinta = (N, celeste) if suplente else (celeste, N)
        sumar(
            "belgrano",
            color,
            N if suplente else celeste,
            celeste if suplente else N,
            cuello=cuello(N, ancho=1.8, suave=True),
            corte="raglan",
            puños=N,
            marca=marca("signia", tinta, 44, 10),
            laterales=N if not suplente else celeste,
            piezas=([pano("M12,7 L25,5 Q16,14 14,22 L10,17Z", tinta, True)] if suplente else [])
            + [
                *signia(N),
                pano(
                    "M21,31.2 L22.6,32.4 V35.7 L21,36.7Z M22.95,32.55 L24.65,31.4 V34 L22.95,35.55Z M24.8,34.35 V36.4 L23.1,35.9Z",
                    tinta,
                ),
            ],
            textos=[
                letras("Tersuave", "#2063ae", 28, 18, 4.6, d="tersuave-2014", huecos=True, fondo=B, borde=R),
                letras("Banco de", tinta, 34.7, 7.6, 2.3, 29.1, estilo="italic"),
                letras("Córdoba", tinta, 34.7, 10.1, 3.05, 38, estilo="italic"),
            ],
        )
        if not suplente:
            azul = "#204092"
            color, tinta = azul, B
            sumar(
                "godoycruz",
                color,
                color,
                color,
                cuello=cuello(tinta, "redondo"),
                marca=marca("ATHIX", tinta, 22, 15.7),
                puños=tinta,
                dibujo=dict(tipo="bastones", franjas=[(azul, 4), (B, 0.52)], repetir=7),
                piezas=[
                    pano("M13,5 H51 V16 L42,19 22,18 13,16Z", color),
                    pano("M12,7 H17 L20,10 H9Z", "#b4bed3", True),
                    *mendoza(),
                ],
                textos=[
                    letras("Mendoza", tinta, 26, 19, 4.3, 34, d="Mendoza", contorno=color),
                    letras("espíritu grande", "#54aece", 29, 21, 2.4, d="espíritu grande", contorno=color),
                    letras("CATA", "#ca2327", 37, 20, 6, d="CATA", contorno=B),
                    letras("INTERNACIONAL", B, 39.35, 12, 1.6, 35, contorno=AZ, contornoAncho=0.52),
                    *mangas("Casino", R, 7, 2.7, fondo=B, forma="rect"),
                ],
            )

        verde, naranja = "#146645", "#ff6527"
        color = naranja if suplente else B
        sumar(
            "banfield",
            color,
            naranja if suplente else N,
            verde,
            dibujo=dict(tipo="bandaR", color=verde, ancho=6),
            cuello=cuello(N, "redondo", ancho=1),
            marca=marca("nanque", N, 32, 14.6),
            mangas=verde if suplente else B,
            corte="raglan",
            piezas=bingo(21, N),
            textos=[
                letras("BINGO", N, 30, 12, 3.5, 33, contorno=B, contornoAncho=0.34),
                letras("LOMAS", N, 34, 16, 4.3, 35, contorno=B, contornoAncho=0.34),
            ],
        )

        granate = "#702539"
        color, tinta = (B, granate) if suplente else (granate, B)
        sumar(
            "lanus",
            color,
            granate,
            B,
            cuello=cuello(tinta, "redondo", ancho=1.4, ribetes=[color]),
            marca=marca("signia", color, 22.5, 19),
            escudo=(41.2, 19, 7.4),
            piezas=[
                pano("M10,7 L25,4 Q32,14 39,4 L54,7 60,14 Q32,5 4,14Z", tinta),
                pano("M13,17 H51 V20 H13Z M13,21 H51 V22 H13Z", tinta),
                vivo("M14,18 L21,24 V50 M14,21 L19,25 V50", tinta, 1, True),
                *signia(color),
                *bingo(25.5, tinta),
                estrellas(41.2, 14.2, 1, tinta, 0.7),
            ],
            textos=[
                letras("BINGO", tinta, 30, 10.8, 3.3, 36),
                letras("LANUS", tinta, 34, 13, 3.5, 36),
                letras("signia", color, 9, 8, 2, 46, giro=17, d="signia"),
            ],
        )

    # Jujuy. El frente que se ve en cancha es el de Refinor con la leyenda de la provincia.
    jj = "gimnasiajujuy"
    marino = "#171736"
    d[jj] = {}
    for tipo in ("titular", "suplente"):
        alt = tipo == "suplente"
        color = marino if alt else B
        d[jj][tipo] = modelo(
            jj,
            color,
            color,
            marino,
            cuello=cuello(color, ribetes=[B if alt else marino]),
            mangas=marino,
            corte="raglan",
            puños=B,
            marca=marca("signia", B, 46, 10.5, tam=0.8),
            dibujo=None
            if alt
            else dict(
                tipo="bastones", franjas=[(B, 1.85), (marino, 0.2), ("#a4c5eb", 1.38), (marino, 0.2)], repetir=5
            ),
            piezas=[
                pano("M19,28 H45 V34 H19Z", B),
                pano("M21,33 H38 V33.55 H21Z", "#72ab46"),
                *signia(B),
                vivo("M30.9,10 H33.1 V14.5 H30.9Z", marino if not alt else B, 0.28),
            ],
            mediasDetalle=B,
            shortRibete=B if alt else marino,
            ruedo=B if alt else None,
            textos=[
                letras("Viva", B if alt else N, 19.75, 9, 4.4, estilo="italic", giro=7, letra="serif"),
                letras("Jujuy", B if alt else N, 24.6, 10.4, 5.3, estilo="italic", giro=-7, letra="serif"),
                letras("REFIN", AZ, 32.3, 14, 4.55, 27.7, estilo="italic"),
                letras("O", "#80b745", 32.3, 4.2, 4.85, 37, estilo="italic"),
                letras("R", AZ, 32.3, 3.5, 4.5, 41.2, estilo="italic"),
                *mangas("COMODÍN", ORO, 7.3, 2, x=10.25, y=17.3, fondo=R, forma="rect"),
                *mangas("Credimás", B, 6.9, 1.58, x=8.45, y=14.1),
            ],
        )
    d["riverplate"]["tricolor"] = modelo(
        "riverplate",
        R,
        B,
        B,
        cuello=cuello(R, "redondo"),
        tiras=dict(color=B, hasta="hombro"),
        marca=marca("adidas", N, 32, 15.7),
        shortRibete=R,
        shortEscudo=[42, 56, 5.1],
        shortMarca=marca("adidas", R, 21.4, 56, tam=0.63),
        shortTiras=3,
        piezas=[
            pano("M28,5 H36 V50 H28Z", B),
            pano("M20,5 H25 V50 H20Z", N, True),
            vivo("M3,19 L13,13 Q21,8 28,10 M22,10 Q14,16 18,34 Q18,41 14,47", B, 1.22, True),
            vivo("M21,9 Q13,16 17,34 Q17,41 13,47", B, 0.28, True),
        ],
        textos=[letras("PETROBRAS", N, 28.8, 25, 4.3, estilo="italic", fondo=B, forma="rect")],
    )
    # La versión con pechera se distingue claramente en F11, F13 y F16.

    azul = "#77c6ee"
    vino = "#732339"
    d["arsenal"]["pechera"] = modelo(
        "arsenal",
        azul,
        azul,
        N,
        corte="raglan",
        cuello=cuello(vino, "redondo"),
        piezas=[
            pano("M14,7 H50 V28 Q32,39 14,28Z", vino),
            vivo("M14,28.5 Q32,39.5 50,28.5 M14,47 Q32,48 50,47", vino, 0.45),
            pano("M30.5,10 H33.5 L32,13Z", B),
        ],
        marca=marca("Mitre", B, 22, 14),
        textos=[letras("LIDERAR", B, 26.9, 22, 4.4, d="LIDERAR")],
    )
    d["arsenal"]["blanca"] = modelo(
        "arsenal",
        B,
        B,
        B,
        escudo=(32, 17.5, 7.1),
        corte="raglan",
        mangas=R,
        cuello=cuello(R, "v"),
        puños=azul,
        piezas=[
            pano("M14,6 H50 V17 Q32,12 14,17Z", azul),
            pano("M25,6 H32 V50 H25Z", R),
            pano("M32,6 H39 V50 H32Z", azul),
            vivo("M14,46 Q32,48 50,46", azul, 0.6),
            pano("M30.7,10 H33.3 L32,12Z", B),
        ],
        marca=marca("Mitre", R, 21, 12),
        textos=[letras("LIDERAR", B, 30, 23, 4.5, d="LIDERAR", fondo="#402039", forma="rect")],
    )
    # La alternativa naranja con bastones verdes también aparece en el Clausura.
    d["banfield"]["bastones"] = deepcopy(d["banfield"]["suplente"])
    d["banfield"]["bastones"].update(dibujo=bastones(VERDE, "#ff6129", 7), mangas=VERDE)
    # La gris plata con vivos azules se ve ante San Lorenzo y Estudiantes.
    gris = "#c1c4c5"
    d["godoycruz"]["plata"] = modelo(
        "godoycruz",
        gris,
        gris,
        AZ,
        cuello=cuello(gris, "redondo"),
        marca=marca("ATHIX", AZ, 21, 16),
        puños=AZ,
        piezas=[
            pano("M19,9 L22,10 14,23 14,18Z M14,29 L18,48 H14Z", AZ, True),
            vivo("M23,9 Q14,23 16,33 L19,48", AZ, 0.4, True),
            *mendoza(),
        ],
        textos=[
            letras("Mendoza", AZ, 26, 19, 4.4, 34, d="Mendoza"),
            letras("espíritu grande", AZ, 29, 18, 2.4, 34, d="espíritu grande"),
            letras("CATA", R, 37, 21, 6, d="CATA", contorno=AZ, contornoAncho=0.45),
            letras("INTERNACIONAL", AZ, 39.3, 12, 1.6, 35),
        ],
    )
    d["godoycruz"]["suplente"] = modelo(
        "godoycruz",
        B,
        B,
        B,
        corte="raglan",
        mangas=AZ,
        cuello=cuello(AZ, "redondo"),
        marca=marca("ATHIX", AZ, 21, 16),
        piezas=[pano("M14,12 L20,8 14,44Z", AZ, True), vivo("M21,7 Q16,22 15,43", AZ, 0.4, True)],
        textos=[
            letras("CATA", R, 26, 23, 6, d="CATA", contorno=AZ),
            letras("INTERNACIONAL", AZ, 28.3, 13, 1.6, 35),
            letras("Casino", R, 34, 23, 6),
            letras("de Mendoza", N, 37, 17, 2.4),
        ],
    )
    return d
