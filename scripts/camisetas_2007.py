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
            ]
            if suplente
            else [pano("M14,22 Q17,31 20,34 L21,50 H13Z", B, True)]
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
            + ([] if suplente else [pano("M3,16 L12,8 15,6 15,10 6,19Z M9,23 L14,17 V20 L11,24Z", R, True)])
            + [
                estrellas(32, 22.7, 5, r=0.57, paso=1.6),
                estrellas(27.5, 18, 1, r=0.6),
                estrellas(36.5, 18, 1, r=0.6),
            ],
            textos=[
                letras("TOPPER", tinta, 14.2, 9.2, 2, d="TOPPER"),
                letras("Bieckert", B, 30.4, 18, 5.4, fondo=N, forma="rect", letra="serif", borde=B),
                letras("CERVEZA", B, 32.1, 8, 1.25),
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
            escudo=(32, 19, 7),
            cuello=cuello(color, "redondo", ribetes=[acento]),
            puños=acento,
            piezas=[
                *umbro(B, 41, 13.3),
                vivo("M4,19 L12,9 L25,6", acento, 0.75, True),
                pano("M13,22 Q16,38 24,49 L21,49 Q16,44 13,35Z", acento, True),
            ],
            textos=[letras("Marquez", B, 30.7, 24, 5.9), *mangas("Marquez", B, 10, 2.6)],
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
                pano("M9,6 L25,4 25,6 11,10Z M13,31 Q20,34 17,50 H13Z", R),
                pano("M55,6 L39,4 39,6 53,10Z M51,31 Q44,34 47,50 H51Z", N),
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
            mediasDetalle=oro,
            piezas=[
                pano("M0,15 Q13,13 14,22 L9,27 H0Z", oro, True),
                vivo("M24,6 Q15,12 14,20 L20,48 M14,43 L26,49", B, 0.43, True),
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
            escudo=(32, 17.4, 6.9),
            mangasLisas=False,
            cuello=cuello(N, "redondo", ribetes=[R]),
            marca=marca("puma", tinta, 44, 12.4, tam=0.86, mangas=True, mangasEn=[7.2, 18, 0.56], colorMangas=B),
            dibujo=None if suplente else {"tipo": "mitades", "color": N},
            piezas=[
                pano("M24,4 L12,6 0,17 4,21 14,12 26,6Z", N),
                pano("M40,4 L52,6 64,17 60,21 50,12 38,6Z", R),
                vivo("M14,21 Q15,11 25,7", tinta, 0.35, True),
                pano("M23,21 H28 V21.6 H23Z", tinta, True),
            ],
            textos=flecha(tinta) + [letras("100", tinta, 22.4, 5, 2.4, letra="serif")],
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
                pano("M39,5 Q48,9 50,20 L63,19 52,6Z", tinta),
                vivo("M12,19 Q16,12 26,11 M38,11 Q46,12 50,19", tinta, 0.46),
            ],
            textos=mangas("Flecha Bus", tinta, 8.5, 2.25, y=18),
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
                pano("M13,12 L18,7 32,22 46,7 51,12 32,30Z M13,34 Q18,36 18,47 L13,49Z", tinta),
                pano("M51,34 Q46,36 46,47 L51,49Z", tinta),
                estrellas(32, 14.3, 1, r=0.7),
            ],
            textos=[
                letras("TOPPER", tinta, 13, 9.4, 2.1, d="TOPPER"),
                *mangas("", tinta, 5, 2.1, d="topper"),
                letras("TARJETA", tinta, 34, 15.5, 3.7, estilo="italic"),
                letras("SHOPPING", tinta, 37.3, 17.5, 3.7, estilo="italic"),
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
            mangasLisas=False,
            dibujo=dict(tipo="bastones", franjas=[(B, 1.4), (azul, 0.42)], repetir=23) if suplente else None,
            cuello=cuello(azul, "redondo", ribetes=[] if suplente else [oro, oro]),
            marca=marca("nike", tinta, 22, 14.5),
            puños=dict(color=tinta, grosor=0.1),
            piezas=[
                pano("M13,22 H51 V33 H13Z", B if suplente else oro),
                pano("M25,4 L12,7 0,18 3,21 14,11 26,7Z", color, True),
                estrellas(32, 12.2, 3, r=0.7),
            ],
            textos=[letras("MEGATONE", azul, 29.4, 24, 5.3), *mangas("GOODYEAR", tinta, 9, 2.2, x=13, y=11.6)],
            mediasFranjas={"color": tinta, "n": 2, "desde": 2.1, "alto": 0.7, "paso": 1.3},
        )

        # Banda blanca y tercera tricolor. La negra también figura en el catálogo.
        color, tinta = (N, B) if suplente else (B, N)
        panel = (
            [
                pano(
                    "M20,6 L24,6 Q31,12 29,12 Q27,12 13,13Z M14,20 Q20,26 16,31 Q21,36 18,50 L17,50 13,31Z",
                    R,
                    True,
                ),
                vivo("M17,8 L24,7 28,12 M14,17 Q23,27 16,42", R, 0.55, True),
            ]
            if suplente
            else []
        )
        sumar(
            "riverplate",
            color,
            N,
            B,
            escudo=(42.4, 16.2, 8.2),
            corte="raglan",
            dibujo=None if suplente else dict(tipo="bandaR", color="#d61026", ancho=8.4),
            cuello=cuello(color, "redondo", ribetes=[tinta]),
            tiras=dict(color=tinta, hasta="hombro", grosor=0.72),
            marca=marca("adidas", tinta, 32, 15.7),
            piezas=panel,
            textos=[
                letras("PETROBRAS", tinta, 30.5, 26, 4.5, estilo="italic", contorno=color, contornoAncho=0.48)
            ],
            shortRibete=B,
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
                mangasFondo=tinta,
                colorMangas=color,
                mangasEn=[10, 15, 0.69],
            ),
            piezas=[pano("M14,6 H20 L18,16Z M14,20 L23,24 H14Z M18,32 L19.5,50 H14Z", tinta, True)],
            textos=[letras("Quilmes", tinta, 30.2, 22, 5.6, d="quilmes-2014", huecos=True)],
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
            piezas=[pano("M30.8,11 H33.2 V15 H30.8Z", B)]
            if suplente
            else [pano("M3,15 Q32,4 61,15 L63,19 Q32,8 1,19Z", B)],
            marca=marca("Mitre", tinta, 21, 14, tam=0.93),
            textos=[letras("LIDERAR", B, 30, 23.6, 4.5, d="LIDERAR", fondo="#52213f", forma="rect")],
            ruedo=tinta,
        )
        cielo, negro = "#83c7ee", "#131827"
        color, tinta = (negro, B) if suplente else (B, negro)
        cuadros = [
            pano(f"M{39 + i * 2.1},{y + j * 2.1}h2.1v2.1h-2.1Z", B if (i + j) % 2 else cielo)
            for y, alto in [(5, 4), (37, 6)]
            for j in range(alto)
            for i in range(3)
        ]
        sumar(
            "racingclub",
            color,
            negro,
            negro if suplente else B,
            cuello=cuello(negro, "redondo") if suplente else cuello(B, "polo", tapeta=B),
            puños=dict(color=cielo if suplente else B, grosor=0.09),
            escudo=(42, 17, 7.3),
            marca=marca("nike", ORO if suplente else negro, 22, 17),
            dibujo=None if suplente else bastones(cielo, B, 7),
            mangasLisas=False,
            piezas=(cuadros if suplente else [])
            + [
                estrellas(42, 12.3, 1),
                pano("M25.8,28 A6.2,6.2 0 0 1 38.2,28 h-2 a4.2,4.2 0 0 0 -8.4,0Z", tinta),
                pano("M28.7,28 A3.3,3.3 0 0 1 35.3,28 h-1.6 a1.7,1.7 0 0 0 -3.4,0Z", tinta),
            ],
            textos=[letras("Macro", tinta, 36, 20.5, 6.1, d="Macro")],
        )
        color, tinta = (B, R) if suplente else ("#cf1020", B)
        sumar(
            "argentinosjuniors",
            color,
            B,
            B if suplente else R,
            cuello=cuello(tinta, ancho=1.7, suave=True),
            puños=dict(color=tinta, grosor=0.12),
            marca=marca("signia", tinta, 21.2, 16.5),
            piezas=[estrellas(41, 11.8, 4, r=0.72), vivo("M25,6 Q17,12 14,20", tinta, 0.4, True)]
            + (
                [
                    pano("M13.7,23 Q18,27 18,49 H13Z", R, True),
                    vivo("M17,8 L24,7 28,12 M14,17 Q23,27 16,42", R, 0.55, True),
                ]
                if suplente
                else []
            ),
            textos=[letras("LIDERAR", tinta, 29, 20.6, 4.3, d="LIDERAR")],
        )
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
                [pano("M17,6 L32,21 27,38 16,20Z", N), pano("M15,14 L29,25 26,41 16,32Z", VERDE)]
                if suplente
                else []
            )
            + [
                estrellas(41.5, 12, 3, N, r=0.85),
                *[
                    vivo(f"M19,{y} h.45 m.8,0 h.45 m.8,0 h.45 m.8,0 h.45 m.8,0 h.45", B, 0.38)
                    for y in (18, 19, 20, 21)
                ],
            ],
            textos=[
                letras("LA", ORO, 25.6, 8, 4, fondo=AZ, forma="rect"),
                letras("NUEVA", ORO, 32.2, 23, 6.5, fondo=AZ, forma="rect"),
                letras("SEGUROS", AZ, 36, 20, 1.7, fondo=ORO, forma="rect"),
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
            costura=tinta,
            puños=N,
            marca=marca("signia", tinta, 44, 10),
            laterales=N if not suplente else celeste,
            piezas=[pano("M12,7 L25,5 Q16,14 14,22 L10,17Z", tinta, True)] if suplente else [],
            textos=[
                letras("Tersuave", "#2063ae", 28, 18, 4.6, d="tersuave-2014", huecos=True, fondo=B, borde=R),
                letras("Banco Córdoba", B if suplente else N, 35, 19, 3.3),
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
                    pano("M16,26 a2.4,2.4 0 1,1 4.8,0Z", "#f49631"),
                ],
                textos=[
                    letras("Mendoza", tinta, 26, 19, 4.3, 34, d="Mendoza", contorno=color),
                    letras("espíritu grande", "#54aece", 29, 21, 2.4, d="espíritu grande", contorno=color),
                    letras("CATA", "#ca2327", 37, 20, 6, d="CATA", contorno=B),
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
            costura=B if suplente else verde,
            costuraAncho=0.55,
            piezas=[vivo("M17,26 L19,32 19,36 M19,32 L22,24 M21,36 V32 L24,27", N, 0.9)],
            textos=[
                letras("BINGO", N, 30, 12, 3.5, 31, contorno=B, contornoAncho=0.34),
                letras("LOMAS", N, 34, 16.4, 4.3, 33, contorno=B, contornoAncho=0.34),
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
                vivo("M22,26 L24,32 V36 M24,32 L27,25 M27,36 V32 L29,26", tinta, 0.75),
            ],
            textos=[
                letras("BINGO", tinta, 30, 12, 3.3, 36),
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
                vivo("M20,9 Q18,5 15,11 L17,13 19,11 M18,9 L21,12", B, 0.8),
            ],
            mediasDetalle=B,
            shortRibete=B if alt else marino,
            ruedo=B if alt else None,
            textos=[
                letras("Viva", B if alt else N, 20, 8, 3.8, estilo="italic"),
                letras("Jujuy", B if alt else N, 25, 9.4, 4.5, estilo="italic"),
                letras("REFIN", AZ, 32.3, 14, 4.55, 27.7, estilo="italic"),
                letras("O", "#80b745", 32.3, 4.2, 4.85, 37, estilo="italic"),
                letras("R", AZ, 32.3, 3.5, 4.5, 41.2, estilo="italic"),
                *mangas("COMODIN", B, 7, 1.9, x=9.1, y=17.8, fondo=R, forma="rect"),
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
        shortTiras=3,
        piezas=[
            pano("M28,5 H36 V50 H28Z", B),
            pano("M20,5 H25 V50 H20Z", N, True),
            vivo("M3,19 L13,13 Q32,7 51,13 L61,19 M14,12 Q15,32 21,48 M50,12 Q49,32 43,48", B, 1.3),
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
        piezas=[pano("M14,7 H50 V28 Q32,39 14,28Z", vino)],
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
        ],
        marca=marca("Mitre", R, 21, 12),
        textos=[letras("LIDERAR", B, 30, 23, 4.5, d="LIDERAR", fondo=N, forma="rect")],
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
            pano("M16,26 a2.4,2.4 0 1,1 4.8,0Z", "#f49631"),
        ],
        textos=[
            letras("Mendoza", AZ, 26, 19, 4.4, 34, d="Mendoza"),
            letras("espíritu grande", AZ, 29, 18, 2.4, 34, d="espíritu grande"),
            letras("CATA", R, 37, 21, 6, d="CATA", contorno=AZ, contornoAncho=0.45),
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
        piezas=[pano("M14,12 L20,8 14,44Z", AZ, True)],
        textos=[
            letras("CATA", R, 26, 23, 6, d="CATA", contorno=AZ),
            letras("Casino", R, 34, 23, 6),
            letras("de Mendoza", N, 37, 17, 2.4),
        ],
    )
    return d
