"""Piezas para los modelos de campo de 2007 y de la Copa de 2014.

Coordenadas de js/kit-figura.js, de frente. El torso ocupa x=14..50, y=5..49.
Las piezas quedan detrás del escudo. Las leyendas se estampan al final.
"""

from math import cos, pi, sin

BLANCO = "#ffffff"
NEGRO = "#15151b"
ROJO = "#d71932"
ORO = "#ffd366"


def pano(d, color, doble=False, **extra):
    return {"d": d, "color": color, **({"espejo": True} if doble else {}), **extra}


def vivo(d, color, grosor=0.5, doble=False):
    return {"d": d, "borde": color, "grosor": grosor, **({"espejo": True} if doble else {})}


def letras(t, color, y=30, ancho=25, tam=5, x=32, **extra):
    return dict(t=t, x=x, y=y, ancho=ancho, tam=tam, color=color, gordo=True, **extra)


def mangas(t, color, ancho=10, tam=2.7, x=10.5, y=16, **extra):
    return [
        letras(t, color, y, ancho, tam, x, giro=-44, **extra),
        letras(t, color, y, ancho, tam, 64 - x, giro=44, **extra),
    ]


def bastones(c1, c2, n):
    return dict(tipo="bastones", colores=[c1, c2], n=n)


def listas(*pares):
    # La figura agrega al final el primer bastón para cerrar el dibujo simétrico.
    return dict(tipo="bastones", franjas=pares, repetir=1)


def cuello(color, tipo="v", **extra):
    return dict(tipo=tipo, color=color, prolijo=True, **extra)


def estrellas(x, y, n, color=ORO, r=1, paso=2.4):
    puntos = []
    for i in range(n):
        cx = x + (i - (n - 1) / 2) * paso
        for j in range(10):
            ang = j * pi / 5
            radio = r * (0.45 if j % 2 else 1)
            puntos.append(("M" if j == 0 else "L") + f"{cx + radio * sin(ang):.2f},{y - radio * cos(ang):.2f}")
        puntos.append("Z")
    return pano("".join(puntos), color)


def marca(nombre, color, x=22, y=17, **extra):
    if nombre in ("adidas", "nike", "puma", "lotto", "lotto-etiqueta", "kappa", "topper", "kdy"):
        return dict(tipo=nombre, color=color, x=x, y=y, **extra)
    return dict(tipo="texto", texto=nombre, d=nombre, color=color, x=x, y=y, **extra)


def umbro(color, x=22, y=17):
    return [vivo(f"M{x - 4},{y} l4,-2 4,2 -4,2 Z M{x - 2},{y} l2,-1 2,1 -2,1 Z", color, 0.63)]


def modelo(club, tela, short, medias, *, escudo=(41.5, 17, 7.8), **props):
    k = dict(camiseta=tela, short=short, medias=medias, mangasLisas=True, piezas=[], textos=[])
    if escudo:
        x, y, ancho = escudo
        k["escudo"] = dict(img="escudos/" + club + ".png", x=x, y=y, ancho=ancho)
    k.update(props)
    return k


def emblema_copa(k, x=10, y=15.4, escala=1, giro=-42):
    """Placa de la Copa Bridgestone con filete, copa y arcos de color."""

    # Transformar las coordenadas antes de dibujar para usar también la versión del pecho.
    def puntos(coords):
        a = giro * pi / 180
        return "M" + " L".join(
            f"{x + escala * (u * cos(a) - v * sin(a)):.2f},{y + escala * (u * sin(a) + v * cos(a)):.2f}"
            for u, v in coords
        )

    k["piezas"].append(
        pano(
            puntos([(-2.5, -3.3), (2.5, -3.3), (2.5, 3.3), (-2.5, 3.3)]) + "Z",
            "#fffdf7",
            borde="#55545b",
            grosor=0.15,
        )
    )
    # Cinco arcos de la insignia de 2014. El emblema va inclinado en la manga.
    for i, color in enumerate(("#254292", "#1b95c6", "#158246", "#f29d23", "#c7478a")):
        a = 2 * pi * i / 5
        arco = [(1.83 * sin(a + t), -1.05 - 1.83 * cos(a + t)) for t in (-0.39, 0, 0.39)]
        k["piezas"].append(vivo(puntos(arco), color, round(0.38 * escala, 3)))
    k["piezas"].append(
        pano(
            puntos(
                [(-0.9, -1.55), (0, -2.25), (0.92, -1.5), (0.3, -0.72), (0.5, 0.1), (-0.45, 0.1), (-0.32, -0.72)]
            )
            + "Z",
            "#cfbc92",
        )
    )
    for nombre, altura, ancho in [("COPA", 1.35, 2.25), ("BRIDGESTONE", 2.08, 4.2), ("LIBERTADORES", 2.85, 4.3)]:
        a = giro * pi / 180
        x1 = round(x - (altura - 0.22) * escala * sin(a), 3)
        y1 = round(y + (altura - 0.22) * escala * cos(a) + 0.22, 3)
        k["textos"].append(
            letras(nombre, NEGRO, y1, round(ancho * escala, 3), round(0.72 * escala, 3), x1, giro=giro)
        )
