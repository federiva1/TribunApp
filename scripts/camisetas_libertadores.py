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
        arse["textos"] = [t for t in arse["textos"] if t.get("d") != "jhg-2014"]
        arse["marca"].update(x=23, y=20.4, tam=0.65)
        arse["piezas"] = [p for p in arse.get("piezas", []) if not p["d"].startswith("M29.60,16.6 a2.6,2.6")]
        emblema_copa(arse, 23, 15.3, 1.12, 0)
        d.setdefault("arsenal", {})[tipo] = arse

        nob = local("newells-2014" + ("-blanca" if suplente else ""))
        nob["textos"] = nob["textos"][:1]
        nob.update(short=B if suplente else N, medias=N)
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
            marca=marca("topper", color, 22, 15.3, tam=0.84),
            piezas=[
                pano("M12,12 L18,6.6 32,17 46,6.6 52,12 32,26Z", tinta),
                estrellas(41, 12.9, 1),
                *[vivo(f"M14,{22 + i * 2} l6,3", tinta, 0.26, True) for i in range(8)],
            ],
            textos=[
                letras("SAMSUNG", tinta, 33.5, 23, 5.2, d="samsung"),
                letras("UM", tinta, 16, 7, 3.6, 53, giro=43, d="UM"),
            ],
        )
        # Se ve UM en ambas mangas ante Paranaense.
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
            escudo=(32, 18.6, 8.7),
            cuello=cuello(tinta, ancho=1.3, hondo=9.8, suave=True),
            marca=marca("kdy", tinta, 21.1, 13, tam=0.8),
            corte="raglan",
            costura=tinta,
            costuraAncho=0.44,
            puños=dict(color=tinta, grosor=0.08),
            piezas=[
                estrellas(41, 11.8, 3, r=1.05),
                vivo("M21,27 Q23,23 25,27 L20,32 Q19,35 22,34 L28,28 Q30,25 27,25 L20,30", tinta, 0.86),
                vivo("M14,22 Q16,31 15,42 L18,48 M14,46 Q32,48 50,46", tinta, 0.42, True),
            ],
            textos=[
                letras("Fundación", tinta, 28, 14, 3.3, 35.4),
                letras("Club Atlético", tinta, 31, 15, 3, 36.5),
                letras("LANÚS", tinta, 34.6, 12, 3.8, 36, d="LANÚS"),
                *mangas("Sinteplast", tinta, 8.5, 2.2, y=18, d="Sinteplast"),
            ],
            mediasFranjas={"color": B, "n": 7, "desde": 1, "alto": 0.56, "paso": 2.3},
        )
        if suplente:
            lanus["piezas"].insert(0, pano("M14,18 Q32,23 50,18 V28 Q32,33 14,28Z", granate))
            lanus["escudo"]["y"] = 15.3
            lanus["piezas"][2] = vivo(
                "M20,22 Q22,19 24,22 L20,26 Q20,28 22,27 L26,23 Q27,21 25,21 L20,25", B, 0.76
            )
            lanus["escudo"]["ancho"] = 7.1
            for t in lanus["textos"][:3]:
                t.update(color=B, y=round(t["y"] - 5.6, 1))
        emblema_copa(lanus, 11.6, 13.2, 0.87)
        color, tinta = (B, R) if suplente else ("#7f1d2b", B)
        sumar(
            "caracas",
            color,
            color,
            color,
            cuello=cuello(tinta, "redondo" if suplente else "v"),
            corte="raglan",
            tiras=dict(color=tinta, hasta="hombro"),
            marca=marca("adidas", "#7f1d2b", 22, 12.3, tam=0.74),
            piezas=[
                pano("M13,19 H51 V28 H13Z" if suplente else "M0,6 H64 V16 H50 V11 L32,18 14,11 V16 H0Z", tinta),
                pano("M17,10 a1.55,1.55 0 1,0 3.1,0 a1.55,1.55 0 1,0 -3.1,0Z", R),
                pano("M17,10.2 L20,9.5 Q19.2,12.9 17,10.2Z", "#204fa8", borde=B, grosor=0.3),
            ],
            textos=[
                letras("DIRECTV", B, 25, 12, 2.8, fondo="#155594", forma="rect", d="DIRECTV"),
                letras("maltín", AMARILLO, 35, 23, 6.8, estilo="italic", contorno=AZ),
                letras("POLAR", B, 39.8, 8, 2.2, fondo=R),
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
            dibujo=None if suplente else bastones(N, B, 7),
            mangasLisas=False,
            piezas=[pano("M13,5 H51 V23 H13Z", dorado)] if suplente else [],
            puños=dorado,
            marca=marca("puma", N if suplente else dorado, mangas=bool(suplente)),
            textos=[
                letras("GUARAVITON", N, 28.4, 27.8, 5.3, fondo=dorado if suplente else AMARILLO, forma="rect")
            ]
            + (
                []
                if suplente
                else [
                    *mangas("GUARAVITON", N, 9, 2.3, fondo=dorado, forma="rect"),
                    letras("TelexFREE", N, 42, 22, 4.7, fondo=B, forma="rect"),
                ]
            ),
        )
        verde = "#006544"
        color, tinta = ("#22282d", "#c9ef42") if suplente else (verde, B)
        sumar(
            "santoslaguna",
            color,
            N,
            B if not suplente else N,
            escudo=(32, 16, 8.6),
            mangas=color if suplente else B,
            cuello=cuello(tinta, ancho=1.2),
            marca=marca("puma", B, 21, 14),
            piezas=[]
            if suplente
            else [
                pano(f"M14,{y} H50 v{g} H14Z", B)
                for y, g in [(20.8, 1.7), (23, 1.6), (32, 1.5), (37, 1.3), (41.3, 1.2), (45, 0.7)]
            ],
            textos=[
                letras("SORIANA", B, 29.6, 23, 4.4),
                letras("Peñoles", B, 19.5, 8, 2.2, 41),
                letras("P", B, 20, 5, 5.5, 22),
            ],
        )
        crema, vino = "#fff6df", "#89142b"
        color, tinta = (vino, crema) if suplente else (crema, vino)
        sumar(
            "universitario",
            color,
            color,
            color,
            cuello=cuello(tinta, "boton", ancho=1.4),
            puños=dict(color=tinta, grosor=0.21),
            piezas=umbro(tinta),
            textos=[
                *mangas("CRISTAL", B, 8, 2.3, fondo=vino, forma="rect"),
                *[letras("HYUNDAI", tinta, 36, 14, 2.4, x, giro=ang) for x, ang in [(16, -90), (48, 90)]],
            ],
        )
        color = N if suplente else "#3199db"
        sumar(
            "ohiggins",
            color,
            color,
            color,
            cuello=cuello(color, "redondo"),
            piezas=[
                pano("M22,4 H27 V50 H22Z M37,4 H42 V50 H37Z", "#202329" if suplente else "#3da1e1"),
                estrellas(41.5, 12.3, 1, B),
                pano("M20,29 C16,24 22,22 23,26 C25,20 30,24 27,29 L25,33 Q23,36 21,34Z", B),
            ],
            marca=marca("DIADORA", B, 22, 16),
            textos=[letras("vtr", B, 34, 14, 9.4, 37), letras(".", B, 34, 2.5, 8, 29)],
        )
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
            textos=[
                letras(
                    "POSTOBÓN",
                    B if suplente else AZ,
                    29.5,
                    27,
                    5.5,
                    contorno=N if suplente else B,
                    giro=0 if suplente else 22,
                )
            ],
        )
        color, tinta = (B, "#1262ac") if suplente else ("#c3132d", B)
        sumar(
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
                pano("M32.5,26 h5 l-3,3.5 h-5Z", "#f69625"),
                pano("M37.5,17.4 a4,4 0 1,0 8,0 a4,4 0 1,0 -8,0Z", N, borde=B, grosor=0.3),
                vivo("M39,15 l5,4 M39,16.5 l4.2,3.6 M40,14 l4.5,4", R, 0.85),
                estrellas(41.5, 12.4, 1),
            ],
            textos=[
                letras("CAP", B, 18.5, 5.9, 3.2, 41.5, letra="serif"),
                letras(
                    "CAIXA",
                    tinta,
                    32,
                    26,
                    8,
                    estilo="italic",
                    contorno=N if not suplente else B,
                    contornoAncho=0.49,
                ),
                letras("umbro", N if suplente else B, 20.8, 7, 2, 22),
            ],
        )
        color, tinta = (B, R) if suplente else (R, AMARILLO)
        sumar(
            "anzoategui",
            color,
            color,
            color,
            cuello=cuello(tinta, "redondo"),
            piezas=[]
            if suplente
            else [pano(f"M14,{9 + j * 2.45} H50 v{2 - j * 0.19} H14Z", tinta) for j in range(10)],
            marca=marca("SKYROS", N if not suplente else R),
            puños=tinta,
            textos=[letras("Gobierno de", N, 28, 13, 2.6), letras("Anzoátegui", N, 33, 22, 4.9)],
        )
        color, tinta = (B, AZ) if suplente else (AZ, B)
        sumar(
            "cerroporteno",
            color,
            B,
            B,
            cuello=cuello(AZ, "v"),
            marca=marca("DIADORA", tinta),
            dibujo=None if suplente else bastones(R, AZ, 5),
            piezas=[pano("M37,5 H42 V50 H37Z", AZ), pano("M42,5 H47 V50 H42Z", R)] if suplente else [],
            textos=[
                letras("VISIÓN", tinta, 24, 12, 2.6),
                letras("tigo", tinta, 33.3, 22, 10.5, contorno=B if suplente else AZ, contornoAncho=0.32),
            ],
            puños=R,
        )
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
            textos=[
                letras("DIRECTV", B, 29.5, 20, 4.8, d="DIRECTV", fondo=N if suplente else color, forma="rect"),
                letras("MEDIAS", B, 34, 8, 2.3),
                letras("ROLAND", B, 37, 14, 3.3),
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
            puños=dict(color=azul, ribetes=[R, B]),
            piezas=umbro(tinta) + [estrellas(41, 12.5, 3, r=0.65)],
            textos=[letras("antel", tinta, 31, 21, 7.2)],
        )
        color, tinta = (B, AZ) if suplente else (AMARILLO, B)
        sumar(
            "thestrongest",
            color,
            B if suplente else N,
            B if suplente else N,
            cuello=cuello(B if suplente else N),
            dibujo=None if suplente else bastones(N, AMARILLO, 7),
            mangasLisas=False,
            piezas=[] if suplente else [pano("M14,22 H50 V32 H14Z", N)],
            textos=[
                letras("tigo", tinta, 30.5, 18, 9.5),
                letras("Bagó", R if suplente else N, 21, 6, 2.6, contorno=AMARILLO if not suplente else B),
                letras("ACEROS", AZ, 39, 9, 2.2, contorno=B),
                letras("AREQUIPA", AZ, 41.6, 12, 2.6, contorno=B),
            ],
        )
        color, tinta = (B, R) if suplente else (R, AMARILLO)
        sumar(
            "unionespanola",
            color,
            AZ,
            R,
            cuello=cuello(tinta, "redondo"),
            marca=marca("Joma", N if suplente else B),
            puños=tinta,
            piezas=[pano("M14,10 H50 V17 H14Z", AMARILLO)]
            if suplente
            else [pano("M13,6 H25 L26,9 13,12Z M13,22 Q20,28 18,50 H13Z", AMARILLO, True)],
            textos=[
                letras("UNIVERSIDAD", tinta, 25, 21, 2.7),
                letras("SEK", tinta, 33, 25, 9),
                *([letras("Bruno Fritsch", N, 38, 17, 2.6)] if suplente else []),
                *mangas("vtr", tinta, 6, 2.6),
            ],
        )
        sumar(
            "penarol",
            AMARILLO,
            N,
            AMARILLO,
            cuello=cuello(N),
            mangas=N,
            dibujo=None if suplente else bastones(N, AMARILLO, 7),
            corte="raglan",
            marca=marca("puma", N),
            piezas=[pano("M13,23 L17,48 H13Z", N, True)] if suplente else [],
            textos=[letras("antel", N if suplente else B, 31, 19, 7), *mangas("TRAMONTINA", B, 9.6, 2)],
        )
        cel = "#72b5ee"
        zig = "M12,17 L18,23 24,17 30,23 36,17 42,23 48,17 54,23"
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
            piezas=[estrellas(41, 11.3, 3, r=0.7)]
            + ([vivo(zig, "#a9aaac", 5), vivo(zig, B, 3.2), vivo(zig, cel, 1.95)] if suplente else []),
            textos=[
                letras("Banrisul", N, 31, 25, 6, contorno=B, contornoAncho=0.36),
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
            puños=dict(color=tinta, grosor=0.19),
            piezas=umbro(tinta),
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
                pano("M40,27 l2,-4 2,4Z", AMARILLO),
            ],
            textos=[
                letras("NSA", tinta, 19.8, 5.8, 2.5, 21, estilo="italic"),
                letras("BANCO", B, 24.5, 8, 2, 24.5),
                letras("CONTINENTAL", B, 28, 19, 3.3, 29.5),
                letras("Personal", tinta, 34, 14, 3.8, estilo="italic"),
                letras("KIA", tinta if suplente else R, 40, 9, 3.8, fondo=color, borde=tinta if suplente else R),
            ],
        )
        azul = "#193f94"
        color, tinta = (B, azul) if suplente else (azul, B)
        sumar(
            "cruzeiro",
            color,
            azul if suplente else B,
            B,
            escudo=None,
            cuello=cuello(tinta, "redondo", ancho=1.3),
            marca=marca("olympikus", tinta),
            piezas=[
                estrellas(x, y, 1, tinta, r=r)
                for x, y, r in [
                    (42, 12, 1.3),
                    (39, 16.2, 1.5),
                    (46, 15, 1.3),
                    (42.5, 20.7, 1.48),
                    (43.6, 16.6, 0.75),
                ]
            ],
            textos=[
                *mangas("GUARÁ", tinta, 8, 2.6, x=15.5, y=10.9),
                *mangas("MIX", tinta, 5, 2.4, x=15.6, y=13.3),
                letras("BANCO", "#ff7821", 26.8, 11, 3.4, 25.1),
                letras("BMG", "#ff7821", 35.4, 23, 9, contorno=tinta),
            ],
        )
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
            textos=[
                letras("Brightstar", tinta, 29.8, 20, 4.4, 35),
                letras("Serving wireless", tinta, 32.8, 13, 1.8, 36),
                letras("✳", tinta, 30, 5, 6, 21),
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
    arse["mangas"] = arse["camiseta"]
    arse["piezas"] = arse["piezas"][1:]
    arse["textos"] = [t for t in arse["textos"] if t["t"] != "CBSé"]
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
        piezas=[vivo(f"M14,{y} H50", "#bcaa87", 0.25) for y in (20, 27, 34, 41, 48)],
        puños="#bf9c5c",
        textos=[letras("GUARAVITON", N, 29, 27.8, 5.6, fondo=AMARILLO, forma="rect")],
    )
    roja = deepcopy(d["nacionalpy"]["suplente"])
    roja.update(camiseta="#af1c2a", short="#234fa5", medias="#af1c2a", cuello=cuello(B, "redondo"), puños=B)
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
    d["caracas"]["suplente"]["textos"] = deepcopy(d["caracas"]["titular"]["textos"])
    d["caracas"]["suplente"]["tiras"]["color"] = "#8f1728"
    d["caracas"]["titular"]["tiras"]["color"] = "#7f1d2b"
    d["lanus"]["caracas"] = deepcopy(d["lanus"]["suplente"])
    d["lanus"]["caracas"].update(
        short=B, medias=B, mediasFranjas=dict(color=granate, n=7, desde=1, alto=0.45, paso=1.95)
    )
    d["velezsarsfield"]["todablanca"] = deepcopy(d["velezsarsfield"]["titular"])
    d["velezsarsfield"]["todablanca"]["short"] = B
    return d
