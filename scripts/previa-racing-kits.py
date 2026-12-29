"""Camisetas de las campañas de Racing (lo usa scripts/previa-racing.py).

Cada kit sale de cuadros de los videos del partido en YouTube (i.ytimg.com). `POR_PARTIDO` dice qué se puso cada
equipo en cada partido; lo que no está ahí usa el porDefecto. `confirmado` = se vio en ese partido.

`aplicar()` le suma a cada camiseta y buzo el escudo real (escudos/{slug}.png) y la marca del fabricante (`MARCAS`).
"""

import json
import re
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
C, B, AZUL = "#63b9ea", "#ffffff", "#141c3f"
# Altura del escudo y de la marca cuando la camiseta no dice otra: los dos en la misma línea.
Y_PECHO = 17.4


def m(tipo, color, texto=None, **extra):
    return {"tipo": tipo, "color": color, **({"texto": texto} if texto else {}), **extra}


def kit(equipo, temporada, nombre, fuente, **forma):
    return {"equipo": equipo, "temporada": temporada, "nombre": nombre, **forma, "fuente": fuente}


def gk(color, cuello=None, short=None, medias=None, **extra):
    """Buzo del arquero. El rival sin `arquero` usa GK_SIN_VER: no se lo vio en ningún cuadro."""
    return {"camiseta": color, "cuello": cuello or color, "short": short or color, "medias": medias or color, **extra}


PARCHE_2014 = {"color": "#232a50", "borde": "#eef5fb", "forma": "buho", "lados": "ambas"}


V14 = "Cuadros de los videos del Torneo de Transición 2014 (Fútbol para Todos)"


def estrellas(x, y, n, color, tam=1):
    """`n` estrellitas en fila centradas en (x, y)."""
    from math import cos, pi, sin
    out = []
    for i in range(n):
        cx = x + (i - (n - 1) / 2) * 2.5 * tam
        pts = [(cx + (tam if k % 2 == 0 else tam * 0.42) * sin(k * pi / 5), y - (tam if k % 2 == 0 else tam * 0.42) * cos(k * pi / 5))
               for k in range(10)]
        out.append({"d": "M" + " L".join(f"{a:.2f},{b:.2f}" for a, b in pts) + " Z", "color": color})
    return out


# Una vuelta en 28 puntos, para dibujar óvalos inclinados.
VUELTA = [(round(__import__("math").cos(i * 0.2244), 4), round(__import__("math").sin(i * 0.2244), 4)) for i in range(28)]
VUELTA_16 = [(round(__import__("math").sin(i * 0.3927), 4), round(-__import__("math").cos(i * 0.3927), 4)) for i in range(16)]
AMARILLO_CENTRAL = "#f3a42b"


def flor(x, y, r, color, filete=None):
    """La flor de Parmalat (Estudiantes 2001), calcada de la foto: un círculo y doce gotas con la punta hacia afuera.
    `r` = la mitad del alto; `filete` = el borde claro que la separa de los bastones."""
    from math import acos, atan2, cos, hypot, sin
    # (centro de la gota, radio, punta), en centésimos de `r` desde el centro de la flor.
    lado = [((-41, 0), 19, (-78, 0)), ((-21, -36), 19, (-40, -69)), ((-21, 36), 19, (-40, 69)), ((-59, -34), 16, (-85, -50)), ((-59, 34), 16, (-85, 50))]
    gotas = lado + [((-a, b), g, (-c, d)) for (a, b), g, (c, d) in lado] + [((0, -69), 16.5, (0, -100)), ((0, 69), 16.5, (0, 100))]
    k, partes = r / 100, []
    for (cx, cy), g, (px, py) in gotas:
        dist, a = hypot(px - cx, py - cy), atan2(py - cy, px - cx)
        b = acos(g / dist)
        q = lambda ang: f"{x + k * (cx + g * cos(ang)):.2f},{y + k * (cy + g * sin(ang)):.2f}"
        partes.append(f"M{x + k * px:.2f},{y + k * py:.2f} L{q(a + b)} A{g * k:.2f},{g * k:.2f} 0 1,1 {q(a - b)} Z")
    c = 18 * k
    partes.append(f"M{x - c:.2f},{y} a{c:.2f},{c:.2f} 0 1,0 {2 * c:.2f},0 a{c:.2f},{c:.2f} 0 1,0 {-2 * c:.2f},0 Z")
    d = " ".join(partes)
    return [*([{"d": d, "color": filete, "borde": filete, "grosor": 1.1}] if filete else []), {"d": d, "color": color}]


# El escudo redondo de Estudiantes en 2001, calcado de la foto: hojas de roble, banderín con la E y cuatro estrellas.
ESCUDO_EDLP_2001 = [
    {"d": "M39.52,17 a3.28,3.28 0 1,0 6.55,0 a3.28,3.28 0 1,0 -6.55,0 Z", "color": B, "borde": "#15161c", "grosor": 0.45},
    {"d": "M41.79,16.66 C41.37,15.66 41.62,14.4 42.3,14.31 C43.14,14.31 43.3,15.32 43.22,16.16 C43.47,15.32 44.14,14.98 44.65,15.15 C44.98,15.66 44.56,16.33 44.23,16.83 C44.31,17.5 43.64,18.34 42.72,18.85 C42.04,18.51 41.88,17.67 42.04,17 Z", "color": "#1f9566", "borde": "#17563f", "grosor": 0.16},
    {"d": "M40.7,15.24 L45.57,16.83 L40.45,17.92 Z", "color": "#e0202a"},
    {"d": "M41.79,16.92 L44.14,16.92 L41.71,17.5 Z", "color": B},
    {"d": "M41.12,15.82 V17.5 M41.12,15.91 H41.79 M41.12,16.66 H41.71 M41.12,17.42 H41.79", "borde": B, "grosor": 0.22},
    {"d": "M40.91,18.51 h0.76 l-.6,0.46 0.23,-.71 0.23,0.71 Z", "color": "#b98a2e"},
    {"d": "M41.83,19.18 h0.76 l-.6,0.46 0.23,-.71 0.23,0.71 Z", "color": "#b98a2e"},
    {"d": "M43.01,19.18 h0.76 l-.6,0.46 0.23,-.71 0.23,0.71 Z", "color": "#b98a2e"},
    {"d": "M43.93,18.51 h0.76 l-.6,0.46 0.23,-.71 0.23,0.71 Z", "color": "#b98a2e"},
]


def etiqueta_mitre(x=18.2, y=41.6):
    """La etiqueta gris y negra que las Mitre de 2001 llevaban abajo, a la izquierda de la imagen."""
    return [{"d": f"M{x},{y} h4.2 v1.3 h-4.2 Z", "color": "#c9ccd2"}, {"d": f"M{x},{y + 1.3} h4.2 v1.2 h-4.2 Z", "color": "#15161c"},
            {"d": f"M{x + .8},{y + 1.9} h2.4", "borde": B, "grosor": 0.35}]


def girado(d, x, y, giro):
    """Los puntos de `d` (lista de (dx, dy)) girados y puestos en (x, y): para lo que va sobre la manga."""
    from math import cos, pi, sin
    a = giro * pi / 180
    return "M" + " L".join(f"{x + dx * cos(a) - dy * sin(a):.2f},{y + dx * sin(a) + dy * cos(a):.2f}" for dx, dy in d)


def leyenda(x, y, r, color, n=18, largo=0.8, grosor=0.42):
    """Las letritas alrededor de un escudo redondo: a este tamaño no se leen, van como rayitas."""
    from math import cos, pi, sin
    rayas = [(x + k * cos(a), y + k * sin(a)) for i in range(n) if i != n // 4 for a in [2 * pi * i / n] for k in (r - largo / 2, r + largo / 2)]
    return {"d": " ".join(f"M{a[0]:.2f},{a[1]:.2f} L{b[0]:.2f},{b[1]:.2f}" for a, b in zip(rayas[::2], rayas[1::2])), "borde": color, "grosor": grosor}


def disco(x, y, r, **color):
    return {"d": f"M{x - r:.2f},{y} a{r},{r} 0 1,0 {2 * r:.2f},0 a{r},{r} 0 1,0 {-2 * r:.2f},0 Z", **color}


def cinta_mitre(fondo, trama, vivo, palabra="Mitre", punta=False):
    """La cinta de la Mitre de 2001 por el hombro y la manga: fondo con malla, vivo abajo y la palabra repetida.
    Con `punta`, la flechita de la marca entre palabra y palabra."""
    return ([{"d": "M25.4,4.9 L12.5,8 L1.5,18.5 L3.9,21.1 L14.4,11 L23.4,8.3 Z", "color": fondo, "trama": trama, "espejo": True},
             {"d": "M23.4,8.3 L14.4,11 L3.9,21.1", "borde": vivo, "grosor": 0.4, "espejo": True}],
            [t for x, y, g in ((19.6, 8.5, 15), (12.4, 11.6, 43), (6, 17.7, 43)) for t in dos_lados(palabra, B, x, y, 2.1, 4.3, g)] +
            [{"t": "", "d": "mitre-flecha", "color": B, "x": x, "y": y, "tam": 0.01, "ancho": 1.5, "giro": g}
             for px, py, pg in ((15.9, 9.1, 24), (9.2, 14.7, 43)) if punta for x, y, g in ((px, py, -pg), (64 - px, py, pg))])


def ovalo_cti(x, y):
    """El óvalo azul de CTI, apenas inclinado, con el puntito verde de la i."""
    return [{"d": girado([(4.9 * c, 3.2 * k) for c, k in VUELTA], x, y, -14) + " Z", "color": "#2348b0", "borde": B, "grosor": 0.7},
            {"d": f"M{x + 2.9:.2f},{y - 1.9:.2f} h.9 l-.2,.8 h-.9 Z", "color": "#c9d63a"}]


def globito(x, y, r, color="#d3222e"):
    """El globo de Huracán en chico."""
    return [disco(x, y - r * 0.35, r, borde=color, grosor=0.22),
            {"d": f"M{x - r:.2f},{y - r * .35:.2f} H{x + r:.2f} M{x},{y - r * 1.35:.2f} V{y + r * .65:.2f} M{x - r * .5:.2f},{y + r * .6:.2f} L{x - r * .35:.2f},{y + r * 1.4:.2f} H{x + r * .35:.2f} L{x + r * .5:.2f},{y + r * .6:.2f}",
             "borde": color, "grosor": 0.22}]


def en_manga(t, u):
    """Un punto de la manga izquierda de la imagen: `t` va del hombro (0) al puño (1) y `u` del borde de arriba (0) al de abajo (1)."""
    arriba, abajo = (12.5 - 11 * t, 8 + 10.5 * t), (14 - 6 * t, 20.5 + 5 * t)
    return arriba[0] + (abajo[0] - arriba[0]) * u, arriba[1] + (abajo[1] - arriba[1]) * u


def pano_manga(puntos, **color):
    """Un paño (o una línea) sobre las dos mangas, con sus esquinas en coordenadas de `en_manga`."""
    d = "M" + " L".join(f"{x:.2f},{y:.2f}" for x, y in (en_manga(*q) for q in puntos))
    return {"d": d + (" Z" if "color" in color else ""), **color, "espejo": True}


def puno(color, ancho=0.16, vivo=None, en=0.5, grosor=0.4, espejo=True):
    """El puño por encima de los paños de la manga, con un vivo a lo largo (`en` = 0 en el borde y 1 en la costura)."""
    borde = [(1.06, -0.1), (1.06, 1.1), (1 - ancho * 1.25, 1.1), (1 - ancho, -0.1)]
    linea = [(1 - ancho * en, -0.1), (1 - ancho * 1.25 * en, 1.1)]
    return [{**pano_manga(borde, color=color), "espejo": espejo}] + ([{**pano_manga(linea, borde=vivo, grosor=grosor), "espejo": espejo}] if vivo else [])


def del_otro_lado(pieza):
    """La misma pieza en la otra mitad de la camiseta, para cuando cambia de color. `d` solo con pares «x,y»."""
    return re.sub(r"(-?[\d.]+),(-?[\d.]+)", lambda q: f"{64 - float(q[1]):.2f},{q[2]}", pieza)


def ovalo(x, y, rx, ry, **color):
    return {"d": f"M{x - rx:.2f},{y} a{rx},{ry} 0 1,0 {2 * rx:.2f},0 a{rx},{ry} 0 1,0 {-2 * rx:.2f},0 Z", **color}


def dos_lados(t, color, x, y, tam, ancho, giro, **extra):
    """El mismo texto en los dos hombros o las dos mangas: (x, y) y `giro` son los del lado izquierdo de la imagen."""
    base = {"t": t, "color": color, "y": y, "tam": tam, "ancho": ancho, **extra}
    return [{**base, "x": x, "giro": -giro}, {**base, "x": round(64 - x, 2), "giro": giro}]


# La pelotita del Banco Ciudad, a la izquierda del nombre.
PELOTA_CIUDAD = [{"d": "M18.2,28.8 a1.6,1.6 0 1,0 3.2,0 a1.6,1.6 0 1,0 -3.2,0 Z", "color": B},
                 {"d": "M18.7,27.8 Q19.8,28.9 20.9,27.8 M18.7,29.8 Q19.8,28.7 20.9,29.8", "borde": "#22294a", "grosor": 0.32}]


def rayas_tigre(roja, azul):
    """Las rayas de tigre de Tigre 2014 (foto de producto): afiladas, bajan hacia el medio y se alternan largas y cortas."""
    lista = []
    for n, y in enumerate((4.4, 9.6, 14.8, 20, 25.2, 30.4, 35.6, 40.8, 46)):
        # Larga: ancha en el medio, se afina hacia el costado.
        lista.append({"d": f"M32,{y + 5.2:.1f} C27,{y + 4.6:.1f} 20,{y + 2:.1f} 13.6,{y - 1.6:.1f} C19,{y + 2.9:.1f} 26,{y + 6.3:.1f} 32,{y + 7.1:.1f} Z",
                      "color": roja, "espejo": True})
        # Corta: nace gorda en el costado y no llega al medio.
        lista.append({"d": f"M13.6,{y + 1.1:.1f} C18,{y + 3.6:.1f} 22,{y + 5.6:.1f} 27.6,{y + 7.6:.1f} C21.5,{y + 6.6:.1f} 17.5,{y + 5:.1f} 13.6,{y + 2.9:.1f} Z",
                      "color": roja, "espejo": True})
    # Mangas: tres rayas a lo largo, del hombro al puño.
    for a, b in ((9.4, 15.6), (13, 18.6), (16.8, 21.6)):
        lista.append({"d": f"M13.6,{a} C10.6,{a + 2.4} 7.6,{b - 1.6:.1f} 4.6,{b} C8.4,{b - 0.4:.1f} 11.4,{a + 3.4:.1f} 13.8,{a + 1.7:.1f} Z",
                      "color": roja, "espejo": True})
    # El dibujo del banco arriba de «Macro».
    lista += [{"d": "M27.6,25.4 A4.4,4.4 0 0 1 36.4,25.4 Z", "color": B},
              {"d": "M29.2,25.4 A2.8,2.8 0 0 1 34.8,25.4", "borde": azul, "grosor": 0.45},
              {"d": "M30.5,25 a1.5,1.5 0 1,0 3,0 a1.5,1.5 0 1,0 -3,0 Z", "color": B, "borde": azul, "grosor": 0.4}]
    # Cabeza de tigre: es el escudo que llevaba esta camiseta.
    lista += [{"d": "M38.4,13.2 L40.2,14 H43 L44.8,13.2 L45,16.2 L43.6,18.2 L43.1,20.6 L41.6,21.9 L40.1,20.6 L39.6,18.2 L38.2,16.2 Z",
               "color": B},
              {"d": "M39.4,16 L41,16.9 M43.8,16 L42.2,16.9 M40.6,14.6 L41.2,15.6 M42.6,14.6 L42,15.6", "borde": roja, "grosor": 0.45},
              {"d": "M41,19.1 H42.2 L41.6,19.9 Z", "color": azul}]
    return lista


TIGRE_2014 = rayas_tigre("#d23a38", "#2434a4")

def calco(clave, color, x, y, ancho, **extra):
    """Un logo calcado de una foto (scripts/datos/logos-*.json), centrado en (x, y)."""
    return {"t": "", "d": clave, "huecos": True, "color": color, "x": x, "y": y, "tam": 0.01, "ancho": ancho, **extra}


def dos_calcos(clave, color, x, y, ancho, giro, **extra):
    """El mismo logo calcado en las dos mangas, como `dos_lados`."""
    return [{**calco(clave, color, x, y, ancho, **extra), "giro": -giro}, {**calco(clave, color, round(64 - x, 2), y, ancho, **extra), "giro": giro}]


def penalty(color, x, y, k=1):
    """Penalty 2014: la palabra y el ala que sale de las últimas letras. Devuelve (piezas, textos)."""
    return [{"calco": "penalty-ala-2014", "color": color, "x": round(x + 2.7 * k, 2), "y": round(y - 1.35 * k, 2), "ancho": 3.4 * k}], [{k2: v for k2, v in calco("PENALTY-2014", color, x, y, 5.6 * k).items() if k2 != "huecos"}]


def dueno(color):
    """«dueño de una pasión» (Banco Hipotecario), calcado de un cuadro del partido con Gimnasia."""
    return [calco("dueño-2014", color, 32.2, 28.6, 25), calco("una-pasion-2014", color, 32, 35.6, 22.8)]


def mover(d, x, y, k=1, giro=0):
    """Un dibujo con pares «x,y» en coordenadas propias, agrandado, girado y puesto en (x, y)."""
    from math import cos, pi, sin
    c, q = cos(giro * pi / 180) * k, sin(giro * pi / 180) * k
    return re.sub(r"(-?[\d.]+),(-?[\d.]+)", lambda m: f"{x + float(m[1]) * c - float(m[2]) * q:.2f},{y + float(m[1]) * q + float(m[2]) * c:.2f}", d)


def en_los_dos(d, x, y, k, giro, **color):
    """El mismo dibujo en las dos mangas, derecho en las dos (no espejado)."""
    return [{"d": mover(d, x, y, k, -giro), **color}, {"d": mover(d, 64 - x, y, k, giro), **color}]


def ojal(rx, ry):
    """Un óvalo centrado en cero, para `mover`."""
    return "M" + " L".join(f"{rx * c:.2f},{ry * k:.2f}" for c, k in VUELTA) + " Z"


# El auspiciante de Belgrano en el buzo de Olave: las letras «JXO» a pincel con la ola celeste adentro de la O.
JXO = [{"d": "M36,36.4 a4.1,3.4 0 0 0 7,2.6 l0.8,-1.4 c-2.4,0.7 -5.2,0.2 -8.2,-0.3 Z", "color": "#5db4e4"},
       {"d": "M22.6,30.4 c1.5,1.2 1.7,5 1.3,8 c-0.2,1.9 -1.3,2.5 -2.6,1.9 M26.2,30.2 c0.4,4 3.6,8 6.8,10.4 M32.6,30 c-1.4,4 -4.4,8.2 -6.8,10.6 M40.6,30.2 c-3.6,-0.9 -6,2.4 -5.6,5.9 c0.4,3.4 3,4.9 5.4,4.4 c2.6,-0.5 3.8,-3.4 3.2,-6.4 c-0.3,-1.5 -1,-2.7 -2,-3.5", "borde": "#15161a", "grosor": 1.05}]


def gk_belgrano(color, panel=B, letras="#15161a"):
    """El buzo de Olave: el escudo al medio y el paño blanco de abajo con el auspiciante."""
    return gk(color, cuello={"tipo": "redondo", "color": "#15161a", "ancho": 1.5}, short="#15161a", medias=B, mangas=color, mangasLisas=True, escudo={"lugar": "centro", "y": 18, "ancho": 6.4},
              piezas=[{"d": "M13.4,28.6 C20,27 26,27.4 32,28.6 C39,29.8 45,28.4 50.6,25.8 V52 H13.4 Z", "color": panel}, *JXO],
              textos=[calco("provincia-2014", letras, 36.6, 24.6, 9), calco("provincia-p-2014", letras, 43.8, 24.4, 3.2)],
              marca=m("lotto-etiqueta", B, pecho=False, mangas=True, mangasFondo="#17181c", colorMangas=B, mangasEn=[8.7, 16.4, 0.62]))


def gk_quilmes(tela, raya, cuello, mangas="#15161a", letras="#d9dce2"):
    """El Lotto de Quilmes: el frente a rayas finas, las mangas negras y la V del color de las rayas."""
    return gk(tela, cuello={"tipo": "v", "color": cuello, "ancho": 1.9, "hondo": 11}, mangas=mangas, mangasLisas=True, short="#15161a", medias="#15161a", corte="raglan", costura=mangas, costuraAncho=1.6,
              piezas=[{"d": " ".join(f"M{x},{y} C20,{y - 0.9:.1f} 26,{y + 0.5:.1f} 32,{y + 0.5:.1f} C38,{y + 0.5:.1f} 44,{y - 0.9:.1f} {64 - x},{y}" for x, y in ((18.6, 13.6), (16.4, 16.4), (14.8, 19.2), (13.6, 22), (13.4, 24.8), (13.4, 27.6), (13.4, 30.4), (13.4, 33.2), (13.4, 36))), "borde": raya, "grosor": 0.8},
                      *en_los_dos("M-2.9,-1.5 L2.9,-1.5 L2.9,1.9 L-2.9,1.9 Z", 8, 21, 0.92, 43, color="#4aa6dc")],
              textos=[*dos_lados("NEC", B, 10.7, 17.1, 1.7, 3.7, 43), calco("quilmes-2014", letras, 32, 32.6, 25)],
              escudo={"lugar": "izquierda", "x": 42, "y": 20.4, "ancho": 7.4}, marca=m("lotto-etiqueta", "#1c2f3d", tam=0.7, y=17.8, mangas=True, mangasFondo="#d0142c", colorMangas=B, mangasEn=[13.2, 12.4, 0.48]))


# Los hexágonos del buzo de Torrico (San Lorenzo): más claros abajo, se pierden hacia el pecho.
HEXAGONOS = [(26.6, 38.6, "#a9adb5"), (32.6, 38.4, "#c3c7ce"), (38.6, 38.8, "#8c9099"), (23.6, 43.8, "#83878f"), (29.6, 43.8, "#b4b8c0"), (35.6, 43.8, "#cfd2d8"), (41.6, 43.8, "#7a7e87"), (32.6, 49, "#9da1aa"), (26.6, 49, "#777b84"),
             (38.6, 49, "#a4a8b0"), (20.6, 38.6, "#5a5d66"), (44.4, 38.6, "#5a5d66"), (35.6, 33.6, "#50535b"), (29.6, 33.6, "#50535b"), (41.6, 33.6, "#494c54"), (23.6, 33.6, "#494c54"), (32.6, 24, "#40434a"), (26.6, 24, "#40434a")]


def gk_velez(color, cuello, letras=B, piezas=(), **extra):
    """El Topper de Sosa: la estrella sobre el escudo, SAMSUNG, la «UM» de la manga y los puños con la bandera de Italia."""
    return gk(color, cuello={"tipo": "redondo", "color": cuello, "ancho": 1.6, "hondo": 8.4}, mangas=color, mangasLisas=True, marca=m("topper", letras, d="topper-2014", x=22.2, y=18.8, tam=0.8),
              piezas=[*piezas, *(pano_manga([(a, -0.1), (b, -0.1), (b - 0.02, 1.1), (a - 0.05, 1.1)], color=c) for a, b, c in ((0.78, 0.86, "#1f8a45"), (0.85, 0.94, B), (0.93, 1.08, "#d3242c"))), *estrellas(41.6, 13.4, 1, "#d2b25e", 1.1)],
              escudo={"lugar": "izquierda", "x": 41.6, "y": 18.6, "ancho": 8.6},
              textos=[{"t": "SAMSUNG", "d": "samsung", "color": letras, "y": 33, "tam": 4.4, "ancho": 20, "gordo": True}, *dos_lados("UM", letras, 10.9, 16.9, 3.4, 4.9, -47),
                      *dos_lados("UNIVERSIDAD", letras, 9.7, 18, 1.2, 6, -47), *dos_lados("DE MORÓN", letras, 8.7, 19, 1.2, 5.4, -47)], **extra)


# El escudo de Racing como estaba bordado en 2014: arriba RACING, tres bastones y un borde ancho.
ESCUDO_RACING = "M-4.4,-5.9 L-3.6,-5.5 L3.6,-5.5 L4.4,-5.9 L4.9,-5 L4.7,3 C4.6,4.6 3.7,5.1 2.5,5.5 C1.2,5.9 0.5,6.5 0,7.2 C-0.5,6.5 -1.2,5.9 -2.5,5.5 C-3.7,5.1 -4.6,4.6 -4.7,3 L-4.9,-5 Z"


def escudo_racing(x, y, k, borde, filete, fondo, raya, afuera=None):
    """El escudo de Racing dibujado, para los colores de cada camiseta (la suplente y la negra lo llevaban en su mismo tono)."""
    capas = ([{"d": mover(ESCUDO_RACING, x, y, k * 1.06), "color": afuera}] if afuera else []) + [
        {"d": mover(ESCUDO_RACING, x, y, k), "color": borde},
        {"d": mover(ESCUDO_RACING, x, y - 0.1 * k, k * 0.86), "color": filete},
        {"d": mover(ESCUDO_RACING, x, y - 0.1 * k, k * 0.77), "color": fondo}]
    rayas = " ".join(f"M{c - .5:.2f},-1.9 L{c + .5:.2f},-1.9 L{c + .5:.2f},{f:.2f} L{c - .5:.2f},{f:.2f} Z" for c, f in ((-2, 3.1), (0, 4), (2, 3.1)))
    return capas + [{"d": mover(rayas, x, y, k), "color": raya}], {"t": "RACING", "color": raya, "x": x, "y": round(y - 2.5 * k, 2), "tam": 1.6 * k, "ancho": round(6 * k, 2)}


# Molde Topper 2014 de Racing: la hoja fina del costado, el cuello en V poco profundo con un lado montado sobre el otro.
CUELLO_TOPPER = {"tipo": "v", "suave": True, "hondo": 9.6, "ancho": 1.6, "cruce": True}
HOJA = "M13,24.6 C14.9,27.4 15.7,30.4 15.5,33.6 C15.3,36.2 14.4,38.2 13,39.6 Z"
RACING_14 = escudo_racing(41.8, 17.4, 0.74, "#d3d9da", "#1b2a4c", "#48a9d6", "#e6ecef", afuera="#e3dcb0")
RACING_14_AZUL = escudo_racing(42, 17.6, 0.7, "#aab0d2", "#1a2c5c", "#2f86c6", "#b9bfdc")
RACING_14_GRIS = escudo_racing(41.8, 17.4, 0.7, "#5c6674", "#14161a", "#2c323b", "#7f8a99")
FLECHA_ROJA = {"color": "#e8402f", "borde": B, "lados": "ambas", "forma": "flecha"}


def corona(x, y, k):
    """Las estrellitas alrededor del escudo de la suplente de Racing: siete doradas arriba y plateadas en los costados y abajo."""
    out = [q for i in range(7) for q in estrellas(x + (i - 3) * 1.75 * k, y - (7.3 - abs(i - 3) * 0.12) * k, 1, "#ecb93f", 0.5)]
    for dx, dy in ((6.9, -4.2), (7, -2), (6.9, 0.3), (6.3, 2.5), (5, 4.5), (3.1, 6.2)):
        out += estrellas(x - dx * k, y + dy * k, 1, "#ccd3e2", 0.42) + estrellas(x + dx * k, y + dy * k, 1, "#ccd3e2", 0.42)
    return out


# El león de Lyon (Defensa y Justicia), parado y con las patas adelante, como un escudo.
LEON = ("M4.4,-0.4 L5.4,-1 L6.6,-0.6 L7.2,0.4 L6.8,1.6 L7.4,2.8 L7.2,4.4 L8.4,5.6 L8.2,7.2 L9.2,8.6 L8.8,9.8 L7,9.8 L7.6,8.8 L6.8,7.6 L5.6,7 L4.8,8.2 L5,9.8 L3.2,9.8 L3.6,8.6 L3.4,7 L4.4,5.4 "
        "L4,4.6 L2.6,5.8 L1.2,5.8 L1.8,4.8 L3.4,3.4 L1.6,3.8 L0.6,3 L1.8,2.4 L3.8,2.2 L3.2,1.4 L2.4,1 L3.4,0.2 Z")
COLA_LEON = "M8.2,5.8 C10,5.4 10.6,4 9.8,2.8 C9.3,2 9.8,1.2 10.8,1.4"
# Olympikus: dos argollas cruzadas; la de KDY, dos arcos; el moño de Chevrolet.
OLYMPIKUS = "M-4.4,1.6 C-3.6,-0.4 -1.4,-1.6 0.4,-1.2 C2,-0.8 1.6,0.8 0,1.6 C-1.6,2.4 -4.2,2.6 -4.4,1.6 M-1.6,0.4 C-0.8,-1.8 1.8,-3 3.4,-2.4 C5,-1.8 4.6,0.4 2.8,1.2 C1.2,1.9 -0.8,1.6 -0.4,0.4"
KDY_ARCOS = "M-1.9,-2.2 C-0.1,-1.3 -0.1,1.3 -1.9,2.2 M1.9,-2.2 C0.1,-1.3 0.1,1.3 1.9,2.2"
MONO_CHEVROLET = "M-1.9,-0.4 L-0.6,-0.4 L-0.6,-0.9 L0.9,-0.9 L0.9,-0.4 L2.2,-0.4 L1.9,0.6 L0.7,0.6 L0.7,1.1 L-0.8,1.1 L-0.8,0.6 L-2.2,0.6 Z"
# Sinteplast: el óvalo con la pelotita que asoma arriba.
OVALO_SINTEPLAST = "M-4.9,0.5 C-4.7,-1 -3.4,-1.9 -1.7,-2.2 C-1.6,-3.6 0.6,-3.8 0.9,-2.3 C3,-2 4.8,-0.9 4.9,0.5 C5,2 2.8,2.7 0,2.7 C-2.8,2.7 -5,2 -4.9,0.5 Z"


def sinteplast(x, y, k, giro, vivo, fondo=None):
    """El logo de Sinteplast en las dos mangas: óvalo de un trazo, la pelotita arriba y la palabra adentro."""
    pelota = "M" + " L".join(f"{-.4 + .62 * c:.2f},{-2.2 + .62 * q:.2f}" for c, q in VUELTA) + " Z"
    return ([*en_los_dos(OVALO_SINTEPLAST, x, y, k, giro, borde=vivo, grosor=0.4, **({"color": fondo} if fondo else {})), *en_los_dos(pelota, x, y, k, giro, borde=vivo, grosor=0.35)],
            dos_lados("Sinteplast", vivo, x, y + 0.35 * k + 0.4, 1.4 * k, 7.6 * k, giro))


def escudo_olimpo(x, y, filete="#f4b21b", k=1):
    """El escudo a bastones de Olimpo con el redondel del medio."""
    return [{"d": mover("M-3.6,-3.8 L-1.8,-3.3 L0,-4.1 L1.8,-3.3 L3.6,-3.8 L3.8,0 L2.9,2.6 L0,4.2 L-2.9,2.6 L-3.8,0 Z", x, y, k), "color": "#151515", "borde": filete, "grosor": 0.35 * k},
            {"d": mover("M-2.7,-2.8 L-1.7,-2.8 L-1.7,2.6 L-2.7,1.8 Z M-0.6,-3 L0.6,-3 L0.6,3.2 L-0.6,3.2 Z M1.7,-2.8 L2.7,-2.8 L2.7,1.8 L1.7,2.6 Z", x, y, k), "color": "#f4b21b"},
            disco(x, y, 1.6 * k, color="#f4b21b", borde="#151515", grosor=0.35 * k), {"d": mover("M-1.1,0 L1.1,0", x, y, k), "borde": "#151515", "grosor": 0.5 * k}]


# La mano del Banco Municipal de Rosario, a la izquierda del nombre.
MANO_MUNICIPAL = [{"d": "M18.4,31.6 L18.4,28.6 M19.5,31.6 L19.5,27.8 M20.6,31.6 L20.6,28.2", "borde": "#f2bf16", "grosor": 0.7}, {"d": "M17.9,30.4 L21.3,30.4 L20.8,32.3 L18.6,32.3 Z", "color": "#f2bf16"}]
def escudo_lanus(x, y, color):
    """El escudo de Lanús como lo llevaba bordado en 2014, solo con líneas: los pétalos, el aro y el monograma."""
    from math import cos, pi, sin
    petalos = "M" + " L".join(f"{(3.75 + .22 * cos(20 * a)) * cos(a):.2f},{(3.75 + .22 * cos(20 * a)) * sin(a):.2f}" for a in (i * pi / 60 for i in range(120))) + " Z"
    letras = "M-0.5,-2.6 L-0.5,2 M-2,-0.9 L1.9,-0.9 M-1.9,0.3 L-0.5,-1.6 L2,-1.6 C2.2,-0.6 1.6,-0.1 0.8,0 C2,0.1 2.3,1.6 1.4,1.9 L-2,1.9 M-1.9,-1.4 L-1.9,1.9"
    return [{"d": mover(petalos, x, y), "borde": color, "grosor": 0.5}, disco(x, y, 2.95, borde=color, grosor=0.35), {"d": mover(letras, x, y, 0.9), "borde": color, "grosor": 0.5}]


# Saja (e Ibáñez ante Rafaela), de celeste en todos los partidos donde se lo ve: el dragón va en el mismo tono, con la
# cabeza alrededor del escudo y el cuerpo debajo de Topper (de cerca ante Estudiantes, Quilmes y Banfield).
SAJA = gk("#8fcdf0", cuello={**CUELLO_TOPPER, "color": B}, mangas="#8fcdf0", mangasLisas=True, insignia=PARCHE_2014, escudo=False,
          marca={"tipo": "topper", "color": "#1c2340", "x": 21.8, "y": 17, "tam": 0.94, "d": "topper-2014"},
          piezas=[{"calco": "dragon-2014", "color": "#5fabdd", "x": 38.7, "y": 20.2, "ancho": 23}, {"calco": "dragon-cola-2014", "color": "#5fabdd", "x": 20.6, "y": 22.6, "ancho": 13.6},
                  pano_manga([(0.68, -0.1), (0.6, 1.1), (0.84, 1.1), (0.88, -0.1)], color=B), *puno("#6db9e6", 0.13), *RACING_14[0]],
          textos=[*dueno("#1c2340"), RACING_14[1]])


SINTEPLAST_BLANCO = sinteplast(8.7, 16.6, 0.78, 43, B)
SINTEPLAST_DORADO = sinteplast(8.7, 16.2, 0.74, 43, "#c39a4e")


def rayas_gimnasia(azul, y0=24.6, y1=39.6):
    """Las rayas azules que le van comiendo la franja blanca a Gimnasia (2014): de un hilo a casi todo, y las últimas ondulan."""
    from math import pi, sin
    lista = []
    for i in range(14):
        x, ancho = 25.6 + i * 1.95, min(1.72, 0.14 + i * 0.17)
        onda = max(0, i - 7) * 0.09
        lado = [(x - 3.6 * t + onda * sin(2.6 * pi * t), y0 + (y1 - y0) * t) for t in (j / 10 for j in range(11))]
        puntos = [(a, b) for a, b in lado] + [(a + ancho, b) for a, b in reversed(lado)]
        lista.append("M" + " L".join(f"{a:.2f},{b:.2f}" for a, b in puntos) + " Z")
    return [{"d": " ".join(lista), "color": azul}]


RAYAS_GIMNASIA = rayas_gimnasia("#1a2040")
# El parchecito del puño de Banfield, solo en una manga.
PARCHE_AFA = [{"d": mover("M-1.1,-1.1 L1.1,-1.1 L1.1,1.1 L-1.1,1.1 Z", 5.2, 20.6, 1, 47), "color": "#cfe0d6", "borde": "#9db8aa", "grosor": 0.15},
              {"d": mover("M-0.6,-0.6 L0.6,0.5 M0.6,-0.6 L-0.6,0.5 M0,-0.7 L0,0.7", 5.2, 20.6, 1, 47), "borde": "#3f7a5e", "grosor": 0.25}]

KITS = {
    "racing-2014-titular": kit(
        "Racing Club", "2014", "Titular Topper 2014 (bastones anchos celestes y blancos, «dueño de una pasión»)",
        V14 + ": Bou y Milito de frente ante Gimnasia, San Lorenzo y Godoy Cruz",
        camiseta=B, mangas="#7cc4e6", mangasLisas=True,
        dibujo={"tipo": "bastones", "repetir": 1, "franjas": [["#7cc4e6", 0.4], [B, 1], ["#7cc4e6", 1], [B, 1], ["#7cc4e6", 1], [B, 1]]},
        cuello={**CUELLO_TOPPER, "color": B},
        # Manga celeste con la franja blanca de arriba, otra blanca antes del puño y las hojas azules de los costados.
        piezas=[pano_manga([(-0.1, -0.1), (-0.1, 0.36), (1.1, 0.34), (1.1, -0.1)], color=B), pano_manga([(-0.1, 0.84), (-0.1, 1.1), (1.1, 1.1), (1.1, 0.8)], color=B),
                pano_manga([(0.7, -0.1), (0.64, 1.1), (0.86, 1.1), (0.9, -0.1)], color=B), *puno("#5fb0de", 0.13), {"d": HOJA, "color": "#1a2348", "espejo": True}, *RACING_14[0]],
        escudo=False, textos=[*dueno("#1c2340"), RACING_14[1]],
        short="#161e3d", medias="#161e3d", mediasFranjas={"colores": [B, "#7cc4e6"], "n": 2, "desde": 0.9, "alto": 1.3, "paso": 0.1},
        insignia=PARCHE_2014, arquero=SAJA),
    "racing-2014-suplente": kit(
        "Racing Club", "2014", "Suplente Topper 2014 (azul que se oscurece hacia abajo, mangas azul noche y puños azules)",
        V14 + ": ante Arsenal, Belgrano y Banfield",
        camiseta="#14264a", dibujo={"tipo": "degrade", "color": "#2a86d2", "desde": 6, "hasta": 70},
        mangas="#16213f", mangasLisas=True,
        cuello={**CUELLO_TOPPER, "color": "#101a36", "ancho": 2.2, "hondo": 9.2},
        piezas=[*puno("#2f8fd8", 0.2), *[pano_manga([(q, -0.1), (q - 0.045, 1.1)], borde="#16213f", grosor=0.28) for q in (0.85, 0.895, 0.94)],
                {"d": HOJA, "color": "#3fb0e2", "espejo": True}, *RACING_14_AZUL[0], *corona(42, 17.6, 0.74)],
        escudo=False, textos=[*dueno(B), RACING_14_AZUL[1]],
        short="#101c36", medias="#101c36", mediasDetalle="#2f8fd8", insignia=FLECHA_ROJA, arquero=SAJA),
    "racing-2014-negra": kit(
        "Racing Club", "2014", "Negra Topper 2014 (rayas en el mismo tono, puños y números celestes)",
        V14 + ": ante Rafaela",
        camiseta="#17191d", dibujo={"tipo": "bastones", "colores": ["#17191d", "#23262c"], "n": 13}, mangas="#17191d", mangasLisas=True,
        cuello={**CUELLO_TOPPER, "color": "#1c1f24"},
        piezas=[*puno("#6cc0ee", 0.16), pano_manga([(0.84, -0.1), (0.8, 1.1)], borde=B, grosor=0.5),
                {"d": HOJA, "color": "#5bb8ea", "espejo": True}, *RACING_14_GRIS[0]],
        escudo=False, textos=[*dueno(B), RACING_14_GRIS[1]],
        short="#131519", medias="#131519", mediasFranjas={"colores": [B, "#6cc0ee"], "n": 2, "desde": 0.9, "alto": 1.1, "paso": 0.1},
        insignia=FLECHA_ROJA, arquero=SAJA),
    "defensayjusticia-2014": kit(
        "Defensa y Justicia", "2014", "Titular Lyon amarilla con verde (DAR SALUD)", V14 + ": partido ante Racing",
        camiseta="#f5da1c", dibujo={"tipo": "franja", "color": "#229a3c", "desde": 84, "hasta": 102},
        laterales="#229a3c", cuello={"tipo": "v", "color": "#f5da1c", "ribetes": ["#1f8a38"], "grosor": 0.85, "ribetesEn": [0.5]},
        # El león de la marca, el parche negro de la manga con su dibujo azul y la figurita al lado de «DAR SALUD».
        piezas=[{"d": "M14,20.5 L8,25.5 L5.6,22.9 L13.5,15.4 Z", "color": "#229a3c", "espejo": True}, {"d": "M17,42.4 H19 V52 H17 Z", "color": "#229a3c", "espejo": True},
                {"d": mover(LEON, 19.9, 12.9, 0.46), "color": "#167233"}, {"d": mover(COLA_LEON, 19.9, 12.9, 0.46), "borde": "#167233", "grosor": 0.4},
                *en_los_dos("M-2.6,-2.2 L2.6,-2.2 L2.6,2.2 L-2.6,2.2 Z", 7.6, 17.9, 1, 43, color="#17181d"),
                *en_los_dos("M-1.8,-1.2 L-0.6,1.2 L0.2,-1.2 M0.6,1.3 L1.6,-1 M-1.6,1.4 L-1.2,0.4 M1.9,1.2 L1.3,0.2", 7.6, 17.9, 1, 43, borde="#5a9be0", grosor=0.42),
                {"d": "M43.8,26.2 L43.8,26.2 M43.8,27.2 V29.2 M42.9,28 L44.7,27.4 M43.1,30.6 L43.8,29.2 L44.6,30.6", "borde": "#2f7f3a", "grosor": 0.6}],
        textos=[{"t": "Lyon", "color": "#167233", "x": 22.4, "y": 19.9, "tam": 1.6, "ancho": 5},
                *dos_lados("Lyon", "#167233", 15.4, 11, 2.1, 6.2, 34),
                {"t": "DAR SALUD", "color": "#5a4614", "x": 31.4, "y": 29.6, "tam": 4.4, "ancho": 21},
                {"t": "QUÍMICOS", "color": "#5a4614", "y": 32.4, "tam": 2.4, "ancho": 9.8},
                {"t": "ELECTROQUÍMICOS", "color": "#5a4614", "y": 34.9, "tam": 2.2, "ancho": 15},
                {"t": "Rápido Tata", "color": "#3b3b2a", "y": 39.4, "tam": 3.4, "ancho": 18}],
        short="#f5da1c", medias="#f5a81c", mediasDetalle="#1f7d35", mediasFranjas={"color": "#1f7d35", "n": 1, "desde": 3, "alto": 2.2},
        # Pellegrino, de frente en el partido: violeta con vetas, cuello y puños con vivo amarillo y rojo.
        arquero=gk("#6f2f92", cuello={"tipo": "v", "color": "#6f2f92", "hondo": 9.6, "ancho": 1.3, "ribetes": ["#f2c21c", "#d8432e"], "ribetesEn": [0.2, 0.75], "grosor": 0.5},
                   dibujo={"tipo": "zigzag", "color": "#763292", "paso": 6}, mangas="#6f2f92", mangasLisas=True,
                   piezas=[*puno("#6f2f92", 0.14, "#f2c21c", 0.25, 0.6),
                           {"d": mover(LEON, 19.9, 12.9, 0.46), "color": B}, {"d": mover(COLA_LEON, 19.9, 12.9, 0.46), "borde": B, "grosor": 0.4},
                           *en_los_dos("M-2.6,-2.2 L2.6,-2.2 L2.6,2.2 L-2.6,2.2 Z", 7.6, 17.9, 1, 43, color="#17181d")],
                   textos=[{"t": "Lyon", "color": B, "x": 22.4, "y": 19.9, "tam": 1.6, "ancho": 5}, *dos_lados("Lyon", B, 15.4, 11, 2.1, 6.2, 34),
                           {"t": "DAR SALUD", "color": B, "x": 32, "y": 28.6, "tam": 4.4, "ancho": 20},
                           {"t": "QUÍMICOS", "color": B, "y": 31.4, "tam": 2.4, "ancho": 9.8}, {"t": "ELECTROQUÍMICOS", "color": B, "y": 33.9, "tam": 2.2, "ancho": 15},
                           {"t": "Rápido Tata", "color": B, "y": 38.4, "tam": 3.4, "ancho": 18}], marca=None)),
    "sanlorenzo-2014": kit(
        "San Lorenzo", "2014", "Titular Lotto azulgrana con pantalón blanco", V14 + ": partido ante Racing",
        camiseta="#262d49", mangas="#262d49", mangasLisas=True, cuello={"tipo": "v", "color": "#d3172e", "suave": True, "hondo": 10},
        puños={"color": "#262d49", "ribetes": ["#d3172e"], "grosor": 0.07},
        # Un bastón rojo ancho al medio, uno a cada lado y un hilo rojo en los costados.
        dibujo={"tipo": "bastones", "repetir": 1, "franjas": [["#262d49", 1.1], ["#d3172e", 0.4], ["#262d49", 0.75], ["#d3172e", 1],
                ["#262d49", 1.15], ["#d3172e", 1.75], ["#262d49", 1.15], ["#d3172e", 1], ["#262d49", 0.75], ["#d3172e", 0.4], ["#262d49", 1.1]]},
        # La banderita argentina debajo de la etiqueta de Lotto, el avioncito y «despegar» por el hombro.
        piezas=[{"d": "M18.9,18.2 h7 v2.7 h-7 Z", "color": "#6db7e8"}, {"d": "M18.9,19.1 h7 v0.9 h-7 Z", "color": B}, *PELOTA_CIUDAD,
                *en_los_dos("M-1.3,0.2 L0.4,-0.5 L1.5,-1.4 L0.9,0 L1.3,1.2 L0.2,0.4 L-0.8,1 L-0.6,0.4 Z", 17.6, 8.6, 0.72, 43, color=B)],
        textos=[{"t": "Banco Ciudad", "color": B, "x": 34, "y": 30.4, "tam": 4.3, "ancho": 23, "gordo": True},
                *dos_lados("despegar", B, 12.7, 12.9, 2.9, 8.2, 43)],
        short=B, medias=B, mediasFranjas={"colores": ["#262d49", "#d3172e"], "n": 6, "desde": 1.2, "alto": 0.7, "paso": 0.75},
        # Torrico, de gris oscuro con hexágonos claros abajo: de cerca ante Banfield (F3) y Central (F6).
        arquero=gk("#3a3c42", cuello={"tipo": "v", "color": "#2c2e34", "hondo": 9.8, "ancho": 1.5, "suave": True}, puños={"color": "#6d7079", "grosor": 0.12}, medias="#3a3c42", short="#2c2e34",
                   escudo={"lugar": "izquierda", "x": 40.6, "y": 18.6, "ancho": 7.4}, marca=m("lotto-etiqueta", "#8e1023", pecho=False, mangas=True, mangasFondo="#d0142c", colorMangas=B),
                   piezas=[*({"d": mover("M0,-2.9 L2.6,-1.45 L2.6,1.45 L0,2.9 L-2.6,1.45 L-2.6,-1.45 Z", x, y), "color": c} for x, y, c in HEXAGONOS), {"d": "M18.9,18.2 h7 v2.7 h-7 Z", "color": "#6db7e8"}, {"d": "M18.9,19.1 h7 v0.9 h-7 Z", "color": B}, *PELOTA_CIUDAD,
                           *en_los_dos("M-1.3,0.2 L0.4,-0.5 L1.5,-1.4 L0.9,0 L1.3,1.2 L0.2,0.4 L-0.8,1 L-0.6,0.4 Z", 17.6, 8.6, 0.72, 43, color=B)],
                   textos=[{"t": "Banco Ciudad", "color": B, "x": 34, "y": 30.4, "tam": 4.3, "ancho": 23, "gordo": True}, *dos_lados("despegar", B, 12.7, 12.9, 2.9, 8.2, 43)])),
    "tigre-2014": kit(
        "Tigre", "2014", "Titular Kappa azul violáceo con rayas de tigre rojas (Macro)", V14 + ": partido ante Racing",
        camiseta="#2434a4", mangas="#2434a4", mangasLisas=True, piezas=TIGRE_2014, escudo=False,
        cuello={"tipo": "redondo", "color": "#2434a4", "ancho": 1.5}, puños="#2434a4",
        textos=[{"t": "Macro", "color": B, "y": 32.4, "tam": 7.4, "ancho": 21, "gordo": True, "contorno": "#2434a4"},
                {"t": "Kappa", "color": B, "x": 22, "y": 18.4, "tam": 3.1, "ancho": 8.4, "gordo": True, "contorno": "#d23a38"}],
        short=B, medias=B, mediasDetalle="#2434a4", arquero=gk("#4a2a86", short="#1c1c22")),
    "arsenal-2014": kit(
        "Arsenal", "2014", "Titular Lotto blanca con banda roja y celeste y costados celestes (La Nueva Seguros)",
        "Foto de la camiseta original y cuadros del partido ante Racing",
        camiseta=B, mangas=B, mangasLisas=True, ruedo="#4f9fc4",
        cuello={"tipo": "v", "suave": True, "color": B, "ancho": 1.7, "hondo": 9}, puños={"color": B, "ribetes": ["#4f9fc4"], "grosor": 0.07},
        # La banda baja del hombro al ruedo con dos hilos celestes de cada lado; el celeste del costado sube por debajo de la manga.
        piezas=[{"d": "M42.4,12.6 L46.4,14.8 L47.4,18.1 L15,49.4 L14.6,49.4 L14.9,39.3 Z", "color": "#dc2743"},
                {"d": "M43.4,13.1 L14.6,40.8 M44.8,13.9 L14.6,42.8 M47,16.6 L14.6,47.7 M46.6,15.4 L14.6,46.1", "borde": "#58b4d2", "grosor": 0.42},
                {"d": "M44.1,13.5 L14.6,41.8 M46.9,16 L14.6,46.9", "borde": "#7c2437", "grosor": 0.18},
                {"d": "M17.7,14.6 L8.3,23.6 L8,25.5 L14,20.5 V50 H15.3 C15,40 15.9,26 17.7,14.6 Z", "color": "#4fb4d1", "espejo": True},
                {"d": "M25,9 Q22,12.6 17.7,14.6", "borde": "#cfd4d8", "grosor": 0.28, "espejo": True},
                {"d": "M39.4,14.6 H43.8 C44.6,14.6 45,15 45,15.8 V20.4 C45,21.8 43.6,22.4 41.6,23.2 C39.6,22.4 38.2,21.8 38.2,20.4 V15.8 C38.2,15 38.6,14.6 39.4,14.6 Z", "color": "#1c2a52"},
                *(e for i in range(5) for e in estrellas(39.6 + i, 15.5 - (0.25 if 0 < i < 4 else 0), 1, "#e9edf5", 0.36)),
                disco(32.2, 16.6, 2.6, color="#1d1f27")],
        escudo={"lugar": "izquierda", "x": 41.6, "y": 19.2, "ancho": 7.4},
        # «La Nueva Seguros» y el parche JHG, calcados de la foto.
        textos=[calco("jhg-2014", "#e8ebef", 32.2, 16.6, 3.7),
                *dos_lados("CBSé", "#e63257", 19.4, 11.6, 3.5, 6.6, 20), *dos_lados("EL SURCO", "#1d1f27", 6.3, 21, 2, 6.8, -47),
                calco("nueva-rombo-2014", "#f0c263", 32, 27.8, 21.8, contorno=B, contornoAncho=1.5), calco("nueva-seguros-2014", "#f0c263", 32, 27.8, 21.8, contorno=B, contornoAncho=1.1),
                calco("nueva-fondo-2014", "#4b193e", 32, 27.8, 21.8)],
        short=B, shortRibete="#4fb4d1", medias="#79b8e8", mediasFranjas={"color": "#d52a45", "n": 1, "desde": 8, "alto": 2},
        arquero=gk("#c8162b", short="#181818")),
    "independiente-2014": kit(
        "Independiente", "2014", "Titular Puma roja entera, con el cuello blanco solo adelante (OCA)", V14 + ": el clásico ante Racing",
        camiseta="#dc1822", dibujo={"tipo": "bastones", "colores": ["#dc1822", "#c4122a"], "n": 11},
        mangas="#dc1822", mangasLisas=True, cuello={"tipo": "v", "color": B, "hondo": 9.4, "ancho": 1.5, "hombros": "#dc1822"},
        # El blanco del cuello va solo en la V de adelante y el del puño, en un pedazo al sesgo del borde de abajo.
        piezas=[pano_manga([(1.05, 1.1), (1.05, 0.42), (0.86, 0.62), (0.8, 1.1)], color=B),
                {"d": "M20.2,24.6 h23.6 v8.4 h-23.6 Z", "borde": B, "grosor": 0.6},
                {"d": "M21.4,26.4 h1.9 l2.3,2.4 -2.3,2.4 h-1.9 l2.3,-2.4 Z M24.6,26.4 h1.9 l2.3,2.4 -2.3,2.4 h-1.9 l2.3,-2.4 Z", "color": B}],
        textos=[{"t": "OCA", "color": B, "x": 36.2, "y": 31.4, "tam": 6.2, "ancho": 13.4, "gordo": True}],
        short="#dc1822", medias="#dc1822",
        # El Ruso Rodríguez, de negro con la pieza gris del cuello y el recuadro de OCA: de frente en otros partidos del torneo.
        arquero=gk("#17181c", cuello={"tipo": "redondo", "color": "#17181c", "hondo": 9, "ancho": 1.4}, mangas="#17181c", mangasLisas=True, puños={"color": "#17181c", "ribetes": ["#b9bdc4"], "grosor": 0.05}, escudo={"lugar": "izquierda", "x": 41.8, "y": 18.6, "ancho": 8.6},
                   piezas=[{"d": "M38.6,5.4 C38.4,8 36.8,10.6 34.4,12.4 L36.2,13.4 C39,11.4 40.6,8.8 41,6.2 Z", "color": "#7f848d"}, {"d": "M20.2,24.6 h23.6 v8.4 h-23.6 Z", "borde": B, "grosor": 0.6},
                           {"d": "M21.4,26.4 h1.9 l2.3,2.4 -2.3,2.4 h-1.9 l2.3,-2.4 Z M24.6,26.4 h1.9 l2.3,2.4 -2.3,2.4 h-1.9 l2.3,-2.4 Z", "color": B}],
                   textos=[{"t": "OCA", "color": B, "x": 36.2, "y": 31.4, "tam": 6.2, "ancho": 13.4, "gordo": True}])),
    "lanus-2014": kit(
        "Lanús", "2014", "Titular KDY granate con el escudo bordado en plateado (YAMAHA)", V14 + ": partido ante Racing",
        camiseta="#54182c", cuello={"tipo": "v", "color": "#54182c", "ribetes": ["#cfc3c6"], "ribetesEn": [0], "grosor": 0.35, "hondo": 9.8, "ancho": 1.6},
        # Las tres estrellas sobre el escudo, los arcos de KDY y, en las mangas, Sinteplast y la Municipalidad.
        piezas=[*escudo_lanus(41.6, 17.6, "#d9cdd3"), *estrellas(41.6, 11.6, 3, "#c79a63", 0.95), {"d": mover(KDY_ARCOS, 22.4, 15.8, 0.8, 14), "borde": B, "grosor": 0.7},
                *sinteplast(9.3, 14.9, 0.66, 43, "#b9aab0")[0], *puno("#54182c", 0.1, "#b9aab0", 0.95, 0.3)],
        escudo=False,
        textos=[{"t": "YAMAHA", "color": B, "y": 32, "tam": 5.4, "ancho": 25.4, "gordo": True}, {"t": "KDY", "color": B, "x": 22.4, "y": 20.4, "tam": 1.9, "ancho": 6, "espaciado": 1},
                *sinteplast(9.3, 14.9, 0.66, 43, "#b9aab0")[1], *dos_lados("MUNICIPIO", "#b9aab0", 9.1, 20, 1, 4, 43), *dos_lados("LANÚS", "#b9aab0", 10, 21.2, 1.2, 3.4, 43)],
        short="#54182c", medias="#54182c",
        # Marchesín, de negro con las letras doradas (cuadro de la fecha 16).
        arquero=gk("#17181c", escudo=False, piezas=[{"d": mover(KDY_ARCOS, 22.4, 15.8, 0.8, 14), "borde": "#c39a4e", "grosor": 0.7}, *escudo_lanus(41.6, 17.6, "#c39a4e"), *estrellas(41.6, 11.6, 3, "#c79a63", 0.95), *SINTEPLAST_DORADO[0]],
                   textos=[{"t": "YAMAHA", "color": "#c39a4e", "y": 32, "tam": 5.4, "ancho": 25.4, "gordo": True}, {"t": "KDY", "color": "#c39a4e", "x": 22.4, "y": 20.4, "tam": 1.9, "ancho": 6, "espaciado": 1},
                           *SINTEPLAST_DORADO[1]], marca=None)),
    "newells-2014": kit(
        "Newell's", "2014", "Titular Topper roja y negra a mitades (Banco Ciudad)", V14 + ": partido ante Racing",
        camiseta="#c8102e", dibujo={"tipo": "mitades", "color": "#151515"},
        cuello={"tipo": "redondo", "color": "#151515", "ancho": 1.2},
        piezas=[{"d": "M1.5,18.5 L8,25.5 L9.6,24.2 L3.2,16.9 Z", "color": "#151515"}, {"d": "M62.5,18.5 L56,25.5 L54.4,24.2 L60.8,16.9 Z", "color": "#c8102e"},
                *PELOTA_CIUDAD],
        textos=[{"t": "Banco Ciudad", "color": B, "x": 34, "y": 30.4, "tam": 4.3, "ancho": 23, "gordo": True}, *dos_lados("Banco Ciudad", B, 9.9, 15.2, 2.5, 11, 43)],
        short=B, medias=B, mediasDetalle="#c8102e",
        # Ustari, de celeste con los costados y el cuello negros: de cerca después del partido con Racing.
        arquero=gk("#2fa3dc", cuello={"tipo": "redondo", "color": "#1b2233", "ancho": 1.5}, mangas="#2fa3dc", mangasLisas=True, puños={"color": "#17181c", "ribetes": ["#c8102e"], "grosor": 0.12}, short="#17181c", medias="#17181c", mediasDetalle="#c8102e",
                   piezas=[{"d": "M13.2,24 L15.4,27 C17,33 17.2,42 16.6,52 H13.2 Z", "color": "#17181c", "espejo": True}], marca=m("topper", "#17181c", d="topper-2014", x=22.4, y=17.2, tam=0.8),
                   textos=[{"t": "Banco Ciudad", "color": "#17181c", "x": 32, "y": 30.4, "tam": 4.3, "ancho": 23, "gordo": True}, *dos_lados("Banco Ciudad", "#17181c", 9.9, 15.2, 2.5, 11, 43)])),
    "belgrano-2014": kit(
        "Belgrano", "2014", "Suplente Lotto blanca con cuello polo y puños azules (Tersuave y Provincia NET)",
        "Foto de la camiseta original y cuadros del partido ante Racing",
        camiseta=B, cuello={"tipo": "solapa", "color": "#4a6cc6", "abierto": 1.3, "hondo": 10.2, "interior": B},
        # Tersuave en su óvalo a lo ancho y, abajo, Provincia NET con su logo negro. «URQUIZA» en los hombros.
        piezas=[*puno("#4a6cc6", 0.17),
                {"d": "M25,22.2 H39 A3.1,3.1 0 0 1 39,28.4 H25 A3.1,3.1 0 0 1 25,22.2 Z", "color": B, "borde": "#17181c", "grosor": 0.45}],
        textos=[calco("tersuave-2014", "#17181c", 32, 25.3, 15), calco("provincia-2014", "#17181c", 29.2, 32, 13.2),
                {"t": "NET", "color": "#17181c", "x": 33.4, "y": 36.5, "tam": 2.4, "ancho": 4.8}, calco("provincia-p-2014", "#17181c", 40.2, 33.6, 5.4),
                *dos_lados("URQUIZA", "#17181c", 15.2, 11.4, 3, 9, 36)],
        escudo={"lugar": "izquierda", "tono": 32, "x": 41.4, "y": 16.8, "ancho": 6.8}, short=B, shortRibete="#1f2434", medias=B,
        # Olave, de verde con el paño blanco: de cerca ante Newell's (F3) y Godoy Cruz (F14); ante Racing se lo ve de lejos.
        arquero=gk_belgrano("#1f9a50")),
    "rafaela-2014": kit(
        "Atlético de Rafaela", "2014", "Titular Reusch blanca con un bastón celeste ancho al medio (SanCor)",
        "Foto de la camiseta original y cuadros de los dos goles a Racing",
        camiseta=B, mangas="#2080cb", mangasLisas=True, cuello={"tipo": "redondo", "color": B, "ancho": 2},
        # El óvalo de SanCor de costado a costado, el monograma dorado y el costado celeste que nace a la altura de la cintura.
        piezas=[{"d": "M24.9,4 H39.1 V52 H24.9 Z", "color": "#2080cb"}, *puno(B, 0.27),
                {"d": "M13.5,31 L14.5,40 L16.2,50 H13.5 Z", "color": "#2080cb", "espejo": True},
                ovalo(32, 29, 12.9, 6.9, color="#5b9fd9", borde=B, grosor=0.55), ovalo(32, 29, 12.6, 4.3, color="#10338f"),
                *[e for i, dy in enumerate((0.35, 0, 0, 0.35)) for e in estrellas(41.2 + i * 1.7, 14 + dy, 1, "#bf9a3c", 0.6)]],
        escudo={"lugar": "izquierda", "x": 43.7, "y": 18.7, "ancho": 7.6},
        textos=[calco("sancor-2014", B, 32, 29, 20.8), calco("reusch-2014", "#141d2c", 32, 17.8, 9.4), calco("rafaela-ar-2014", "#a88430", 20.5, 17.8, 3.9),
                *dos_lados("SANCOR", "#d12a68", 18.8, 8.9, 2, 7.2, 16), *dos_lados("SEGUROS", "#d12a68", 19.3, 11, 2, 7.8, 16),
                *dos_lados("Prevención", B, 9, 15.2, 1.8, 7, 43), *dos_lados("Salud", B, 10, 17.2, 1.7, 4, 43)],
        marca=None, short=B, medias=B, mediasDetalle="#2080cb",
        # Conde, de rojo: se lo ve en el partido y, de cerca, en otros del torneo.
        arquero=gk("#e62a2e", cuello={"tipo": "redondo", "color": "#17181c", "ancho": 1.4}, costura="#4a1214", escudo=False, short="#17181c", medias=B,
                   piezas=[ovalo(32, 29, 12.9, 6.9, color="#5b9fd9", borde=B, grosor=0.55), ovalo(32, 29, 12.6, 4.3, color="#10338f")],
                   textos=[calco("sancor-2014", B, 32, 29, 20.8), calco("reusch-2014", "#d9c9cb", 32, 17.8, 9.4)])),
    "estudiantes-2014": kit(
        "Estudiantes", "2014", "Titular Adidas a bastones rojos y blancos con el pecho en V rojo, mangas rojas y cuello polo negro (DIRECTV)",
        "Foto de la camiseta original y cuadros del partido ante Racing",
        camiseta=B, dibujo={"tipo": "bastones", "repetir": 1, "franjas": [[B, 0.42], *[["#d0191d", 1], [B, 1]] * 4, ["#d0191d", 1]]},
        mangas="#d0191d", mangasLisas=True, cuello={"tipo": "solapa", "color": "#17181d", "interior": "#c4161a", "abierto": 2, "hondo": 10.4},
        # Las tres tiras van solo por el hombro, la V roja debajo del cuello y las cuñas rojas de los costados se abren hacia el ruedo.
        piezas=[{"d": "M25.6,7 H38.4 L32,22.4 Z", "color": "#d0191d"}, {"d": "M25.6,7 L32,22.4 L38.4,7", "borde": "#a51014", "grosor": 0.18},
                {"d": "M13.6,27 L15.7,30 L19.2,38.6 L22.4,50 H13.6 Z", "color": "#d0191d", "espejo": True}, {"d": "M15.7,30 L19.2,38.6 L22.4,50", "borde": "#a51014", "grosor": 0.16, "espejo": True},
                {"d": "M25,5.6 L12.6,8.6 M24.6,7.4 L11.6,10.6 M24.2,9.2 L10.8,12.7", "borde": "#17181d", "grosor": 0.86, "espejo": True},
                *puno("#17181d", 0.09), {"d": "M20,23.4 H44 V29.6 H20 Z", "color": "#1b1c20"}, *estrellas(39.9, 13.6, 1, "#d9ab43", 1.15), *estrellas(26.5, 16.4, 1, "#e0a52a", 0.55),
                {"d": "M37.5,22.3 H42.3 M38.7,22.9 H41.1", "borde": "#1b1c20", "grosor": 0.24}],
        escudo={"lugar": "izquierda", "x": 39.9, "y": 18, "ancho": 7.9},
        textos=[calco("leon-edlp-2014", "#17181d", 24.7, 17, 3), {"t": "DIRECTV", "color": B, "y": 28.6, "tam": 5.8, "ancho": 21.6, "gordo": True}],
        short=B, shortRibete="#d0191d", shortTiras=2, medias=B, mediasFranjas={"color": "#d0191d", "n": 3, "desde": 1.2, "alto": 0.8, "paso": 0.8},
        arquero=gk("#1a1c20")),
    "velez-2014": kit(
        "Vélez", "2014", "Azul Topper con la V azul noche, los 20 años del título mundial y puños con la bandera de Italia (Samsung)",
        "Foto de la camiseta original y cuadros del partido ante Racing",
        camiseta="#2263c4", cuello={"tipo": "redondo", "color": "#1a4fa8", "ancho": 1.5, "hondo": 8.4},
        mangas="#2263c4", mangasLisas=True,
        # La V es una banda azul noche: nace en punta en las sisas y se junta en el medio del pecho.
        piezas=[{"d": "M12.9,12 L32,21.8 L51.1,12 L50,22.4 L32,31.6 L14,22.4 Z", "color": "#161e36"},
                {"d": "M13.4,33.4 L15.8,33.8 L17.6,40 L15,39.6 L13.4,36.8 Z", "color": "#161e36", "espejo": True},
                *(pano_manga([(a, -0.1), (b, -0.1), (b - 0.02, 1.1), (a - 0.05, 1.1)], color=c) for a, b, c in ((0.7, 0.81, "#1f8a45"), (0.8, 0.91, B), (0.9, 1.08, "#d3242c"))),
                *estrellas(41.6, 16.3, 1, "#d2b25e", 1.15),
                *({"d": mover("M-0.45,-0.45 L0.45,-0.45 L0.45,0.45 L-0.45,0.45 Z", 41.6 + d, 25.3 + d * 0.12), "color": c} for d, c in ((-0.9, "#1f8a45"), (0, B), (0.9, "#d3242c")))],
        escudo={"lugar": "izquierda", "x": 41.6, "y": 20.4, "ancho": 8.4},
        textos=[*(calco("cinta-cuello", c, 32, y, 10.6) for y, c in ((6.2, "#1f8a45"), (6.65, B), (7.1, "#d3242c"))),
                {"t": "20°", "color": "#c3d2ea", "x": 32, "y": 14, "tam": 1.5, "ancho": 2.3}, calco("velez-globo-2014", "#c3d2ea", 32, 15.5, 2.6),
                {"t": "CAMPEÓN", "color": "#c3d2ea", "y": 18.3, "tam": 1.3, "ancho": 5}, {"t": "MUNDIAL", "color": "#c3d2ea", "y": 19.6, "tam": 1.3, "ancho": 5},
                {"t": "SAMSUNG", "d": "samsung", "color": B, "y": 37.2, "tam": 4.4, "ancho": 20, "gordo": True},
                *dos_lados("UM", B, 10.9, 16.9, 3.4, 4.9, -47), *dos_lados("UNIVERSIDAD", B, 9.7, 18, 1.2, 6, -47), *dos_lados("DE MORÓN", B, 8.7, 19, 1.2, 5.4, -47)],
        short=B, medias=B, mediasFranjas={"color": "#5a2030", "n": 1, "desde": 9.6, "alto": 0.9},
        arquero=gk_velez("#f0408c", "#c9ccd6", short="#17181c", medias="#f0408c")),
    "olimpo-2014": kit(
        "Olimpo", "2014", "Titular Kappa a bastones negros y amarillos (Bingo Bahía)",
        "Foto de la camiseta original y cuadros del partido ante Racing",
        camiseta="#f8b21d", mangas="#f8b21d", mangasLisas=True, cuello={"tipo": "redondo", "color": "#f8b21d", "ancho": 2.2, "hondo": 8.2},
        dibujo={"tipo": "bastones", "repetir": 1, "franjas": [["#17171a", 1], ["#f8b21d", 1]] * 3}, costura="#17171a", escudo=False,
        # El escudo al medio con sus tres estrellas y, alrededor, Lago, Chevrolet, el puerto, la lotería, el bingo y la municipalidad.
        piezas=[*escudo_olimpo(32, 16.4, k=0.82), *estrellas(32, 11.9, 3, "#fbe7a6", 0.5),
                *({"d": mover(MONO_CHEVROLET, x, 17.5, 1.1), "color": "#e2c470", "borde": "#8d8f93", "grosor": 0.22} for x in (21.6, 42.4)),
                disco(37.6, 21.9, 1.25, color=B), {"d": "M36.7,22.3 Q37.6,21.7 38.5,22.2 M37.2,21.9 L37.8,21.2 L38.3,21.6", "borde": "#17171a", "grosor": 0.32},
                {"d": "M21.8,25.2 C23.4,26 25.4,25.8 27.2,24.4 L26.6,25.9 C24.8,26.7 23,26.5 21.8,25.2 Z", "color": "#3f86c9"},
                {"d": "M23.4,24.6 L25.6,24.1 L26.6,22.9 L27.9,23 L27.2,24.4 C25.9,25.2 24.4,25.2 23.4,24.6 Z", "color": B},
                {"d": "M21.4,28.1 H42.6 V36 H21.4 Z", "color": "#f4f4f2", "borde": "#17171a", "grosor": 0.6},
                {"d": "M20.6,37.4 H43.4 V41.6 H20.6 Z", "color": "#97939b"},
                *en_los_dos(MONO_CHEVROLET, 9.4, 17.9, 0.95, -47, color="#d9b65a", borde="#8d8f93", grosor=0.2),
                disco(9.1, 23.2, 0.5, color="#d8232a"), disco(60, 17.3, 0.5, color="#d8232a")],
        textos=[{"t": "Kappa", "color": "#17171a", "x": 21.6, "y": 11.8, "tam": 1.7, "ancho": 5.4, "contorno": B, "contornoAncho": 0.4},
                *({"t": "Lago", "color": "#17171a", "x": x, "y": 15.4, "tam": 3.4, "ancho": 7.6, "contorno": B, "contornoAncho": 0.5} for x in (21.6, 42.4)),
                *({"t": "CHEVROLET", "color": "#17171a", "x": x, "y": 19.9, "tam": 1, "ancho": 4.6} for x in (21.6, 42.4)),
                {"t": "20 AÑOS", "color": B, "x": 21.8, "y": 23.6, "tam": 1.1, "ancho": 3.8, "contorno": "#17171a", "contornoAncho": 0.3},
                {"t": "BAHÍA BLANCA", "color": B, "x": 25, "y": 27.4, "tam": 1.2, "ancho": 7.2, "contorno": "#17171a", "contornoAncho": 0.35},
                {"t": "Lotería de", "color": B, "x": 38.8, "y": 25.2, "tam": 1.7, "ancho": 6.6, "contorno": "#17171a", "contornoAncho": 0.35},
                {"t": "la Provincia", "color": B, "x": 38.8, "y": 27.2, "tam": 1.7, "ancho": 7.6, "contorno": "#17171a", "contornoAncho": 0.35},
                calco("bingo-2014", "#17171a", 32, 32, 18), {"t": "Gobierno de Bahía Blanca", "color": "#2746ad", "y": 40.4, "tam": 2.5, "ancho": 21.6},
                *dos_lados("CHEVROLET", "#17171a", 8.5, 19.1, 1, 4.6, -47), *dos_lados("Polacrin", "#17171a", 6.4, 20.9, 2.4, 6.8, -47)],
        short=B, medias="#f8b21d", mediasDetalle="#17171a",
        # Champagne, de rojo entero en el partido; los auspiciantes, de un cuadro de cerca de ese torneo.
        arquero=gk("#dd2430", mangas="#dd2430", mangasLisas=True, cuello={"tipo": "redondo", "color": "#c41d29", "ancho": 1.6}, escudo=False,
                   piezas=[*escudo_olimpo(42.4, 18.2, "#f4b21b"), *estrellas(42.4, 12.8, 3, "#f4d35a", 0.55), {"d": mover(MONO_CHEVROLET, 21.6, 12.6, 0.9), "borde": B, "grosor": 0.4},
                           {"d": "M18.6,23.4 h12.6 v4 h-12.6 Z", "color": B}, {"d": "M36.2,23.4 h8.6 v4 h-8.6 Z", "color": B}, {"d": "M37.4,24.8 h6.2 M37.4,26.1 h4.6", "borde": "#6d7486", "grosor": 0.45}],
                   textos=[{"t": "Lago", "color": B, "x": 21.6, "y": 17.6, "tam": 3.2, "ancho": 6.8}, {"t": "Kappa", "color": B, "x": 21.6, "y": 20.6, "tam": 1.9, "ancho": 7},
                           {"t": "Bahía Verde", "color": "#2c7a43", "x": 24.9, "y": 26.2, "tam": 2, "ancho": 10.8}, calco("bingo-2014", B, 32, 33.6, 19.4)],
                   marca=m("kappa", B, mangas=True, pecho=False, mangasEn=[[16.4, 9.6, 0.62], [12.6, 12.4, 0.62], [9.2, 15.8, 0.62], [6, 19.2, 0.62]]))),
    "gimnasialp-2014": kit(
        "Gimnasia", "2014", "Penalty azul marino con la franja blanca que se deshace en rayas (Liderar)",
        "Foto de la camiseta original y cuadros del partido ante Racing",
        camiseta="#1a2040", dibujo={"tipo": "franja", "color": B, "desde": 45, "hasta": 78}, mangas="#1a2040", mangasLisas=True,
        cuello={"tipo": "v", "color": "#1a2040", "ancho": 1.8, "hondo": 9.8},
        # La franja es pareja de un lado y del otro se deshace en rayas diagonales azules, cada vez más anchas y las últimas onduladas.
        piezas=[*RAYAS_GIMNASIA, *penalty(B, 20.6, 18.4)[0], {"d": "M28.6,22.9 L35.6,22.9", "borde": "#c9ccd8", "grosor": 0.35},
                *(pano_manga([(t, -0.02), (t + 0.05, -0.02), (t + 0.09, 0.1), (t + 0.04, 0.1)], color=B) for t in (0.12, 0.32, 0.52, 0.72)),
                {"calco": "gelp-forma-2014", "color": "#2c3a72", "borde": "#cdc7ae", "grosor": 0.5, "x": 42, "y": 17, "ancho": 6.6}, {"calco": "escudo-gelp-2014", "color": B, "x": 42, "y": 17, "ancho": 6.6},
                *estrellas(44, 11.7, 1, "#c9ccd8", 0.75), *estrellas(45.8, 12.6, 1, "#c9ccd8", 0.75)],
        escudo=False, marca=None,
        textos=[*penalty(B, 20.6, 18.4)[1], {"t": "PLP", "color": B, "x": 32.2, "y": 22, "tam": 3.3, "ancho": 7.4},
                {"t": "LIDERAR", "color": "#25306a", "x": 30.6, "y": 34.6, "tam": 5.6, "ancho": 24, "contorno": B, "contornoAncho": 1},
                *dos_lados("RapiCuota$", B, 9.4, 17, 2.5, 9.6, 43)],
        short=B, medias=B,
        # Se lo ve de lejos: blanco con la franja azul, como la titular del club.
        arquero=gk(B, dibujo={"tipo": "franja", "color": "#1b2650", "desde": 44, "hasta": 70}, escudo={"lugar": "izquierda"}, marca=m("texto", "#1b2650", "penalty", tam=0.9))),
    "banfield-2014": kit(
        "Banfield", "2014", "Titular Penalty blanca con banda verde (Banco Provincia) y medias a rayas",
        "Foto de la camiseta original y cuadros del partido ante Racing",
        camiseta=B, mangas=B, mangasLisas=True,
        cuello={"tipo": "redondo", "color": B, "ancho": 2.7, "hondo": 8, "interior": "#1b5a3c"},
        # La banda va del hombro al ruedo con tres hilos blancos que nacen a la altura de la panza; la tapita del cuello a rayas.
        piezas=[{"d": "M41.2,4 L50.6,4 L51,6.2 L22.2,50 L13,50 L13,47.4 Z", "color": "#1c6b47"},
                *({"d": f"M{41.2 - (28 - 4 - o) / 1.53:.2f},28 L{41.2 - (50 - 4 - o) / 1.53 + .55:.2f},50 L{41.2 - (50 - 4 - o) / 1.53 - .15:.2f},50 Z", "color": "#eef4ee"} for o in (4.4, 7.6, 10.8)),
                {"d": "M30.1,9.6 H33.9 L33,16.4 H31.2 Z", "color": "#1b5a3c", "borde": "#dfe5e1", "grosor": 0.2}, {"d": "M31.3,10 L31.8,16 M32.8,10 L32.4,16", "borde": B, "grosor": 0.34},
                *penalty("#1c6b47", 21, 18)[0],
                *(pano_manga([(t, 0.02), (t + 0.05, 0.02), (t + 0.09, 0.13), (t + 0.04, 0.13)], color="#1c6b47") for t in (0.4, 0.55, 0.7)), *PARCHE_AFA],
        escudo={"lugar": "izquierda", "x": 41.2, "y": 15.2, "ancho": 8.6}, marca=None,
        textos=[*penalty("#1c6b47", 21, 18)[1], calco("provincia-p-2014", "#168a58", 23.2, 28, 6.4, contorno=B, contornoAncho=1),
                calco("banco-silueta-2014", B, 35.2, 28.8, 15.2, contorno=B, contornoAncho=0.9), calco("banco-provincia-2014", "#168a58", 35.2, 28.8, 15.2), *dos_calcos("cartasur-2014", "#1b1d22", 10, 17, 8.8, 43)],
        short=B, shortRibete="#1c6b47", medias=B,
        mediasFranjas={"color": "#1c6b47", "n": 5, "desde": 3.4, "alto": 1.5, "paso": 0.4},
        # El arquero, con la naranja de la foto: franja verde y blanca en el pecho y puños verdes con dos hilos blancos.
        arquero=gk("#f4691c", cuello={"tipo": "v", "color": B, "ancho": 2.2, "hondo": 10}, short="#17181c", medias="#17181c", escudo={"lugar": "izquierda", "x": 42, "y": 16, "ancho": 8.6}, marca=None,
                   piezas=[{"d": "M13,22 H51 V25.4 H13 Z M13,29 H51 V32.2 H13 Z", "color": "#13633d"}, {"d": "M13,25.4 H51 V29 H13 Z", "color": B},
                           *puno("#16422d", 0.2), *(pano_manga([(q, -0.1), (q - 0.045, 1.1)], borde=B, grosor=0.4) for q in (0.86, 0.93)), *penalty(B, 21, 18)[0],
                           *(pano_manga([(t, 0.02), (t + 0.05, 0.02), (t + 0.09, 0.13), (t + 0.04, 0.13)], color=B) for t in (0.15, 0.3, 0.45, 0.6)), *PARCHE_AFA],
                   textos=[*penalty(B, 21, 18)[1], calco("provincia-p-2014", "#13633d", 25, 27.4, 6.6, contorno=B, contornoAncho=1), calco("banco-silueta-2014", "#13633d", 36, 28.2, 13, contorno="#13633d", contornoAncho=0.8), calco("banco-provincia-2014", B, 36, 28.2, 13),
                           *dos_calcos("cartasur-2014", B, 10.2, 16.6, 8.4, 43)])),
    "quilmes-2014": kit(
        "Quilmes", "2014", "Lotto azul petróleo muy oscuro con pantalón blanco (Quilmes)", V14 + ": partido ante Racing",
        camiseta="#14242f", mangas="#14242f", mangasLisas=True, cuello={"tipo": "redondo", "color": "#14242f", "ancho": 1.6},
        # En la manga: el paño celeste con «Provincia» y «NEC» en el hombro. Las dos estrellas, doradas.
        piezas=[*en_los_dos("M-3,-1.5 L3,-1.5 L3,2.6 L-3,2.6 Z", 9.3, 20.2, 1, 43, color="#4aa6dc"), *estrellas(41.6, 12.4, 2, "#dcb04a", 0.8)],
        escudo={"lugar": "izquierda", "gris": 0.8, "ancho": 7.6},
        textos=[*dos_lados("NEC", B, 13, 12.3, 2.7, 6, 43), *dos_lados("Provincia", "#14242f", 9.6, 21, 1.4, 5, 43),
                calco("quilmes-2014", B, 32, 30.6, 26.4)],
        short=B, shortRibete="#16233d", shortTiras=1, medias=B, mediasFranjas={"color": "#16233d", "n": 2, "desde": 1.4, "alto": 0.8, "paso": 0.6},
        # Benítez, de negro con rayitas grises: de cerca ante Banfield (F17).
        arquero=gk_quilmes("#6d7078", "#1b1c21", "#8d9098")),
    "rosariocentral-2014": kit(
        "Rosario Central", "2014", "Titular Olympikus amarilla y azul con cuello polo azul y pantalón blanco (Banco Municipal)",
        V14 + ": partido ante Racing; cuadros de sus partidos con Quilmes y Banfield en ese torneo",
        camiseta="#f2bf16", dibujo={"tipo": "bastones", "colores": ["#f2bf16", "#1b1f4e"], "n": 7}, mangas="#f2bf16", mangasLisas=True,
        cuello={"tipo": "solapa", "color": "#1b1f4e", "hondo": 9.6},
        # La manga azul por afuera, el triángulo amarillo debajo del cuello y el auspiciante en un paño azul con su mano.
        piezas=[pano_manga([(-0.05, -0.1), (0.1, 0.5), (0.3, 1.1), (1.1, 1.1), (1.1, -0.1)], color="#1b1f4e"), *puno("#1b1f4e", 0.12, "#f2bf16", 0.95, 0.35),
                {"d": "M27,7 L37,7 L32,16.2 Z", "color": "#f2bf16", "borde": "#1b1f4e", "grosor": 0.3},
                {"d": "M16.2,26.4 H47.8 V33 H16.2 Z", "color": "#1b1f4e", "borde": "#f2bf16", "grosor": 0.5}, *MANO_MUNICIPAL,
                {"d": mover(OLYMPIKUS, 21.7, 16.4, 0.68), "borde": B, "grosor": 0.6}, *SINTEPLAST_BLANCO[0]],
        textos=[{"t": "OLYMPIKUS", "color": B, "x": 21.7, "y": 20.6, "tam": 1.7, "ancho": 7.4, "contorno": "#1b1f4e", "contornoAncho": 0.4},
                {"t": "Banco Municipal", "color": "#fdf6dc", "x": 34.6, "y": 31.2, "tam": 3.4, "ancho": 23.6, "gordo": True}, *SINTEPLAST_BLANCO[1]],
        short=B, medias=B,
        # Caranta, de negro con cuello polo: de cerca en varios partidos del torneo.
        arquero=gk("#1a1b20", cuello={"tipo": "solapa", "color": "#1a1b20", "hondo": 9.6}, mangas="#1a1b20", mangasLisas=True, escudo={"lugar": "izquierda", "gris": 0.95, "oro": True},
                   piezas=[*puno("#1a1b20", 0.12, "#d9a62c", 0.95, 0.35), *MANO_MUNICIPAL, {"d": mover(OLYMPIKUS, 21.7, 16.4, 0.68), "borde": "#d9a62c", "grosor": 0.6}, *SINTEPLAST_BLANCO[0]],
                   textos=[{"t": "OLYMPIKUS", "color": B, "x": 21.7, "y": 20.6, "tam": 1.7, "ancho": 7.4}, {"t": "Banco Municipal", "color": B, "x": 34.6, "y": 31.2, "tam": 3.4, "ancho": 23.6}, *SINTEPLAST_BLANCO[1]],
                   marca=None)),
    "godoycruz-2014": kit(
        "Godoy Cruz", "2014", "Azul Lotto con rayitas blancas, cuello en V y pantalón blancos (Mendoza)",
        V14 + ": la final del torneo ante Racing",
        camiseta="#2039a0", dibujo={"tipo": "bastones", "franjas": [["#2039a0", 1.55], ["#dfe6fb", 0.3]], "repetir": 8, "desde": 44},
        mangas="#2039a0", mangasLisas=True,
        cuello={"tipo": "v", "color": B, "ancho": 1.7, "hondo": 10}, puños={"color": "#2039a0", "ribetes": [B], "grosor": 0.05},
        # El parche de colores arriba del rombo de la manga y la franja clara debajo de «MendozA».
        piezas=[{"d": "M22,29 h20", "borde": "#a9c6f2", "grosor": 0.8},
                {"d": "M12.4,9.6 L15.2,12.8 L12.9,14.9 L10.1,11.7 Z", "color": "#e2552f", "borde": "#9cc3ef", "grosor": 0.5, "espejo": True},
                {"d": "M12.4,9.9 L13.8,11.4 L11.8,13.3 L10.4,11.7 Z", "color": "#3f7fd0", "espejo": True}],
        textos=[{"t": "Mendoza", "color": B, "y": 27.2, "tam": 5, "ancho": 22, "gordo": True, "contorno": "#2039a0"},
                {"t": "CATA", "color": B, "y": 37.6, "tam": 4.8, "ancho": 15, "gordo": True, "estilo": "italic", "contorno": "#d8202e"}],
        short=B, shortRibete="#2039a0", medias=B, mediasDetalle="#2039a0",
        arquero=gk("#83306f", short="#17181c", medias="#17181c")),
}
# Ante Banfield, la suplente llevó además un parche blanco con la Copa Intercontinental de 1967.
KITS["racing-2014-suplente-1967"] = {
    **KITS["racing-2014-suplente"], "nombre": "Suplente Topper 2014 con la Copa Intercontinental de 1967 en el pecho",
    # La Copa blanca, al medio entre Topper y el escudo; calcada de la foto de la prenda (en ese partido la llevaba esta camiseta).
    "textos": [*KITS["racing-2014-suplente"]["textos"], calco("copa-1967-2014", B, 32, 17.4, 4)],
    "arquero": {**SAJA, "textos": [*SAJA["textos"], calco("copa-1967-2014", "#1b2340", 32, 17.4, 4)]}}

# En qué kit jugó cada equipo en cada partido: (racing, rival). Sin entrada, el porDefecto.
DEFECTO = {"racingclub": "racing-2014-titular"}
POR_PARTIDO = {
    "espn-399511": ("racing-2014-titular", "defensayjusticia-2014"),
    "espn-399502": ("racing-2014-titular", "sanlorenzo-2014"),
    "espn-399490": ("racing-2014-titular", "tigre-2014"),
    "espn-399474": ("racing-2014-suplente", "arsenal-2014"),
    "espn-399470": ("racing-2014-titular", "independiente-2014"),
    "espn-399460": ("racing-2014-titular", "lanus-2014"),
    "espn-399441": ("racing-2014-titular", "newells-2014"),
    "espn-399450": ("racing-2014-titular", "boca-1415-titular"),
    "espn-399430": ("racing-2014-suplente", "belgrano-2014"),
    "espn-399415": ("racing-2014-negra", "rafaela-2014"),
    "espn-399410": ("racing-2014-titular", "estudiantes-2014"),
    "espn-399403": ("racing-2014-titular", "velez-2014"),
    "espn-399389": ("racing-2014-titular", "olimpo-2014"),
    "espn-399382": ("racing-2014-titular", "gimnasialp-2014"),
    "espn-399365": ("racing-2014-suplente-1967", "banfield-2014"),
    "espn-399362": ("racing-2014-titular", "quilmes-2014"),
    "espn-399350": ("racing-2014-titular", "river-1415-titular"),
    "espn-399342": ("racing-2014-titular", "rosariocentral-2014"),
    "espn-399328": ("racing-2014-titular", "godoycruz-2014"),
}
# Arqueros vistos distintos del que trae el kit (Boca y River usan kits que ya estaban en el catálogo).
ARQUEROS = {
    # Orion, en el gol de Racing: naranja con las mangas amarillas.
    ("espn-399450", "bocajuniors"): gk("#f7981a", mangas="#f5d51c", mangasLisas=True, cuello="#f08c14", escudo={"lugar": "izquierda", "gris": 1.6},
                                       marca={"tipo": "nike", "color": "#2a2f45", "y": 17.4}),
    # Barovero: verde con los costados más oscuros, las tiras amarillas por el hombro y el BBVA grande.
    ("espn-399350", "riverplate"): gk("#2f8f4a", cuello={"tipo": "redondo", "color": "#2f8f4a", "ancho": 1.8, "hondo": 8.4}, mangas="#2f8f4a", mangasLisas=True, marca={"tipo": "adidas", "color": "#dbe224", "y": 17.4},
                                       piezas=[{"d": "M13.2,24 L15,26.6 C18,33 18.6,42 18,52 H13.2 Z", "color": "#216e40", "espejo": True},
                                               {"d": "M25,5.6 L12.6,8.6 M24.6,7.2 L11.6,10.3 M24.2,8.8 L10.8,12", "borde": "#dbe224", "grosor": 0.7, "espejo": True}, *puno("#216e40", 0.12)],
                                       textos=[{"t": "BBVA", "color": B, "y": 31.6, "tam": 6.4, "ancho": 17.4, "gordo": True}, *dos_lados("NETSHOES", B, 9.6, 17.4, 2.2, 8.6, 43)]),
}


# ---------------------------------------------------------------------------------------------------------------
# Apertura 2001
# ---------------------------------------------------------------------------------------------------------------
V01 = "Cuadros de los videos del Apertura 2001 (resúmenes de TV en YouTube)"
CEL, NAVY = "#6cc4ea", "#171f4e"
CEL_01, ROSA = "#55aede", "#cc3a72"



# Molde Topper 2001 («RACING» en el pecho), copiado de una foto de la camiseta (la mandó Fede) y de cuadros en HD
# de Chacarita y de la final en Vélez. Coordenadas del dibujo de js/kit-figura.js (viewBox 64×84).
HOMBRO = ("M25,5 L29,9.4 C24,10.8 19,13 17,16.5 C15.8,18.6 14.8,20 14,20.8 L8,25.5 L6.1,23.5 C7,22.4 7.6,21.6 8,21 "
          "C8.6,20 9,19 9.2,18.6 C9.7,17.4 10,16.3 10.3,15.3 C10.9,13.4 11.2,12 11.6,10.5 L12.5,8 Z")
MALLA = "M6.1,23.5 L8,25.5 L14,20.8 C14.8,20 15.8,18.6 17,16.5 C13.8,17.4 9.5,20.8 6.1,23.5 Z"
VIVO_PECHO = "M29,9.4 C24,10.8 19,13 17,16.5 C15.8,18.6 14.8,20 14,20.8"
VIVO_MANGA = "M6.1,23.5 C7,22.4 7.6,21.6 8,21 C8.6,20 9,19 9.2,18.6 C9.7,17.4 10,16.3 10.3,15.3 C10.9,13.4 11.2,12 12.5,8"
VIVO_MALLA = "M17,16.5 C13.8,17.4 9.5,20.8 6.1,23.5"
FRANJAS_MANGA = ["M12.5,8 L1.5,18.5 L2.35,19.41 L12.7,9.6 Z", "M13.13,13.25 L4.23,21.44 L6.05,23.4 L13.55,16.75 Z"]
BASTONES_ABAJO = [19.6, 26.8, 34, 41.2]


def ovalo_sky(cy, a=9.1, b=5, giro=25):
    """El óvalo inclinado de SKY, con el centro a la altura `cy`."""
    from math import cos, pi, sin
    dx, dy = a * cos(giro * pi / 180), a * sin(giro * pi / 180)
    return f"M{32 - dx:.2f},{cy + dy:.2f} A{a},{b} -{giro} 1 1 {32 + dx:.2f},{cy - dy:.2f} A{a},{b} -{giro} 1 1 {32 - dx:.2f},{cy + dy:.2f} Z"


# Alturas de la «RACING», de arriba a abajo y sin tocarse: TOPPER, RACING, escudo, óvalo de SKY y la leyenda.
Y_TOPPER, Y_RACING, Y_ESCUDO, Y_OVALO, Y_LEYENDA = 16.5, 20.1, 24.4, 32.2, 40.7


def etiqueta_2001(fondo, raya, borde):
    """La etiqueta cosida de Topper, abajo a la derecha del jugador."""
    return [{"d": "M19.4,43 h3.6 v2.2 h-3.6 Z", "color": fondo, "borde": borde, "grosor": 0.25}, {"d": "M20.1,43.4 v1.4 M20.9,43.4 v1.4 M21.7,43.4 v1.4 M22.4,43.4 v1.4", "borde": raya, "grosor": 0.38}]


def molde_2001(baston, hombro, malla, trama, vivo, manga=None):
    piezas = [{"d": f"M{x},21.6 h3.2 V56 h-3.2 Z", "color": baston} for x in BASTONES_ABAJO]
    piezas += [{"d": d, "color": manga or baston, "espejo": True} for d in FRANJAS_MANGA]
    piezas += [{"d": HOMBRO, "color": hombro, "espejo": True},
               {"d": MALLA, "color": malla, "trama": trama, "espejo": True},
               {"d": VIVO_PECHO, "borde": vivo, "grosor": 0.55, "espejo": True},
               {"d": VIVO_MANGA, "borde": vivo, "grosor": 0.55, "espejo": True},
               {"d": VIVO_MALLA, "borde": vivo, "grosor": 0.4, "espejo": True}]
    return piezas


def letras_2001(racing, sky_letras, satelital, hombros=B):
    """«RACING», SKY, «TELEVISION SATELITAL» y los logos chicos de los hombros (SKY y Topper, calcados de las fotos)."""
    return [calco("RACING-2001", racing, 32, Y_RACING, 24), calco("sky-letras-2001", sky_letras, 32.2, Y_OVALO - 0.3, 13.8),
            {"t": "TELEVISION SATELITAL", "color": satelital, "y": Y_LEYENDA, "tam": 2.1, "ancho": 18.8, "gordo": True},
            {**calco("sky-letras-2001", hombros, 18, 10.7, 4.2), "giro": -34}, {**calco("topper-lobo-2001", hombros, 45.6, 11, 5), "giro": 40}]


def topper_2001(color):
    return {"tipo": "topper-2001", "color": color, "x": 32, "y": Y_TOPPER, "tam": 0.82, "d": "topper-lobo-2001"}


# Arquero de Racing: gris claro con hombros azul marino (es el que se ve casi siempre), el de Huracán negro.
def racing_gk(cuerpo):
    return gk(cuerpo, cuello=NAVY, short=NAVY, medias=NAVY, mangas=cuerpo, mangasLisas=True,
              piezas=[{"d": f"M{x},21.6 h3.2 V56 h-3.2 Z", "color": NAVY} for x in BASTONES_ABAJO] + [{"d": HOMBRO, "color": NAVY, "espejo": True}, {"d": ovalo_sky(Y_OVALO), "color": "#14141a"}],
              marca=topper_2001(NAVY), textos=[calco("RACING-2001", NAVY, 32, Y_RACING, 24), calco("sky-letras-2001", B, 32.2, Y_OVALO - 0.3, 13.8)],
              escudo={"lugar": "centro", "y": Y_ESCUDO, "ancho": 5.4})


GK_GRIS = racing_gk("#c9ced8")
# Campagnuolo ante Estudiantes (fecha 11), de cerca: azul marino con los hombros acolchados celestes, TOPPER chico y SKY en blanco.
GK_AZUL = gk("#272d49", cuello={"tipo": "redondo", "color": "#5b7eae", "ribetes": ["#a9bcd3"], "ribetesEn": [0.12], "grosor": 0.4, "ancho": 2.2}, mangas="#7aa7d2", mangasLisas=True,
             piezas=[{"d": "M27.6,4.8 L25,5 L12.5,8 L1.5,18.5 L8,25.5 L14,20.6 C16.4,20.4 18.4,19.4 19.2,17.4 C20.6,17 21.8,15.6 21.8,13.6 C23.4,12.8 24.6,11.2 24.6,9.4 C26,8.6 27.2,7 27.6,4.8 Z", "color": "#7aa7d2", "espejo": True},
                     {"d": "M24.6,9.4 C21.6,9.2 18.4,8.2 16,6.9 M21.8,13.6 C18,13.2 14,11.2 11.2,9 M19.2,17.4 C15.2,17 10.8,14.6 7.8,12.1 M14,20.6 C10.6,19.6 7.2,17.6 4.9,14.9", "borde": "#4f7db0", "grosor": 0.45, "espejo": True},
                     *puno("#1f2540", 0.16), {"d": ovalo_sky(Y_OVALO), "borde": B, "grosor": 0.7}],
             marca=m("texto", B, "TOPPER", x=32, y=18.8, tam=0.8), textos=[calco("sky-letras-2001", B, 32.2, Y_OVALO - 0.3, 13.8)],
             escudo={"lugar": "izquierda", "x": 42.2, "y": 18.4, "ancho": 5.6})
GK_NEGRO = gk("#15161b", cuello={"tipo": "redondo", "color": "#15161b", "ribetes": ["#8d877c"]},
              short="#15161b", medias="#15161b", corte="raglan", laterales="#8d877c", costura="#8d877c", marca=m("topper-2001", B, y=17.4, tam=0.95, d="topper-lobo-2001"))

# Los buzos de los arqueros de 2001 que salieron de cuadros de otros partidos del Apertura (videos en YouTube).
# Rocha ante Racing (fecha 2): gris azulado con costuras y vivos claros, también en el pantalón largo.
ROCHA_2001 = gk("#6d7583", cuello={"tipo": "redondo", "color": "#5f6675", "ribetes": ["#e4e6e6"], "ribetesEn": [0], "grosor": 0.4}, corte="raglan", costura="#c9ccc6",
                piezas=[{"d": "M14.4,21.5 C16.6,28 17.4,38 16.8,50", "borde": "#c9ccc6", "grosor": 0.55, "espejo": True},
                        {"d": "M17.4,20.6 C20,27 20.8,33 20.2,38 C19.9,42 20.4,46 21,50", "borde": "#c9ccc6", "grosor": 0.4, "espejo": True}],
                shortRibete="#c9ccc6")
# Olave ante San Lorenzo (fecha 7): rojo con el cuello negro.
OLAVE_2001 = gk("#cf1c3c", corte="raglan", costura="#7e1024", short="#17181d", medias="#17181d",
                cuello={"tipo": "redondo", "color": "#17181d", "ribetes": [B], "ribetesEn": [0], "grosor": 0.42, "ancho": 2.7},
                marca=m("texto", "#4a0c1a", "Mtr", x=32, y=16.6, tam=0.6), escudo={"lugar": "centro", "y": 21.6, "ancho": 6.6},
                textos=[{"t": "", "d": "mitre-flecha", "color": B, "x": 32, "y": 10.9, "tam": 0.01, "ancho": 1.6, "giro": 14}])
# Saja ante Belgrano (fecha 7): gris con cuello y costado azules y la cinta blanca estampada en la manga.
SAJA_2001 = gk("#918c9c", cuello={"tipo": "solapa", "color": "#2c47b4", "hondo": 10.4, "interior": "#1f3282"}, marca=None, escudo={"lugar": "izquierda", "x": 40.6, "y": 18.4, "ancho": 6.6},
               piezas=[{"d": "M13,24 C17.6,25.4 20.4,30.4 21.2,36.6 C21.8,41.4 21,46 20,50 H13 Z", "color": "#2c47b4", "borde": "#dfe0ee", "grosor": 0.4, "espejo": True},
                       {"d": "M25.4,4.9 L12.5,8 L1.5,18.5 L3.9,21.1 L14.4,11 L23.4,8.3 Z", "color": "#eceaf4", "trama": "#5f69a8", "espejo": True},
                       {"d": "M23.4,8.3 L14.4,11 L3.9,21.1", "borde": "#2c47b4", "grosor": 0.45, "espejo": True}, *puno("#17181d", 0.13)],
               textos=[{"t": "CableVisión", "color": "#f4f2f8", "contorno": "#2c47b4", "contornoAncho": 0.35, "y": 30, "tam": 4.8, "ancho": 20, "gordo": True}],
               shortRibete="#eceaf4")
# Lucchetti ante Boca (fecha 16): rojo con mangas negras y su apodo, «Laucha», en el pecho. Se lo ve con el mismo ante River,
# Lanús y Racing (fechas 7, 8 y 17).
LAUCHA_2001 = gk("#e23c20", cuello={"tipo": "polo", "color": "#17171b", "hondo": 10.4, "interior": "#26262c"}, corte="raglan", mangas="#17171b", mangasLisas=True, short="#17171b", medias="#17171b",
                 marca=None, escudo=False,
                 piezas=[{"d": "M20,50 V33 C20,25.4 25,22.4 32,22.4 C39,22.4 44,25.4 44,33 V50 Z", "color": "#17171b"},
                         {"d": "M24.6,34.8 H39.4 V40.2 H24.6 Z", "color": "#1c4c9f"}, {"d": "M25,39.3 H39", "borde": B, "grosor": 0.45}],
                 textos=[*({"t": q, "color": "#e6e3de", "x": x, "y": y, "tam": 3.6, "ancho": 3.1, "gordo": True, "giro": g}
                           for q, x, y, g in (("L", 23.9, 31.4, -38), ("A", 26.5, 28.9, -24), ("U", 30.1, 27.6, -8), ("C", 33.9, 27.6, 8), ("H", 37.5, 28.9, 24), ("A", 40.3, 31.4, 38))),
                         {"t": "CartaSur", "color": B, "y": 38.4, "tam": 3.2, "ancho": 12.4, "gordo": True}])
# El de Lanús ante Independiente (fecha 10), de frente: negro con los hombros blancos y grises.
LANUS_GK_2001 = gk("#16201f", cuello={"tipo": "solapa", "color": "#16201f", "hondo": 11, "ribetes": ["#f1f2f5"], "grosor": 0.5, "interior": "#0c1211"}, medias=B, escudo=False,
                   piezas=[{"d": "M26,5.2 L12.5,8 L5.6,14.6 L14,22.8 C15.2,17.4 21,13 30.8,12 Z", "color": "#aeb5c2", "espejo": True},
                           {"d": "M26,5.2 L12.5,8 L8.8,11.5 C12.6,11.9 19,11.4 28.6,9.8 Z", "color": "#f1f2f5", "espejo": True},
                           {"d": "M9.6,10.8 C12.4,10.8 12.9,12.8 12.2,15 C11.6,16.9 11.6,18.4 12.2,20.4", "borde": "#1d2440", "grosor": 0.45, "espejo": True},
                           {"d": "M13,23.4 L14.6,22.8 C17.2,28.4 17.6,38 16.8,50 H13 Z", "color": "#e6e9ee", "espejo": True}, *puno("#eceef3", 0.1),
                           disco(41.4, 19.2, 3, color="#dcd9ea", borde="#8f86b4", grosor=0.4), disco(41.4, 19.2, 2.1, borde="#7d73a8", grosor=0.3),
                           {"d": "M40.5,17.7 V20.9 M41.4,17.2 V21.2 M39.8,18.4 H42.8 C43.2,18.9 42.8,19.4 42.2,19.4 H40 M42.2,19.4 C43.2,19.6 43.2,20.6 42.2,20.6 H40.1", "borde": "#5e4f92", "grosor": 0.38}],
                   textos=[{"t": "", "d": "lecoq-2001", "huecos": True, "color": "#f3f1ee", "x": 22.6, "y": 19, "tam": 0.01, "ancho": 4.9},
                           {"t": "", "d": "royal-2001", "huecos": True, "color": "#eceef0", "x": 32, "y": 32.6, "tam": 0.01, "ancho": 18.6}])
# Los dos que siguen se vieron de lejos: valen los colores, el detalle no.
GK_HURACAN_2001 = gk("#b7bec7", cuello="#20242c", short="#15161b", medias="#15161b")
GK_GIMNASIA_2001 = gk("#616a7e", cuello="#14151a", short="#14151a", shortRibete="#c9ccd2", medias="#14151a", mangas="#616a7e",
                      piezas=[{"d": "M26,5.2 L12.5,8 L6,14.2 L9.4,17.6 C13.4,13.4 19,11.2 28.4,10.4 Z", "color": "#14151a", "espejo": True}])
# El de Chacarita ante Racing (fecha 14), de cerca: blanco con el canesú azul, el vivo rojo, las mangas azules y SKY en negro.
GK_CHACARITA_2001 = gk("#f1f3f6", cuello={"tipo": "v", "color": "#f6f7f9", "hondo": 10.4, "ancho": 1.7}, mangas="#1f2743", mangasLisas=True, short="#f1f3f6", shortRibete="#cf2334", medias="#22252d",
                       marca=None, escudo={"lugar": "centro", "y": 21.8, "ancho": 4.8},
                       piezas=[{"d": "M27,4.6 L15.6,7.2 C15,12.4 20,18 32.1,18.2 L32.1,4.6 Z", "color": "#1f2743", "espejo": True},
                               {"d": "M15.6,7.2 L12.5,8 L9.8,10.6 L13.4,16.8 L14.6,22.2 L18,16 L16,11 Z", "color": "#f1f3f6", "espejo": True},
                               {"d": "M15.6,7.2 C15,12.4 20,18.4 32,18.6", "borde": "#cf2334", "grosor": 1.5, "espejo": True},
                               pano_manga([(0.56, 0), (0.72, 0), (0.72, 1), (0.56, 1)], color="#f1f3f6"),
                               {"d": "M14,22 C15.6,29.6 15.9,40 15.4,50 H13 V22 Z", "color": "#1f2743", "espejo": True}, {"d": "M15.2,27 C15.9,34 15.9,42 15.6,50.4", "borde": "#cf2334", "grosor": 0.6, "espejo": True}],
                       textos=[{"t": "", "d": "sky-2001-ovalo", "color": "#17181d", "x": 32, "y": 31.6, "tam": 0.01, "ancho": 19},
                               {"t": "", "d": "sky-2001-naranja", "huecos": True, "color": "#f1f3f6", "x": 32.4, "y": 30.9, "tam": 0.01, "ancho": 16.8},
                               {"t": "", "d": "sky-2001-blanco", "huecos": True, "color": "#f1f3f6", "x": 32.4, "y": 30.9, "tam": 0.01, "ancho": 16.8},
                               {"t": "", "d": "mitre-flecha", "color": "#1f2743", "x": 8.5, "y": 19.4, "tam": 0.01, "ancho": 1.7, "giro": -44}, {"t": "", "d": "mitre-flecha", "color": "#1f2743", "x": 55.5, "y": 19.4, "tam": 0.01, "ancho": 1.7, "giro": 44}])
# El de Talleres ante Racing (fecha 5) y San Lorenzo (fecha 16), de cerca: negro con el vivo blanco de los hombros y Mitre al medio.
GK_TALLERES_2001 = gk("#15181b", cuello={"tipo": "redondo", "color": "#15181b", "ribetes": ["#e9ebec"], "ribetesEn": [0.95], "grosor": 0.5, "ancho": 1.7, "hondo": 8.6}, medias=B, escudo=False,
                      marca=m("texto", "#e3e5e6", "Mitre", x=32, y=16.8, tam=1.1),
                      piezas=[{"d": "M25.4,8.2 C20.4,8.8 16.2,12 14.6,19", "borde": "#d9dcde", "grosor": 0.55, "espejo": True},
                              *({"d": f"M28.2,{y} H35.8", "borde": "#c9cdcf", "grosor": 0.42} for y in (22, 23.1, 24.2, 25.3, 26.4, 27.5))])


KITS_2001 = {
    "racing-2001-titular": kit(
        "Racing Club", "2001", "Titular Topper 2001 (bastones celestes y blancos, cuello azul en V, óvalo blanco de SKY)",
        V01 + ": ante Argentinos, Independiente, Central y Newell's; foto del plantel de El Gráfico",
        camiseta=B, dibujo={"tipo": "bastones", "colores": [CEL_01, B], "n": 7},
        cuello={"tipo": "v", "color": NAVY, "ribetes": [B]}, puños={"color": CEL_01, "ribetes": [B]},
        piezas=[{"d": ovalo_sky(31.8), "color": B, "borde": NAVY, "grosor": 0.7}],
        escudo={"fondo": B, "borde": NAVY, "banda": CEL, "y": 19.8, "ancho": 8},
        textos=[calco("sky-letras-2001", NAVY, 32.4, 31.5, 12.6),
                {"t": "TELEVISION SATELITAL", "color": NAVY, "y": 40.4, "tam": 2.1, "ancho": 18.8, "gordo": True}],
        short="#15161d", medias="#15161d", mediasDetalle=CEL_01,
        mediasFranjas={"color": B, "n": 2, "desde": 4.4, "alto": 0.8}, arquero=GK_GRIS),
    "racing-2001-celeste": kit(
        "Racing Club", "2001",
        "Topper 2001 «RACING» (celeste arriba, bastones abajo, hombros azules con vivo rosa, óvalo azul de SKY)",
        "Foto de la camiseta y " + V01[0].lower() + V01[1:] + ": Talleres, Huracán, San Lorenzo, Chacarita, Banfield y la final en Vélez",
        camiseta=CEL_01, corte="raglan", mangas=CEL_01, mangasLisas=True,
        piezas=molde_2001("#f4f8fb", NAVY, "#232a55", "#59639c", ROSA)
        + [{"d": ovalo_sky(Y_OVALO), "color": NAVY}, {"d": ovalo_sky(Y_OVALO, 8.75, 4.65), "borde": B, "grosor": 0.24}, *etiqueta_2001("#8cc4e4", B, "#4d93bb")],
        cuello={"tipo": "v", "color": NAVY, "ribetes": [CEL_01, B], "ribetesEn": [0.1, 0.28], "grosor": 0.55, "ancho": 3},
        escudo={"fondo": B, "borde": NAVY, "banda": CEL, "y": Y_ESCUDO, "ancho": 5.4},
        marca=topper_2001("#0b0d18"), textos=letras_2001(B, B, "#0d1130"),
        short=NAVY, shortRibete=B, medias=NAVY, mediasDetalle=CEL_01, arquero=GK_GRIS),
    "racing-2001-oscura": kit(
        "Racing Club", "2001", "Alternativa Topper 2001 (azul noche con bastones celestes y vivos rosas)",
        V01 + ": ante Belgrano y Gimnasia",
        camiseta="#12162a", corte="raglan", mangas="#12162a", mangasLisas=True,
        piezas=molde_2001("#4fb3e0", "#1b2040", "#262c50", "#55608f", ROSA)
        + [{"d": ovalo_sky(Y_OVALO), "color": "#05060a", "borde": B, "grosor": 0.4}],
        cuello={"tipo": "v", "color": "#1b2040", "ribetes": [B], "ancho": 3},
        escudo={"fondo": B, "borde": NAVY, "banda": CEL, "y": Y_ESCUDO, "ancho": 5.4},
        marca=topper_2001(B), textos=letras_2001(B, B, B),
        short="#12162a", shortRibete="#4fb3e0", medias="#12162a", mediasDetalle="#4fb3e0", arquero=GK_GRIS),
    "argentinosjuniors-2001": kit(
        "Argentinos Juniors", "2001", "Titular Envión roja con la pechera blanca en punta y cuello rojo (Amanco)",
        "Foto de la camiseta (la mandó Fede) y cuadros del partido ante Racing: pecho blanco de frente, espalda roja",
        camiseta="#d3141f", cuello={"tipo": "solapa", "color": "#d3141f", "hondo": 10.4, "ribetes": [B], "grosor": 0.35}, puños="#d3141f",
        piezas=[{"d": "M25,3.6 L13.2,6.8 L15.4,20.4 L32,23.4 L48.6,20.4 L50.8,6.8 L39,3.6 Z", "color": B},
                {"d": "M12.9,7.4 L15.4,20.4", "borde": "#8f0d15", "grosor": 0.35, "espejo": True},
                # La V roja debajo del cuello, el óvalo de Envión con su trazo y las cuatro estrellas del escudo.
                {"d": "M26,7 L32,14.6 L38,7", "borde": "#d3141f", "grosor": 1.5},
                {"d": "M17.2,17.4 C17.2,15.2 19.6,13.8 22.6,13.8 C25.4,13.8 27,14.8 27,16.4 C27,18.6 24.6,20 21.6,20 C18.8,20 17.2,19 17.2,17.4 Z", "borde": "#d3141f", "grosor": 0.4},
                {"d": "M19.4,15.9 C20.8,14.7 23.2,14.5 23.6,15.3 C23.8,15.9 23.2,16.1 22.8,15.9 C22.9,15.3 21.4,15.3 19.4,15.9 Z", "color": "#d3141f"},
                *(e for x, y in ((40, 13.2), (41.5, 12.5), (43.1, 12.5), (44.6, 13.2)) for e in estrellas(x, y, 1, "#2f5aa8", 0.6)),
                # El techo de Amanco, la tira blanca de Tubosistemas y la etiqueta de abajo.
                {"d": "M24.4,27 L29.6,24.6 H32.4 L28,27 Z", "color": B},
                {"d": "M32.4,24.7 H34 L39.6,27 H38 Z M30.4,25.2 H32 L36.6,27 H35 Z", "color": B},
                {"d": "M20.4,32 H43.6 V34.7 H20.4 Z", "color": B},
                {"d": "M17.4,42 h4.8 v2 h-4.8 Z", "color": B}, {"d": "M17.6,42.2 h2.2 v1.6 h-2.2 Z", "color": "#1a1c24"},
                {"d": "M20.4,43 h1.3", "borde": "#d3141f", "grosor": 0.6}],
        escudo={"fondo": B, "borde": "#2f5aa8", "lugar": "izquierda", "x": 42.3, "y": 17.3, "ancho": 6.4},
        textos=[{"t": "AMANCO", "color": B, "y": 31.3, "tam": 5, "ancho": 22.8, "gordo": True, "contorno": B, "contornoAncho": 0.4},
                {"t": "TUBOSISTEMAS", "color": "#1a1c24", "y": 34.2, "tam": 2.3, "ancho": 22, "gordo": True}],
        short="#d3141f", shortRibete=B, medias="#d3141f", arquero=gk("#242833")),
    "independiente-2001": kit(
        "Independiente", "2001", "Titular Topper roja con cuello blanco y pantalón azul, sin auspiciante",
        "Cuadro del 1-1 con Racing del Apertura 2001 que pasó Fede (video de El Gráfico). La de AdeS es del Clausura 2001",
        camiseta="#d01220", cuello={"tipo": "redondo", "color": B, "ancho": 2, "hondo": 8.8}, puños={"color": "#c2101d"},
        corte="raglan", costura="#b30f1a",
        escudo={"fondo": "#d01220", "borde": B, "lugar": "izquierda"},
        short="#141c40", medias="#141c40", mediasFranjas={"color": B, "n": 1, "desde": 1.2, "alto": 2.4}, arquero=ROCHA_2001),
    "independiente-2001-estrellas": kit(
        "Independiente", "2001", "Titular Topper roja con el escudo al medio rodeado de estrellas y dos tiras blancas desde el cuello (desde la fecha 7)",
        "Foto de Forlán ante Gimnasia (fecha 7) y cuadros ante River, Lanús, Argentinos y Talleres en el Apertura 2001",
        camiseta="#d01230", cuello={"tipo": "redondo", "color": B, "ancho": 1.7, "hondo": 8.6}, puños={"color": "#c2102b"}, corte="raglan", costura="#a80d24",
        piezas=[{"d": "M24.6,8.4 L26.3,9.5 C23.6,11.4 21.6,13.6 20.2,16.2 L18.3,15.2 C19.8,12.6 21.8,10.2 24.6,8.4 Z", "color": B, "espejo": True},
                {"d": "M13,25 L14.4,24.4 C16.6,30 17.4,37 16.2,50 H13 Z", "color": "#f4f2f2", "espejo": True},
                *({**q, "color": "#f7f3f3"} for i in range(16) for q in estrellas(32 + 5.5 * VUELTA_16[i][0], 21.6 + 5.5 * VUELTA_16[i][1], 1, B, 0.62))],
        escudo={"lugar": "centro", "y": 21.6, "ancho": 7.2}, short="#17223f", medias="#17223f", mediasFranjas={"color": B, "n": 1, "desde": 1.2, "alto": 2.4}, arquero=ROCHA_2001),
    "rosariocentral-2001": kit(
        "Rosario Central", "2001", "Titular Puma a bastones azules y amarillos con el puma al medio (Cablehogar)",
        "Foto de la camiseta que mandó Fede y cuadros de Central en el Apertura 2001",
        camiseta="#262d5a", mangas="#262d5a", mangasLisas=True,
        cuello={"tipo": "redondo", "color": AMARILLO_CENTRAL, "ribetes": ["#1c2146", "#1c2146"], "ribetesEn": [0.1, 0.34], "grosor": 0.3, "ancho": 2.1},
        puños={"color": AMARILLO_CENTRAL, "ribetes": ["#1c2146"] * 3, "paso": 0.045, "grosor": 0.016},
        piezas=[
            # Los dos bastones del medio, cortados por el paño azul de Cablehogar.
            {"d": "M22.8,4.6 L28.8,4.6 L28.8,19.9 Q26,20 23.4,21 Z", "color": AMARILLO_CENTRAL, "espejo": True},
            {"d": "M23.4,29.4 H28.8 V50 H24 Z", "color": AMARILLO_CENTRAL, "espejo": True},
            # Los de los costados: nacen en el hombro, siguen la sisa y el paño azul les entra en punta redonda.
            {"d": "M16.6,6.4 L12.5,8 C10.6,9.6 9.8,10.8 9.6,12.4 C11.6,13 13,14.2 13.7,16.4 C14.5,19.4 14.1,22 14.3,24.6 C14.6,27 15.4,28.4 16.3,29.6 "
                  "C15.6,33 15.4,37 15.8,42 C16.2,45.4 17,48 18,50 H20.6 C20.6,42 20.4,34 19.2,28.6 C17.6,28.2 16.4,27 16.4,25.2 C16.4,23.4 17.6,22 18.8,21.4 C17.6,16.6 16.4,12 16.6,6.4 Z",
             "color": AMARILLO_CENTRAL, "espejo": True},
            # El parche del Monumento a la Bandera.
            {"d": "M18.2,11.6 H21.4 V16.4 H18.2 Z", "color": "#1a1c2c", "borde": AMARILLO_CENTRAL, "grosor": 0.4},
            {"d": "M19.8,12.4 L20.2,14.6 H19.4 Z M18.9,14.8 H20.7 M18.8,15.6 H20.8", "color": AMARILLO_CENTRAL, "borde": AMARILLO_CENTRAL, "grosor": 0.25},
            # El escudo va bordado en un círculo azul con filete.
            disco(44.2, 14.9, 4.1, color="#262d5a", borde="#f3cf52", grosor=0.5),
            # La H de Cablehogar.
            {"d": "M31.2,25.6 L31.9,22.9", "borde": "#6d6a2a", "grosor": 1.3}, {"d": "M33,24 L33.7,21.1", "borde": AMARILLO_CENTRAL, "grosor": 1.3},
            {"d": "M32.3,27.8 L33,25.2", "borde": "#4f69b8", "grosor": 1.3}, {"d": "M34.2,25.6 L34.9,22.9", "borde": "#e0152c", "grosor": 1.3}],
        escudo={"lugar": "izquierda", "x": 44.2, "y": 14.9, "ancho": 6.6},
        textos=[{"t": "CABLE", "color": B, "x": 24.1, "y": 25.5, "tam": 3.6, "ancho": 12.8}, {"t": "OGAR", "color": B, "x": 40.8, "y": 25.5, "tam": 3.6, "ancho": 10.6}],
        short="#262d5a", medias="#262d5a", mediasDetalle=AMARILLO_CENTRAL, arquero=gk("#17171a")),
    "newells-2001": kit(
        "Newell's", "2001", "Titular Mitre roja y negra a mitades con la cinta en los hombros (Diario La Capital)",
        "Foto de la camiseta que mandó Fede y cuadros del partido ante Racing",
        camiseta="#d0242a", corte="raglan", dibujo={"tipo": "mitades", "color": "#17181b"}, mangas="#17181b", costura="#f1ece6", costuraAncho=0.45,
        cuello={"tipo": "redondo", "color": "#17181b", "ribetes": [B], "ribetesEn": [0], "grosor": 0.4, "ancho": 2.3, "hondo": 8.2},
        puños={"color": "#101114"},
        # Manga: la cinta con la palabra, el paño rojo y el negro. Costado: dos vivos finos, negros de un lado y rojos del otro.
        piezas=[{"d": "M25.4,6.4 L23.4,8.3 L14.4,11 L3.9,21.1 L6,23.3 L13.4,15.4 L18.7,13.2 C20.6,10.8 22.6,8.8 26,6.6 Z", "color": "#d0242a", "espejo": True},
                *cinta_mitre("#1d1f24", "#54575e", "#cfcac4")[0],
                {"d": "M14,21.4 C16.6,24 17.4,27 17.3,31 L16.8,49 M14,23.2 C15.8,25.2 16.4,28 16.3,31 L15.8,49", "borde": "#17181b", "grosor": 0.35},
                {"d": "M50,21.4 C47.4,24 46.6,27 46.7,31 L47.2,49 M50,23.2 C48.2,25.2 47.6,28 47.7,31 L48.2,49", "borde": "#d0242a", "grosor": 0.35},
                {"d": "M21,19.9 H32.2 V26.2 H21 Z", "color": "#17181b"}, {"d": "M31.6,22.9 L34,22.3 V23.7 L31.4,24.2 Z", "color": "#3f8fd6"},
                *estrellas(40, 11.7, 5, B, 0.56), *etiqueta_mitre(19.2, 38.6)],
        escudo={"lugar": "izquierda", "x": 40, "y": 15.7, "ancho": 6.6},
        textos=[{"t": "", "d": "mitre-flecha", "color": B, "x": 32, "y": 10.1, "tam": 1, "ancho": 1.9},
                {"t": "Diario", "color": B, "x": 25.5, "y": 21.6, "tam": 1.6, "ancho": 4.2},
                {"t": "LA CAPITAL", "color": B, "y": 25, "tam": 4.6, "ancho": 20.6, "letra": "serif"}, *cinta_mitre("", "", "")[1]],
        short="#161616", medias="#161616", mediasFranjas={"color": B, "n": 1, "desde": 1.2, "alto": 2}),
    "talleres-2001": kit(
        "Talleres", "2001", "Titular Mitre a bastones azules y blancos con mangas azules y bordó (CTI Móvil)",
        "Foto de la camiseta que mandó Fede y cuadros de Talleres en el Apertura 2001",
        camiseta=B, corte="raglan", mangas="#232a5e", mangasLisas=True, puños=B, costura="#e8ecf4", costuraAncho=0.45,
        cuello={"tipo": "redondo", "color": "#232a5e", "ribetes": [B], "ribetesEn": [0], "grosor": 0.45, "ancho": 2.2, "hondo": 8.4},
        piezas=[
            # Tres bastones azules con un hilo al costado y los paños curvos de los lados.
            {"d": "M29.8,5 H34.2 V50 H29.8 Z", "color": "#232a5e"}, {"d": "M21.4,5 H25.6 V50 H21.4 Z", "color": "#232a5e", "espejo": True},
            {"d": "M29.3,8 V50 M34.7,8 V50", "borde": "#9c94a8", "grosor": 0.18}, {"d": "M20.9,8 V50 M26.1,8 V50", "borde": "#9c94a8", "grosor": 0.18, "espejo": True},
            {"d": "M13.6,19.6 C16.4,21.4 17.9,24.6 17.9,29 V50 H13.6 Z", "color": "#232a5e", "espejo": True},
            {"d": "M13.8,20.6 C16,22.4 17.1,25.2 17.1,29 V50", "borde": "#e8ecf4", "grosor": 0.32, "espejo": True},
            # Manga raglán por encima de los bastones: azul, el paño bordó y la cinta.
            {"d": "M26.4,5 L12.5,8 L1.5,18.5 L8,25.5 L14,20.5 Q18,12 26.5,6.2 Z", "color": "#232a5e", "espejo": True},
            {"d": "M25.4,6.4 L23.4,8.3 L14.4,11 L3.9,21.1 L6.2,23.5 L13.6,15.6 L18.1,13.9 C20.2,11 22.6,8.8 26,6.6 Z", "color": "#4d1d30", "espejo": True},
            *cinta_mitre("#2b3569", "#5f6ca3", "#dfe5f2")[0],
            # Los puños blancos quedan arriba de todo y, en la manga derecha del jugador, la banderita a rayas.
            {"d": "M1.5,18.5 L8,25.5 L9.2,24.5 L2.6,17.4 Z", "color": B, "espejo": True},
            {"d": girado([(-1.3, -1.2), (1.3, -1.2), (1.3, 1.2), (-1.3, 1.2)], 8.2, 19.4, -43) + " Z", "color": B},
            {"d": " ".join(girado([(k, -1), (k, 1)], 8.2, 19.4, -43) for k in (-0.85, -0.05, 0.75)), "borde": "#1b2148", "grosor": 0.42},
            # El escudo redondo de esa camiseta.
            disco(40.6, 15.4, 3.3, color="#b03a48", borde="#f3eef0", grosor=0.4), leyenda(40.6, 15.4, 2.75, "#f6e9ea", 20, 0.6, 0.34),
            disco(40.6, 15.4, 2.15, color=B),
            {"d": "M39.2,14 Q40.6,13.2 42,14 V15.8 Q41.8,17 40.6,17.3 Q39.4,17 39.2,15.8 Z", "color": B, "borde": "#232a5e", "grosor": 0.3},
            {"d": "M39.7,14.1 V16.4 M40.6,13.8 V17 M41.5,14.1 V16.4", "borde": "#232a5e", "grosor": 0.45},
            *ovalo_cti(24.6, 22.6), *etiqueta_mitre(20.4, 41.2)],
        escudo=False,
        textos=[{"t": "", "d": "mitre-flecha", "color": B, "x": 32, "y": 10.1, "tam": 1, "ancho": 1.9},
                {"t": "CTi", "color": B, "x": 24.4, "y": 24.3, "tam": 4.7, "ancho": 7.4},
                {"t": "MÓVIL", "color": "#15193a", "x": 37, "y": 24.4, "tam": 4.7, "ancho": 13.6, "contorno": B}, *cinta_mitre("", "", "")[1]],
        short=B, medias=B, mediasDetalle="#1d2350", arquero=GK_TALLERES_2001),
    "belgrano-2001": kit(
        "Belgrano", "2001", "Titular Mitre celeste con la cinta de letras en los hombros (CTI Móvil)",
        "Fotos de una camiseta de juego de esa Mitre (The Vintage Boys Club) y de la estampa de Rodrigo que mandó Fede; cuadros de Belgrano en 2001",
        camiseta="#3fb0e2", ruedo="#15161c",
        cuello={"tipo": "v", "suave": True, "color": "#15161c", "ribetes": [B], "ribetesEn": [0], "grosor": 0.45, "ancho": 1.8, "hondo": 9.6},
        # La cinta oscura con «Mitre» en blanco por el hombro y la manga, la sisa negra, su vivo y el del costado.
        piezas=[{"d": "M24.2,5.2 L12.5,8 L1.5,18.5 L3.7,20.9 L14.2,10.9 L23,8.5 Z", "color": "#2c303c", "espejo": True},
                {"d": "M23,9 L14.4,11.5 L4.1,21.3", "borde": "#15161c", "grosor": 0.4, "espejo": True},
                {"d": "M17.8,12.4 C16,14.6 14.8,17.4 14,20.5 L8,25.5 L5.4,22.7 C9.6,20.4 13.6,15.6 17.8,12.4 Z", "color": "#15161c", "espejo": True},
                {"d": "M25.4,7.6 C22.4,8.8 19.8,10.4 17.8,12.4", "borde": "#15161c", "grosor": 0.45, "espejo": True},
                {"d": "M14.6,21.4 C16.4,29 16.7,40 16.2,49", "borde": "#15161c", "grosor": 1.1, "espejo": True},
                {"d": "M14.6,21.4 C16.4,29 16.7,40 16.2,49", "borde": "#f1d9c2", "grosor": 0.3, "espejo": True}, *etiqueta_mitre(18.4, 44), *ovalo_cti(25, 14.7),
                *puno("#15161c", 0.09)],
        escudo={"fondo": B, "borde": "#5cb0e8", "lugar": "izquierda", "x": 41.6, "y": 19.3, "ancho": 5.8},
        # La estampa: «¡No me olviden!» y la cara de Rodrigo, muerto en 2000, debajo del escudo.
        textos=[{"t": "CTi", "color": B, "x": 24.8, "y": 16.4, "tam": 4.7, "ancho": 7.2},
                {"t": "MÓVIL", "color": "#15161c", "x": 37, "y": 16.3, "tam": 4.7, "ancho": 13, "contorno": B},
                *({"t": "", "d": f"rodrigo-{n}", "huecos": True, "color": c, "x": 31.6, "y": 32.7, "tam": 0.01, "ancho": 21.4}
                  for n, c in (("0", "#17181c"), ("1", "#45464b"), ("2", "#77787c"), ("3", "#adaeb1"), ("4", "#e4e4e2"), ("frase", "#101114"), ("firma", "#101114"))),
                *(t for x, y, g in ((20.3, 8.1, 15), (15.4, 9.6, 17), (10.8, 12.9, 43), (7, 16.5, 43)) for t in dos_lados("Mtr", "#eef3f8", x, y, 2.1, 3.4, g))],
        short="#15161c", shortRibete="#aeb8c6", medias="#15161c",
        mediasFranjas={"color": "#dfe6ee", "n": 2, "desde": 1.6, "alto": 0.6, "paso": 0.8}, arquero=OLAVE_2001),
    "huracan-2001": kit(
        "Huracán", "2001", "Titular Envión blanca con cuello polo rojo y paños rojos al medio y a los costados (Fox Sports)",
        "Foto de la camiseta que mandó Fede y cuadros de Huracán en el Apertura 2001",
        camiseta=B, corte="raglan", costura="#cfcac0", costuraAncho=0.25, puños={"color": B, "ribetes": ["#cfcac0"], "paso": 0.08, "grosor": 0.02},
        cuello={"tipo": "solapa", "abierto": 3.1, "color": "#d32f36", "ribetes": [B], "grosor": 0.7, "hondo": 10.6, "interior": "#e3dfd6"},
        piezas=[
            # El paño del medio con su vivo a cada lado y la V blanca del cuello.
            {"d": "M28.7,8 H35.3 V50 H28.7 Z", "color": "#c1132a"}, {"d": "M27.3,8 V50", "borde": "#c1132a", "grosor": 0.75, "espejo": True},
            {"d": "M27.9,9.6 H36.1 L32.8,15.2 H31.2 Z", "color": B, "borde": "#d9d3c8", "grosor": 0.25},
            # Los paños de los costados, cortados por el blanco y una raya.
            {"d": "M13.8,20.6 L15.9,16.6 Q17.6,21 17.6,29.6 H13.8 Z", "color": "#c1132a", "espejo": True},
            {"d": "M13.8,33.8 H17.8 V35 H13.8 Z", "color": "#c1132a", "espejo": True}, {"d": "M13.8,36 H17.8 L18.2,50 H13.8 Z", "color": "#c1132a", "espejo": True},
            # El vivo del hombro al puño.
            {"d": "M22.6,7 C18.4,7.6 15.4,8.4 13.2,10.2 L2.8,20", "borde": "#c1132a", "grosor": 0.45, "espejo": True},
            # Donde va la publicidad la tela es blanca.
            {"d": "M21.4,19.7 H42.6 V38.2 H21.4 Z", "color": B},
            {"d": "M22.4,26.2 V21.1 Q22.4,19.8 23.7,19.8 H40.3 Q41.6,19.8 41.6,21.1 V26.2 Z", "color": "#1b459b"},
            {"d": "M21.8,33.1 H42.2", "borde": "#16161b", "grosor": 0.75},
            # El óvalo de Envión y el escudo redondo.
            {"d": girado([(4.6 * c, 3 * k) for c, k in VUELTA], 22.9, 15.4, -9) + " Z", "color": B, "borde": "#16161b", "grosor": 0.35},
            disco(41, 15.4, 3.5, color=B, borde="#d3222e", grosor=0.4), leyenda(41, 15.4, 2.75, "#d3222e", 24, 0.65, 0.26),
            *globito(32, 12.5, 1.05), {"d": "M20,40.6 h4.6 v2.4 h-4.6 Z", "color": "#16161b", "borde": "#c9302c", "grosor": 0.35},
            {"d": "M22.6,40.8 h1.9 v2 h-1.9 Z", "color": "#c9302c"}, {"d": "M20.5,42 h1.7", "borde": B, "grosor": 0.4}],
        textos=[{"t": "FOX", "color": B, "y": 25.3, "tam": 6.2, "ancho": 13.8}, {"t": "SPORTS", "color": "#16161b", "y": 31.6, "tam": 5.4, "ancho": 18.6},
                {"t": "PONEMOS TODO", "color": "#16161b", "y": 36.6, "tam": 3.4, "ancho": 20.6},
                {"t": "", "d": "envion-vibora", "color": "#16161b", "x": 23.4, "y": 14, "tam": 0.01, "ancho": 3.6, "giro": -6}],
        escudo={"lugar": "izquierda", "x": 41, "y": 15.4, "ancho": 4.6},
        short=B, shortRibete="#d3222e", medias=B, mediasFranjas={"color": "#d3222e", "n": 1, "desde": 3.2, "alto": 0.8}, arquero=GK_HURACAN_2001),
    "sanlorenzo-2001": kit(
        "San Lorenzo", "2001", "Titular Signia azulgrana a bastones con la cinta de Signia en los hombros (CableVisión)",
        "Foto de la camiseta que mandó Fede y cuadros de San Lorenzo en el Apertura 2001",
        camiseta="#e3142e", mangas="#23279a", mangasLisas=True,
        cuello={"tipo": "redondo", "color": "#1d2070", "ribetes": [B, "#e3142e"], "ribetesEn": [0, 0.17], "grosor": 0.36, "ancho": 2.2, "hondo": 8.7},
        piezas=[
            # Siete bastones con el azul al medio; el paño azul del costado, con su vivo crudo desde la axila.
            {"d": "M29.9,4 H34.1 V51 H29.9 Z", "color": "#23279a"}, {"d": "M21.4,4 H25.7 V51 H21.4 Z", "color": "#23279a", "espejo": True},
            {"d": "M13,20 L14.9,20 C16.5,24 17,28 17,33 L16.6,51 H13 Z", "color": "#23279a", "espejo": True}, {"d": "M14,20.6 C16.4,24 17,28 17,33 L16.6,51", "borde": "#efe2d6", "grosor": 0.42, "espejo": True},
            # Manga: paño azul, paño rojo, el vivo y azul abajo.
            pano_manga([(-0.02, 0.6), (-0.02, 0.9), (1, 0.8), (1, 0.6)], color="#e3142e"),
            pano_manga([(-0.02, 0.9), (1, 0.8)], borde="#efe2d6", grosor=0.42), {"d": "M12.6,8.4 L14,20.6", "borde": "#efe2d6", "grosor": 0.3, "espejo": True},
            # La cinta violeta con los signos de Signia entrelazados en rojo, por el hombro y la manga.
            {"d": "M25.4,4.4 L12.5,7.6 L1.2,18.2 L4,21.1 L14.4,11.2 L23.2,8.6 Z", "color": "#4330b4", "borde": "#e3142e", "grosor": 0.5, "espejo": True},
            {"d": " ".join(f"M{x - .95:.2f},{y:.2f} a.95,.95 0 1,0 1.9,0 a.95,.95 0 1,0 -1.9,0 M{x},{y} v-.9 M{x},{y} l.8,.5 M{x},{y} l-.8,.5"
                           for x, y in ((22.6, 6.8), (20.6, 7.3), (18.6, 7.9), (16.6, 8.5), (14.6, 9), (12.8, 9.9), (11.3, 11.3), (9.8, 12.7), (8.3, 14.1), (6.8, 15.5), (5.3, 16.9))),
             "borde": "#e8213a", "grosor": 0.42, "espejo": True},
            {"d": "M23,9 L14.6,11.6 L4.3,21.5", "borde": "#efe2d6", "grosor": 0.4, "espejo": True},
            *puno("#1d2070", 0.12, "#e3142e", 0.08, 0.5),
            # El signo de Signia: un círculo partido en tres.
            disco(32, 13.8, 1.55, color=B), {"d": "M32,13.9 V15.6 M32,13.9 L30.5,12.7 M32,13.9 L33.5,12.7", "borde": "#23279a", "grosor": 0.5},
            # El escudo de esa camiseta era redondo, sin el borde azulgrana, con la aureola dorada arriba.
            disco(38.2, 19, 2.75, color="#eef0f4", borde="#1d2070", grosor=0.45), disco(38.2, 19, 2.15, borde="#1d2070", grosor=0.3),
            ovalo(38.2, 15, 1.5, 0.45, borde="#c79a3e", grosor=0.34),
            {"d": "M40.2,44.6 h4 v2.4 h-4 Z", "color": "#d9dde4"}, disco(41.4, 45.6, 0.6, color="#23279a"),
            {"d": "M13,48.4 Q32,50.8 51,48.4", "borde": "#ece4d8", "grosor": 0.8}],
        escudo=False, textos=[{"t": "CASLA", "color": "#1d2070", "x": 38.2, "y": 19, "tam": 0.01, "ancho": 3.7},
                {"t": "CableVisión", "color": "#f4f1ee", "y": 29.2, "tam": 4.6, "ancho": 18.6, "gordo": True}],
        short="#2a3a9c", medias="#b8203a", mediasDetalle="#1d2662",
        arquero=SAJA_2001),
    "union-2001": kit(
        "Unión", "2001", "Mitre blanca con tres bastones rojos, línea azul en el pecho y la cinta roja en los hombros (flecha BUS)",
        "Fotos de la camiseta y del auspiciante que mandó Fede y cuadros del partido ante Racing",
        camiseta=B, mangas=B, mangasLisas=True,
        cuello={"tipo": "solapa", "abierto": 2.7, "color": "#f3f1ec", "ribetes": ["#1a2247"], "grosor": 1.5, "hondo": 10.2, "interior": "#dcd8d2"},
        piezas=[
            # Los bastones nacen en la línea azul: filete blanco y un hilo azul de cada lado.
            {"d": "M29.8,14 H34.2 V51 H29.8 Z", "color": "#c81a2e"}, {"d": "M19.4,14 H23.6 V51 H19.4 Z", "color": "#c81a2e", "espejo": True},
            {"d": "M29.3,14 V51 M34.7,14 V51", "borde": "#1a2247", "grosor": 0.22}, {"d": "M18.9,14 V51 M24.1,14 V51", "borde": "#1a2247", "grosor": 0.22, "espejo": True},
            # La cinta roja con malla, su vivo y la línea azul que cruza el pecho y sigue por la manga.
            *cinta_mitre("#cf1d33", "#e98592", "#1a2247")[0],
            {"d": "M32,14.5 H14.2 Q13.2,14.6 12.4,15.3 L4.6,22.6", "borde": "#1a2247", "grosor": 1.15, "espejo": True},
            # El cuello en V que llega hasta la línea.
            {"d": "M29,9.6 H35 L32,14 Z", "color": "#e4e0da"}, {"d": "M29,9.8 L32,14.3 L35,9.8", "borde": "#1a2247", "grosor": 0.95},
            # El auspiciante va sobre un paño blanco inclinado que tapa los bastones.
            {"d": "M20.8,22.2 H45.6 L43.2,31.5 H17.4 Z", "color": B},
            *etiqueta_mitre(19.4, 43.4)],
        textos=[{"t": "", "d": "flecha-2001", "huecos": True, "color": "#33287e", "x": 32.6, "y": 24.4, "tam": 0.01, "ancho": 23},
                {"t": "", "d": "bus-2001", "huecos": True, "color": "#d8303a", "x": 31.2, "y": 29, "tam": 0.01, "ancho": 25}, *cinta_mitre("", "", "", punta=True)[1],
                {"t": "", "d": "mitre-flecha", "color": B, "x": 40.6, "y": 8.5, "tam": 0.01, "ancho": 1.1, "giro": -84}],
        escudo={"lugar": "izquierda", "x": 37.3, "y": 18.5, "ancho": 6.9},
        short=B, medias=B, mediasDetalle="#cc1526", arquero=gk("#3a1a21", short="#141416", medias=B)),
    "colon-2001": kit(
        "Colón", "2001", "Titular Puma mitad roja y mitad negra, con la franja del hombro y los costados al revés (200 VET)",
        "Foto de la camiseta que mandó Fede y cuadros del partido ante Racing: la espalda, mitad y mitad",
        camiseta="#d8121b", dibujo={"tipo": "mitades", "color": "#17171b"},
        cuello={"tipo": "redondo", "color": "#17171b", "ribetes": ["#d8121b", "#d8121b"], "ribetesEn": [0.3, 0.55], "grosor": 0.26, "ancho": 2.4, "hondo": 8.6},
        # La franja que baja del cuello a la axila y el paño curvo del costado: negros en la mitad roja y rojos en la negra.
        piezas=[*({"d": lado(d), "color": color} for lado, color in ((str, "#17171b"), (del_otro_lado, "#d8121b")) for d in (
                    "M24.4,4.6 C18,8 12.6,13.6 9.6,24.6 L14.4,21 C15.4,16 19.6,11.4 27,8.6 Z",
                    "M13,20 L14.2,20.4 C17.6,23.4 18.6,27 18.6,30.6 C18.6,36.6 16.2,41.4 13,45.6 Z")),
                *puno("#17171b", 0.09, espejo=False), {"d": del_otro_lado(puno("", 0.09)[0]["d"]), "color": "#d8121b"},
                # El plaquín blanco, la barra de VET, el escudo ovalado y la etiqueta.
                {"d": "M22.6,18.4 h2 v2.4 h-2 Z", "color": B}, {"d": "M23.4,20.2 L24,19 V20.2", "borde": "#17171b", "grosor": 0.35},
                {"d": "M25.4,29.6 H38.6 V32.4 H25.4 Z", "color": B, "borde": "#17171b", "grosor": 0.3},
                ovalo(41.2, 18.2, 2.5, 3.3, color="#17171b", borde="#c3151e", grosor=0.45), ovalo(41.2, 18.2, 1.75, 2.45, color="#17171b"),
                {"d": "M39.5,17.7 A1.75,2.45 0 0 1 42.9,17.7 Z", "color": "#e9e6e6"}, {"d": "M39.5,17.9 H41.2 V20.6 A1.75,2.45 0 0 1 39.5,17.9 Z", "color": "#d8121b"},
                {"d": "M40.2,16.8 H42.2", "borde": "#17171b", "grosor": 0.35},
                {"d": "M40.4,42.6 h4.8 v2.8 h-4.8 Z", "color": "#17171b", "borde": "#d8121b", "grosor": 0.35}, {"d": "M40.4,42.6 h2.3 v2.8 h-2.3 Z", "color": "#d8121b"}],
        escudo=False,
        textos=[{"t": "", "d": "200-vet", "huecos": True, "color": B, "contorno": "#17171b", "contornoAncho": 0.7, "x": 32, "y": 24.4, "tam": 0.01, "ancho": 12.8},
                {"t": "VET", "color": "#17171b", "x": 35.5, "y": 32, "tam": 2.8, "ancho": 5.4, "gordo": True}],
        short=B, medias="#151515", mediasDetalle="#c5171f", mediasFranjas={"color": B, "n": 2, "desde": 13.4, "alto": 0.7, "paso": 0.8},
        arquero=gk("#12151f", cuello={"tipo": "redondo", "color": "#12151f", "ribetes": [B]}, corte="raglan",
                   mangas="#2850b8", mangasLisas=True, costura=B, marca=m("puma", B, x=32, y=15.4),
                   textos=[{"t": "200", "color": B, "y": 31, "tam": 6.8, "ancho": 12.5, "gordo": True}])),
    "estudiantes-2001": kit(
        "Estudiantes", "2001", "Titular Mitre a bastones rojos y blancos con la cinta de letras en las mangas (Parmalat)",
        "Foto de la camiseta que mandó Fede y cuadros del partido ante Racing",
        camiseta=B, corte="raglan", mangas=B, mangasLisas=True, costura="#15161c", costuraAncho=0.38,
        dibujo={"tipo": "bastones", "repetir": 1, "franjas": [["#dd1420", 0.75], [B, 1], ["#dd1420", 1.1], [B, 0.95], ["#dd1420", 1.1],
                [B, 0.95], ["#dd1420", 1.1], [B, 1]]},
        cuello={"tipo": "redondo", "color": "#d01420", "ribetes": [B, "#a80d18"], "ribetesEn": [0, 0.96], "grosor": 0.42, "ancho": 2},
        # Manga: la cinta roja con «Mitre», un paño blanco y otro rojo; en el costado, dos hilos blancos desde la axila.
        piezas=[{"d": "M4.6,23.8 L13.2,15.7 Q14.6,14.7 17.2,15 Q15.2,17.6 14,20.7 L7.8,26 Z", "color": "#dd1420", "espejo": True},
                *cinta_mitre("#d01420", "#a30c17", "#c5121d")[0],
                {"d": "M14.4,22 C16,28 16.1,38 15.8,50 M15.3,21.4 C17,28 17.1,38 16.8,50", "borde": B, "grosor": 0.28, "espejo": True},
                *puno("#15161c", 0.07), *flor(32, 23.6, 5, "#15161c", B), *ESCUDO_EDLP_2001,
                {"d": "M13,48.5 Q32,50.9 51,48.5", "borde": "#15161c", "grosor": 0.9}],
        escudo=False,
        textos=[{"t": "parmalat", "color": "#15161c", "y": 33.8, "tam": 5.8, "ancho": 22.6, "gordo": True, "contorno": B, "contornoAncho": 1.1},
                {"t": "", "d": "mitre-flecha", "color": B, "x": 32.6, "y": 9.6, "tam": 0.01, "ancho": 1.7, "giro": -20}, *cinta_mitre("", "", "", punta=True)[1]],
        short="#141420", medias="#141420",
        arquero=gk("#131315", short="#131315", medias=B, corte="raglan", costura="#6f745c", piezas=[*flor(32, 24.2, 5.2, B), *ESCUDO_EDLP_2001], escudo=False,
                   marca=m("texto", B, "Mitre", x=21.6, y=16.6, tam=1.05),
                   textos=[{"t": "parmalat", "color": B, "y": 34, "tam": 5.6, "ancho": 22, "gordo": True}])),
    "boca-2001": kit(
        "Boca Juniors", "2001", "Titular Nike azul con franja amarilla ancha y costados azul noche (Quilmes)",
        "Foto de la camiseta que mandó Fede y cuadros de Boca en el Apertura 2001 (ante Racing y Belgrano)",
        camiseta="#1d4bb8", dibujo={"tipo": "franja", "color": "#f2c81e", "desde": 38, "hasta": 62},
        cuello={"tipo": "v", "suave": True, "color": "#1d4bb8", "hondo": 9, "ancho": 1.7, "ribetes": ["#f2c81e"], "ribetesEn": [0.08], "grosor": 0.5},
        puños={"color": "#1d4bb8", "ribetes": ["#f2c81e"], "grosor": 0.06},
        # El panel azul noche del costado, con el vivo amarillo que baja derecho desde la axila y se une con el del ruedo.
        piezas=[{"d": "M13.6,20.4 L14.4,20.4 C17.2,21.2 18.5,23 18.5,26 L17.9,51 H12 V24 Z", "color": "#121a47", "espejo": True},
                {"d": "M14.3,20.5 C17.2,21.2 18.5,23 18.5,26 L17.9,51", "borde": "#f2c81e", "grosor": 0.6, "espejo": True},
                {"d": "M17.9,48.3 Q32,49.9 46.1,48.3", "borde": "#f2c81e", "grosor": 0.8}],
        escudo={"y": 14.7, "ancho": 7.6},
        textos=[{"t": "", "d": "quilmes-2001", "huecos": True, "color": "#1f50bd", "x": 32, "y": 27.1, "tam": 0.01, "ancho": 16.8, "giro": 5}],
        short="#1c49ae", shortRibete="#e9d98a", shortTiras=1, shortRuedo="#1c49ae", medias="#1c49ae", mediasDetalle="#f4c51d",
        # El de Córdoba, de cerca ante Banfield (fecha 16): naranja arriba y amarillo abajo, con Quilmes.
        arquero=gk("#d9562c", cuello={"tipo": "redondo", "color": "#191b24", "ancho": 3.2}, short="#191b24", medias="#191b24", mangas="#d9562c", mangasLisas=True,
                   piezas=[{"d": "M13.6,27.4 Q32,29 50.4,27.4 V52 H13.6 Z", "color": "#eec04a"}, {"d": "M14,24.2 C20,26 26,23 32,22.8 C38,23 44,26 50,24.2", "borde": "#f0a583", "grosor": 0.35}, *puno("#191b24", 0.12)],
                   marca=m("nike", "#23252e", x=32, y=14, tam=0.55), escudo={"lugar": "centro", "y": 19.2, "ancho": 5, "gris": 0.9},
                   textos=[{"t": "", "d": "quilmes-2001", "huecos": True, "color": "#1b1d26", "x": 32, "y": 36, "tam": 0.01, "ancho": 18, "giro": 9}])),
    "gimnasialp-2001": kit(
        "Gimnasia", "2001", "Titular Puma blanca con la franja azul y el vivo del cuello a la axila (Fideos Manera)",
        "Foto de la camiseta que mandó Fede y cuadros del partido ante Racing",
        camiseta=B, dibujo={"tipo": "franja", "color": "#232a5a", "desde": 40, "hasta": 64}, corte="raglan", costura="#232a5a", costuraAncho=0.55,
        cuello={"tipo": "redondo", "color": "#f4f4f2", "ribetes": ["#232a5a", "#232a5a"], "ribetesEn": [0.08, 0.42], "grosor": 0.42, "ancho": 2.1, "hondo": 8.8},
        piezas=[{"d": "M13,22 L14.2,22.4 C16.8,24 16.8,28 16.4,31 C16,36 15,42 13,46 Z", "color": "#3a4272", "espejo": True},
                *puno("#232a5a", 0.13),
                # El recuadro de Manera: doble filete con el medio redondeado.
                {"d": "M21.2,24.2 H26 C27.8,24.2 28.4,23.2 32,23.2 C35.6,23.2 36.2,24.2 38,24.2 H42.8 V31.6 H38 C36.2,31.6 35.6,32.6 32,32.6 "
                      "C28.4,32.6 27.8,31.6 26,31.6 H21.2 Z", "borde": "#717eac", "grosor": 0.6},
                {"d": "M22.1,25.1 H26.4 C28,25.1 28.6,24.1 32,24.1 C35.4,24.1 36,25.1 37.6,25.1 H41.9 V30.7 H37.6 C36,30.7 35.4,31.7 32,31.7 "
                      "C28.6,31.7 28,30.7 26.4,30.7 H22.1 Z", "borde": "#717eac", "grosor": 0.22},
                # El escudo bordado en un óvalo de soga, el parche de la manga y la etiqueta.
                ovalo(39.6, 16.4, 2.7, 3.4, color="#eceeea", borde="#3a4272", grosor=0.35),
                {**pano_manga([(0.64, 0.1), (0.64, 0.3), (0.5, 0.3), (0.5, 0.1)], color="#3a4272"), "espejo": False},
                {"d": "M17.6,41.4 h2.4 v2.4 h-2.4 Z", "color": "#b9c2d2"}, {"d": "M20,41.4 h2.4 v2.4 h-2.4 Z", "color": "#232a5a"}],
        escudo={"lugar": "izquierda", "x": 39.6, "y": 16.4, "ancho": 6.1},
        textos=[{"t": "", "d": "cuello-frente", "color": "#f4f4f2", "x": 32, "y": 9.75, "tam": 0.01, "ancho": 5},
                {"t": "FIDEOS", "color": "#232a5a", "x": 32, "y": 21.6, "tam": 2, "ancho": 9.6},
                {"t": "manera", "color": "#7c89b6", "y": 29.6, "tam": 4.6, "ancho": 17.8, "gordo": True}],
        short="#1e2658", shortRibete=B, medias=B, mediasDetalle="#1e2658", mediasFranjas={"color": "#1e2658", "n": 1, "desde": 8, "alto": 1.3}, arquero=GK_GIMNASIA_2001),
    "nuevachicago-2001": kit(
        "Nueva Chicago", "2001", "Titular Penalty negra con tres bastones verdes debajo del pecho y la cinta verde en los hombros (Penalty)",
        "Foto de la camiseta que mandó Fede y cuadros de Chicago en el Apertura 2001 (ante Racing y Huracán)",
        camiseta="#1e1e26", cuello={"tipo": "solapa", "color": "#15151b", "hondo": 11, "ribetes": ["#8fa63a"], "grosor": 0.3, "interior": "#3b3a42"},
        piezas=[
            # Los tres bastones nacen en la línea del pecho, que sigue por la manga; a los costados, un vivo hasta el ruedo.
            {"d": "M29.8,18.4 H34.2 V51 H29.8 Z", "color": "#17803f"}, {"d": "M21.4,18.5 H25.8 V51 H21.4 Z", "color": "#17803f", "espejo": True},
            {"d": "M32,18.4 C26,18.4 19,18.7 13.8,19.5 L5.6,24.2", "borde": "#12845a", "grosor": 0.5, "espejo": True},
            {"d": "M17.8,18.9 C18.2,28 18,40 17.4,50", "borde": "#12845a", "grosor": 0.4, "espejo": True},
            # La cinta verde del hombro y la manga, con el sol del auspiciante.
            {"d": "M25.4,4.4 L12.5,7.6 L1.2,18.2 L4.2,21.4 L14.6,11.4 L23.4,8.8 Z", "color": "#0c7a55", "espejo": True},
            disco(9, 12.9, 1.35, color="#f0a51e"), disco(55, 12.9, 1.35, color="#f0a51e"), disco(9, 12.9, 0.5, color="#1e1e26"), disco(55, 12.9, 0.5, color="#1e1e26"),
            # La cuña roja de Penalty, el escudo (banda blanca y dos bastones) con sus estrellas y la etiqueta.
            {"d": "M20.6,14.8 L25.6,13 L24.6,15.9 Z", "color": "#d93a2c"},
            {"d": "M39.28,12.14 H47.12 L47.93,14.44 H38.48 Z", "color": B},
            {"d": "M40.09,14.71 H42.39 V18.1 L40.09,16.9 Z", "color": "#12946a"}, {"d": "M44.01,14.71 H46.3 V16.9 L44.01,18.1 Z", "color": "#12946a"},
            *estrellas(43.2, 9.95, 2, "#d8c48a", 1.4), {"d": "M21.4,42.8 h4.4 v2.6 h-4.4 Z", "color": "#33343c"}, {"d": "M22.3,44.5 h2.6 M23.4,43.6 L25,43.2", "borde": "#c9ccd2", "grosor": 0.35}],
        escudo=False,
        textos=[{"t": "PENALTY", "color": B, "x": 31.4, "y": 16.1, "tam": 1.4, "ancho": 6.6},
                {"t": "", "d": "penalty-2001", "huecos": True, "color": B, "contorno": "#111116", "contornoAncho": 0.9, "x": 32, "y": 24, "tam": 0.01, "ancho": 20.4},
                {"t": "C.A.N.CH.", "color": "#1e1e26", "x": 43.2, "y": 13.36, "tam": 0.01, "ancho": 7},
                *dos_lados("PENALTY", B, 13.3, 9.9, 0.01, 2.6, -46), *dos_lados("YBK", "#f0a51e", 7.3, 16.4, 0.01, 3.4, -46), *dos_lados("creativa", "#f0a51e", 5.9, 18.1, 0.01, 3.6, -46)],
        short="#121613", medias="#121613", mediasDetalle="#1b6e3e",
        arquero=gk("#151515", piezas=[{"d": "M14,20.5 L18.4,24 V50 H13 Z", "color": "#4a4d52", "trama": "#8d9197", "espejo": True},
                                      {"d": "M12.5,8 L1.5,18.5 L4.2,21.4 L14,12 Z", "color": "#4a4d52", "trama": "#8d9197", "espejo": True}],
                   marca=m("texto", B, "penalty", tam=0.85, y=Y_PECHO))),
    "chacarita-2001": kit(
        "Chacarita", "2001", "Titular Mitre roja con el bastón negro al medio, filetes blancos y el óvalo de SKY",
        "Foto de la camiseta que mandó Fede y cuadros del partido ante Racing",
        camiseta="#c8172a", mangas="#c8172a", mangasLisas=True,
        cuello={"tipo": "v", "color": "#f0ede4", "ribetes": ["#c8172a"], "ribetesEn": [0], "grosor": 0.42, "ancho": 2.4, "hondo": 8},
        piezas=[
            {"d": "M25.8,4 H38.2 V51 H25.8 Z", "color": "#19181a", "borde": "#f0ede4", "grosor": 0.9},
            # El paño negro que baja del hombro al costado, con su filete.
            {"d": "M18.4,3 C17.4,9 15.8,14 15.9,20 C16,26 16.8,36 16.4,51 H12 V20.4 L12.4,18.4 L11,12 L12.5,7 Z", "color": "#19181a", "espejo": True},
            {"d": "M18.4,5 C17.4,9 15.8,14 15.9,20 C16,26 16.8,36 16.4,51", "borde": "#f0ede4", "grosor": 0.8, "espejo": True},
            # Hombro y manga: la cinta negra de Mitre con su filete.
            {"d": "M25,4.4 L12.5,7.6 L1.2,18.2 L3.2,20.4 L13.6,10.6 L22.8,7.8 Z", "color": "#19181a", "espejo": True},
            {"d": "M22.8,7.8 L13.6,10.6 L3.2,20.4", "borde": "#f0ede4", "grosor": 0.32, "espejo": True},
            pano_manga([(0.3, 0.09), (0.5, 0.09)], borde="#c8172a", grosor=0.7), *puno("#19181a", 0.1),
            # Etiqueta de Mitre a un lado y el escudito redondo al otro.
            {"d": girado([(-2.3, -1), (2.3, -1), (2.3, 1), (-2.3, 1)], 20.6, 42.6, 6) + " Z", "color": "#dfe1e4"},
            {"d": girado([(0.9, -1), (2.3, -1), (2.3, 1), (0.9, 1)], 20.6, 42.6, 6) + " Z", "color": "#2a56a4"},
            {"d": girado([(-2.3, -1), (-1.3, -1), (-1.3, 1), (-2.3, 1)], 20.6, 42.6, 6) + " Z", "color": "#19181a"},
            disco(43, 42.8, 1, color="#f0ede4", borde="#19181a", grosor=0.3), disco(43, 42.8, 0.45, borde="#c8172a", grosor=0.25),
            # La cinta curva de «Televisión satelital».
            {"d": "M21.2,36.5 C25,37.7 39,37.7 42.8,36.5 L43.3,38.9 C39,40.4 25,40.4 20.7,38.9 Z", "color": "#19181a"}],
        escudo={"lugar": "centro", "y": 17.9, "ancho": 10},
        # La estrella de la foto es gris (la del PNG, dorada): va encima.
        textos=[{"t": "", "d": "estrella", "color": "#d9d8d4", "contorno": "#19181a", "contornoAncho": 0.35, "x": 32, "y": 14.55, "tam": 0.01, "ancho": 1.7},
                {"t": "", "d": "mitre-flecha", "color": "#19181a", "x": 37, "y": 7.4, "tam": 0.01, "ancho": 1.8, "giro": -60},
                {"t": "", "d": "sky-2001-ovalo", "color": "#19181a", "x": 32, "y": 29, "tam": 0.01, "ancho": 19, "contorno": "#19181a", "contornoAncho": 0.8},
                {"t": "", "d": "sky-2001-ovalo", "color": "#19181a", "x": 32, "y": 29, "tam": 0.01, "ancho": 18, "contorno": "#f0a024", "contornoAncho": 0.75},
                {"t": "", "d": "sky-2001-ovalo", "color": "#19181a", "x": 32, "y": 29, "tam": 0.01, "ancho": 18},
                {"t": "", "d": "sky-2001-naranja", "huecos": True, "color": "#f5a11f", "x": 32.4, "y": 28.3, "tam": 0.01, "ancho": 16.4},
                {"t": "", "d": "sky-2001-blanco", "huecos": True, "color": "#efece4", "x": 32.4, "y": 28.3, "tam": 0.01, "ancho": 16.4},
                {"t": "TELEVISION", "color": "#f5a11f", "x": 26.7, "y": 38.4, "tam": 0.01, "ancho": 9.8, "giro": 3},
                {"t": "SATELITAL", "color": "#f5a11f", "x": 37.6, "y": 38.4, "tam": 0.01, "ancho": 9, "giro": -3}],
        short="#151515", medias="#151515", mediasDetalle="#c1141f", arquero=GK_CHACARITA_2001),
    "river-2001": kit(
        "River Plate", "2001", "Titular Adidas con la banda y las tres tiras rojas, cuello polo negro (Quilmes)",
        "Foto de la camiseta que mandó Fede y cuadros de River en el Apertura 2001 (ante Racing, Unión, Boca y Central)",
        camiseta=B, dibujo={"tipo": "bandaR", "color": "#d61f2c", "ancho": 8.2, "pendiente": 1.12, "centro": 31.8},
        corte="raglan", mangas=B, mangasLisas=True, costura="#17171b", costuraAncho=0.5, tiras={"color": "#e5352f", "n": 3, "hasta": "hombro"},
        cuello={"tipo": "solapa", "abierto": 3, "color": "#17171b", "ribetes": ["#d61f2c"], "grosor": 0.32, "hondo": 10.4, "interior": "#dfdcdd"},
        piezas=[{"d": "M14.5,20.7 Q18.5,12.5 27,6.7", "borde": "#d61f2c", "grosor": 0.3, "espejo": True}, *puno("#17171b", 0.1),
                # La V negra debajo del cuello, con su vivo rojo.
                {"d": "M28.9,9.8 H35.1 L32,13 Z", "color": "#dfdcdd"}, {"d": "M28.6,10 L32,13.6 L35.4,10", "borde": "#17171b", "grosor": 1.4},
                {"d": "M29.5,9.8 L32,12.5 L34.5,9.8", "borde": "#d61f2c", "grosor": 0.3},
                {"d": "M17.4,42.2 h6.8 a.5,.5 0 0 1 .5,.5 v1.3 a.5,.5 0 0 1 -.5,.5 h-6.8 a.5,.5 0 0 1 -.5,-.5 v-1.3 a.5,.5 0 0 1 .5,-.5 Z", "color": "#a01e2a", "borde": "#dc4450", "grosor": 0.35},
                {"d": "M17.8,43.4 h1 M19.6,43.1 h3 M19.6,43.8 h3", "borde": "#efd9db", "grosor": 0.28}, {"d": "M13,48.7 Q32,51 51,48.7", "borde": "#17171b", "grosor": 0.8}],
        escudo={"lugar": "izquierda", "x": 40.4, "y": 17.7, "ancho": 8.2},
        textos=[{"t": "", "d": "adidas-palabra", "color": "#17171b", "x": 23.2, "y": 19.7, "tam": 0.01, "ancho": 4.8},
                {"t": "", "d": "quilmes-2001", "huecos": True, "color": "#17181d", "contorno": B, "contornoAncho": 0.9, "x": 32, "y": 28.4, "tam": 0.01, "ancho": 19.6}],
        short="#141414", shortRibete=B, shortTiras=3, medias=B, mediasDetalle="#141414",
        arquero=gk("#16171c", corte="raglan", tiras={"color": "#a4a8af", "n": 3, "hasta": "cuello"},
                   textos=[{"t": "Quilmes", "color": B, "y": 31, "tam": 5.4, "ancho": 19, "estilo": "italic"}])),
    "banfield-2001": kit(
        "Banfield", "2001", "Titular Nanque blanca con la banda verde, cuello polo y puños verdes (CartaSur)",
        "Foto de la camiseta que mandó Fede y cuadros del partido ante Racing",
        camiseta="#f8f6f1", dibujo={"tipo": "bandaR", "color": "#1c9a45", "ancho": 6.4, "pendiente": 0.72, "centro": 32}, mangas="#f8f6f1", mangasLisas=True,
        cuello={"tipo": "polo", "color": "#14803a", "ribetes": [B], "grosor": 0.45, "hondo": 10.8, "tapeta": "#f8f6f1", "botones": "#c9c5ba", "interior": "#dcd8cd"},
        piezas=[*puno("#14803a", 0.13, B, 0.45, 0.4),
                {"d": "M12.5,8 L14,20.5", "borde": "#d9d5c9", "grosor": 0.3, "espejo": True},
                # El escudo bordado, sin estrellas, con el filete dorado.
                {"d": "M37.8,14.3 H43.2 V18.4 C43.2,20.3 41.9,21.4 40.5,22.1 C39.1,21.4 37.8,20.3 37.8,18.4 Z", "color": B, "borde": "#c9b04a", "grosor": 0.45},
                {"d": "M38.1,14.6 H39 V20.7 L38.1,19.3 Z M40.05,14.6 H40.95 V21.7 L40.5,21.9 L40.05,21.7 Z M42,14.6 H42.9 V19.3 L42,20.7 Z", "color": "#1c9a62"},
                # CartaSur: paño azul apenas torcido, con la raya roja y la blanca adentro.
                {"d": girado([(-10.8, -4), (10.8, -4), (10.8, 4), (-10.8, 4)], 31.6, 28.4, 3) + " Z", "color": "#1c4c9f"},
                {"d": girado([(-10.2, 1.9), (10.2, 1.9)], 31.6, 28.4, 3), "borde": "#dc3329", "grosor": 0.62}, {"d": girado([(-10.2, 2.85), (10.2, 2.85)], 31.6, 28.4, 3), "borde": B, "grosor": 0.7}],
        escudo=False,
        textos=[{"t": "", "d": "nanque-ojo", "huecos": True, "color": "#17181b", "x": 23.4, "y": 16.2, "tam": 0.01, "ancho": 3.4},
                {"t": "nanque", "color": "#17181b", "x": 23.4, "y": 18.2, "tam": 0.01, "ancho": 5},
                {"t": "", "d": "cartasur-2001", "huecos": True, "color": B, "x": 31.7, "y": 27.1, "tam": 0.01, "ancho": 19.6, "giro": 3}],
        short=B, medias=B, mediasDetalle="#1a9048", arquero=LAUCHA_2001),
    "lanus-2001": kit(
        "Lanús", "2001", "Titular Le Coq Sportif granate con cuello blanco y la línea blanca del pecho a las mangas (Royal)",
        "Foto de la camiseta que mandó Fede y cuadros del partido ante Racing",
        camiseta="#6a1c31", cuello={"tipo": "solapa", "abierto": 3.2, "color": "#f3f1ee", "grosor": 0.5, "hondo": 9.6, "interior": "#3d0d1a"},
        piezas=[
            {"d": "M13,20 L14.4,21 C15.8,28 15.6,38 14.6,46 L13,50 Z", "color": "#ece8e6", "espejo": True},
            # La línea del pecho, que dobla en el hombro y baja por la manga, y las dos tiras que la unen con el cuello.
            {"d": "M32,13.4 C26,13.4 19.6,13.6 15,14.8 C13,15.4 12,16.6 11,17.8 L6,23.2", "borde": "#f3f1ee", "grosor": 1.15, "espejo": True},
            {"d": "M28.8,8.6 H35.2 L32,12.2 Z", "color": "#3d0d1a"}, {"d": "M27.6,9.4 L30.7,11.8 V13.2", "borde": "#f3f1ee", "grosor": 1.05, "espejo": True},
            *puno("#f3f1ee", 0.08),
            # El escudo, solo la línea blanca sobre el granate.
            disco(41.6, 18.2, 2.9, borde="#f3f1ee", grosor=0.42), disco(41.6, 18.2, 2.2, borde="#f3f1ee", grosor=0.38),
            {"d": "M40.7,16.7 V19.9 M41.6,16.2 V20.2 M40,17.4 H43 C43.4,17.9 43,18.4 42.4,18.4 H40.2 M42.4,18.4 C43.4,18.6 43.4,19.6 42.4,19.6 H40.3", "borde": "#f3f1ee", "grosor": 0.4},
            {"d": "M16.4,42.4 h2.7 v3.4 h-2.7 Z", "color": "#1d1c22", "borde": "#8c8a92", "grosor": 0.25}, {"d": "M17.2,43.2 h1.2 v1.2 h-1.2 Z", "color": "#d6402c"},
            {"d": "M17,45.1 h1.6", "borde": "#c9ccd2", "grosor": 0.3}],
        escudo=False,
        textos=[{"t": "", "d": "lecoq-2001", "huecos": True, "color": "#f3f1ee", "x": 22.2, "y": 17.5, "tam": 0.01, "ancho": 4.9},
                {"t": "le coq sportif", "color": "#f3f1ee", "x": 22.2, "y": 20.8, "tam": 0.01, "ancho": 5.2},
                {"t": "", "d": "royal-2001", "huecos": True, "color": "#e6e0e0", "x": 32, "y": 31.6, "tam": 0.01, "ancho": 18.6}],
        short=B, medias="#22202c", mediasDetalle="#611229", arquero=LANUS_GK_2001),
    "velez-2001": kit(
        "Vélez", "2001", "Fila azul con la V blanca, un vivo verde y otro rojo en los hombros y el parche argentino, pantalón blanco",
        "Foto de la camiseta que mandó Fede y cuadros de la final ante Racing",
        camiseta="#1d3890", cuello={"tipo": "redondo", "color": "#2a4ea8", "ribetes": ["#203f98"], "ribetesEn": [0.9], "grosor": 0.3, "ancho": 2.1, "hondo": 8.5},
        piezas=[
            # El costado de red más oscuro, la V y el vivo del hombro: verde de un lado y rojo del otro.
            {"d": "M13,20 L14.4,20.4 C18,23 19.4,27 19.4,32 V51 H13 Z", "color": "#15286b", "trama": "#213c86", "espejo": True},
            {"d": "M19.4,12.2 L32,21.2 L44.6,12.2 L46.8,15.6 L32,26.4 L17.2,15.6 Z", "color": "#f7f8fa"},
            {"d": "M14,20.5 Q18,12 26.5,6.2", "borde": "#1f9a62", "grosor": 0.5}, {"d": "M50,20.5 Q46,12 37.5,6.2", "borde": "#d32a4a", "grosor": 0.5},
            # Las seis barras blancas de cada costado.
            *({"d": f"M13.4,{y} H15.5", "borde": "#f7f8fa", "grosor": 1.35, "espejo": True} for y in (28.2, 30.9, 33.6, 36.3, 39, 41.2)),
            # El escudo de esa camiseta, el castillo gris con la V y la S, y la estrella dorada.
            {"d": "M29.2,13.5 L29.9,14 H30.6 V13.4 H31.5 V14 H32.5 V13.4 H33.4 V14 H34.1 L34.8,13.5 V16.4 C34.8,18.4 33.6,19.8 32,20.4 C30.4,19.8 29.2,18.4 29.2,16.4 Z", "color": "#dfe2e6"},
            {"d": "M30.2,14.8 H33.8", "borde": "#8f96a8", "grosor": 0.2}, {"d": "M30.4,15.4 Q32,14.8 33.6,15.4 C33.8,17.4 33.2,18.8 32,19.5 C30.8,18.8 30.2,17.4 30.4,15.4 Z", "borde": "#2b3a6a", "grosor": 0.24},
            {"d": "M30.5,15.5 L32,18.6 L33.5,15.5 L32.7,15.9 L32,17.2 L31.3,15.9 Z", "color": "#1b2f73"}, *estrellas(32, 11.9, 1, "#e8c04e", 1.05),
            # El parche con la bandera.
            {"d": "M39.9,14.9 H42.9 Q43.4,14.9 43.4,15.4 V17.2 Q43.4,17.7 42.9,17.7 H39.9 Q39.4,17.7 39.4,17.2 V15.4 Q39.4,14.9 39.9,14.9 Z", "color": "#79b4e2"}, {"d": "M39.4,15.85 H43.4 V16.75 H39.4 Z", "color": B},
            {"d": "M39.9,14.9 H42.9 Q43.4,14.9 43.4,15.4 V17.2 Q43.4,17.7 42.9,17.7 H39.9 Q39.4,17.7 39.4,17.2 V15.4 Q39.4,14.9 39.9,14.9 Z", "borde": "#14204f", "grosor": 0.32},
            {"d": "M23.4,41 h6 v3 h-6 Z", "color": "#f7f8fa"}, {"d": "M24.2,42.6 a.5,.7 0 1,0 1,0 a.5,.7 0 1,0 -1,0 Z", "color": "#2b2f45"}, {"d": "M25.8,41.9 h2.8", "borde": "#8a90a6", "grosor": 0.25}],
        escudo=False, textos=[{"t": "", "d": "fila", "color": "#14204f", "x": 27.2, "y": 43.1, "tam": 0.01, "ancho": 3}],
        short=B, medias=B, mediasDetalle="#1d409f",
        arquero=gk("#1b2350", corte="raglan", mangas="#8f97a8", mangasLisas=True,
                   dibujo={"tipo": "v", "color": "#c9ced8"}, short="#1b2350", marca=m("texto", "#1b2350", "FILA", x=25, tam=0.8))),
}

# (racing, rival) de cada fecha
POR_PARTIDO_2001 = {
    "rc2001-f01": ("racing-2001-titular", "argentinosjuniors-2001"),
    "rc2001-f02": ("racing-2001-titular", "independiente-2001"),
    "rc2001-f03": ("racing-2001-titular", "rosariocentral-2001"),
    "rc2001-f04": ("racing-2001-titular", "newells-2001"),
    "rc2001-f05": ("racing-2001-celeste", "talleres-2001"),
    "rc2001-f06": ("racing-2001-oscura", "belgrano-2001"),
    "rc2001-f07": ("racing-2001-celeste", "huracan-2001"),
    "rc2001-f08": ("racing-2001-celeste", "sanlorenzo-2001"),
    "rc2001-f09": ("racing-2001-celeste", "union-2001"),
    "rc2001-f10": ("racing-2001-celeste", "colon-2001"),
    "rc2001-f11": ("racing-2001-celeste", "estudiantes-2001"),
    "rc2001-f15": ("racing-2001-celeste", "boca-2001"),
    "rc2001-f12": ("racing-2001-oscura", "gimnasialp-2001"),
    "rc2001-f13": ("racing-2001-celeste", "nuevachicago-2001"),
    "rc2001-f14": ("racing-2001-celeste", "chacarita-2001"),
    "rc2001-f16": ("racing-2001-celeste", "river-2001"),
    "rc2001-f17": ("racing-2001-celeste", "banfield-2001"),
    "rc2001-f18": ("racing-2001-celeste", "lanus-2001"),
    "rc2001-f19": ("racing-2001-celeste", "velez-2001"),
}
# Camisetas armadas con fotos de otro partido de la misma temporada o que se vieron a medias. Hoy ninguna.
SIN_VER_2001 = set()
ARQUEROS.update({
    ("rc2001-f07", "racingclub"): GK_NEGRO,
    ("rc2001-f11", "racingclub"): GK_AZUL,
})


# Fabricante de cada camiseta: visto en los cuadros o listado en las fuentes de la temporada. Sin dato confirmado
# (Rafaela 2014) no se dibuja ninguno. Van en sus `piezas` y `textos` el de Central 2014 (Olympikus) y, en 2001, los de
# Banfield (Nanque), Lanús (Le Coq Sportif) y Nueva Chicago (Penalty).
MARCAS = {
    "racing-2014-titular": m("topper", "#1c2340", d="topper-2014", x=21.8, y=17, tam=0.94),
    "racing-2014-suplente": m("topper", B, d="topper-2014", x=21.8, y=17, tam=0.94),
    "racing-2014-suplente-1967": m("topper", B, d="topper-2014", x=21.8, y=17, tam=0.94),
    "racing-2014-negra": m("topper", "#cfe3f0", d="topper-2014", x=21.8, y=17, tam=0.86),
    "sanlorenzo-2014": m("lotto-etiqueta", "#8e1023", y=16.4, tam=0.8, mangas=True, mangasFondo="#d0142c", colorMangas=B),
    "tigre-2014": m("kappa", B, mangas=True, pecho=False, mangasEn=[9.5, 15.3, 0.86]),
    "arsenal-2014": m("lotto-etiqueta", "#15161c", x=25, y=17, tam=0.68, mangas=True, mangasFondo="#c8142f", colorMangas=B, mangasEn=[9.7, 15.9, 0.62]),
    "independiente-2014": m("puma", B, tam=0.8, mangas=True, mangasEn=[7.4, 17.4, 0.5]),
    "newells-2014": m("topper", B, d="topper-2014", x=22.4, y=17.2, tam=0.8),
    "boca-1415-titular": m("nike", "#f4c51d"),
    "estudiantes-2014": m("adidas", B, x=32, y=15.6, tam=0.7),
    "velez-2014": m("topper", B, d="topper-2014", x=22.2, y=20.6, tam=0.82),
    "belgrano-2014": m("lotto-etiqueta", "#15161c", x=23, y=16.6, tam=0.8, mangas=True, mangasFondo="#17181c", colorMangas=B, mangasEn=[8.7, 16.4, 0.62]),
    "olimpo-2014": m("kappa", "#17171a", mangas=True, pecho=False, mangasEn=[12.3, 13, 0.7]),
    "quilmes-2014": m("lotto-etiqueta", "#1c2f3d", tam=0.86, mangas=True, mangasFondo="#d0142c", colorMangas=B, mangasEn=[6.7, 15.8, 0.42]),
    "river-1415-titular": m("adidas", "#e3101f"),
    "godoycruz-2014": m("lotto-etiqueta", "#c8402c", tam=0.82, mangas=True, mangasFondo="#d0142c", colorMangas=B),
    "argentinosjuniors-2001": m("texto", "#d3141f", "envión", x=22.1, y=17.4, tam=0.9),
    "independiente-2001": m("texto", B, "TOPPER", x=21.6, y=18.2, tam=0.95, mangas=True, tipoMangas="topper-simbolo"),
    "independiente-2001-estrellas": m("texto", B, "TOPPER", x=32, y=14.6, tam=0.88, mangas=True, tipoMangas="topper-simbolo"),
    "rosariocentral-2001": m("puma", B, x=32, y=14.7, tam=1.12, contorno="#15161c"),
    "newells-2001": m("texto", "#141518", "Mitre", x=24.6, y=16, tam=0.72),
    "belgrano-2001": m("texto", "#15161c", "Mtr", x=22, y=20.2, tam=0.62),
    "huracan-2001": m("texto", "#16161b", "envión", x=22.8, y=16.2, tam=0.86),
    "sanlorenzo-2001": m("texto", B, "signia", x=32, y=17, tam=0.62),
    "union-2001": m("texto", "#1a2247", "Mitre", x=26.7, y=18.4, tam=0.62),
    "colon-2001": m("puma", B, x=32.3, y=15.2, tam=0.82, contorno="#17171b", mangas=True),
    "estudiantes-2001": m("texto", "#15161c", "Mitre", x=22.2, y=17.2, tam=0.78, contorno="#c9a24a"),
    "boca-2001": m("nike", "#f2c81e", x=32, y=19.5, tam=0.62),
    "gimnasialp-2001": m("puma", "#232a5a", x=24, y=16.4, tam=0.86),
    "talleres-2001": m("texto", "#20222f", "Mitre", x=22.4, y=16.2, tam=0.72, contorno="#eceff5"),
    "chacarita-2001": m("texto", "#e02338", "Mitre", x=32, y=12.4, tam=0.66, contorno="#f0ede4"),
    "river-2001": m("adidas", "#17171b", x=23.2, y=17, tam=0.68),
    "velez-2001": m("fila", "#14204f", x=23.6, y=16.8, tam=0.62),
}
# Detalles que solo van en la copia de las camisetas compartidas con otras campañas (Boca y River 2014):
# la foto de la prenda de la temporada (footyheadlines.com) muestra el BBVA grande en el pecho.
AJUSTES = {
    "boca-1415-titular": {"dibujo": {"tipo": "franja", "color": "#f6b91a", "desde": 42, "hasta": 67},
                          "textos": [{"t": "BBVA", "color": "#0d1d4f", "y": 32, "tam": 8, "ancho": 20.4, "gordo": True}],
                          # Los dos galones blancos de Citroën en las mangas.
                          "piezas": en_los_dos("M-1.7,0 L0,-0.9 L1.7,0 M-1.7,1.3 L0,0.4 L1.7,1.3", 9, 14.8, 1, -46, borde=B, grosor=0.7),
                          "cuello": {"tipo": "boton", "color": "#0d1d4f", "ancho": 1.5},
                          # Ante Racing usó medias blancas con el panel azul.
                          "medias": B, "mediasPanel": "#16224f"},
    "river-1415-titular": {"textos": [{"t": "BBVA", "color": "#141414", "y": 32.8, "tam": 8.2, "ancho": 21.6, "gordo": True},
                                      *dos_lados("NETSHOES", "#141414", 11, 13.8, 2, 8, 43)],
                           # Las tres tiras de Adidas en el puño.
                           "puños": {"color": B, "ribetes": ["#e3101f"] * 3, "paso": 0.11, "grosor": 0.07},
                           "cuello": {"tipo": "redondo", "color": B, "ancho": 1.6}, "shortRuedo": "#e3101f",
                           # En el partido: dos rayitas arriba y el pie rojo.
                           "mediasFranjas": {"color": "#e3101f", "n": 2, "desde": 1, "alto": 0.7, "paso": 0.6}, "mediasAbajo": "#e3101f"},
}
# El buzo de arquero cuando no se lo vio en ningún cuadro (mismos colores que el genérico del juego).
GK_SIN_VER = {"camiseta": "#3c4252", "cuello": "#111111", "short": "#111111", "medias": "#3c4252"}


# Lado del PNG de cada escudo (unidades del dibujo) para que todos ocupen lo mismo a la vista: los PNG traen
# distinto margen y proporción, y al mismo lado uno redondo se veía enorme y uno alto y angosto, chiquito.
# Sale de promediar √(alto × ancho) y √(superficie pintada): 7,8 unidades, sin pasar de 9,3 de alto ni 8,2 de ancho.
ESCUDO_ANCHO = {
    "belgrano": 7.8, "godoycruz": 7.8, "argentinosjuniors": 7.8, "lanus": 7.9, "tigre": 8.3, "racingclub": 8.2,
    "rosariocentral": 8.2, "talleres": 8.2, "independiente": 8.1, "defensayjusticia": 8.1, "atleticorafaela": 8.9,
    "sanlorenzo": 8.5, "nuevachicago": 8.9, "union": 8.7, "newellsoldboys": 8.8, "bocajuniors": 8.7,
    "riverplate": 8.9, "quilmes": 9.0, "arsenal": 9.5, "olimpo": 9.4, "colon": 9.2, "estudiantes": 9.5,
    "banfield": 9.4, "velezsarsfield": 9.6, "huracan": 9.6, "gimnasialp": 9.4, "chacarita": 9.8,
}


# Las palabras que ya están pasadas a contorno en js/kit-letras-racing.js (scripts/previa-racing-letras.py).
LETRAS = set(json.loads(re.search(r"window\.KIT_LETRAS = (\{.*\});", (RAIZ / "js" / "kit-letras-racing.js").read_text("utf-8"),
                                  re.S).group(1)))


def con_letras(prenda):
    """Los auspiciantes y las marcas escritas apuntan a su contorno (`d`): no dependen de la tipografía del teléfono."""
    out = {**prenda}
    if out.get("textos"):
        out["textos"] = [{**t, "d": t["t"]} if t["t"] in LETRAS else t for t in out["textos"]]
    texto = (out.get("marca") or {}).get("texto")
    if texto in LETRAS:
        out["marca"] = {**out["marca"], "d": texto}
    if out.get("arquero"):
        out["arquero"] = con_letras(out["arquero"])
    return out


def claro(color):
    r, g, b = (int(color[i:i + 2], 16) for i in (1, 3, 5))
    return (r * 299 + g * 587 + b * 114) / 1000 > 150


def del_club(buzo, slug, marca, parche=None):
    """El buzo del arquero con el escudo y, si no trae otra, la marca del equipo en un color que se vea."""
    if buzo.get("escudo") is False:   # buzo que no llevaba escudo ni marca a la vista
        return {k: v for k, v in buzo.items() if k != "escudo" and v is not None}
    out = con_escudo(buzo, slug, None)
    if marca and "marca" not in out:
        out["marca"] = dict(marca)
        if marca["tipo"] != "lotto-etiqueta":   # la etiqueta trae su propio fondo
            out["marca"]["color"] = "#15161c" if claro(out["camiseta"]) else B
        if not marca.get("mangasFondo"):
            out["marca"].pop("colorMangas", None)
        else:
            out["marca"]["colorMangas"] = B
        for k in ("fondo", "x", "y", "contorno") + (() if marca.get("d") else ("tam",)):
            out["marca"].pop(k, None)
        out["marca"]["y"] = out["escudo"].get("y", Y_PECHO)
    if parche and "insignia" not in out:
        out["insignia"] = parche
    return out


def con_escudo(prenda, slug, ref):
    """Copia de la camiseta (o del buzo) con el escudo del club. `ref` = el escudo genérico que dice dónde va."""
    if ref is False:   # el escudo de esa camiseta va dibujado en `piezas`
        return {k: v for k, v in prenda.items() if k != "escudo"}
    ref = ref or prenda.get("escudo") or {"lugar": "izquierda"}
    centro = ref.get("lugar") != "izquierda"
    e = {"img": f"escudos/{slug}.png", "lugar": "centro" if centro else "izquierda",
         "ancho": ref.get("ancho") or ESCUDO_ANCHO[slug], "y": ref.get("y", Y_PECHO)}
    e.update({k: ref[k] for k in ("x", "gris", "oro", "tono") if k in ref})
    return {**prenda, "escudo": e}


def con_cuello(prenda):
    """Todas las camisetas de estas campañas llevan el cuello recortado (`prolijo`) de js/kit-figura.js."""
    cu = prenda.get("cuello")
    cu = {**cu} if isinstance(cu, dict) else {"tipo": "redondo", **({"color": cu} if cu else {})}
    return {**prenda, "cuello": {**cu, "prolijo": True}}


# Camisetas que Racing no enfrentó: las usa solo el Apertura 2001 completo (scripts/apertura-2001.py).
SOLO_APERTURA = {"independiente-2001-estrellas": "independiente"}


def vestir(original, kid, slug):
    """La camiseta lista para dibujar: escudo del club, marca, cuello recortado y buzo del arquero."""
    prenda = con_cuello({**con_escudo(original, slug, original.get("escudo")), **AJUSTES.get(kid, {})})
    marca = MARCAS.get(kid)
    if marca:
        prenda["marca"] = {"y": Y_PECHO, **marca}
    prenda["arquero"] = con_cuello(del_club(original.get("arquero") or GK_SIN_VER, slug, marca))
    return con_letras(prenda)


def arquero_suelto(buzo, slug, kid):
    """El buzo de un partido puntual (por ejemplo, el «Laucha» de Lucchetti ante Boca)."""
    return con_letras(con_cuello(del_club(buzo, slug, MARCAS.get(kid))))


def aplicar(kits, matches):
    for kid, v in {**KITS, **KITS_2001}.items():
        kits["kits"][kid] = v
    for kid, slug in SOLO_APERTURA.items():
        kits["kits"][kid] = vestir(KITS_2001[kid], kid, slug)
    camp = {"porDefecto": DEFECTO, "partidos": {}}
    vistos = {m["id"]: m for m in matches}
    for mid, (racing, rival) in {**POR_PARTIDO, **POR_PARTIDO_2001}.items():
        m = vistos.get(mid)
        if not m:
            continue
        otro = m["awaySlug"] if m["homeSlug"] == "racingclub" else m["homeSlug"]
        fila = {}
        for slug, kid in (("racingclub", racing), (otro, rival)):
            assert kid in kits["kits"], kid
            ver = "probable" if (mid, slug) in SIN_VER_2001 else "confirmado"
            original = {**KITS, **KITS_2001}.get(kid) or kits["kits"][kid]
            # Las camisetas que ya usan otras campañas (Boca y River 2014) no se tocan: va una copia.
            propia = kid if kid in KITS or kid in KITS_2001 else kid + "-escudo"
            kits["kits"][propia] = vestir(original, kid, slug)
            entrada = {"kit": propia, "estado": ver, "fuente": V01 if mid in POR_PARTIDO_2001 else V14}
            if (mid, slug) in ARQUEROS:
                entrada["arquero"] = con_letras(con_cuello(del_club(ARQUEROS[(mid, slug)], slug, MARCAS.get(kid), original.get("insignia"))))
            fila[slug] = entrada
        camp["partidos"][mid] = fila
    kits["campanas"]["previa-racing"] = camp
