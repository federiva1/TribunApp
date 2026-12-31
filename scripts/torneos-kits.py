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

# Buzos de arquero de la Transición 2014 vistos de cerca (el resto de los equipos lleva el de su camiseta).
# Servio (Banfield): el mismo Penalty en negro con los hombros grises y en celeste con las mangas negras.
def gk_banfield(cuerpo, mangas, cuello, letras, detalle):
    return gk(cuerpo, cuello={"tipo": "redondo", "color": cuello, "ancho": 1.4, "hondo": 8.6}, mangas=mangas, mangasLisas=True, corte="raglan", costura=mangas, costuraAncho=1.4, short=NEGRO, medias=NEGRO,
              escudo={"lugar": "izquierda", "x": 41.6, "y": 17.4, "ancho": 9}, marca=None, piezas=penalty(letras, 21.8, 18.6)[0],
              textos=[*penalty(letras, 21.8, 18.6)[1], calco("provincia-p-2014", detalle, 23.2, 29, 6), calco("banco-provincia-2014", detalle, 35.2, 29.6, 14.4), *dos_calcos("cartasur-2014", letras if mangas == NEGRO else NEGRO, 10.2, 16.6, 8.4, 43)])


GK_BANFIELD_NEGRO = gk_banfield("#17181c", "#7d7c85", "#17181c", "#c9ccd3", "#c9ccd3")
GK_BANFIELD_CELESTE = gk_banfield("#54aede", NEGRO, NEGRO, "#16181f", "#16181f")
GK_BANFIELD_CELESTE["textos"] = [t for t in GK_BANFIELD_CELESTE["textos"] if t.get("d") != "cartasur-2014"] + dos_calcos("cartasur-2014", "#aeb7c4", 10.2, 16.6, 8.4, 43)
# Monetti (Gimnasia): celeste con los hombros y las mangas negras.
GK_GIMNASIA_CELESTE = gk("#5cb0e6", cuello={"tipo": "redondo", "color": NEGRO, "ancho": 2, "hondo": 8.8}, mangas=NEGRO, mangasLisas=True, corte="raglan", costura=NEGRO, costuraAncho=1.6, short=NEGRO, medias=NEGRO, marca=None, escudo=False,
                         piezas=[*penalty(NEGRO, 21, 18.4)[0], {"calco": "gelp-forma-2014", "color": "#2c3a72", "borde": "#f2f3f7", "grosor": 0.5, "x": 42, "y": 18, "ancho": 6.6}, {"calco": "escudo-gelp-2014", "color": B, "x": 42, "y": 18, "ancho": 6.6}],
                         textos=[*penalty(NEGRO, 21, 18.4)[1], {"t": "PLP", "color": NEGRO, "x": 32.2, "y": 22.4, "tam": 3.3, "ancho": 7.4}, {"t": "LIDERAR", "color": NEGRO, "x": 32, "y": 33.4, "tam": 5.2, "ancho": 23}, *dos_lados("RapiCuota$", B, 9.4, 17, 2.5, 9.6, 43)])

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
        arquero=GK_GIMNASIA_CELESTE),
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
        short="#1f2440", medias="#1f2440", arquero=KITS["sanlorenzo-2014"]["arquero"]),
    "banfield-2014-naranja": kit(
        "Banfield", "2014", "Suplente Penalty naranja con la franja verde y blanca (Banco Provincia)", V14 + ": ante Estudiantes y Defensa",
        **{k: v for k, v in KITS["banfield-2014"]["arquero"].items() if k not in ("textos", "short", "medias")}, mangas="#f4691c", mangasLisas=True,
        textos=[*[t for t in KITS["banfield-2014"]["arquero"]["textos"] if t.get("d") != "cartasur-2014"], *dos_calcos("cartasur-2014", "#1b1d22", 10.2, 16.6, 8.4, 43)],
        short="#13633d", medias="#13633d",
        # Servio, de celeste en el partido con Defensa.
        arquero=GK_BANFIELD_CELESTE),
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
    "belgrano": ("belgrano-2014-titular", {"belgrano-2014": (5, 9, 13, 17)}),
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
# Vistos solo de lejos o no vistos: queda la camiseta más probable. Hoy no hay ninguno.
SIN_VER_2014 = set()


def gk_estudiantes(color, tiras, cuello):
    """Silva: DIRECTV grande, la estrella dorada sobre el escudo y las tres tiras en el hombro y en el puño."""
    return gk(color, cuello={"tipo": "redondo", "color": cuello, "ancho": 1.4, "hondo": 8.2}, mangas=color, mangasLisas=True, medias=color, short=color, marca=m("adidas", tiras, x=23, y=18, tam=0.8), escudo={"lugar": "izquierda", "x": 41.4, "y": 19, "ancho": 9},
              piezas=[{"d": "M25,5.6 L12.6,8.6 M24.6,7.4 L11.6,10.6 M24.2,9.2 L10.8,12.7", "borde": tiras, "grosor": 0.86, "espejo": True}, *(pano_manga([(q, 0.3), (q, 0.7)], borde=tiras, grosor=0.8) for q in (0.86, 0.93, 1)), *estrellas(41.4, 13.2, 1, "#c9a24a", 0.9)],
              textos=[{"t": "DIRECTV", "color": B, "y": 31.6, "tam": 5.2, "ancho": 24, "gordo": True}])


def gk_boca(color, cuello, letras):
    """Orion con el Nike de verde lima o de azul."""
    return gk(color, cuello={"tipo": "redondo", "color": cuello, "ancho": 1.5, "hondo": 8.6}, mangas=color, mangasLisas=True, medias=color, short=NEGRO if letras == B else color, marca=m("nike", B, x=22.6, y=18), escudo={"lugar": "izquierda", "y": 18.4},
              textos=[{"t": "BBVA", "color": letras, "y": 31.6, "tam": 6.4, "ancho": 17.4, "gordo": True}])


def gk_lanus(color, letras, estrella):
    """El KDY de Marchesín e Ibáñez: el del kit titular en otros colores."""
    negro = KITS["lanus-2014"]["arquero"]
    cinta = base.sinteplast(8.7, 16.2, 0.74, 43, letras)
    return gk(color, cuello={"tipo": "redondo", "color": color, "ancho": 1.6}, mangas=color, mangasLisas=True, escudo=False, marca=None, short=color, medias=color,
              piezas=[{**negro["piezas"][0], "borde": letras}, *base.escudo_lanus(41.6, 17.6, letras), *estrellas(41.6, 11.6, 3, estrella, 0.95), *cinta[0]],
              textos=[{"t": "YAMAHA", "color": B, "y": 32, "tam": 5.4, "ancho": 25.4, "gordo": True}, {"t": "KDY", "color": letras, "x": 22.4, "y": 20.4, "tam": 1.9, "ancho": 6, "espaciado": 1}, *cinta[1]])


def _hombros(color, **extra):
    """Mangas y hombros de otro color, con la costura desde el cuello."""
    return {"mangas": color, "mangasLisas": True, "corte": "raglan", "costura": color, "costuraAncho": 1.5, **extra}


_OLIMPO = KITS["olimpo-2014"]["arquero"]
_ARS = gk("#f1f2f5", cuello={"tipo": "redondo", "color": NEGRO, "ribetes": ["#c8142f"], "ribetesEn": [0.1], "grosor": 0.4, "ancho": 1.8, "hondo": 9}, short=NEGRO, medias=NEGRO, **_hombros(NEGRO),
          escudo={"lugar": "izquierda", "x": 41.6, "y": 19, "ancho": 9.2}, marca=m("lotto-etiqueta", "#15161c", x=24, y=18, tam=0.68, mangas=True, mangasFondo="#c8142f", colorMangas=B, mangasEn=[9.7, 15.9, 0.62]),
          # Lo de adelante quedó tapado por el micrófono: solo se le vio el paño celeste que sube hacia el escudo.
          piezas=[{"d": "M50.6,15 C48.4,18.6 47.6,22 48,27 C48.4,34 47.8,43 46.4,50.8 H50.6 Z", "color": "#7cc6ee"}])
_VERDE_EDLP, _GRIS_EDLP = gk_estudiantes("#1f8a45", "#c9e02c", "#1a7a3c"), gk_estudiantes("#39404f", "#7fe03a", "#39404f")
_LIMA, _AZUL_BOCA = gk_boca("#4ccf3c", "#2f9e2b", "#1f5a1c"), gk_boca("#1f6fd6", "#15489c", B)
_GRIS_CAI = gk("#a9adb4", dibujo={"tipo": "bastones", "repetir": 4, "franjas": [["#a9adb4", 1], ["#85898f", 1]]}, mangas="#a9adb4", mangasLisas=True, cuello={"tipo": "v", "color": "#c9ccd2", "ancho": 1.8, "hondo": 10, "interior": NEGRO}, short=NEGRO, medias=NEGRO,
               marca=m("puma", B, tam=0.8), escudo={"lugar": "izquierda", "ancho": 8.4}, piezas=KITS["independiente-2014"]["arquero"]["piezas"][1:],
               textos=[*KITS["independiente-2014"]["arquero"]["textos"], *dos_lados("Auditoría", B, 9.4, 15.6, 2, 7, 43), *dos_lados("Salud", B, 10.2, 17.6, 2, 4.4, 43)])
_AZUL_LAN = gk_lanus("#2052c4", "#e3e8f2", "#e3e8f2")
_NOB = KITS["newells-2014"]["arquero"]
_GRIS_OLI = {**_OLIMPO, "camiseta": "#8f8e8c", "mangas": "#8f8e8c", "cuello": {"tipo": "redondo", "color": B, "ancho": 1.8, "hondo": 9}, "short": "#8f8e8c", "medias": "#8f8e8c",
             "marca": m("kappa", NEGRO, mangas=True, pecho=False, mangasEn=[9.4, 15.6, 1.1]),
             "piezas": [*base.escudo_olimpo(42.4, 18.2, "#f4b21b"), *estrellas(42.4, 12.8, 3, "#f4d35a", 0.55), {"d": mover(base.MONO_CHEVROLET, 32, 34.6, 2.2), "color": "#d9ac3c", "borde": "#8d6f2c", "grosor": 0.25}],
             "textos": [{"t": "Kappa", "color": NEGRO, "x": 21.6, "y": 18, "tam": 2.2, "ancho": 7}, {"t": "Lago", "color": "#1c1d20", "y": 30.2, "tam": 6.4, "ancho": 14}]}
_VERDE_RIVER = base.ARQUEROS[("espn-399350", "riverplate")]


def gk_river(color, costado, tiras, letras=B):
    """Barovero: el Adidas verde de casi siempre en otros colores."""
    piezas = [{**_VERDE_RIVER["piezas"][0], "color": costado}, {**_VERDE_RIVER["piezas"][1], "borde": tiras}, *puno(costado, 0.12)]
    return {**_VERDE_RIVER, "camiseta": color, "mangas": color, "short": color, "medias": color, "cuello": {**_VERDE_RIVER["cuello"], "color": color}, "marca": m("adidas", tiras, y=17.4), "piezas": piezas,
            "textos": [{**t, "color": letras} for t in _VERDE_RIVER["textos"]]}


_RIVER_ROJO = gk_river("#e3202c", "#c4141f", B)
_TURQUESA = base.gk_velez("#2bb3c8", "#17181c", short=NEGRO, medias=NEGRO)
_V6 = base.gk_velez("#2263c4", "#1a4fa8", piezas=[KITS["velez-2014"]["piezas"][0]], short="#2263c4", medias="#2263c4")
_GRIS_BEL = base.gk_belgrano("#b9bdc2")

# Los buzos que se vieron distintos al de siempre, partido por partido: (club, fecha).
ARQUEROS_2014 = {
    ("arsenal", 1): _ARS, ("arsenal", 8): _ARS,
    # Conde ante Olimpo: Reusch azul con «Prevención Salud» en los hombros.
    ("atleticorafaela", 9): gk("#1c4fae", cuello={"tipo": "redondo", "color": B, "ancho": 1.7, "hondo": 8.8}, mangas="#1c4fae", mangasLisas=True, corte="raglan", costura="#8fc3ee", costuraAncho=0.4, short="#1c4fae", medias=B, marca=None,
                               escudo={"lugar": "izquierda", "x": 42, "y": 18.4, "ancho": 8.4},
                               piezas=[{"d": "M13.2,29 C20,23.6 44,23.6 50.8,29 V34 C44,28.4 20,28.4 13.2,34 Z", "color": "#2f86d8"}, ovalo(32, 33.4, 12.9, 5.6, color="#5b9fd9", borde=B, grosor=0.55), ovalo(32, 33.4, 12.6, 3.9, color="#10338f"),
                                       *[e for i, dy in enumerate((0.35, 0, 0, 0.35)) for e in estrellas(39.4 + i * 1.7, 12.8 + dy, 1, "#d9c06a", 0.6)]],
                               textos=[calco("sancor-2014", B, 32, 33.4, 19.6), calco("reusch-2014", B, 24.4, 18.6, 9), *dos_lados("Prevención", B, 17.8, 10.4, 2.6, 9.6, 34), *dos_lados("Salud", B, 18.4, 13, 2.6, 5.4, 34)]),
    ("banfield", 8): GK_BANFIELD_NEGRO, ("banfield", 17): GK_BANFIELD_NEGRO, ("banfield", 18): GK_BANFIELD_CELESTE,
    # Olave de gris; Heredia, en la décima, con el pecho a rayitas celestes.
    ("belgrano", 2): _GRIS_BEL, ("belgrano", 12): _GRIS_BEL, ("belgrano", 19): _GRIS_BEL,
    ("belgrano", 10): gk("#5f9ccc", cuello={"tipo": "redondo", "color": "#1d1b24", "ancho": 1.5}, **_hombros("#4a4450"), short="#1d1b24", medias="#1d1b24", escudo={"lugar": "centro", "y": 21.4, "ancho": 6.4},
                         piezas=[{"d": " ".join(f"M13.4,{y} H50.6" for y in range(11, 51, 2)), "borde": "#3c5a80", "grosor": 0.55}], textos=[calco("tersuave-2014", B, 32, 31, 15), *dos_lados("URQUIZA", B, 10.6, 16.4, 2.8, 8.6, 43)],
                         marca=m("lotto-etiqueta", B, x=23, y=18, tam=0.7)),
    ("bocajuniors", 2): _LIMA, ("bocajuniors", 5): _LIMA, ("bocajuniors", 6): _LIMA,
    ("bocajuniors", 8): _AZUL_BOCA, ("bocajuniors", 9): _AZUL_BOCA, ("bocajuniors", 12): _AZUL_BOCA,
    ("estudiantes", 2): _VERDE_EDLP, ("estudiantes", 3): _VERDE_EDLP, ("estudiantes", 12): _GRIS_EDLP,
    ("gimnasialp", 2): GK_GIMNASIA_CELESTE,
    ("independiente", 12): _GRIS_CAI, ("independiente", 14): _GRIS_CAI, ("independiente", 15): _GRIS_CAI, ("independiente", 19): _GRIS_CAI,
    ("lanus", 10): gk_lanus("#161b38", "#c9a45c", "#e3e8f2"), ("lanus", 12): _AZUL_LAN, ("lanus", 14): _AZUL_LAN, ("lanus", 19): _AZUL_LAN,
    # Ustari en el clásico, con la blanca suplente de los de campo y el pantalón negro; ante Arsenal, de rosa.
    ("newellsoldboys", 12): {**{k: v for k, v in SUPLENTES["newells-2014-blanca"].items() if k in ("camiseta", "mangas", "mangasLisas", "cuello", "piezas", "textos")}, "short": NEGRO, "medias": NEGRO, "mediasDetalle": "#c8102e",
                             "escudo": {"lugar": "izquierda"}, "marca": base.MARCAS["newells-2014-blanca"]},
    ("newellsoldboys", 17): {**_NOB, "camiseta": "#f2558c", "mangas": "#f2558c", "cuello": {"tipo": "redondo", "color": "#2a2329", "ancho": 1.4}, "puños": {"color": "#2a2329", "grosor": 0.12},
                             "piezas": [{"d": " ".join(f"M{x},8 V50" for x in range(16, 50, 2)), "borde": "#e0447c", "grosor": 0.4}], "textos": [_NOB["textos"][0]]},
    ("olimpo", 1): _GRIS_OLI, ("olimpo", 9): _GRIS_OLI, ("olimpo", 10): _GRIS_OLI,
    ("olimpo", 4): {**_OLIMPO, "camiseta": "#2147c4", "mangas": "#2147c4", "cuello": {"tipo": "redondo", "color": "#1a3aa4", "ancho": 1.6}, "short": "#2147c4", "medias": "#2147c4"},
    ("quilmes", 8): base.gk_quilmes("#6fc3e0", "#e4eef4", "#4fb0d4", letras="#f4f7fa"),
    ("riverplate", 1): _RIVER_ROJO, ("riverplate", 10): _RIVER_ROJO, ("riverplate", 11): _RIVER_ROJO,
    ("riverplate", 18): gk_river("#1b1c21", "#111216", "#a3a7af"),
    ("velezsarsfield", 6): {**_V6, "textos": [{**t, "y": 37.2} if t["t"] == "SAMSUNG" else t for t in _V6["textos"]]},
    ("velezsarsfield", 8): base.gk_velez("#26282c", "#17181c", short="#17181c", medias="#17181c"),
    ("velezsarsfield", 16): _TURQUESA, ("velezsarsfield", 17): _TURQUESA,
    # Pellegrino en Núñez: celeste con vivos fucsia (visto de cuerpo entero, de costado).
    ("defensayjusticia", 4): {**KITS["defensayjusticia-2014"]["arquero"], "camiseta": "#2f8fd6", "mangas": "#2f8fd6", "short": "#2f8fd6", "medias": "#2f8fd6", "dibujo": None,
                              "cuello": {"tipo": "v", "color": "#2f8fd6", "hondo": 9.6, "ancho": 1.3, "ribetes": ["#d9428c"], "ribetesEn": [0.3], "grosor": 0.6},
                              "piezas": [*puno("#2f8fd6", 0.14, "#d9428c", 0.25, 0.6), {"d": "M14.6,24 C17,31 17.4,41 16.8,50", "borde": "#d9428c", "grosor": 0.7, "espejo": True}, *KITS["defensayjusticia-2014"]["arquero"]["piezas"][2:]]},
}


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
            if (slug, q["fecha"]) in ARQUEROS_2014:
                buzo = {k: v for k, v in ARQUEROS_2014[(slug, q["fecha"])].items() if v is not None or k == "marca"}
                fila[slug]["arquero"] = base.arquero_suelto(buzo, slug, kid.replace("-escudo", ""))
        partidos[q["id"]] = fila
    kits["campanas"]["transicion-2014"] = {"porDefecto": {s: t for s, (t, _) in USOS_2014.items()}, "partidos": partidos}


# ------------------------------------------------------------------ Apertura 2001
V01 = base.V01
K1 = base.KITS_2001
cinta_mitre, etiqueta_mitre = base.cinta_mitre, base.etiqueta_mitre
_MARINO, _GRANATE = "#1f2c66", "#6a1c31"


def pintar(que, mapa):
    """La misma camiseta (o parte de ella) con otros colores: el molde de 2001 era el mismo para la titular y la suplente."""
    if isinstance(que, dict):
        return {k: pintar(v, mapa) for k, v in que.items()}
    if isinstance(que, (list, tuple)):
        return [pintar(v, mapa) for v in que]
    return mapa.get(que, que) if isinstance(que, str) else que


def subir(piezas, dx, dy):
    """Corre un dibujo entero (cada path adentro de su propio traslado: las `piezas` admiten cualquier comando)."""
    import re
    out = []
    for q in piezas:
        partes = re.findall(r"([MLHVCQAZmlhvcqaz])([^MLHVCQAZmlhvcqaz]*)", q["d"])
        d = []
        for c, resto in partes:
            n = [float(v) for v in re.findall(r"-?\d*\.?\d+", resto)]
            if c == "H":
                n = [v + dx for v in n]
            elif c == "V":
                n = [v + dy for v in n]
            elif c == "A":
                n = [v + (dx if i % 7 == 5 else dy if i % 7 == 6 else 0) for i, v in enumerate(n)]
            elif c in "MLCQ":
                n = [v + (dy if i % 2 else dx) for i, v in enumerate(n)]
            d.append(c + " ".join(f"{v:g}" for v in (round(v, 2) for v in n)))
        out.append({**q, "d": " ".join(d)})
    return out


def _ojitos(tinta, fondo, filete):
    """La cinta de Nanque por el hombro y la manga: el ojo de la marca repetido (Banfield)."""
    puntos = ((21.4, 7.1, 15), (17.2, 8.2, 15), (13.2, 9.7, 40), (10.2, 12.5, 43), (7.2, 15.3, 43), (4.6, 17.8, 43))
    return ([{"d": "M25,4.8 L12.5,8 L1.5,18.5 L4.2,21.4 L14.6,11.4 L23.2,8.9 Z", "color": fondo, "espejo": True},
             {"d": "M23.2,8.9 L14.6,11.4 L4.2,21.4", "borde": filete, "grosor": 0.5, "espejo": True}],
            [q for x, y, g in puntos for q in dos_calcos("nanque-ojo", tinta, x, y, 2.1, g)])


_h, _v, _c, _s, _g, _l, _a = (K1[k] for k in ("huracan-2001", "velez-2001", "colon-2001", "sanlorenzo-2001", "gimnasialp-2001", "lanus-2001", "argentinosjuniors-2001"))
_b, _n, _r, _ch, _rc, _u = (K1[k] for k in ("banfield-2001", "newells-2001", "river-2001", "chacarita-2001", "rosariocentral-2001", "union-2001"))
_ROJO_H = "#c1132a"
_AZUL_H = "#2148a8"
# Fox Sports con su paño blanco, Envión, el escudo redondo y la etiqueta: iguales en las tres camisetas de Huracán.
_FRENTE_H = _h["piezas"][7:]
_LADOS_H = _h["piezas"][3:6]
_NAN = _b["piezas"]

SUPLENTES_2001 = {
    "argentinosjuniors-2001-blanca": {
        **_a, "nombre": "Suplente Envión blanca con la pechera roja en punta y pantalón rojo (Amanco)", "fuente": V01 + ": ante Central y Estudiantes",
        "camiseta": B, "mangas": B, "mangasLisas": True, "puños": B, "cuello": {**_a["cuello"], "color": "#d3141f", "ribetes": [B], "grosor": 0.55},
        "piezas": [
            {**_a["piezas"][0], "color": "#d3141f"}, {**_a["piezas"][1], "borde": "#b9bcc4"}, {**_a["piezas"][2], "borde": B, "grosor": 0.6},
            {**_a["piezas"][3], "borde": B}, {**_a["piezas"][4], "color": B}, *puno("#d3141f", 0.06), *pintar(_a["piezas"][5:9], {"#2f5aa8": B}),
            *pintar(_a["piezas"][9:11], {B: "#1a1c24"}), {**_a["piezas"][12], "color": "#d3141f"}, _a["piezas"][13], {**_a["piezas"][14], "borde": B}],
        "textos": [{**_a["textos"][0], "color": "#1a1c24", "contorno": "#1a1c24"}, _a["textos"][1]],
        "short": "#d3141f", "medias": "#d3141f"},
    "velez-2001-blanca": {
        **_v, "nombre": "Titular Fila blanca con la V azul, cuello azul en V, las barras del costado y pantalón azul", "fuente": V01 + ": ante Newell's, Belgrano, Boca y Central",
        "camiseta": "#f7f8fa", "cuello": {"tipo": "v", "color": _MARINO, "ancho": 2.3, "hondo": 9.6, "ribetes": ["#f7f8fa"], "ribetesEn": [0.96], "grosor": 0.3},
        "piezas": [
            # El vivo que cruza el pecho de hombro a hombro y la V, con el escudo arriba.
            {"d": "M13.4,19.2 C18,16.6 25,15.9 32,15.9", "borde": _MARINO, "grosor": 0.42, "espejo": True},
            {"d": "M14.2,20.4 L32,27.4 L49.8,20.4 V25.4 L32,34.6 L14.2,25.4 Z", "color": "#24409c"},
            *({"d": f"M13.4,{y} H17.8", "borde": "#24409c", "grosor": 1.4, "espejo": True} for y in (31.6, 34.2, 36.8, 39.4, 42)), *subir(_v["piezas"][10:14], 0, 6.8), *subir(_v["piezas"][15:18], 0, -1.7),
            *pintar(_v["piezas"][18:19], {"#f7f8fa": "#24409c"}), {**_v["piezas"][20], "borde": "#f7f8fa"}],
        "textos": [{**_v["textos"][0], "color": "#f7f8fa"}],
        "short": "#2449ab", "medias": "#f7f8fa", "mediasDetalle": "#24409c"},
    "huracan-2001-roja": {
        **_h, "nombre": "Envión blanca con mangas y costados rojos, cuello polo blanco y pantalón rojo (Fox Sports)",
        "fuente": V01 + ": ante Lanús, Estudiantes, Chicago, Boca y San Lorenzo; el molde, de una foto de la prenda (The Vintage Boys Club)",
        "mangas": _ROJO_H, "mangasLisas": True, "costura": B, "costuraAncho": 0.55, "puños": {"color": _ROJO_H, "ribetes": [B], "paso": 0.08, "grosor": 0.02},
        "cuello": {**_h["cuello"], "color": "#f4f2ee", "ribetes": [_ROJO_H], "grosor": 0.35},
        "piezas": [{**_h["piezas"][2], "color": _ROJO_H, "borde": _ROJO_H}, *_LADOS_H, {**_h["piezas"][6], "borde": B}, *_FRENTE_H],
        "short": _ROJO_H, "shortRibete": B},
    "huracan-2001-azul": {
        **_h, "nombre": "Suplente Envión azul con dos bastones blancos y pantalón azul (Fox Sports)",
        "fuente": V01 + ": ante Argentinos y Unión, de espaldas y de costado. El frente sigue el molde de las otras dos",
        "camiseta": _AZUL_H, "mangas": _AZUL_H, "mangasLisas": True, "costura": B, "costuraAncho": 0.5, "puños": {"color": _AZUL_H, "ribetes": [B], "paso": 0.08, "grosor": 0.02},
        "cuello": {**_h["cuello"], "color": _AZUL_H, "ribetes": [B], "grosor": 0.5},
        "piezas": [{"d": "M21.6,6 H26 V51 H21.6 Z", "color": B, "espejo": True}, {**_h["piezas"][2], "borde": _AZUL_H}, {**_h["piezas"][6], "borde": B}, *_FRENTE_H],
        "short": _AZUL_H, "shortRibete": B, "mediasFranjas": {"color": _AZUL_H, "n": 1, "desde": 3.2, "alto": 0.8}},
    "independiente-2001-blanca": {
        **K1["independiente-2001"], "nombre": "Suplente Topper blanca con cuello azul, vivos finos y el escudo azul en el pecho", "fuente": V01 + ": ante Newell's y San Lorenzo; foto de El Gráfico",
        "camiseta": "#fbfbfd", "cuello": {"tipo": "redondo", "color": "#1b2140", "ancho": 1.7, "hondo": 8.4}, "puños": {"color": "#fbfbfd"}, "costura": "#8088a6", "costuraAncho": 0.32,
        "piezas": [{"d": "M14.4,21 C17,28 17.4,38 16.8,50", "borde": "#8088a6", "grosor": 0.32, "espejo": True},
                   # El escudo cuadrado, en azul, con las letras cruzadas.
                   {"d": "M38.4,14.4 H44.8 V20.4 Q41.6,22.4 38.4,20.4 Z", "color": "#28367a"},
                   {"d": "M42.6,16 C40.4,15.2 39.4,16.6 39.4,18 C39.4,19.6 40.6,20.6 42.6,19.8 M40.6,20.2 L41.8,15.6 L43,20.2 M41,18.8 H42.7 M43.9,15.4 V19.8", "borde": "#fbfbfd", "grosor": 0.46}],
        "escudo": False, "short": "#fbfbfd", "medias": "#fbfbfd", "mediasFranjas": {"color": "#28367a", "n": 1, "desde": 1.4, "alto": 0.5}},
    "sanlorenzo-2001-blanca": {
        **_s, "nombre": "Suplente Signia blanca con rayitas finas y la cinta azul de Signia en los hombros (CableVisión)", "fuente": V01 + ": ante Newell's, Colón, Chacarita, Lanús y Central",
        "camiseta": "#f8f8fb", "mangas": "#f8f8fb", "cuello": {"tipo": "redondo", "color": "#cf2238", "ribetes": ["#23379a"], "ribetesEn": [0.95], "grosor": 0.4, "ancho": 1.9, "hondo": 8.5},
        "piezas": [
            *({"d": f"M{x},4 V51", "borde": c, "grosor": 0.32, "espejo": True} for x, c in ((29.6, "#c9566a"), (27.6, "#7f86b8"), (23, "#c9566a"), (21, "#7f86b8"))),
            {"d": "M14,20.6 C16.4,24 17,28 17,33 L16.6,51", "borde": "#c9566a", "grosor": 0.4, "espejo": True},
            {**_s["piezas"][7], "color": "#4a6cc6", "borde": "#c8d2ee", "grosor": 0.4}, {**_s["piezas"][8], "borde": "#e6ecfa"}, {**_s["piezas"][9], "borde": "#cf2238"},
            *puno("#cf2238", 0.1), {**_s["piezas"][12], "color": "#23379a"}, {**_s["piezas"][13], "borde": B}, *_s["piezas"][14:17]],
        "textos": [_s["textos"][0], {**_s["textos"][1], "color": "#d2202f"}],
        "short": "#2a45b0", "shortRibete": "#c8d2ee", "medias": "#f8f8fb", "mediasDetalle": "#f8f8fb", "mediasFranjas": {"color": "#2f3a7c", "n": 5, "desde": 2, "alto": 0.8, "paso": 1.6}},
    "banfield-2001-bastones": {
        **_b, "nombre": "Titular Nanque a bastones verdes y blancos con la cinta de la marca en las mangas (CartaSur)", "fuente": V01 + ": ante River, Central y Boca",
        "dibujo": None, "cuello": {**_b["cuello"], "color": "#137a3b", "ribetes": ["#0c5a2a"], "tapeta": "#f8f6f1"},
        "piezas": [{"d": "M21.8,3 H28.4 V51 H21.8 Z M13,12 H16.4 V51 H13 Z", "color": "#178a43", "espejo": True},
                   # Manga: la cinta blanca con los ojitos, un paño verde y el puño.
                   {"d": "M24,8.6 L14.6,11.4 L4.2,21.4 L5.9,23.2 L14.4,15.4 L21.4,12.6 Z", "color": "#178a43", "espejo": True},
                   *_ojitos("#17181b", "#f8f6f1", "#0c5a2a")[0], *puno("#137a3b", 0.12)],
        "medias": B, "mediasDetalle": "#178a43"},
    "colon-2001-blanca": {
        **_c, "nombre": "Suplente Puma blanca con la franja del hombro y los costados negros (200 VET)", "fuente": V01 + ": ante Banfield e Independiente. El frente sigue el molde de la titular",
        "camiseta": "#fafafa", "dibujo": None, "cuello": {**_c["cuello"], "color": "#17171b", "ribetes": ["#fafafa"], "ribetesEn": [0.45]},
        "piezas": [{"d": "M24.4,4.6 C18,8 12.6,13.6 9.6,24.6 L12.2,22.6 C14,16.2 18.4,11 26,7.4 Z", "color": "#17171b", "espejo": True},
                   {"d": "M14.4,20.8 C18.4,24 19,28 18.4,33 C18,37 16.4,42 14,46.4 L14,43 C15.8,39.6 16.4,36 16.6,32.4 C16.8,28 16.4,25 14,23 Z", "color": "#17171b", "espejo": True},
                   *puno("#17171b", 0.09), *_c["piezas"][8:]],
        "textos": [{**_c["textos"][0], "contorno": B, "color": "#17171b"}, _c["textos"][1]],
        "short": "#fafafa", "shortRibete": "#17171b", "medias": "#fafafa", "mediasDetalle": "#17171b", "mediasFranjas": None},
    "chacarita-2001-blanca": {
        **_ch, "nombre": "Suplente Mitre blanca con dos vivos negros, los costados bordó y pantalón blanco (SKY)", "fuente": V01 + ": ante Independiente, de espaldas y de costado. El auspiciante es el de la titular",
        "camiseta": "#f8f7f4", "mangas": "#f8f7f4", "cuello": {**_ch["cuello"], "color": "#19181a", "ribetes": ["#c8172a"]},
        "piezas": [
            {"d": "M13,20 L14.4,20.6 C17.4,25 18,31 17.4,38 L18,51 H12 Z", "color": "#5c1626", "borde": "#19181a", "grosor": 0.5, "espejo": True},
            {"d": "M32,14.4 H14.6 L6,22.6", "borde": "#19181a", "grosor": 0.6, "espejo": True}, {"d": "M32,42.4 H17.6", "borde": "#19181a", "grosor": 0.6, "espejo": True},
            *cinta_mitre("#f8f7f4", "#e3e0d8", "#19181a")[0], *puno("#a5162a", 0.12)],
        "escudo": {"lugar": "izquierda", "x": 41.2, "y": 18.8, "ancho": 7},
        "textos": [*pintar(cinta_mitre("", "", "")[1], {B: "#19181a"}), *_ch["textos"][2:7]],
        "short": "#f8f7f4", "shortRibete": "#19181a", "medias": "#151515", "mediasDetalle": "#a5162a"},
    "river-2001-bastones": {
        **_r, "nombre": "Suplente Adidas a bastones rojos y blancos con filetes negros, mangas y cuello negros (Quilmes)", "fuente": V01 + ": ante Huracán y Gimnasia",
        "camiseta": B, "dibujo": None, "mangas": "#17171b", "costura": "#17171b", "tiras": {"color": B, "n": 3, "hasta": "hombro"},
        "cuello": {**_r["cuello"], "ribetes": ["#17171b"], "interior": "#f1efef"},
        "piezas": [{"d": "M24.4,3 H29.6 V51 H24.4 Z M14,20.8 C15,16.6 16.6,13.6 18.9,11.4 V51 H13 V20.8 Z", "color": "#d8202f", "espejo": True}, {"d": "M18.9,3 V51 M24.4,3 V51 M29.6,3 V51", "borde": "#17171b", "grosor": 0.42, "espejo": True}, *_r["piezas"][3:5],
                   {"d": "M13,48.7 Q32,51 51,48.7", "borde": "#c01c2a", "grosor": 1}],
        "escudo": {"lugar": "izquierda", "x": 40.8, "y": 17.4, "ancho": 7.2},
        "textos": [{**_r["textos"][0], "x": 21.7, "y": 19.8, "ancho": 4.4, "color": "#17171b"}, _r["textos"][1]],
        "medias": "#17171b", "mediasDetalle": "#17171b", "mediasFranjas": {"color": B, "n": 3, "desde": 1.2, "alto": 0.7, "paso": 0.7}},
    "rosariocentral-2001-blanca": {
        **_rc, "nombre": "Suplente Puma blanca con vivos azules, pantalón blanco y medias a rayas (Cablehogar)", "fuente": V01 + ": ante Chacarita, de lejos. El auspiciante es el de la titular",
        "camiseta": "#fafaf8", "mangas": "#fafaf8", "cuello": {"tipo": "redondo", "color": "#262d5a", "ribetes": [base.AMARILLO_CENTRAL], "ribetesEn": [0.5], "grosor": 0.4, "ancho": 2.1},
        "puños": {"color": "#262d5a", "ribetes": [base.AMARILLO_CENTRAL], "paso": 0.06, "grosor": 0.03},
        "piezas": [{"d": "M14,20.6 C16.8,25 17.2,31 16.6,38 L17,51 H13 Z", "color": "#262d5a", "espejo": True},
                   {"d": "M19.8,20.8 H44.2 Q47.2,20.8 47.2,24.2 Q47.2,27.8 44.2,27.8 H19.8 Q16.8,27.8 16.8,24.2 Q16.8,20.8 19.8,20.8 Z", "color": "#262d5a"}, *_rc["piezas"][5:]],
        "short": "#fafaf8", "shortRibete": "#262d5a", "medias": "#262d5a", "mediasDetalle": "#262d5a",
        "mediasFranjas": {"color": base.AMARILLO_CENTRAL, "n": 4, "desde": 1.8, "alto": 1.2, "paso": 1.8}},
    "newells-2001-blanca": {
        **_n, "nombre": "Suplente Mitre blanca con las mangas y los costados oscuros (Diario La Capital)", "fuente": V01 + ": ante Chicago, de espaldas. El auspiciante es el de la titular",
        "camiseta": "#f7f6f4", "dibujo": None, "mangas": "#17181b", "mangasLisas": True, "cuello": {**_n["cuello"], "ribetes": ["#d0242a"]},
        "piezas": [_n["piezas"][0], *_n["piezas"][1:3], {"d": "M14,20.6 C17,25 17.4,31 16.8,38 L17,51 H13 Z", "color": "#17181b", "borde": "#d0242a", "grosor": 0.5, "espejo": True},
                   *pintar(_n["piezas"][7:12], {B: "#c9a24a"}), *_n["piezas"][12:]],
        "textos": [_n["textos"][0], *({**q, "color": "#17181b"} for q in _n["textos"][1:3]), *_n["textos"][3:]],
        "short": "#f7f6f4", "medias": "#f7f6f4", "mediasFranjas": {"color": "#17181b", "n": 1, "desde": 1.2, "alto": 2}},
    "gimnasialp-2001-azul": {
        **pintar({k: v for k, v in _g.items() if k != "arquero"}, {B: "#1f2758", "#f4f4f2": "#1f2758", "#232a5a": "#f6f7fa", "#3a4272": "#f6f7fa", "#eceeea": "#eceeea", "#7c89b6": "#39427a", "#717eac": "#39427a"}),
        "nombre": "Suplente Puma azul con la franja y los vivos blancos, pantalón blanco (Fideos Manera)", "fuente": V01 + ": ante Huracán",
        "short": "#f6f7fa", "shortRibete": "#1f2758", "medias": "#f6f7fa", "mediasDetalle": "#1f2758", "mediasFranjas": {"color": "#1f2758", "n": 2, "desde": 6, "alto": 1.3, "paso": 1.8},
        "arquero": _g["arquero"]},
    "lanus-2001-blanca": {
        **_l, "nombre": "Suplente Le Coq Sportif blanca con la línea granate del pecho a las mangas y pantalón granate (Royal)", "fuente": V01 + ": ante Independiente, Newell's y Chacarita",
        "camiseta": "#f6f5f3", "cuello": {**_l["cuello"], "color": "#f6f5f3", "interior": "#dcd8d4"},
        "piezas": [{**_l["piezas"][0], "color": _GRANATE}, {**_l["piezas"][1], "borde": "#4d1526"}, {**_l["piezas"][2], "color": "#dcd8d4"}, {**_l["piezas"][3], "borde": "#4d1526", "grosor": 0.8},
                   {**_l["piezas"][4], "color": _GRANATE}, *pintar(_l["piezas"][5:8], {"#f3f1ee": _GRANATE}), *_l["piezas"][8:]],
        "textos": pintar(_l["textos"], {"#f3f1ee": "#4d1526", "#e6e0e0": "#4d1526"}), "short": _GRANATE, "shortRibete": B, "medias": "#f6f5f3", "mediasDetalle": _GRANATE},
    "union-2001-bastones": {
        **_u, "nombre": "Titular Mitre a bastones rojos y blancos con las flechas rojas en los hombros, la línea azul y pantalón azul (flecha BUS)", "fuente": V01 + ": ante Belgrano, Chicago, Boca, Huracán y Colón",
        "cuello": {"tipo": "v", "color": "#f3f1ec", "ribetes": ["#1a2247"], "ribetesEn": [0.92], "grosor": 0.55, "ancho": 2, "hondo": 9.6},
        "piezas": [
            {"d": "M29.6,8 H34.4 V51 H29.6 Z", "color": "#c81a2e"}, {"d": "M20.6,8 H25.4 V51 H20.6 Z M14,20.8 C14.6,17.6 15.4,15 16.6,13.2 V51 H13 V20.8 Z", "color": "#c81a2e", "espejo": True},
            # Hombro y manga: la cinta blanca con las flechas de Mitre en rojo y, debajo, la línea azul que llega al puño.
            {"d": "M25.4,4.9 L12.5,8 L1.5,18.5 L4.4,21.6 L14.8,12.2 L23.6,9.4 Z", "color": B, "espejo": True},
            *({"d": mover("M-1.5,-1.1 L1.5,0 L-1.5,1.1 M-1.5,0 L1.5,0", x, y, 0.9, g), "borde": "#c81a2e", "grosor": 0.62, "espejo": True}
              for x, y, g in ((21.8, 7.4, 163), (17.6, 8.6, 160), (13.6, 10.4, 140), (10.4, 13.3, 137), (7.4, 16.1, 137), (4.6, 18.7, 137))),
            {"d": "M24.6,8 L23.4,9.8 L14.9,12.7 L4.6,22", "borde": "#1a2247", "grosor": 1.15, "espejo": True}, *puno("#1a2247", 0.07),
            *etiqueta_mitre(19.4, 43.4)],
        "textos": [{**_u["textos"][0], "color": "#1a2247", "y": 28.4, "ancho": 21, "contorno": B, "contornoAncho": 1.5}, {**_u["textos"][1], "color": "#1a2247", "y": 33, "ancho": 22.4, "contorno": B, "contornoAncho": 1.5}],
        "escudo": {"lugar": "centro", "y": 19.8, "ancho": 7.2}, "short": "#22338a", "mediasDetalle": "#cc1526"},
}
# El frente de la de bastones de Banfield: Nanque y el escudo sobre el bastón blanco del medio, y CartaSur abajo.
SUPLENTES_2001["banfield-2001-bastones"]["piezas"] += [*subir(_NAN[-5:-3], -8.5, 2.6), *subir(_NAN[-3:], 0.4, 2.4)]
SUPLENTES_2001["banfield-2001-bastones"]["textos"] = [
    {**_b["textos"][0], "x": 32, "y": 13.4, "ancho": 3}, {**_b["textos"][1], "x": 32, "y": 15.2, "ancho": 4.4}, {**_b["textos"][2], "x": 32.1, "y": 29.5}, *_ojitos("#17181b", "", "")[1]]
# En estos cambió solo el pantalón.
SUPLENTES_2001["banfield-2001-negro"] = {**_b, "nombre": "Nanque blanca con la banda verde, pantalón y medias negros (CartaSur)", "fuente": V01 + ": ante Independiente (fecha 19)",
                                         "short": NEGRO, "medias": NEGRO, "mediasDetalle": NEGRO, "mediasFranjas": {"color": B, "n": 1, "desde": 1.4, "alto": 1}}
SUPLENTES_2001["banfield-2001-bastones-negro"] = {**SUPLENTES_2001["banfield-2001-bastones"], "nombre": "Titular Nanque a bastones verdes y blancos con pantalón y medias negros (CartaSur)",
                                                  "fuente": V01 + ": ante Central (fecha 10)", "short": NEGRO, "medias": NEGRO, "mediasDetalle": NEGRO}
SUPLENTES_2001["huracan-2001-roja-blanco"] = {**SUPLENTES_2001["huracan-2001-roja"], "nombre": "Envión blanca con mangas y costados rojos, cuello polo blanco y pantalón blanco (Fox Sports)",
                                              "fuente": V01 + ": ante Boca (fecha 11) y Newell's (fecha 15)", "short": B, "shortRibete": _ROJO_H}
SUPLENTES_2001["talleres-2001-azul"] = {**K1["talleres-2001"], "nombre": "Titular Mitre a bastones azules y blancos con pantalón azul (CTI Móvil)", "fuente": V01 + ": con pantalón azul", "short": "#232a5e", "shortRibete": B}
# La negra de Banfield: el mismo molde de la banda, con la banda y el cuello verdes.
SUPLENTES_2001["banfield-2001-negra"] = {
    **_b, "nombre": "Suplente Nanque negra con la banda y el cuello verdes y la cinta de la marca en las mangas, sin auspiciante", "fuente": V01 + ": ante San Lorenzo (fecha 3, de cerca), Belgrano y Colón",
    "camiseta": "#14171b", "mangas": "#14171b", "dibujo": {**_b["dibujo"], "color": "#17764a"},
    "cuello": {**_b["cuello"], "color": "#17764a", "ribetes": [B], "tapeta": "#14171b", "interior": "#0c2f20"},
    # La banda verde va con listas cortas blancas, como en los cuadros de la fecha 3.
    "piezas": [*({"d": f"M{54.4 - 45 * k:.2f},{-7.4 + 62.5 * k:.2f} V{-7.4 + 62.5 * k + 9.4:.2f}", "borde": "#a9d5bd", "grosor": 0.34} for k in [q / 19 for q in range(1, 19)]),
               {"d": "M55.4,-10 L10.4,52.5 M63.4,-10 L18.4,52.5", "borde": B, "grosor": 0.6},
               *_ojitos("#14171b", "#dfeae3", "#17764a")[0], *puno("#17764a", 0.13), *_NAN[3:5]],
    "textos": [{**_b["textos"][0], "color": B}, {**_b["textos"][1], "color": B}, *_ojitos("#14171b", "", "")[1]],
    "short": NEGRO, "medias": NEGRO, "mediasDetalle": NEGRO}

_ENVION, _MITRE = _M["huracan-2001"], _M["newells-2001"]
base.MARCAS.update({
    "argentinosjuniors-2001-blanca": {**_M["argentinosjuniors-2001"], "color": B}, "velez-2001-blanca": m("fila", "#1f2c66", x=23.4, y=14.4, tam=0.6),
    "huracan-2001-roja": _ENVION, "huracan-2001-roja-blanco": _ENVION, "huracan-2001-azul": _ENVION, "independiente-2001-blanca": m("texto", "#28367a", "TOPPER", x=22.4, y=17.8, tam=0.86),
    "sanlorenzo-2001-blanca": {**_M["sanlorenzo-2001"], "color": "#23379a"}, "colon-2001-blanca": m("puma", "#17171b", x=32.3, y=15.2, tam=0.82, mangas=True),
    "chacarita-2001-blanca": m("texto", "#19181a", "Mitre", x=23.6, y=18.8, tam=0.74), "river-2001-bastones": {**_M["river-2001"], "x": 21.7, "tam": 0.62},
    "rosariocentral-2001-blanca": m("puma", "#262d5a", x=32, y=14.7, tam=1.12), "newells-2001-blanca": _MITRE,
    "gimnasialp-2001-azul": m("puma", "#f6f7fa", x=24, y=16.4, tam=0.86), "union-2001-bastones": m("texto", "#17181d", "Mitre", x=32, y=14.6, tam=0.62), "talleres-2001-azul": _M["talleres-2001"],
})

# Qué camiseta usó cada equipo en el Apertura 2001, por fecha. La de Racing y la de su rival ese día están en previa-racing-kits.py.
USOS_2001 = {
    "argentinosjuniors": ("argentinosjuniors-2001", {"argentinosjuniors-2001-blanca": {2, 3, 4, 6, 7, 8, 11, 15}}),
    "banfield": ("banfield-2001-bastones", {"banfield-2001-negra": {2, 3, 4, 5, 13}, "banfield-2001-bastones-negro": {10}, "banfield-2001-negro": {18, 19}}),
    "belgrano": ("belgrano-2001", {}),
    "bocajuniors": ("boca-2001", {}),
    "chacarita": ("chacarita-2001", {"chacarita-2001-blanca": {8}}),
    "colon": ("colon-2001", {"colon-2001-blanca": {4, 6, 15}}),
    "estudiantes": ("estudiantes-2001", {}),
    "gimnasialp": ("gimnasialp-2001", {"gimnasialp-2001-azul": {19}}),
    "huracan": ("huracan-2001-roja", {"huracan-2001": {6, 18}, "huracan-2001-azul": {4, 8}, "huracan-2001-roja-blanco": {11, 15}}),
    "independiente": ("independiente-2001-estrellas", {"independiente-2001": {1, 4, 6}, "independiente-2001-blanca": {3, 5, 15}}),
    "lanus": ("lanus-2001", {"lanus-2001-blanca": {10, 11, 16, 19}}),
    "newellsoldboys": ("newells-2001", {"newells-2001-blanca": {18}}),
    "nuevachicago": ("nuevachicago-2001", {}),
    "riverplate": ("river-2001", {"river-2001-bastones": {2, 14}}),
    "rosariocentral": ("rosariocentral-2001", {"rosariocentral-2001-blanca": {18}}),
    "sanlorenzo": ("sanlorenzo-2001", {"sanlorenzo-2001-blanca": {6, 9, 11, 13, 15}}),
    "talleres": ("talleres-2001", {"talleres-2001-azul": {6, 13, 17}}),
    "union": ("union-2001-bastones", {}),
    "velezsarsfield": ("velez-2001-blanca", {"velez-2001": {8, 15, 18}}),
}
# Sin video del partido, o se los vio tan de lejos que no se distingue: va la de siempre.
SIN_VER_2001 = {(s, f) for s, fechas in {
    "argentinosjuniors": (12, 14), "banfield": (14,), "belgrano": (16,), "chacarita": (12,), "colon": (12, 14), "estudiantes": (8, 14),
    "huracan": (2, 5, 13, 14, 16), "lanus": (14,), "sanlorenzo": (14,), "talleres": (8,), "union": (2, 3, 14, 16), "velezsarsfield": (13, 14),
}.items() for f in fechas}

# Buzos que se vieron de cerca en un partido puntual. En los demás va el de la camiseta titular (previa-racing-kits.py).
_COMIZZO = gk("#17181b", cuello={"tipo": "redondo", "color": "#17181b", "ancho": 3.4, "hondo": 9.4}, mangas="#c3c7cb", mangasLisas=True, medias="#17181b",
              marca=m("adidas", "#e6e8ea", x=32, y=17.6, tam=0.72), escudo={"lugar": "centro", "y": 24, "ancho": 6},
              piezas=[{"d": "M25.6,4.8 L12.5,8 L13.6,23 L14,51 H18.6 C18.4,41 19.4,31 21.6,24 C22.4,18 23.6,10 25.6,4.8 Z", "color": "#c3c7cb", "espejo": True},
                      {"d": "M14,20.4 C17.2,20.8 20,22 21.8,24", "borde": "#8c9196", "grosor": 0.4, "espejo": True},
                      *({"d": f"M{21.8 - 0.4 * k},{5.7 + 1.5 * k} L{13.2 + 0.7 * k:.2f},{8.6 + 1.5 * k} L{2.6 + 1.1 * k:.2f},{19 + 1.2 * k}", "borde": "#17181b", "grosor": 0.62, "espejo": True} for k in (0, 1, 2)),
                      *puno("#17181b", 0.12)])
ARQUEROS_2001 = {
    # Rocha ante Belgrano: negro con los vivos blancos, TOPPER y el escudo al medio.
    ("independiente", 4): gk("#16171b", cuello={"tipo": "redondo", "color": "#16171b", "hondo": 9}, marca=m("texto", B, "TOPPER", x=32, y=16.8, tam=0.95), escudo={"lugar": "centro", "y": 22.4, "ancho": 6},
                             piezas=[{"d": "M25.2,5.4 C20.6,8 18.2,13 18.6,20 C18.8,28 17.4,40 16.8,50 M22,5.8 C16.8,8.4 15,13 15,20", "borde": "#e9ebee", "grosor": 0.5, "espejo": True}]),
    # Tombolini ante Boca: verde con el puma al medio y el recuadro blanco de Cablehogar.
    ("rosariocentral", 9): gk("#12733f", cuello={"tipo": "redondo", "color": "#1a1c22", "ribetes": ["#d9ddd9"], "ribetesEn": [0.5], "grosor": 0.35, "ancho": 1.9, "hondo": 8.6}, short="#17181c", medias="#17181c",
                              escudo=False, marca=m("puma", B, x=32, y=16.2, tam=0.86),
                              piezas=[{"d": "M13,24 L14.6,22.4 C17,29 17.6,40 16.8,50 H13 Z", "color": "#17181c", "espejo": True},
                                      {"d": "M25,8.6 C20.2,9.6 16.6,13.4 14.4,21.4", "borde": "#dfe5e0", "grosor": 0.45, "espejo": True}, *puno("#17181c", 0.1),
                                      {"d": "M21.4,24.6 H42.6 a1.4,1.4 0 0 1 1.4,1.4 V30.8 a1.4,1.4 0 0 1 -1.4,1.4 H21.4 a1.4,1.4 0 0 1 -1.4,-1.4 V26 a1.4,1.4 0 0 1 1.4,-1.4 Z", "color": "#f4f5f3"}],
                              textos=[{"t": "CABLE", "color": "#23294f", "x": 26.6, "y": 29.7, "tam": 3.4, "ancho": 9.4, "gordo": True}, {"t": "H", "color": "#23294f", "x": 32.6, "y": 29.7, "tam": 3.4, "ancho": 1.9, "gordo": True},
                                      {"t": "OGAR", "color": "#23294f", "x": 37.8, "y": 29.7, "tam": 3.4, "ancho": 7.8, "gordo": True}]),
    # Noce ante Argentinos: blanco con el cuello y la costura azules y el puma negro grande entre «Fideos» y «manera».
    ("gimnasialp", 16): gk("#f0f1f4", cuello={"tipo": "v", "color": "#232a4e", "ancho": 1.6, "hondo": 9.6}, short="#17181d", medias=B, corte="raglan", costura="#232a4e", escudo=False,
                           marca=m("puma", "#17181d", x=32, y=23.4, tam=1.9), piezas=[{"d": "M13,24 L14.4,22.8 C16.4,29 16.8,40 16,50 H13 Z", "color": "#232a4e", "espejo": True}],
                           textos=[{"t": "FIDEOS", "color": "#5a6390", "x": 32, "y": 17.4, "tam": 2, "ancho": 9.6}, {"t": "manera", "color": "#5a6390", "y": 34, "tam": 4.4, "ancho": 16.4, "gordo": True}],
                           mediasDetalle="#17181d"),
    ("riverplate", 15): _COMIZZO, ("riverplate", 19): _COMIZZO,
    # Fernández ante Belgrano: blanco con la costura oscura y el auspiciante en azul y rojo.
    ("union", 17): gk("#eef0ec", cuello={"tipo": "redondo", "color": "#1f2540", "ancho": 1.4, "hondo": 8.4}, short="#1f2540", medias="#1f2540", corte="raglan", costura="#1f2540", costuraAncho=0.6, escudo=False, marca=None,
                      piezas=[{"d": "M21.8,22.6 H43.6 L42.2,33 H20.4 Z", "color": "#f8f9f6", "borde": "#c3c7cf", "grosor": 0.25}],
                      textos=[{"t": "", "d": "flecha-2001", "huecos": True, "color": "#26337a", "x": 32.4, "y": 25.2, "tam": 0.01, "ancho": 20}, {"t": "", "d": "bus-2001", "huecos": True, "color": "#d8303a", "x": 31.4, "y": 30, "tam": 0.01, "ancho": 20.6}]),
    # Córdoba ante Independiente: verde con los hombros acolchados y cuello alto negro.
    ("bocajuniors", 18): gk("#0f8250", cuello={"tipo": "redondo", "color": "#17181c", "ancho": 3.2}, short="#17181c", medias="#17181c", mangas="#0f8250", mangasLisas=True,
                            piezas=[{"d": "M25,5 L12.5,8 L4.6,15.6 C9,20.8 17.6,19.4 21.4,14.2 C23.4,11.4 24.8,8 25,5 Z", "color": "#159a60", "borde": "#0a5f39", "grosor": 0.4, "espejo": True},
                                    {"d": "M21.6,9.6 C18,9.4 15,8.8 12.6,7.9 M17.8,16.8 C14.6,15.6 11.4,13.6 8.8,11.2", "borde": "#0a5f39", "grosor": 0.4, "espejo": True},
                                    {"d": "M14,24.4 C20,26.4 26,23.2 32,23 C38,23.2 44,26.4 50,24.4", "borde": "#8fd0b0", "grosor": 0.35}, *puno("#17181c", 0.12)],
                            marca=m("nike", "#cfe9dc", x=32, y=15.4, tam=0.55), escudo={"lugar": "centro", "y": 20.6, "ancho": 5}),
}


def aplicar_2001(kits, matches):
    """Suma las camisetas y dice cuál lleva cada equipo en cada partido del Apertura 2001 (`matches` de scripts/apertura-2001.py)."""
    dueno = {k: s for s, (tit, otras) in USOS_2001.items() for k in (tit, *otras)}
    for kid, prenda in SUPLENTES_2001.items():
        kits["kits"][kid] = base.vestir({k: v for k, v in prenda.items() if v is not None}, kid, dueno[kid])
    racing = kits["campanas"]["previa-racing"]["partidos"]
    partidos = {}
    for q in matches:
        lados = (q["homeSlug"], q["awaySlug"])
        if "racingclub" in lados:
            partidos[q["id"]] = racing[f"rc2001-f{q['fecha']:02d}"]
            continue
        fila = {}
        for slug in lados:
            titular, otras = USOS_2001[slug]
            kid = next((k for k, fechas in otras.items() if q["fecha"] in fechas), titular)
            assert kid in kits["kits"], kid
            fila[slug] = {"kit": kid, "estado": "probable" if (slug, q["fecha"]) in SIN_VER_2001 else "confirmado", "fuente": V01}
            if (slug, q["fecha"]) in ARQUEROS_2001:
                fila[slug]["arquero"] = base.arquero_suelto(ARQUEROS_2001[(slug, q["fecha"])], slug, kid)
        partidos[q["id"]] = fila
    kits["campanas"]["apertura-2001"] = {"porDefecto": {"racingclub": "racing-2001-celeste", **{s: t for s, (t, _) in USOS_2001.items()}}, "partidos": partidos}
