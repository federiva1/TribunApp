"""Camisetas de los torneos completos (Transición 2014 y Apertura 2001) que no están en las campañas de Racing.

Las de Racing y las que usó cada rival ante Racing viven en scripts/previa-racing-kits.py. Acá van las demás (la otra
camiseta de cada equipo) y la tabla de qué se puso cada uno en cada fecha, leída de los cuadros de los videos del
partido en YouTube (i.ytimg.com). Lo usan scripts/transicion-2014.py y scripts/apertura-2001.py.
"""

import importlib.util
from pathlib import Path

_espec = importlib.util.spec_from_file_location("previa_racing_kits", Path(__file__).with_name("previa-racing-kits.py"))
base = importlib.util.module_from_spec(_espec)
_espec.loader.exec_module(base)

B, KITS = base.B, base.KITS
kit, gk, m, calco, puno, pano_manga, mover = base.kit, base.gk, base.m, base.calco, base.puno, base.pano_manga, base.mover
dos_lados, dos_calcos, en_los_dos, estrellas, disco, ovalo, penalty = (
    base.dos_lados, base.dos_calcos, base.en_los_dos, base.estrellas, base.disco, base.ovalo, base.penalty)
V14 = "Cuadros de los videos del Torneo de Transición 2014 (Fútbol para Todos)"
NEGRO = "#17181c"


def pelota(color, dibujo):
    """La pelotita del Banco Ciudad en los colores de cada camiseta."""
    disco_, lineas = base.PELOTA_CIUDAD
    return [{**disco_, "color": color}, {**lineas, "borde": dibujo}]


def ciudad(color, **extra):
    return {"t": "Banco Ciudad", "color": color, "x": 34, "y": 30.4, "tam": 4.3, "ancho": 23, "gordo": True, **extra}


def bbva(color, y=30.6):
    """«BBVA» gordo y «Francés» fino, en el mismo renglón."""
    return [{"t": "BBVA", "color": color, "x": 25.4, "y": y, "tam": 4.6, "ancho": 11.4, "gordo": True},
            {"t": "Francés", "color": color, "x": 38.6, "y": y, "tam": 4.6, "ancho": 13.2}]


def macro(color, fondo, y=30.4, x=32):
    """El semicírculo del banco arriba de «Macro»."""
    return ([{"d": f"M{x - 4.4},{y - 5.8} A4.4,4.4 0 0 1 {x + 4.4},{y - 5.8} Z", "color": color},
             {"d": f"M{x - 2.8},{y - 5.8} A2.8,2.8 0 0 1 {x + 2.8},{y - 5.8}", "borde": fondo, "grosor": 0.45},
             {"d": f"M{x - 1.5},{y - 6.2} a1.5,1.5 0 1,0 3,0 a1.5,1.5 0 1,0 -3,0 Z", "color": color, "borde": fondo, "grosor": 0.4}],
            {"t": "Macro", "color": color, "x": x, "y": y, "tam": 7, "ancho": 19.4, "gordo": True})


def bingo(color, fondo, y=33):
    """El recuadro de Bingo Bahía de Olimpo."""
    return ([{"d": f"M22.4,{y - 3.4} H41.6 V{y + 3.6} H22.4 Z", "borde": color, "grosor": 0.4, **({"color": fondo} if fondo else {})}],
            calco("bingo-2014", color, 32, y, 16.4))


def tersuave(color, borde, fondo=None):
    """Tersuave en su óvalo y Provincia NET abajo (Belgrano)."""
    return ([{"d": "M25,22.2 H39 A3.1,3.1 0 0 1 39,28.4 H25 A3.1,3.1 0 0 1 25,22.2 Z", "borde": borde, "grosor": 0.45, **({"color": fondo} if fondo else {})}],
            [calco("tersuave-2014", color, 32, 25.3, 15), calco("provincia-2014", color, 29.2, 32, 13.2),
             {"t": "NET", "color": color, "x": 33.4, "y": 36.5, "tam": 2.4, "ancho": 4.8}, calco("provincia-p-2014", color, 40.2, 33.6, 5.4),
             *dos_lados("URQUIZA", color, 15.2, 11.4, 3, 9, 36)])


def listas_ciclon(roja, filete):
    """Las rayas de un solo lado de San Lorenzo 2014: una roja más gruesa por el escudo y, a cada lado, un par de hilos."""
    return [{"d": f"M{x},{y} V50", "borde": roja, "grosor": g} for x, y, g in ((41.2, 11.8, 1.2), (44.1, 13.2, 0.65), (38.4, 10.6, 0.65))] + [
            {"d": f"M{x},{y} V50", "borde": filete, "grosor": 0.42} for x, y in ((39.85, 11.2), (42.7, 12.4))]


def v_velez(arriba, abajo=None):
    """La V de Vélez 2014: nace en las sisas y se junta en el medio del pecho; con `abajo` va en dos colores."""
    if not abajo:
        return [{"d": "M12.9,10.4 L32,20.8 L51.1,10.4 L50.2,20.4 L32,30.4 L13.8,20.4 Z", "color": arriba}]
    return [{"d": "M12.9,10.2 L32,20.2 L51.1,10.2 L50.7,14.9 L32,25 L13.3,14.9 Z", "color": arriba},
            {"d": "M13.4,15.7 L32,25.8 L50.6,15.7 L50.1,20.4 L32,30.4 L13.9,20.4 Z", "color": abajo}]


def um(color):
    return [*dos_lados("UM", color, 10.9, 16.9, 3.4, 4.9, -47), *dos_lados("UNIVERSIDAD", color, 9.7, 18, 1.2, 6, -47),
            *dos_lados("DE MORÓN", color, 8.7, 19, 1.2, 5.4, -47)]


# El contorno de la banda de Tigre, tomado de la foto de la prenda: sube del costado al hombro y baja hacia la cadera.
BANDA_TIGRE = "M14,15 L18.1,13.5 L24.3,11.9 L33.5,9.8 L50.5,5.8 L50.5,20.6 L45,23.8 L50.5,39.6 L50.5,50 L38.2,50 L28.4,25.7 L13,28.8 Z"
# El canesú y las mangas de otro color, con la costura curva del cuello a la axila.
HOMBROS = "M24.6,4 L12.5,8 L1.5,18.5 L8,25.5 L14,20.5 C15.4,16.4 18.4,13.4 26.8,10.2 Z"
AURI = "#f3b11f"

SUPLENTES = {
    "newells-2014-roja": kit(
        "Newell's", "2014", "Suplente Topper rojo oscuro entera con puños negros (Banco Ciudad)", V14 + ": Maxi Rodríguez ante Boca",
        camiseta="#b3192c", mangas="#b3192c", mangasLisas=True, cuello={"tipo": "redondo", "color": "#a01526", "ancho": 1.4},
        piezas=[*puno(NEGRO, 0.14), disco(21, 17, 2.7, color="#8c1424", borde="#4c1018", grosor=0.3), *pelota(B, "#b3192c")],
        escudo={"lugar": "izquierda", "x": 42, "y": 16.6, "ancho": 7.8},
        textos=[{"t": "40", "color": "#3d0d14", "x": 21, "y": 17.8, "tam": 2, "ancho": 3}, ciudad(B), *dos_lados("Banco Ciudad", B, 9.9, 15.2, 2.5, 11, 43)],
        short=NEGRO, medias=NEGRO, mediasDetalle="#b3192c", arquero=KITS["newells-2014"]["arquero"]),
    "newells-2014-blanca": kit(
        "Newell's", "2014", "Suplente Topper blanca con un hombro rojo y el costado de abajo negro (Banco Ciudad)", V14 + ": ante Lanús",
        camiseta=B, mangas=B, mangasLisas=True, cuello={"tipo": "redondo", "color": B, "ancho": 1.8},
        piezas=[{"d": "M12.5,8 L25,4 L31,10 L14,33.4 V20.5 Z", "color": "#cf1f31"}, {"d": "M51,29.4 L51,51 L28.6,51 Z", "color": NEGRO},
                *puno("#cf1f31", 0.2), *puno(NEGRO, 0.12), *pelota(NEGRO, B)],
        textos=[ciudad(NEGRO), *dos_lados("Banco Ciudad", NEGRO, 8.9, 15.9, 2.3, 9.4, 43)],
        short=B, medias=B, arquero=KITS["newells-2014"]["arquero"]),
    "gimnasialp-2014-titular": kit(
        "Gimnasia", "2014", "Titular Penalty blanca con la franja azul marino y cuello a rayas (Liderar)", V14 + ": ante Tigre y Newell's",
        camiseta=B, dibujo={"tipo": "franja", "color": "#1a2040", "desde": 43, "hasta": 73}, mangas=B, mangasLisas=True,
        cuello={"tipo": "redondo", "color": "#1a2040", "ancho": 2.2, "hondo": 8.6, "ribetes": [B, B], "ribetesEn": [0.38, 0.7], "grosor": 0.35},
        piezas=[*puno("#1a2040", 0.2), *[pano_manga([(q, -0.1), (q - 0.045, 1.1)], borde=B, grosor=0.4) for q in (0.86, 0.92)], *penalty("#1a2040", 20.6, 16)[0],
                {"d": "M28.4,22 L36,22", "borde": "#1a2040", "grosor": 0.45},
                {"calco": "gelp-forma-2014", "color": "#1a2040", "x": 42.4, "y": 16.6, "ancho": 6.8},
                {"calco": "escudo-gelp-2014", "color": B, "x": 42.4, "y": 16.6, "ancho": 6.2}],
        escudo=False,
        textos=[*penalty("#1a2040", 20.6, 16)[1], {"t": "PLP", "color": "#1a2040", "x": 32.2, "y": 20.8, "tam": 3.7, "ancho": 8.4},
                {"t": "LIDERAR", "color": B, "x": 32, "y": 32.6, "tam": 5.4, "ancho": 23, "gordo": True}, *dos_lados("RapiCuota$", "#1a2040", 9.4, 16.4, 2.5, 9.6, 43)],
        short=B, medias=B,
        # Monetti, de celeste con pantalón negro ante Central.
        arquero=gk("#4aaee0", cuello="#17324a", short=NEGRO, medias=NEGRO, escudo={"lugar": "izquierda"}, marca=m("texto", "#17324a", "penalty", tam=0.9))),
    "sanlorenzo-2014-blanca": kit(
        "San Lorenzo", "2014", "Suplente Lotto blanca con mangas y costados azules y rayas de un solo lado (Banco Ciudad)", V14 + ": ante Tigre, Olimpo y Newell's",
        camiseta=B, mangas="#262d49", mangasLisas=True, corte="raglan", cuello={"tipo": "v", "color": "#c61a2e", "hondo": 9.8, "ancho": 1.5}, ruedo="#c61a2e",
        piezas=[{"d": HOMBROS, "color": "#262d49", "espejo": True}, *listas_ciclon("#c61a2e", "#262d49"),
                {"d": "M14,20.5 C16.4,25 17.2,32 16.2,50 L13,50 V20 Z", "color": "#262d49", "espejo": True}, *puno("#c61a2e", 0.08),
                {"d": "M18.6,18.4 h7 v2.7 h-7 Z", "color": "#8ec9ec"}, {"d": "M18.6,19.3 h7 v0.9 h-7 Z", "color": B}, *pelota("#262d49", B),
                *en_los_dos("M-1.3,0.2 L0.4,-0.5 L1.5,-1.4 L0.9,0 L1.3,1.2 L0.2,0.4 L-0.8,1 L-0.6,0.4 Z", 17.6, 8.6, 0.72, 43, color=B)],
        escudo={"lugar": "izquierda", "x": 41.2, "y": 18.4, "ancho": 6.6}, textos=[ciudad("#262d49"), *dos_lados("despegar", B, 12.7, 12.9, 2.9, 8.2, 43)],
        short=B, medias=B, mediasFranjas={"colores": ["#262d49", "#c61a2e"], "n": 2, "desde": 1.2, "alto": 0.7, "paso": 0.75}, arquero=KITS["sanlorenzo-2014"]["arquero"]),
    "sanlorenzo-2014-azul": kit(
        "San Lorenzo", "2014", "Azul marino Lotto con rayas finas de un solo lado y vivos rojos (Banco Ciudad)", V14 + ": el 3-0 a Quilmes",
        camiseta="#1f2440", mangas="#1f2440", mangasLisas=True, cuello={"tipo": "v", "color": "#c61a2e", "hondo": 9.8, "ancho": 1.1}, ruedo="#c61a2e",
        piezas=[*listas_ciclon("#c61a2e", "#e9ecf4"), *puno("#c61a2e", 0.08), {"d": "M18.6,18.4 h7 v2.7 h-7 Z", "color": "#8ec9ec"}, {"d": "M18.6,19.3 h7 v0.9 h-7 Z", "color": B},
                *pelota(B, "#1f2440"), *en_los_dos("M-1.3,0.2 L0.4,-0.5 L1.5,-1.4 L0.9,0 L1.3,1.2 L0.2,0.4 L-0.8,1 L-0.6,0.4 Z", 17.6, 8.6, 0.72, 43, color=B)],
        escudo={"lugar": "izquierda", "x": 41.2, "y": 18.4, "ancho": 6.6}, textos=[ciudad(B), *dos_lados("despegar", B, 12.7, 12.9, 2.9, 8.2, 43)],
        short="#1f2440", medias="#1f2440", arquero=gk("#d9dde3", short="#d9dde3")),
    "banfield-2014-naranja": kit(
        "Banfield", "2014", "Suplente Penalty naranja con la franja verde y blanca (Banco Provincia)", V14 + ": ante Estudiantes y Defensa",
        **{k: v for k, v in KITS["banfield-2014"]["arquero"].items() if k not in ("textos", "short", "medias")}, mangas="#f4691c", mangasLisas=True,
        textos=[*[t for t in KITS["banfield-2014"]["arquero"]["textos"] if t.get("d") != "cartasur-2014"], *dos_calcos("cartasur-2014", "#1b1d22", 10.2, 16.6, 8.4, 43)],
        short="#13633d", medias="#13633d",
        # Servio, de celeste en el partido con Defensa.
        arquero=gk("#8cc3e6", cuello="#17324a", short=NEGRO, medias=NEGRO, escudo={"lugar": "izquierda"}, marca=None)),
    "estudiantes-2014-blanca": kit(
        "Estudiantes", "2014", "Suplente Adidas blanca con un bastón rojo que se deshace hacia abajo (DIRECTV)", V14 + ": ante Banfield, Olimpo e Independiente",
        camiseta=B, mangas=B, mangasLisas=True, tiras={"color": NEGRO, "hasta": "hombro", "grosor": 0.72}, cuello={"tipo": "solapa", "color": B, "hondo": 10.4, "interior": "#d8dade"},
        # El bastón, entero por el escudo, se va aclarando desde la cintura.
        piezas=[{"d": "M39.4,4 H44.2 V25 H39.4 Z", "color": "#d3203a"},
                *({"d": f"M39.4,{25 + i * 2} H44.2 V{27.1 + i * 2:.1f} H39.4 Z", "color": c}
                  for i, c in enumerate(("#d62c45", "#d93b52", "#dd4c61", "#e25f72", "#e77485", "#ec8a99", "#f0a1ad", "#f4b8c1", "#f8cfd5", "#fbe4e7"))),
                {"d": "M40.6,5 V44 M43,5 V44", "borde": "#f7ccd2", "grosor": 0.24}, *estrellas(41.8, 12.6, 1, "#d9ab43", 1)],
        escudo={"lugar": "izquierda", "x": 41.8, "y": 17.4, "ancho": 7.8}, textos=[{"t": "DIRECTV", "color": NEGRO, "y": 29.4, "tam": 5.8, "ancho": 23, "gordo": True}],
        short=B, shortRibete=NEGRO, shortTiras=3, medias=B, arquero=KITS["estudiantes-2014"]["arquero"]),
    "olimpo-2014-blanca": kit(
        "Olimpo", "2014", "Suplente Kappa blanca con hombros y mangas amarillos y un filo negro en V (Bingo Bahía)", V14 + ": ante Tigre, Central y Boca",
        camiseta=B, mangas=AURI, mangasLisas=True, cuello={"tipo": "redondo", "color": AURI, "ancho": 1.8, "hondo": 8.2}, escudo=False,
        piezas=[{"d": "M12,3 H52 V17.4 L32,24.4 L12,17.4 Z", "color": AURI}, {"d": "M13,16.2 L32,22.6 L51,16.2 V19.6 L32,26 L13,19.6 Z", "color": NEGRO},
                *base.escudo_olimpo(32, 15.8, k=0.82), *estrellas(32, 11.3, 3, "#fbe7a6", 0.5),
                *({"d": mover(base.MONO_CHEVROLET, x, 16.6, 1), "color": "#f2dc8c", "borde": "#8d8f93", "grosor": 0.22} for x in (21.6, 42.4)),
                {"d": "M21.8,28.2 C23.4,29 25.4,28.8 27.2,27.4 L26.6,28.9 C24.8,29.7 23,29.5 21.8,28.2 Z", "color": "#3f86c9"}, disco(39.4, 26.9, 1.1, color=NEGRO), *bingo("#33353c", B, 34.6)[0]],
        textos=[{"t": "Kappa", "color": NEGRO, "x": 21.6, "y": 11.4, "tam": 1.7, "ancho": 5.2}, *({"t": "Lago", "color": NEGRO, "x": x, "y": 14.7, "tam": 3.2, "ancho": 7} for x in (21.6, 42.4)),
                {"t": "Lotería de", "color": NEGRO, "x": 38.8, "y": 29.6, "tam": 1.4, "ancho": 5.6}, {"t": "la Provincia", "color": NEGRO, "x": 38.8, "y": 31, "tam": 1.4, "ancho": 6.2},
                bingo("#33353c", B, 34.6)[1], {"t": "Gobierno de Bahía Blanca", "color": "#4a6cb8", "y": 41, "tam": 2, "ancho": 18}, *dos_lados("Polacrin", NEGRO, 6.6, 20.9, 2.4, 6.8, -47)],
        short=B, medias=AURI, mediasDetalle=NEGRO, arquero=KITS["olimpo-2014"]["arquero"]),
    "olimpo-2014-negra": kit(
        "Olimpo", "2014", "Negra Kappa con rayitas amarillas y puños amarillos (Bingo Bahía)", V14 + ": ante River y Defensa",
        camiseta=NEGRO, dibujo={"tipo": "bastones", "repetir": 8, "franjas": [[NEGRO, 1], [AURI, 0.12]]}, cuello={"tipo": "v", "color": NEGRO, "ancho": 1.7, "hondo": 9.6}, escudo=False,
        piezas=[*puno(AURI, 0.2), *base.escudo_olimpo(32, 17, k=0.78), {"d": mover(base.MONO_CHEVROLET, 42.4, 18.4, 0.9), "borde": B, "grosor": 0.35}, {"d": mover(base.MONO_CHEVROLET, 21.6, 18.4, 0.9), "borde": B, "grosor": 0.35}],
        textos=[{"t": "Kappa", "color": B, "x": 21.6, "y": 12.6, "tam": 1.7, "ancho": 5.4}, *({"t": "Lago", "color": B, "x": x, "y": 16.4, "tam": 3.4, "ancho": 7.6} for x in (21.6, 42.4)),
                calco("bingo-2014", B, 32, 29.6, 20.4), *dos_lados("Polacrin", B, 8, 19.4, 2.2, 6.4, -47)],
        short=NEGRO, shortRibete=AURI, shortTiras=1, medias=NEGRO, mediasDetalle=AURI, arquero=KITS["olimpo-2014"]["arquero"]),
    "rosariocentral-2014-blanca": kit(
        "Rosario Central", "2014", "Suplente Olympikus blanca con cuello polo y puños azules (Banco Municipal)", V14 + ": ante Defensa, San Lorenzo y Godoy Cruz",
        camiseta=B, mangas=B, mangasLisas=True, cuello={"tipo": "solapa", "color": "#1b1f4e", "hondo": 9.6},
        piezas=[*puno("#1b1f4e", 0.2, AURI, 1, 0.35), {"d": "M16.6,26.6 H47.4 V32.8 H16.6 Z", "color": "#1b1f4e"}, *base.MANO_MUNICIPAL,
                {"d": mover(base.OLYMPIKUS, 21.7, 16.4, 0.68), "borde": "#1b1f4e", "grosor": 0.6}, *base.sinteplast(8.7, 16.6, 0.78, 43, "#2b57b0")[0]],
        textos=[{"t": "OLYMPIKUS", "color": "#1b1f4e", "x": 21.7, "y": 20.6, "tam": 1.7, "ancho": 7.4}, {"t": "Banco Municipal", "color": "#f2c63e", "x": 34.6, "y": 31.2, "tam": 3.4, "ancho": 23.6, "gordo": True},
                *base.sinteplast(8.7, 16.6, 0.78, 43, "#2b57b0")[1]],
        short=B, medias=B, arquero=KITS["rosariocentral-2014"]["arquero"]),
    "belgrano-2014-titular": kit(
        "Belgrano", "2014", "Titular Lotto celeste con cuello polo y puños negros (Tersuave y Provincia NET)", V14 + ": ante Banfield y Lanús",
        camiseta="#6db4ea", mangas="#6db4ea", mangasLisas=True, cuello={"tipo": "solapa", "color": NEGRO, "hondo": 10.4, "interior": "#4a92c8"},
        piezas=[*puno(NEGRO, 0.17), *tersuave(NEGRO, NEGRO)[0]], textos=tersuave(NEGRO, NEGRO)[1], escudo={"lugar": "izquierda", "x": 41.4, "y": 16.8, "ancho": 7.4},
        short=NEGRO, medias="#6db4ea", arquero=KITS["belgrano-2014"]["arquero"]),
    "rafaela-2014-azul": kit(
        "Atlético de Rafaela", "2014", "Suplente Reusch azul que se aclara hacia abajo (SanCor)", V14 + ": ante Vélez, Estudiantes y Gimnasia",
        camiseta="#2f9be3", dibujo={"tipo": "degrade", "color": "#1440ae", "desde": 18, "hasta": 96}, cuello={"tipo": "redondo", "color": B, "ancho": 1.7},
        piezas=[{"d": "M25.6,10.4 C19,12.6 16.4,15.6 14,20.4", "borde": "#dbe9fb", "grosor": 0.34, "espejo": True}, *puno("#1f62c8", 0.62), *puno("#2a80d8", 0.44), *puno("#35a0e8", 0.26), *({"d": f"M{x},12.4 h1.3 v2 h-1.3 Z", "color": c} for x, c in ((30, "#8ccbf2"), (31.35, B), (32.7, "#8ccbf2"))),
                ovalo(32, 29, 12.9, 6.9, color="#5b9fd9", borde=B, grosor=0.55), ovalo(32, 29, 12.6, 4.3, color="#1a49a8"),
                *[e for i, dy in enumerate((0.35, 0, 0, 0.35)) for e in estrellas(41.2 + i * 1.7, 13.4 + dy, 1, "#d8b64a", 0.6)]],
        escudo={"lugar": "izquierda", "x": 43.7, "y": 18.1, "ancho": 7.6}, marca=None,
        textos=[calco("sancor-2014", B, 32, 29, 20.8), calco("reusch-2014", B, 32, 17.4, 9), calco("rafaela-ar-2014", B, 21, 17.4, 3.9), *dos_lados("Prevención", B, 16.6, 10, 2, 7.4, 26), *dos_lados("Salud", B, 17.8, 12, 1.8, 4.2, 26)],
        short="#1f6fd0", medias="#2f8fdc", arquero=KITS["rafaela-2014"]["arquero"]),
    "godoycruz-2014-blanca": kit(
        "Godoy Cruz", "2014", "Suplente Lotto blanca con hombros azules y una franja al medio que se oscurece hacia abajo (Mendoza)", V14 + ": el 4-1 a Vélez",
        camiseta=B, mangas="#2a45b4", mangasLisas=True, cuello={"tipo": "v", "color": B, "ancho": 1.6, "hondo": 9.8},
        piezas=[{"d": HOMBROS, "color": "#2a45b4", "espejo": True}, {"d": "M29.6,11.6 H34.4 V24 H29.6 Z", "color": "#c3cce8"}, {"d": "M29.6,24 H34.4 V34 H29.6 Z", "color": "#7f9bd0"}, {"d": "M29.6,34 H34.4 V50 H29.6 Z", "color": "#24409f"},
                *({"d": f"M29.2,{y + 2.4:.1f} L34.8,{y - 1.6:.1f}", "borde": B, "grosor": 0.6} for y in (13.6, 17, 20.4, 23.8, 35, 38.4, 41.8, 45.2, 48.6)), *puno(B, 0.08),
                {"d": "M12.4,9.6 L15.2,12.8 L12.9,14.9 L10.1,11.7 Z", "color": "#e2552f", "borde": "#6f8fe0", "grosor": 0.4, "espejo": True}, {"d": "M12.4,9.9 L13.8,11.4 L11.8,13.3 L10.4,11.7 Z", "color": "#28409a", "espejo": True}],
        textos=[{"t": "Mendoza", "color": "#1c2b66", "y": 27, "tam": 5, "ancho": 21, "gordo": True}, {"t": "espíritu grande", "color": "#5fa8cf", "x": 33, "y": 30.6, "tam": 2.8, "ancho": 17},
                {"t": "CATA", "color": "#c8202e", "y": 37.6, "tam": 4.8, "ancho": 15, "gordo": True, "estilo": "italic", "contorno": B, "contornoAncho": 0.7}],
        short=B, medias=B, mediasDetalle="#2a45b4", arquero=KITS["godoycruz-2014"]["arquero"]),
    "godoycruz-2014-bordo": kit(
        "Godoy Cruz", "2014", "Bordó Lotto con rayitas blancas y cuello en V blanco (Mendoza)", V14 + ": ante Arsenal",
        camiseta="#8a1f55", mangas="#8a1f55", mangasLisas=True, cuello={"tipo": "v", "color": B, "ancho": 1.7, "hondo": 10},
        piezas=[*({"d": f"M{x},{y} L{x + .85:.2f},50 L{x - .85:.2f},50 Z", "color": B} for x, y in ((17, 19), (20.4, 14), (23.8, 11.5), (27.2, 13), (30.6, 17), (33.8, 17), (37.2, 13), (40.6, 11.5), (44, 14), (47.2, 19))), *puno(B, 0.08),
                {"d": "M12.4,9.6 L15.2,12.8 L12.9,14.9 L10.1,11.7 Z", "color": "#e2552f", "borde": "#6f8fe0", "grosor": 0.4, "espejo": True}, {"d": "M12.4,9.9 L13.8,11.4 L11.8,13.3 L10.4,11.7 Z", "color": "#28409a", "espejo": True}],
        textos=[{"t": "Mendoza", "color": "#1c2b66", "y": 27.6, "tam": 5, "ancho": 21, "gordo": True, "contorno": B, "contornoAncho": 1.6}, {"t": "espíritu grande", "color": "#3f8fc4", "x": 33, "y": 31.4, "tam": 2.8, "ancho": 17, "contorno": B, "contornoAncho": 1.2},
                {"t": "CATA", "color": "#c8202e", "y": 38.4, "tam": 4.8, "ancho": 15, "gordo": True, "estilo": "italic", "contorno": B}],
        short=B, medias=B, arquero=gk(NEGRO)),
    "velez-2014-titular": kit(
        "Vélez", "2014", "Titular Topper blanca con la V azul y puños con la bandera de Italia (Samsung)", V14 + ": ante Tigre, Newell's e Independiente",
        camiseta=B, mangas=B, mangasLisas=True, cuello={"tipo": "redondo", "color": B, "ancho": 1.5, "hondo": 8.4},
        piezas=[*v_velez("#1d2a63"), {"d": "M13.4,33.4 L15.8,33.8 L17.6,40 L15,39.6 L13.4,36.8 Z", "color": "#1d2a63", "espejo": True},
                *(pano_manga([(a, -0.1), (b, -0.1), (b - 0.02, 1.1), (a - 0.05, 1.1)], color=c) for a, b, c in ((0.78, 0.87, "#1f8a45"), (0.86, 0.95, B), (0.94, 1.08, "#d3242c"))), *estrellas(41.6, 14.6, 1, "#d2b25e", 1.1)],
        escudo={"lugar": "izquierda", "x": 41.6, "y": 18.8, "ancho": 8.2}, textos=[{"t": "SAMSUNG", "d": "samsung", "color": "#1d2a63", "y": 37, "tam": 4.4, "ancho": 20, "gordo": True}, *um("#1d2a63")],
        short=B, medias=B, arquero=KITS["velez-2014"]["arquero"]),
    "velez-2014-tricolor": kit(
        "Vélez", "2014", "Topper blanca con la V verde y roja, puños y pantalón negros (Samsung)", V14 + ": ante Olimpo, Defensa y Rafaela",
        camiseta=B, mangas=B, mangasLisas=True, cuello={"tipo": "redondo", "color": NEGRO, "ancho": 1.1, "hondo": 8.4},
        piezas=[*v_velez("#1f8a45", "#c3202e"), {"d": "M13.4,33.4 L15.8,33.8 L17.6,40 L15,39.6 L13.4,36.8 Z", "color": NEGRO, "espejo": True}, *puno(NEGRO, 0.17), *estrellas(41.6, 14.6, 1, "#d2b25e", 1.1)],
        escudo={"lugar": "izquierda", "x": 41.6, "y": 18.8, "ancho": 8.2}, textos=[{"t": "SAMSUNG", "d": "samsung", "color": "#26282e", "y": 37, "tam": 4.4, "ancho": 20, "gordo": True}, *um("#26282e")],
        short=NEGRO, medias=NEGRO, arquero=KITS["velez-2014"]["arquero"]),
    "tigre-2014-titular": kit(
        "Tigre", "2014", "Titular Kappa azul con la banda roja quebrada (Macro)", "Foto de la camiseta original y cuadros de sus partidos con Gimnasia y Olimpo",
        camiseta="#2140b4", mangas="#2140b4", mangasLisas=True, cuello={"tipo": "redondo", "color": "#2140b4", "ancho": 1.4},
        piezas=[{"d": BANDA_TIGRE, "color": "#e3212f"}, *macro(B, "#e3212f")[0]],
        escudo={"lugar": "izquierda", "x": 43.2, "y": 15, "ancho": 7.8}, textos=[macro(B, "#e3212f")[1], {"t": "Kappa", "color": B, "x": 20.8, "y": 12, "tam": 2.6, "ancho": 7, "gordo": True}],
        short="#2140b4", medias="#2140b4", mediasDetalle="#e3212f", arquero=KITS["tigre-2014"]["arquero"]),
    "tigre-2014-blanca": kit(
        "Tigre", "2014", "Suplente Kappa blanca con la banda dibujada en dos hilos, azul y rojo (Macro)", V14 + ": ante Lanús y Newell's",
        camiseta=B, mangas=B, mangasLisas=True, cuello={"tipo": "redondo", "color": "#23409c", "ancho": 1.7},
        # Dos hilos paralelos siguen el borde de arriba, el quiebre de la derecha y el de abajo de la banda de la titular.
        piezas=[*({"d": f"M13,{a} L22,{a - 1.4} L26,{a - 1.2} L36,{a - 4.4} L51,{a - 7.6}", "borde": c, "grosor": 0.62} for a, c in ((17.4, "#23409c"), (18.9, "#d3242f"))),
                *({"d": f"M51,{21 + d} L{45.4 - d * 0.7},{24.6 + d * 0.4} L{50.6 - d},41", "borde": c, "grosor": 0.55} for d, c in ((0, "#23409c"), (1.3, "#d3242f"))),
                *({"d": f"M13,{33 + d} L{27.4 - d * 0.5},{31.6 + d} L{35.2 - d},50", "borde": c, "grosor": 0.62} for d, c in ((0, "#d3242f"), (1.4, "#23409c"))),
                *puno("#23409c", 0.18), {"d": "M22.6,20 H41.4 V31.4 H22.6 Z", "color": B}, *macro("#23409c", B)[0]],
        escudo={"lugar": "izquierda", "x": 43, "y": 16.2, "ancho": 7.4}, textos=[macro("#23409c", B)[1], {"t": "Kappa", "color": "#23409c", "x": 21.6, "y": 13.8, "tam": 2, "ancho": 5.6}],
        short=B, medias=B, mediasDetalle="#23409c", arquero=KITS["tigre-2014"]["arquero"]),
    "boca-2014-blanca": kit(
        "Boca Juniors", "2014", "Suplente Nike blanca con la franja amarilla entre dos azules (BBVA)", V14 + ": ante Central y Tigre",
        camiseta=B, mangas=B, mangasLisas=True, dibujo={"tipo": "franja", "color": "#f4a61c", "desde": 43, "hasta": 65}, cuello={"tipo": "redondo", "color": "#16224f", "ancho": 1.7, "ribetes": ["#f4b41c"], "ribetesEn": [0], "grosor": 0.45},
        piezas=[{"d": "M13,22.6 H51 V24.8 H13 Z M13,33 H51 V35.2 H13 Z", "color": "#16224f"}, *puno("#16224f", 0.16, "#f4b41c", 0.05, 0.4),
                *en_los_dos("M-1.7,0 L0,-0.9 L1.7,0 M-1.7,1.3 L0,0.4 L1.7,1.3", 9, 14.8, 1, -46, borde="#5b6478", grosor=0.6)],
        textos=[{"t": "BBVA", "color": "#16224f", "y": 31.6, "tam": 7, "ancho": 18.6, "gordo": True}], short=B, medias=B, arquero=base.ARQUEROS[("espn-399450", "bocajuniors")]),
    "river-1314-titular": kit(
        "River Plate", "2013-14", "Titular Adidas 2013-14 con las tres tiras negras y cuello en V rojo (BBVA Francés)", V14 + ": Teo Gutiérrez ante Gimnasia, San Lorenzo y Godoy Cruz",
        camiseta=B, mangas=B, mangasLisas=True, dibujo={"tipo": "bandaR", "color": "#e01f2f", "ancho": 8, "pendiente": 0.72, "centro": 34}, tiras={"color": NEGRO, "hasta": "hombro", "grosor": 0.72},
        cuello={"tipo": "v", "color": "#e01f2f", "ancho": 1.4, "hondo": 10}, piezas=[*puno("#e01f2f", 0.08)], textos=[*bbva(NEGRO), *dos_lados("NETSHOES", NEGRO, 9.4, 18, 1.9, 7.6, 43)],
        short=NEGRO, shortRibete="#e01f2f", shortTiras=2, medias=B, mediasFranjas={"color": "#e01f2f", "n": 3, "desde": 1, "alto": 0.7, "paso": 0.6}, arquero=base.ARQUEROS[("espn-399350", "riverplate")]),
    "river-2014-negra": kit(
        "River Plate", "2014", "Negra Adidas con las tiras y el escudo en gris (BBVA Francés)", V14 + ": ante Estudiantes",
        camiseta="#23252e", mangas="#23252e", mangasLisas=True, tiras={"color": "#9a9ba9", "hasta": "hombro", "grosor": 0.72}, cuello={"tipo": "v", "color": "#191a21", "ancho": 1.3, "hondo": 9.8},
        # El escudito con el 75 del lado de la marca y el de River, los dos solo en su contorno.
        piezas=[{"d": "M18.4,13.6 Q21.8,12.6 25.2,13.6 C25.6,17.4 24.8,20 21.8,21.8 C18.8,20 18,17.4 18.4,13.6 Z", "borde": "#9a9ba9", "grosor": 0.4}, {"d": "M38.4,13.4 Q41.8,12.4 45.2,13.4 C45.6,17.4 44.8,20 41.8,21.8 C38.8,20 38,17.4 38.4,13.4 Z", "borde": "#9a9ba9", "grosor": 0.4},
                {"d": "M44.4,14 L39.8,19.8", "borde": "#9a9ba9", "grosor": 1.1}],
        escudo=False, textos=[{"t": "75", "color": "#a9aab6", "x": 21.8, "y": 18.2, "tam": 2.8, "ancho": 3.8}, *bbva("#b9bac4"), *dos_lados("NETSHOES", "#e9eaf0", 9.4, 18, 1.9, 7.6, 43)],
        short="#23252e", shortRibete="#9a9ba9", shortTiras=3, medias="#23252e", arquero=base.ARQUEROS[("espn-399350", "riverplate")]),
    "river-2014-roja": kit(
        "River Plate", "2014", "Suplente Adidas roja con la banda blanca y negra y pantalón blanco (BBVA)", V14 + ": ante Quilmes, Banfield y Olimpo",
        camiseta="#de2130", mangas="#de2130", mangasLisas=True, tiras={"color": NEGRO, "hasta": "hombro", "grosor": 0.72}, cuello={"tipo": "v", "color": NEGRO, "ancho": 1.3, "hondo": 10},
        # La banda blanca con su sombra negra del lado de abajo.
        piezas=[{"d": "M43.6,4 L50.8,4 L17.7,50 L12.8,50 L12.8,46.8 Z", "color": B}, {"d": "M50.8,4 L51,7.4 L20.4,50 L17.7,50 Z", "color": NEGRO},
                *({"d": f"M39.8,{y} L51.4,{y + 3.2:.1f}", "borde": NEGRO, "grosor": 0.72} for y in (5.8, 7.4, 9)), *puno(NEGRO, 0.08)],
        textos=[{"t": "BBVA", "color": B, "y": 32, "tam": 7.4, "ancho": 20, "gordo": True, "contorno": "#de2130", "contornoAncho": 0.7}, *dos_lados("NETSHOES", B, 9.4, 18, 1.9, 7.6, 43)],
        short=B, shortRibete=NEGRO, shortTiras=3, medias=NEGRO, mediasFranjas={"color": "#de2130", "n": 2, "desde": 1, "alto": 0.8, "paso": 0.7}, arquero=base.ARQUEROS[("espn-399350", "riverplate")]),
    "defensayjusticia-2014-blanca": kit(
        "Defensa y Justicia", "2014", "Suplente Lyon blanca con los hombros amarillos que se abren en rayas (Dar Salud)", V14 + ": ante Arsenal, Lanús y Olimpo",
        camiseta=B, mangas=B, mangasLisas=True, cuello={"tipo": "v", "color": "#1f7d35", "ancho": 0.9, "hondo": 10.4},
        piezas=[{"d": "M12.5,3 H51.5 V11.4 H12.5 Z", "color": "#f0d92c"}, *({"d": f"M13,{y:.1f} H51 V{y + g:.1f} H13 Z", "color": c} for y, g, c in ((12, 2.1, "#f1dc3a"), (14.9, 1.8, "#f2df4c"), (17.6, 1.5, "#f4e463"), (20.2, 1.2, "#f6ea82"), (22.8, 0.9, "#f8f0a6"))),
                {"d": "M13.4,24 C15.4,27 16,31 14.8,36 L13.4,37 Z", "color": "#1f7d35", "espejo": True}, *puno("#f0d92c", 0.14), *puno("#1f7d35", 0.1), *puno("#f0d92c", 0.05), *en_los_dos("M-2.6,-2.6 L2.6,-2.6 L2.6,2.6 L-2.6,2.6 Z", 7.4, 17.6, 1, 43, color="#17203a"),
                *en_los_dos("M-1.7,-0.8 L-0.4,-1.4 L0.4,-0.6 L1.7,-1.2 M-1.8,0.8 L-0.6,0.2 L0.5,1 L1.8,0.4", 7.4, 17.6, 1, 43, borde="#4fa0d8", grosor=0.6),
                {"d": mover(base.LEON, 20.4, 14.6, 0.4), "color": "#1f7d35"}, {"d": mover(base.COLA_LEON, 20.4, 14.6, 0.4), "borde": "#1f7d35", "grosor": 0.35}],
        escudo={"lugar": "izquierda", "x": 42, "y": 18.4, "ancho": 7.6},
        textos=[*dos_lados("Lyon", "#5c7a1c", 17.6, 10.6, 2.1, 6, 30), {"t": "DAR SALUD", "color": NEGRO, "y": 30.4, "tam": 4.4, "ancho": 20}, {"t": "QUÍMICOS", "color": NEGRO, "y": 33.2, "tam": 2.2, "ancho": 9.8},
                {"t": "ELECTROQUÍMICOS", "color": NEGRO, "y": 35.6, "tam": 2, "ancho": 15}, {"t": "Rápido Tata", "color": NEGRO, "y": 40, "tam": 3.2, "ancho": 17}],
        short=B, shortRibete="#f0d92c", medias=B, mediasDetalle="#1f7d35", arquero=KITS["defensayjusticia-2014"]["arquero"]),
    "independiente-2014-blanca": kit(
        "Independiente", "2014", "Suplente Puma blanca con bastones en tono, vivos rojos y el óvalo en el pecho (OCA)", V14 + ": ante Tigre, Lanús y Newell's",
        camiseta=B, dibujo={"tipo": "bastones", "colores": [B, "#eef0f5"], "n": 11}, mangas=B, mangasLisas=True, cuello={"tipo": "v", "color": B, "hondo": 9.8, "ancho": 1.8, "ribetes": ["#cf1f32"], "ribetesEn": [0.8], "grosor": 0.7},
        piezas=[pano_manga([(1.05, 1.1), (1.05, 0.2), (0.86, 0.5), (0.8, 1.1)], color="#cf1f32"), ovalo(41.8, 17.6, 4.4, 2, color="#cf1f32"), ovalo(41.8, 17.6, 3, 0.95, borde="#f3c9ce", grosor=0.35), {"d": "M39.6,17.6 H44", "borde": "#f3c9ce", "grosor": 0.4},
                {"d": "M20.2,24.6 h23.6 v8.4 h-23.6 Z", "borde": NEGRO, "grosor": 0.6}, {"d": "M21.4,26.4 h1.9 l2.3,2.4 -2.3,2.4 h-1.9 l2.3,-2.4 Z M24.6,26.4 h1.9 l2.3,2.4 -2.3,2.4 h-1.9 l2.3,-2.4 Z", "color": NEGRO}],
        escudo=False, textos=[{"t": "OCA", "color": NEGRO, "x": 36.2, "y": 31.4, "tam": 6.2, "ancho": 13.4, "gordo": True}, *dos_lados("Auditoría", "#33424f", 11, 13.2, 1.8, 6.4, 43), *dos_lados("Salud", "#33424f", 11.6, 15.4, 1.8, 4.2, 43)],
        short=B, medias=B, arquero=KITS["independiente-2014"]["arquero"]),
    "lanus-2014-blanca": kit(
        "Lanús", "2014", "Suplente KDY blanca con un bastón granate por el escudo y pantalón granate (YAMAHA)", V14 + ": ante San Lorenzo",
        camiseta=B, mangas=B, mangasLisas=True, cuello={"tipo": "solapa", "color": B, "hondo": 10, "interior": "#dcdce0"},
        piezas=[{"d": "M38.7,4 H40.9 V50 H38.7 Z M42.3,4 H44.5 V50 H42.3 Z", "color": "#54182c"}, disco(41.6, 17.6, 4, color="#54182c"), *base.escudo_lanus(41.6, 17.6, "#e6dde0"), *estrellas(41.6, 11.6, 3, "#c79a63", 0.95),
                {"d": mover(base.KDY_ARCOS, 22.4, 15.8, 0.8, 14), "borde": "#54182c", "grosor": 0.7}, pano_manga([(0.1, -0.1), (0.1, 0.18), (0.95, 0.18), (0.95, -0.1)], color="#54182c"),
                *en_los_dos(base.OVALO_SINTEPLAST, 10.4, 15.6, 0.62, 43, color="#54182c")],
        escudo=False, textos=[{"t": "YAMAHA", "color": NEGRO, "y": 32, "tam": 5.4, "ancho": 25.4, "gordo": True, "contorno": B, "contornoAncho": 0.8}, {"t": "KDY", "color": "#54182c", "x": 22.4, "y": 20.4, "tam": 1.9, "ancho": 6, "espaciado": 1}, *dos_lados("Sinteplast", B, 10.4, 16.2, 1, 4.6, 43)],
        short="#54182c", medias="#54182c", arquero=KITS["lanus-2014"]["arquero"]),
    "quilmes-2014-titular": kit(
        "Quilmes", "2014", "Titular Lotto blanca (Quilmes)", V14 + ": ante Estudiantes, Defensa y Arsenal",
        camiseta=B, mangas=B, mangasLisas=True, cuello={"tipo": "redondo", "color": B, "ancho": 1.6}, piezas=[*en_los_dos("M-3,-1.5 L3,-1.5 L3,2.6 L-3,2.6 Z", 9.3, 20.2, 1, 43, color="#8fcdee"), *estrellas(41.6, 12.4, 2, "#8a7a4a", 0.8)],
        escudo={"lugar": "izquierda", "ancho": 7.6}, textos=[*dos_lados("NEC", "#1c2536", 13, 12.3, 2.7, 6, 43), *dos_lados("Provincia", "#1c2536", 9.6, 21, 1.4, 5, 43), calco("quilmes-2014", "#1c2536", 32, 30.6, 26.4)],
        short=B, medias=B, mediasFranjas={"color": "#1c2536", "n": 2, "desde": 1.4, "alto": 0.7, "paso": 0.6}, arquero=KITS["quilmes-2014"]["arquero"]),
    "arsenal-2014-titular": kit(
        "Arsenal", "2014", "Titular Lotto celeste con hombros y mangas rojos y la banda roja (La Nueva Seguros)", V14 + ": ante Godoy Cruz, Gimnasia y Rafaela",
        camiseta="#4fb8e4", mangas="#d8203c", mangasLisas=True, ruedo="#d8203c", cuello={"tipo": "v", "suave": True, "color": "#b81a34", "ancho": 1.7, "hondo": 9.6},
        piezas=[{"d": HOMBROS, "color": "#d8203c", "espejo": True}, {"d": "M43.6,9.6 L48.4,14.6 L48.4,17 L21.6,50 L15,50 Z", "color": "#d8203c"}, {"d": "M41.8,9.6 L14,43.4 M43,10 L14,45.6 M49.8,16.8 L23,50 M49.8,19 L25,50", "borde": "#e2566a", "grosor": 0.45}, *puno("#7fd0ee", 0.07),
                {"d": "M39.4,14.6 H43.8 C44.6,14.6 45,15 45,15.8 V20.4 C45,21.8 43.6,22.4 41.6,23.2 C39.6,22.4 38.2,21.8 38.2,20.4 V15.8 C38.2,15 38.6,14.6 39.4,14.6 Z", "color": "#1c2a52"},
                *(e for i in range(5) for e in estrellas(39.6 + i, 15.5 - (0.25 if 0 < i < 4 else 0), 1, "#e9edf5", 0.36)), disco(32.2, 16.6, 2.6, color="#1d2a3c")],
        escudo={"lugar": "izquierda", "x": 41.6, "y": 19.2, "ancho": 7.4},
        textos=[calco("jhg-2014", "#7fc4e4", 32.2, 16.6, 3.7), *dos_lados("CBSé", "#f6c9d0", 16.4, 11.4, 3.3, 6.4, 32), *[{**t, "color": "#17181c"} for t in dos_lados("EL SURCO", "#1d1f27", 6.6, 20.6, 1.8, 6, -47)],
                *KITS["arsenal-2014"]["textos"][-3:]],
        short="#4fb8e4", shortRibete="#d8203c", medias="#d8203c", arquero=gk("#1b1c21")),
}
# La blanca de Newell's en la última fecha llevó un 7 en el pecho de todos: la despedida de Bernardi.
SUPLENTES["newells-2014-blanca-7"] = {
    **SUPLENTES["newells-2014-blanca"], "nombre": "Suplente Topper blanca con el 7 en el pecho, en la despedida de Bernardi (Banco Ciudad)",
    "textos": [*SUPLENTES["newells-2014-blanca"]["textos"], {"t": "7", "color": NEGRO, "x": 30.4, "y": 22, "tam": 6.4, "ancho": 4.2}]}
# En Rafaela, Banfield se puso la naranja con pantalón y medias blancos.
SUPLENTES["banfield-2014-naranja-blanco"] = {**SUPLENTES["banfield-2014-naranja"], "nombre": "Suplente Penalty naranja con pantalón blanco (Banco Provincia)", "short": B, "medias": B,
                                             "mediasFranjas": {"color": "#1c6b47", "n": 4, "desde": 1.2, "alto": 1, "paso": 0.6}}

_M = base.MARCAS
base.MARCAS.update({
    "newells-2014-roja": m("topper", B, d="topper-2014", x=32, y=16.6, tam=0.8),
    "newells-2014-blanca": m("topper", B, d="topper-2014", x=21, y=17, tam=0.76), "newells-2014-blanca-7": m("topper", B, d="topper-2014", x=21, y=17, tam=0.76),
    "sanlorenzo-2014-blanca": {**_M["sanlorenzo-2014"], "color": "#1f2440", "x": 22.1}, "sanlorenzo-2014-azul": {**_M["sanlorenzo-2014"], "color": "#1f2440", "x": 22.1},
    "estudiantes-2014-blanca": m("adidas", NEGRO, x=22.8, y=17.4, tam=0.8),
    "olimpo-2014-blanca": _M["olimpo-2014"], "olimpo-2014-negra": m("kappa", AURI, mangas=True, pecho=False, mangasEn=[12.3, 13, 0.7]),
    "belgrano-2014-titular": m("lotto-etiqueta", "#a3265c", x=23, y=16.6, tam=0.8, mangas=True, mangasFondo=NEGRO, colorMangas=B, mangasEn=[8.7, 16.4, 0.62]),
    "godoycruz-2014-blanca": m("lotto-etiqueta", "#15161c", x=22, y=16.8, tam=0.72, mangas=True, mangasFondo="#d0142c", colorMangas=B), "godoycruz-2014-bordo": m("lotto-etiqueta", "#8a1f55", x=22, y=17, tam=0.82, mangas=True, mangasFondo="#d0142c", colorMangas=B),
    "velez-2014-titular": m("topper", B, d="topper-2014", x=22.2, y=18.8, tam=0.8), "velez-2014-tricolor": m("topper", B, d="topper-2014", x=21.8, y=17.6, tam=0.62),
    "tigre-2014-titular": _M["tigre-2014"], "tigre-2014-blanca": m("kappa", "#23409c", mangas=True, pecho=False, mangasEn=[9.5, 15.3, 0.86]),
    "boca-2014-blanca": m("nike", "#16224f"), "river-1314-titular": m("adidas", NEGRO, x=23, y=18, tam=0.86), "river-2014-negra": m("adidas", "#9a9ba9", x=32, y=15.4, tam=0.5), "river-2014-roja": m("adidas", B, x=22.6, y=18, tam=0.86),
    "independiente-2014-blanca": m("puma", "#cf1f32", tam=0.76, mangas=True, mangasEn=[6.2, 18.8, 0.36]),
    "quilmes-2014-titular": _M["quilmes-2014"], "arsenal-2014-titular": m("lotto-etiqueta", "#15161c", x=24.4, y=19.4, tam=0.62, mangas=True, mangasFondo="#d8203c", colorMangas=B, mangasEn=[9.7, 15.9, 0.62]),
})

# Qué camiseta usó cada equipo en la Transición 2014: la primera es la de casi siempre y después, las fechas de cada una de las otras.
USOS_2014 = {
    "racingclub": ("racing-2014-titular", {"racing-2014-suplente": (4, 9), "racing-2014-negra": (10,), "racing-2014-suplente-1967": (15,)}),
    "defensayjusticia": ("defensayjusticia-2014", {"defensayjusticia-2014-blanca": (10, 11, 12, 19)}),
    "sanlorenzo": ("sanlorenzo-2014", {"sanlorenzo-2014-blanca": (1, 10, 15), "sanlorenzo-2014-azul": (4,)}),
    "tigre": ("tigre-2014-titular", {"tigre-2014": (3, 4, 15, 18, 19), "tigre-2014-blanca": (7, 14, 16)}),
    "arsenal": ("arsenal-2014-titular", {"arsenal-2014": (3, 4, 12, 14, 15, 16, 17, 18)}),
    "independiente": ("independiente-2014", {"independiente-2014-blanca": (13, 16, 18)}),
    "lanus": ("lanus-2014", {"lanus-2014-blanca": (13,)}),
    "newellsoldboys": ("newells-2014", {"newells-2014-roja": (1, 11), "newells-2014-blanca": (7,), "newells-2014-blanca-7": (19,)}),
    "bocajuniors": ("boca-1415-titular-escudo", {"boca-2014-blanca": (11, 15)}),
    "belgrano": ("belgrano-2014-titular", {"belgrano-2014": (5, 9, 13)}),
    "atleticorafaela": ("rafaela-2014", {"rafaela-2014-azul": (5, 6, 7, 8, 11, 12, 13)}),
    "estudiantes": ("estudiantes-2014", {"estudiantes-2014-blanca": (2, 3, 5, 7, 10, 12, 14, 15, 16, 18)}),
    "velezsarsfield": ("velez-2014-titular", {"velez-2014": (9, 10, 12, 13, 14, 15, 17), "velez-2014-tricolor": (8, 11, 18, 19)}),
    "olimpo": ("olimpo-2014", {"olimpo-2014-blanca": (2, 4, 5, 6, 17), "olimpo-2014-negra": (16, 18, 19)}),
    "gimnasialp": ("gimnasialp-2014-titular", {"gimnasialp-2014": (1, 5, 14, 16, 18)}),
    "banfield": ("banfield-2014", {"banfield-2014-naranja": (2, 12, 17, 19), "banfield-2014-naranja-blanco": (11,)}),
    "quilmes": ("quilmes-2014-titular", {"quilmes-2014": (16,)}),
    "riverplate": ("river-1415-titular-escudo", {"river-1314-titular": tuple(range(1, 8)), "river-2014-negra": (14,), "river-2014-roja": (16, 18, 19)}),
    "rosariocentral": ("rosariocentral-2014", {"rosariocentral-2014-blanca": (4, 5, 6)}),
    "godoycruz": ("godoycruz-2014", {"godoycruz-2014-blanca": (5, 6, 7, 8, 12, 17, 18), "godoycruz-2014-bordo": (9,)}),
}
# Vistos solo de lejos o no vistos: queda la camiseta más probable.
SIN_VER_2014 = {("belgrano", 17), ("olimpo", 11), ("velezsarsfield", 19)}


def aplicar_2014(kits, matches):
    """Suma las camisetas y dice cuál lleva cada equipo en cada partido de la Transición 2014."""
    for kid, prenda in SUPLENTES.items():
        slug = next(s for s, (tit, otras) in USOS_2014.items() if kid == tit or kid in otras)
        # Boca y River toman el arquero del partido con Racing: ahí ya se lo vio.
        kits["kits"][kid] = base.vestir(prenda, kid, slug)
    partidos = {}
    for q in matches:
        fila = {}
        for lado in ("home", "away"):
            slug = q[lado + "Slug"]
            titular, otras = USOS_2014[slug]
            kid = next((k for k, fechas in otras.items() if q["fecha"] in fechas), titular)
            assert kid in kits["kits"], kid
            fila[slug] = {"kit": kid, "estado": "probable" if (slug, q["fecha"]) in SIN_VER_2014 else "confirmado", "fuente": V14}
            if kid in ("boca-1415-titular-escudo", "river-1415-titular-escudo"):
                buzo = base.ARQUEROS[("espn-399450" if slug == "bocajuniors" else "espn-399350", slug)]
                fila[slug]["arquero"] = base.arquero_suelto(buzo, slug, kid.replace("-escudo", ""))
        partidos[q["id"]] = fila
    kits["campanas"]["transicion-2014"] = {"porDefecto": {s: t for s, (t, _) in USOS_2014.items()}, "partidos": partidos}
