"""Camisetas de las campañas de Racing (lo usa scripts/previa-racing.py).

Cada kit sale de cuadros de los videos del partido en YouTube (i.ytimg.com). `POR_PARTIDO` dice qué se puso cada
equipo en cada partido; lo que no está ahí usa el porDefecto. `confirmado` = se vio en ese partido.

`aplicar()` le suma a cada camiseta y buzo el escudo real (escudos/{slug}.png) y la marca del fabricante (`MARCAS`).
"""

C, B, AZUL = "#63b9ea", "#ffffff", "#141c3f"


def m(tipo, color, texto=None, **extra):
    return {"tipo": tipo, "color": color, **({"texto": texto} if texto else {}), **extra}


def kit(equipo, temporada, nombre, fuente, **forma):
    return {"equipo": equipo, "temporada": temporada, "nombre": nombre, **forma, "fuente": fuente}


def gk(color, cuello=None, short=None, medias=None, **extra):
    """Buzo del arquero. El rival sin `arquero` usa GK_SIN_VER: no se lo vio en ningún cuadro."""
    return {"camiseta": color, "cuello": cuello or color, "short": short or color, "medias": medias or color, **extra}


# Saja (e Ibáñez ante Rafaela) de celeste entero en todos los partidos donde se lo ve.
PARCHE_2014 = {"color": "#27305e", "borde": "#eef5fb", "forma": "buho", "lados": "ambas"}
SAJA = gk("#9ed3ef", cuello=B, insignia=PARCHE_2014)


V14 = "Cuadros de los videos del Torneo de Transición 2014 (Fútbol para Todos)"


def rayas_tigre(roja):
    """Las rayas de tigre de Tigre 2014: afiladas, desde los costados hacia abajo, en espejo (hacen una V)."""
    lista = [{"d": f"M13,{y} C19,{y + 1.2} 25,{y + 4} 31.6,{y + 9.6} C25,{y + 6.4} 19,{y + 4.2} 13,{y + 2.9} Z",
              "color": roja, "espejo": True} for y in (6, 13.4, 20.8, 28.2, 35.6, 43)]
    lista += [{"d": f"M13,{y} C17,{y + 0.6} 20,{y + 2} 24,{y + 4.6} C19,{y + 3.2} 16,{y + 2.2} 13,{y + 1.4} Z",
               "color": roja, "espejo": True} for y in (11.2, 26, 40.8)]
    # Mangas y el dibujo blanco del banco arriba de "Macro".
    lista += [{"d": "M12.6,9.5 C10,13 7,15.5 3,17.4 C6,14 8,11.8 9.6,10.6 Z", "color": roja, "espejo": True},
              {"d": "M14,15.5 C11.6,18.6 9,21 5.8,22.6 C8.6,19.6 10.4,17.4 11.8,15.8 Z", "color": roja,
               "espejo": True},
              {"d": "M28.4,24.6 A3.6,3.6 0 0 1 35.6,24.6 Z", "color": "#ffffff"},
              {"d": "M30.2,24.6 A1.8,1.8 0 0 1 33.8,24.6 Z", "color": "#2e2982"},
              {"d": "M31.2,24.6 A0.8,0.8 0 0 1 32.8,24.6 Z", "color": "#ffffff"}]
    return lista


TIGRE_2014 = rayas_tigre("#c31e4a")

def dueno(color):
    """«dueño» en la manuscrita de la camiseta de Racing 2014, trazo por trazo (no depende de la tipografía)."""
    d = ("M23.7,26.4 C22.9,25 20.5,25.4 19.9,27.6 C19.4,29.6 20.3,30.4 21.3,30.2 C22.5,29.9 23.5,28.6 24.1,27 "
         "M25.7,20.8 C24.9,23.6 23.5,27.6 23.5,29 C23.5,30.4 24.7,30.5 25.7,29.6 C26.3,29 26.9,27.4 27.3,25.4 "
         "C26.7,27.2 26.1,29.4 27.1,30.1 C28.3,30.6 29.5,28.8 30.1,26.8 L30.6,25.4 "
         "C30.1,27.2 29.6,29.2 30.3,30 C30.9,30.5 31.7,29.8 32.3,29 "
         "C33.7,28.6 35.3,27.4 35.1,26.2 C34.9,25 33.3,25.2 32.7,26.6 C31.9,28.4 32.3,30.2 33.7,30.2 "
         "C34.7,30.2 35.5,29.5 36.1,28.8 L37.3,25.4 L36.4,30.1 C37,27.6 38.4,25.4 39.4,25.5 "
         "C40.4,25.7 39.4,28 39.1,29.2 C38.9,30.3 39.8,30.4 40.5,29.6 "
         "C40.7,27.2 42,25.3 43,25.5 C44.2,25.9 43.8,28.6 42.8,29.7 C41.8,30.7 40.6,30.2 40.8,28.8 "
         "M43,25.8 C43.6,26.7 44.6,26.8 45.4,26 "
         "M36.9,23.4 C37.5,22.4 38.2,22.6 38.7,23.1 C39.2,23.6 39.8,23.6 40.5,22.6")
    return [{"d": d, "borde": color, "grosor": 1.05}]


KITS = {
    "racing-2014-titular": kit(
        "Racing Club", "2014", "Titular Topper 2014 (bastones anchos celestes y blancos, «dueño de una pasión»)",
        V14 + ": Milito, Hauche y Bou de frente y de espaldas",
        camiseta=B, tajos=AZUL,
        dibujo={"tipo": "bastones", "repetir": 1, "franjas": [[C, 0.4], [B, 1], [C, 1], [B, 1], [C, 1], [B, 1]]},
        cuello={"tipo": "v", "color": B, "ribetes": ["#cfe8f6"]}, puños={"color": C, "ribetes": [B]},
        escudo={"fondo": B, "borde": AZUL, "banda": C, "lugar": "izquierda"}, piezas=dueno(AZUL),
        textos=[{"t": "de una pasión", "color": AZUL, "y": 34.6, "tam": 3.6, "ancho": 20, "estilo": "italic"}],
        short="#161e3d", medias="#161e3d", mediasDetalle=C, insignia=PARCHE_2014, arquero=SAJA),
    "racing-2014-suplente": kit(
        "Racing Club", "2014", "Suplente Topper 2014 (azul que se oscurece hacia abajo, mangas azul noche y puños celestes)",
        V14 + ": ante Arsenal, Belgrano, Rafaela y Banfield",
        camiseta="#14264a", dibujo={"tipo": "degrade", "color": "#2a86d2", "desde": 6, "hasta": 62},
        mangas="#18264c", mangasLisas=True, tajos="#36aee0", puños={"color": "#2f9ee0", "ribetes": []},
        cuello={"tipo": "v", "color": "#101a36"},
        escudo={"fondo": B, "borde": "#36aee0", "lugar": "izquierda"}, piezas=dueno(B),
        textos=[{"t": "de una pasión", "color": B, "y": 34.6, "tam": 3.6, "ancho": 20, "estilo": "italic"}],
        short="#101c36", medias="#101c36", mediasDetalle="#36aee0",
        insignia={"color": "#e8402f", "borde": B, "lados": "ambas", "forma": "flecha"}, arquero=SAJA),
    "defensayjusticia-2014": kit(
        "Defensa y Justicia", "2014", "Titular amarilla con verde (DAR SALUD)", V14 + ": partido ante Racing",
        camiseta="#f5da1c", dibujo={"tipo": "franja", "color": "#229a3c", "desde": 84, "hasta": 102},
        laterales="#229a3c", cuello={"tipo": "v", "color": "#f5da1c", "ribetes": ["#229a3c"]},
        piezas=[{"d": "M14,20.5 L8,25.5 L5.6,22.9 L13.5,15.4 Z", "color": "#229a3c", "espejo": True}],
        escudo={"fondo": "#229a3c", "borde": "#f5da1c", "lugar": "izquierda"},
        textos=[{"t": "DAR SALUD", "color": "#5a4614", "y": 29, "tam": 4.4, "ancho": 20},
                {"t": "QUÍMICOS", "color": "#5a4614", "y": 31.9, "tam": 2.4, "ancho": 9.5},
                {"t": "ELECTROQUÍMICOS", "color": "#5a4614", "y": 34.4, "tam": 2.2, "ancho": 14},
                {"t": "Rápido Tata", "color": "#3b3b2a", "y": 38.8, "tam": 3.4, "ancho": 18, "gordo": True}],
        short="#f5da1c", medias="#f5da1c", mediasDetalle="#229a3c", arquero=gk("#6d2c84")),
    "sanlorenzo-2014": kit(
        "San Lorenzo", "2014", "Titular Lotto azulgrana con pantalón blanco", V14 + ": partido ante Racing",
        camiseta="#1c2247", dibujo={"tipo": "bastones", "colores": ["#1c2247", "#c8142f"], "n": 7},
        mangas="#1c2247", mangasLisas=True, cuello={"tipo": "v", "color": "#c8142f"}, puños="#c8142f",
        # Las letras blancas de los hombros y la etiqueta del pecho.
        piezas=[{"d": "M12.9,9.7 L11.8,10.8 M10.9,11.7 L10.2,12.4 M9.4,13.1 L8.6,13.9", "borde": B, "grosor": 1.1, "espejo": True},
                {"d": "M18.9,15.4 h7 v4 h-7 Z", "color": B},
                {"d": "M19.7,16.7 h5.4", "borde": "#c8142f", "grosor": 0.9}, {"d": "M19.9,18.3 h4", "borde": "#1c2247", "grosor": 0.5}],
        textos=[{"t": "BancoCiudad", "color": B, "y": 30.4, "tam": 4.3, "ancho": 23, "gordo": True}],
        short=B, shortRibete="#c8142f", medias=B, mediasDetalle="#c8142f",
        arquero=gk("#1d2333", medias="#d9dde3")),
    "tigre-2014": kit(
        "Tigre", "2014", "Titular azul violáceo con rayas de tigre rojas (Macro)", V14 + ": partido ante Racing",
        camiseta="#2e2982", mangas="#2e2982", mangasLisas=True, piezas=TIGRE_2014,
        cuello={"tipo": "redondo", "color": "#2e2982"}, puños="#2456b8",
        textos=[{"t": "Macro", "color": B, "y": 32, "tam": 7.2, "ancho": 20, "gordo": True}],
        short=B, medias=B, mediasDetalle="#2456b8", arquero=gk("#4a2a86", short="#1c1c22")),
    "arsenal-2014": kit(
        "Arsenal", "2014", "Titular Lotto blanca con banda roja y costados celestes", V14 + ": partido ante Racing",
        camiseta=B, laterales="#8fd3f0",
        dibujo={"tipo": "bandaR", "color": "#d52a45", "ancho": 9, "pendiente": 1.0, "centro": 36},
        cuello={"tipo": "redondo", "color": B, "ribetes": ["#cfd6dc"]}, puños="#8fd3f0",
        # El óvalo del auspiciante (no se llega a leer) y «CBSé» en el hombro que no cruza la banda.
        piezas=[{"d": "M23.4,30.8 C23.4,28 27.4,27 32,27 C36.6,27 40.6,28 40.6,30.8 C40.6,33.6 36.6,34.6 32,34.6 C27.4,34.6 23.4,33.6 23.4,30.8 Z",
                 "color": "#6a2f1c", "borde": "#f0a53a", "grosor": 0.9},
                {"d": "M27.2,30.1 h9.6", "borde": B, "grosor": 1.1}, {"d": "M29.2,32.2 h5.6", "borde": B, "grosor": 0.6}],
        textos=[{"t": "CBSé", "color": "#d52a45", "x": 18.4, "y": 11, "tam": 3.2, "giro": -22, "gordo": True, "estilo": "italic"}],
        short=B, shortRibete="#8fd3f0", medias="#79b8e8", mediasFranjas={"color": "#d52a45", "n": 1, "desde": 8, "alto": 2},
        arquero=gk("#c8162b", short="#181818")),
    "independiente-2014": kit(
        "Independiente", "2014", "Titular Puma roja entera (OCA)", V14 + ": el clásico ante Racing",
        camiseta="#d0121d", dibujo={"tipo": "bastones", "colores": ["#d0121d", "#ad0c17"], "n": 9},
        mangas="#d0121d", mangasLisas=True, cuello={"tipo": "v", "color": B}, puños=B,
        textos=[{"t": "»OCA", "color": B, "y": 31.5, "tam": 7, "ancho": 19, "estilo": "italic", "gordo": True}],
        short="#d0121d", medias="#d0121d", arquero=gk("#16181f")),
    "lanus-2014": kit(
        "Lanús", "2014", "Titular granate (YAMAHA)", V14 + ": partido ante Racing",
        camiseta="#5e1830", cuello={"tipo": "v", "color": "#5e1830", "ribetes": ["#3f0f20"]},
        escudo={"fondo": "#5e1830", "borde": "#e9d9de", "lugar": "izquierda", "estrellas": 2},
        textos=[{"t": "YAMAHA", "color": B, "y": 31.6, "tam": 5.2, "ancho": 24, "gordo": True}],
        short="#5e1830", medias="#5e1830", arquero=gk("#17181c")),
    "newells-2014": kit(
        "Newell's", "2014", "Titular Topper roja y negra a mitades", V14 + ": partido ante Racing",
        camiseta="#c8102e", dibujo={"tipo": "mitades", "color": "#151515"},
        cuello={"tipo": "redondo", "color": "#151515"}, puños="#c8102e",
        textos=[{"t": "BancoCiudad", "color": B, "y": 30.4, "tam": 4.3, "ancho": 23, "gordo": True}],
        short=B, medias=B, mediasDetalle="#c8102e",
        # De un cuadro de la misma temporada (el celeste de los videos ante Racing es Saja).
        arquero=gk("#c9c8c3", cuello={"tipo": "redondo", "color": "#17181c"}, puños={"color": "#17181c", "ribetes": ["#c8102e"], "grosor": 0.07, "paso": 0.1},
                   textos=[{"t": "BancoCiudad", "color": "#17181c", "y": 30.4, "tam": 4.3, "ancho": 23, "gordo": True}])),
    "belgrano-2014": kit(
        "Belgrano", "2014", "Suplente blanca con cuello y puños celeste violáceo", V14 + ": partido ante Racing",
        camiseta=B, cuello={"tipo": "solapa", "color": "#8ea2e0"},
        puños={"color": B, "ribetes": [B, "#8ea2e0"], "paso": 0.06, "grosor": 0.17},
        # Letras oscuras en los hombros, el logo redondo del pecho y la línea del auspiciante de abajo.
        piezas=[{"d": "M13.6,9.9 L12.5,10.9 M11.6,11.7 L10.9,12.4 M10.1,13.1 L9.3,13.9", "borde": "#2b3048", "grosor": 1, "espejo": True},
                {"d": "M32,25.6 A3.6,3.6 0 1 1 31.99,25.6 Z", "borde": "#2b3048", "grosor": 1.1},
                {"d": "M32,27.6 A1.6,1.6 0 1 1 31.99,27.6 Z", "color": "#2b3048"},
                {"d": "M26.4,36.6 h11.2", "borde": "#2b3048", "grosor": 1.3}],
        escudo={"fondo": "#8ea2e0", "borde": "#2b3560", "lugar": "izquierda"}, short=B, medias=B,
        arquero=gk("#23884c", cuello="#151515", short="#151515", medias=B)),
    "rafaela-2014": kit(
        "Atlético de Rafaela", "2014", "Titular blanca con un bastón celeste ancho al medio (SanCor)",
        V14 + ": los dos goles a Racing",
        camiseta=B, mangas="#2585dc", mangasLisas=True, puños=B, cuello={"tipo": "redondo", "color": B},
        laterales="#2585dc", piezas=[{"d": "M27,5 H37 V52 H27 Z", "color": "#2585dc"}],
        textos=[{"t": "SanCor", "color": B, "y": 30.8, "tam": 5.4, "ancho": 16, "fondo": "#1747a6", "forma": "ovalo",
                 "estilo": "italic", "gordo": True}],
        short=B, medias=B, mediasDetalle="#2585dc"),
    "estudiantes-2014": kit(
        "Estudiantes", "2014", "Titular a bastones rojos y blancos, cuello negro (DIRECTV)",
        V14 + ": partido ante Racing",
        camiseta=B, dibujo={"tipo": "bastones", "colores": ["#cf1228", B], "n": 9},
        mangas="#cf1228", mangasLisas=True, cuello={"tipo": "redondo", "color": "#151515"}, puños="#151515",
        textos=[{"t": "DIRECTV", "color": B, "y": 30.5, "tam": 6, "ancho": 24, "fondo": "#151515", "forma": "rect",
                 "gordo": True}],
        short="#151515", medias="#151515", arquero=gk("#1a1c20")),
    "velez-2014": kit(
        "Vélez", "2014", "Azul con pantalón blanco", V14 + ": partido ante Racing",
        camiseta="#1d3a98", cuello={"tipo": "redondo", "color": B}, puños=B, short=B, medias=B,
        mediasDetalle="#1d3a98", textos=[{"t": "SAMSUNG", "color": B, "y": 30.2, "tam": 4.6, "ancho": 23, "gordo": True}],
        arquero=gk("#ea3b8b", short="#17181c")),
    "olimpo-2014": kit(
        "Olimpo", "2014", "Titular Kappa amarilla a bastones negros (Bingo Bahía)", V14 + ": partido ante Racing",
        camiseta="#f4ba1b", dibujo={"tipo": "bastones", "colores": ["#f4ba1b", "#151515"], "n": 5},
        mangas="#f4ba1b", mangasLisas=True, cuello={"tipo": "redondo", "color": "#f4ba1b", "ribetes": ["#151515"]},
        puños="#151515", escudo={"lugar": "centro", "y": 17.6},
        # Logo redondo de la lotería, el recuadro del bingo y la franja gris de abajo.
        piezas=[{"d": "M36.7,25.6 a2.1,2.1 0 1,0 4.2,0 a2.1,2.1 0 1,0 -4.2,0 Z", "color": B},
                {"d": "M37.6,25.8 L38.8,24.6 L40.2,25.4 L39.2,26.7 Z", "color": "#24408e"},
                {"d": "M20.8,28.9 h22.4 v9.6 h-22.4 Z", "color": B, "borde": "#151515", "grosor": 0.7},
                {"d": "M14,41.6 h36", "borde": "#b9bcc2", "grosor": 1.5}],
        textos=[{"t": "Lago", "color": "#151515", "x": 17.6, "y": 20.6, "tam": 3.2, "ancho": 5.4, "gordo": True},
                {"t": "Lago", "color": "#151515", "x": 46.4, "y": 20.6, "tam": 3.2, "ancho": 5.4, "gordo": True},
                {"t": "BINGO", "color": "#151515", "y": 33.7, "tam": 5, "ancho": 18, "gordo": True},
                {"t": "BAHÍA", "color": "#151515", "y": 37.3, "tam": 3.5, "ancho": 11.5, "gordo": True}],
        short=B, medias="#f4ba1b", mediasDetalle="#151515"),
    "gimnasialp-2014": kit(
        "Gimnasia", "2014", "Azul marino con franja blanca ancha", V14 + ": partido ante Racing",
        camiseta="#141f43", dibujo={"tipo": "franja", "color": B, "desde": 44, "hasta": 76},
        cuello={"tipo": "v", "color": "#141f43"}, short=B, medias=B, mediasDetalle="#141f43",
        # Se lo ve de lejos: blanco con la franja azul, como la titular del club.
        arquero=gk(B, dibujo={"tipo": "franja", "color": "#1b2650", "desde": 44, "hasta": 70})),
    "banfield-2014": kit(
        "Banfield", "2014", "Titular blanca con banda verde y medias a rayas", V14 + ": partido ante Racing",
        camiseta=B, dibujo={"tipo": "bandaR", "color": "#13803e", "ancho": 6, "pendiente": 0.9, "centro": 30},
        cuello={"tipo": "v", "color": "#13803e"}, puños="#13803e", short=B, shortRibete="#13803e",
        medias="#13803e", mediasFranjas={"color": B, "n": 3, "desde": 2, "alto": 2.6},
        arquero=gk("#f07a22", short="#17181c", medias="#17181c")),
    "quilmes-2014": kit(
        "Quilmes", "2014", "Azul marino con pantalón blanco (Quilmes)", V14 + ": partido ante Racing",
        camiseta="#131f3c", cuello={"tipo": "redondo", "color": "#131f3c", "ribetes": [B]}, puños="#2f9ad4",
        textos=[{"t": "Quilmes", "color": B, "y": 31, "tam": 6, "ancho": 23, "estilo": "italic", "gordo": True}],
        short=B, medias=B, mediasDetalle="#131f3c"),
    "rosariocentral-2014": kit(
        "Rosario Central", "2014", "Titular amarilla y azul con pantalón blanco", V14 + ": partido ante Racing",
        camiseta="#f6c612", dibujo={"tipo": "bastones", "colores": ["#f6c612", "#15235e"], "n": 7},
        cuello={"tipo": "redondo", "color": "#15235e"}, short=B, medias=B, arquero=gk("#1b1b1f")),
    "godoycruz-2014": kit(
        "Godoy Cruz", "2014", "Azul Lotto con rayitas blancas abajo, cuello y pantalón blancos",
        V14 + ": la final del torneo ante Racing",
        camiseta="#2039a0", dibujo={"tipo": "bastones", "franjas": [["#2039a0", 2.4], [B, 0.35]], "repetir": 5, "desde": 54},
        mangas="#2039a0", mangasLisas=True,
        cuello={"tipo": "v", "color": B}, puños=B,
        piezas=[{"d": "M20.4,17.4 h4.4", "borde": "#e0a24a", "grosor": 1}],
        textos=[{"t": "Mendoza", "color": B, "y": 27.4, "tam": 5, "ancho": 20, "estilo": "italic", "gordo": True},
                {"t": "CASINO", "color": "#d8202e", "y": 38.4, "tam": 4.8, "ancho": 19, "gordo": True, "contorno": B}],
        short=B, shortRibete="#2039a0", medias=B, mediasDetalle="#2039a0",
        arquero=gk("#83306f", short="#17181c", medias="#17181c")),
}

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
    "espn-399415": ("racing-2014-suplente", "rafaela-2014"),
    "espn-399410": ("racing-2014-titular", "estudiantes-2014"),
    "espn-399403": ("racing-2014-titular", "velez-2014"),
    "espn-399389": ("racing-2014-titular", "olimpo-2014"),
    "espn-399382": ("racing-2014-titular", "gimnasialp-2014"),
    "espn-399365": ("racing-2014-suplente", "banfield-2014"),
    "espn-399362": ("racing-2014-titular", "quilmes-2014"),
    "espn-399350": ("racing-2014-titular", "river-1415-titular"),
    "espn-399342": ("racing-2014-titular", "rosariocentral-2014"),
    "espn-399328": ("racing-2014-titular", "godoycruz-2014"),
}
# Arqueros vistos distintos del que trae el kit (Boca y River usan kits que ya estaban en el catálogo).
ARQUEROS = {
    ("espn-399450", "bocajuniors"): gk("#f2a81d"),
    # Saja de verde ante Quilmes (en el festejo del gol).
    ("espn-399362", "racingclub"): gk("#2c8f45", medias="#a9dcea"),
    ("espn-399350", "riverplate"): gk("#3fae2a", cuello="#e3e31a", tiras={"color": "#e3e31a", "n": 3}),
}


# ---------------------------------------------------------------------------------------------------------------
# Apertura 2001
# ---------------------------------------------------------------------------------------------------------------
V01 = "Cuadros de los videos del Apertura 2001 (resúmenes de TV en YouTube)"
CEL, NAVY = "#6cc4ea", "#171f4e"
CEL_01, ROSA = "#55aede", "#cc3a72"


def sky(y, fondo="#14141a"):
    return {"t": "SKY", "color": B, "y": y, "tam": 6.4, "ancho": 13, "fondo": fondo, "forma": "ovalo",
            "estilo": "italic"}


def racing_letras(color, y=23.4):
    return {"t": "RACING", "color": color, "y": y, "tam": 6.4, "ancho": 23}


def topper(color, mangas=True, **extra):
    return {"tipo": "topper", "color": color, "x": 32, "y": 15.6, "mangas": mangas, **extra}


# Arquero de Racing: gris claro con hombros azul marino (es el que se ve casi siempre), el de Huracán negro.
def racing_gk(cuerpo):
    return gk(cuerpo, cuello=NAVY, short=NAVY, medias=NAVY, mangas=cuerpo, mangasLisas=True,
              piezas=[{"d": HOMBRO, "color": NAVY, "espejo": True}],
              dibujo={"tipo": "bastones", "franjas": [[cuerpo, 2.0], [NAVY, 1.2]], "repetir": 4, "desde": 39},
              marca=topper(NAVY, False, y=13.4, tam=0.85),
              textos=[{**racing_letras(NAVY, 20.8), "tam": 5}, {**sky(36.8), "gordo": True, "tam": 5.8}],
              escudo={"lugar": "centro", "y": 26, "ancho": 6.8})


# Molde Topper 2001 («RACING» en el pecho), copiado de una foto de la camiseta (la mandó Fede) y de cuadros en HD
# de Chacarita y de la final en Vélez. Coordenadas del dibujo de js/kit-figura.js (viewBox 64×84).
HOMBRO = ("M25,5 L29,9.4 C24,10.8 19,13 17,16.5 C15.8,18.6 14.8,20 14,20.8 L8,25.5 L6.1,23.5 C7,22.4 7.6,21.6 8,21 "
          "C8.6,20 9,19 9.2,18.6 C9.7,17.4 10,16.3 10.3,15.3 C10.9,13.4 11.2,12 11.6,10.5 L12.5,8 Z")
MALLA = "M6.1,23.5 L8,25.5 L14,20.8 C14.8,20 15.8,18.6 17,16.5 C13.8,17.4 9.5,20.8 6.1,23.5 Z"
VIVO_PECHO = "M29,9.4 C24,10.8 19,13 17,16.5 C15.8,18.6 14.8,20 14,20.8"
VIVO_MANGA = "M6.1,23.5 C7,22.4 7.6,21.6 8,21 C8.6,20 9,19 9.2,18.6 C9.7,17.4 10,16.3 10.3,15.3 C10.9,13.4 11.2,12 12.5,8"
VIVO_MALLA = "M17,16.5 C13.8,17.4 9.5,20.8 6.1,23.5"
FRANJAS_MANGA = ["M12.5,8 L1.5,18.5 L2.35,19.41 L12.7,9.6 Z", "M13.13,13.25 L4.23,21.44 L6.05,23.4 L13.55,16.75 Z"]
BASTONES_ABAJO = [19.3, 26.6, 34.2, 41.5]


def ovalo_sky(cy):
    """El óvalo inclinado de SKY, con el centro a la altura `cy`."""
    return f"M23.82,{cy + 2.66:.2f} A8.6,4.9 -18 1 1 40.18,{cy - 2.66:.2f} A8.6,4.9 -18 1 1 23.82,{cy + 2.66:.2f} Z"


# Alturas de la «RACING», de arriba a abajo y sin tocarse: TOPPER, RACING, escudo, óvalo de SKY y la leyenda.
Y_TOPPER, Y_RACING, Y_ESCUDO, Y_OVALO, Y_LEYENDA = 16.7, 22.6, 26.3, 35.0, 43.3


def molde_2001(baston, hombro, malla, trama, vivo, manga=None):
    piezas = [{"d": f"M{x},23.4 h3.2 V56 h-3.2 Z", "color": baston} for x in BASTONES_ABAJO]
    piezas += [{"d": d, "color": manga or baston, "espejo": True} for d in FRANJAS_MANGA]
    piezas += [{"d": HOMBRO, "color": hombro, "espejo": True},
               {"d": MALLA, "color": malla, "trama": trama, "espejo": True},
               {"d": VIVO_PECHO, "borde": vivo, "grosor": 0.55, "espejo": True},
               {"d": VIVO_MANGA, "borde": vivo, "grosor": 0.55, "espejo": True},
               {"d": VIVO_MALLA, "borde": vivo, "grosor": 0.4, "espejo": True}]
    return piezas


def letras_2001(racing, sky_letras, satelital, hombros=B):
    """«RACING», SKY, «TELEVISION SATELITAL» y los logos chicos de los hombros."""
    return [{"t": "RACING", "color": racing, "y": Y_RACING, "tam": 4.3, "ancho": 23, "espaciado": True, "gordo": True},
            {"t": "SKY", "color": sky_letras, "y": Y_OVALO + 2.4, "tam": 6.4, "ancho": 13, "estilo": "italic", "gordo": True},
            {"t": "TELEVISION SATELITAL", "color": satelital, "y": Y_LEYENDA, "tam": 2.3, "ancho": 18.5, "gordo": True},
            {"t": "SKY", "color": hombros, "y": 11.8, "x": 18.3, "tam": 2.8, "giro": -36, "gordo": True, "estilo": "italic"},
            {"t": "TOPPER", "color": hombros, "y": 11.4, "x": 45.9, "tam": 2.1, "ancho": 7, "giro": 36, "gordo": True}]


def topper_2001(color):
    return {"tipo": "topper", "color": color, "x": 32, "y": Y_TOPPER, "tam": 0.82}


GK_GRIS = racing_gk("#c9ced8")
GK_CELESTE_GRIS = racing_gk("#92abcd")
GK_NEGRO = gk("#15161b", cuello={"tipo": "redondo", "color": "#15161b", "ribetes": ["#8d877c"]},
              short="#15161b", medias="#15161b", corte="raglan", laterales="#8d877c", costura="#8d877c", marca=m("topper", B))

KITS_2001 = {
    "racing-2001-titular": kit(
        "Racing Club", "2001", "Titular Topper 2001 (bastones celestes y blancos, cuello azul en V, óvalo blanco de SKY)",
        V01 + ": ante Argentinos, Independiente, Central y Newell's; foto del plantel de El Gráfico",
        camiseta=B, dibujo={"tipo": "bastones", "colores": [CEL_01, B], "n": 7},
        cuello={"tipo": "v", "color": NAVY, "ribetes": [B]}, puños={"color": CEL_01, "ribetes": [B]},
        piezas=[{"d": ovalo_sky(31.8), "color": B, "borde": NAVY, "grosor": 0.8}],
        escudo={"fondo": B, "borde": NAVY, "banda": CEL, "y": 19.8, "ancho": 8},
        textos=[{"t": "SKY", "color": NAVY, "y": 34.2, "tam": 6.4, "ancho": 13, "estilo": "italic", "gordo": True},
                {"t": "TELEVISION SATELITAL", "color": NAVY, "y": 40, "tam": 2.3, "ancho": 18.5, "gordo": True}],
        short="#15161d", medias="#15161d", mediasDetalle=CEL_01,
        mediasFranjas={"color": B, "n": 2, "desde": 4.4, "alto": 0.8}, arquero=GK_GRIS),
    "racing-2001-celeste": kit(
        "Racing Club", "2001",
        "Topper 2001 «RACING» (celeste arriba, bastones abajo, hombros azules con vivo rosa, óvalo azul de SKY)",
        "Foto de la camiseta y " + V01[0].lower() + V01[1:] + ": Talleres, Huracán, San Lorenzo, Chacarita, Banfield y la final en Vélez",
        camiseta=CEL_01, corte="raglan", mangas=CEL_01, mangasLisas=True,
        piezas=molde_2001("#f4f8fb", NAVY, "#232a55", "#59639c", ROSA)
        + [{"d": ovalo_sky(Y_OVALO), "color": NAVY},
           {"d": "M17.6,41.4 h3.8 v2.2 h-3.8 Z", "color": "#dbeaf7", "borde": NAVY, "grosor": 0.4}],
        cuello={"tipo": "v", "color": NAVY, "ribetes": [B], "ancho": 3},
        escudo={"fondo": B, "borde": NAVY, "banda": CEL, "y": Y_ESCUDO, "ancho": 6.4},
        marca=topper_2001("#0b0d18"), textos=letras_2001(B, B, "#0d1130"),
        short=NAVY, shortRibete=B, medias=NAVY, mediasDetalle=CEL_01, arquero=GK_GRIS),
    "racing-2001-oscura": kit(
        "Racing Club", "2001", "Alternativa Topper 2001 (azul noche con bastones celestes y vivos rosas)",
        V01 + ": ante Belgrano y Gimnasia",
        camiseta="#12162a", corte="raglan", mangas="#12162a", mangasLisas=True,
        piezas=molde_2001("#4fb3e0", "#1b2040", "#262c50", "#55608f", ROSA)
        + [{"d": ovalo_sky(Y_OVALO), "color": "#05060a", "borde": B, "grosor": 0.5}],
        cuello={"tipo": "v", "color": "#1b2040", "ribetes": [B], "ancho": 3},
        escudo={"fondo": B, "borde": NAVY, "banda": CEL, "y": Y_ESCUDO, "ancho": 6.4},
        marca=topper_2001(B), textos=letras_2001(B, B, B),
        short="#12162a", shortRibete="#4fb3e0", medias="#12162a", mediasDetalle="#4fb3e0", arquero=GK_GRIS),
    "argentinosjuniors-2001": kit(
        "Argentinos Juniors", "2001", "Titular roja entera (Amanda)", V01 + ": fecha 1 ante Racing",
        camiseta="#d3141f", cuello={"tipo": "redondo", "color": B}, puños="#d3141f",
        textos=[{"t": "AMANDA", "color": B, "y": 30, "tam": 5.2, "ancho": 19}],
        short="#d3141f", shortRibete=B, medias="#d3141f", arquero=gk("#242833")),
    "independiente-2001": kit(
        "Independiente", "2001", "Titular Topper roja con pantalón azul (AdeS)", V01 + ": el clásico ante Racing",
        camiseta="#d01220", cuello={"tipo": "redondo", "color": B}, puños={"color": "#d01220", "ribetes": [B]},
        escudo={"fondo": "#d01220", "borde": B, "lugar": "izquierda"},
        textos=[{"t": "AdeS", "color": B, "y": 30.5, "tam": 8.4, "ancho": 19}],
        short="#141c40", medias="#141c40", mediasFranjas={"color": B, "n": 1, "desde": 1.2, "alto": 2.4}),
    "rosariocentral-2001": kit(
        "Rosario Central", "2001", "Titular a bastones anchos amarillos y azules (Cablehogar)",
        "Cuadros de Central en el Apertura 2001 (ante Racing, Independiente y Newell's)",
        camiseta="#f3c317", dibujo={"tipo": "bastones", "colores": ["#f3c317", "#1a2360"], "n": 5},
        cuello={"tipo": "redondo", "color": "#f3c317"}, puños={"color": "#f3c317", "ribetes": [B]},
        escudo={"fondo": "#1a2360", "borde": "#f3c317", "lugar": "izquierda"},
        textos=[{"t": "CABLEHOGAR", "color": B, "y": 33, "tam": 3.8, "ancho": 21, "fondo": "#1a2360", "forma": "rect"}],
        short="#1a2360", medias="#1a2360", mediasDetalle="#f3c317", arquero=gk("#17171a")),
    "newells-2001": kit(
        "Newell's", "2001", "Titular roja y negra a mitades", V01 + ": ante Racing",
        camiseta="#bb1226", dibujo={"tipo": "mitades", "color": "#161616"},
        cuello={"tipo": "redondo", "color": "#161616"}, puños={"color": "#161616", "ribetes": [B]},
        escudo={"fondo": "#bb1226", "borde": "#161616", "banda": "#161616", "lugar": "izquierda"},
        textos=[{"t": "LA CAPITAL", "color": B, "y": 30.2, "tam": 4.2, "ancho": 23, "gordo": True}],
        short="#161616", medias="#161616", mediasFranjas={"color": B, "n": 1, "desde": 1.2, "alto": 2},
        piezas=[{"d": "M12.5,8 L1.5,18.5 L4.75,22 L13.25,14.25 Z", "color": "#bb1226", "espejo": True},
                {"d": "M13.25,14.25 L4.75,22 L8,25.5 L14,20.5 Z", "color": "#161616", "espejo": True}]),
    "talleres-2001": kit(
        "Talleres", "2001", "Titular a bastones azul marino y blancos con mangas azules (CTI Móvil)",
        "Cuadros de Talleres en el Apertura 2001 (ante Racing y River)",
        camiseta=B, corte="raglan", dibujo={"tipo": "bastones", "colores": [B, "#18204a"], "n": 7},
        mangas="#18204a", mangasLisas=True, puños={"color": "#18204a", "ribetes": [B]},
        cuello={"tipo": "redondo", "color": "#18204a", "ribetes": [B]},
        escudo={"fondo": B, "borde": "#18204a", "lugar": "izquierda"},
        textos=[{"t": "CTI MÓVIL", "color": B, "y": 31.5, "tam": 4.2, "ancho": 18, "fondo": "#1e51a8",
                 "forma": "ovalo"}],
        short=B, medias=B, mediasDetalle="#18204a", arquero=gk("#17181d", medias=B)),
    "belgrano-2001": kit(
        "Belgrano", "2001", "Titular celeste con las franjas negras en los hombros", V01 + ": ante Racing",
        camiseta="#5cb0e8", tiras={"color": "#15161c", "n": 1, "grosor": 2.4, "hasta": "hombro"},
        tirantes={"color": "#1b1d26", "ancho": 3.4, "marcas": B},
        cuello={"tipo": "redondo", "color": "#15161c", "ribetes": [B]},
        escudo={"fondo": B, "borde": "#5cb0e8", "lugar": "izquierda", "x": 36.2, "ancho": 7.2},
        short="#15161c", medias="#15161c", mediasDetalle="#5cb0e8"),
    "huracan-2001": kit(
        "Huracán", "2001", "Titular blanca con mangas rojas (Fox Sports)",
        "Cuadros de Huracán en el Apertura 2001 (ante Racing y San Lorenzo)",
        camiseta=B, corte="raglan", mangas="#d3222e", mangasLisas=True, laterales="#d3222e",
        cuello={"tipo": "redondo", "color": B, "ribetes": ["#d3222e"]},
        escudo={"fondo": B, "borde": "#d3222e", "lugar": "izquierda"},
        textos=[{"t": "FOX", "color": "#141414", "y": 29, "tam": 6.4, "ancho": 14},
                {"t": "SPORTS", "color": "#141414", "y": 34, "tam": 4.4, "ancho": 18}],
        short=B, shortRibete="#d3222e", medias=B, mediasDetalle="#d3222e"),
    "sanlorenzo-2001": kit(
        "San Lorenzo", "2001", "Titular azulgrana a bastones con medias rojas", V01 + ": ante Racing",
        camiseta="#1d2266", dibujo={"tipo": "bastones", "colores": ["#1d2266", "#b31430"], "n": 7},
        cuello={"tipo": "redondo", "color": "#1d2266", "ribetes": [B]},
        escudo={"fondo": "#1d2266", "borde": "#b31430", "banda": B, "lugar": "izquierda"},
        textos=[{"t": "CableVisión", "color": B, "y": 33, "tam": 5, "ancho": 22, "estilo": "italic"}],
        short="#232c80", medias="#b31430", mediasDetalle="#1d2266"),
    "union-2001": kit(
        "Unión", "2001", "Titular a bastones blancos y rojos con vivos negros y la flecha en el pecho",
        "Fotos y videos de Unión en 2000-01 y 2001",
        camiseta=B, corte="raglan", dibujo={"tipo": "bastones", "colores": [B, "#cc1526"], "n": 7},
        mangas=B, mangasLisas=True, costura="#161616", puños={"color": B, "ribetes": ["#161616"]},
        cuello={"tipo": "v", "color": "#161616", "ribetes": ["#cc1526"]},
        escudo={"fondo": B, "borde": "#cc1526", "lugar": "izquierda"},
        flecha={"color": "#cc1526", "borde": "#161616", "y": 30},
        short=B, medias=B, mediasDetalle="#cc1526", arquero=gk("#3a1a21", short="#141416", medias=B)),
    "colon-2001": kit(
        "Colón", "2001", "Titular Puma roja con la franja negra en diagonal desde el cuello (200 VET)",
        V01 + ": ante Racing",
        camiseta="#c5171f", corte="raglan", costura="#151515", costuraAncho=2.8,
        cuello={"tipo": "redondo", "color": "#c5171f", "ribetes": ["#151515"]},
        textos=[{"t": "200", "color": B, "y": 30, "tam": 7.4, "ancho": 13},
                {"t": "VET", "color": B, "y": 35, "tam": 4, "ancho": 9, "fondo": "#151515", "forma": "rect"}],
        short=B, medias="#151515", mediasDetalle=B,
        arquero=gk("#12151f", cuello={"tipo": "redondo", "color": "#12151f", "ribetes": [B]}, corte="raglan",
                   mangas="#22409c", mangasLisas=True, costura="#9fd0ee",
                   textos=[{"t": "200", "color": B, "y": 31, "tam": 6.4, "ancho": 12}])),
    "estudiantes-2001": kit(
        "Estudiantes", "2001", "Titular a bastones finos rojos y blancos (Parmalat)", V01 + ": ante Racing",
        camiseta=B, dibujo={"tipo": "bastones", "colores": [B, "#cf1630"], "n": 11},
        cuello={"tipo": "redondo", "color": "#cf1630"}, puños="#cf1630",
        escudo={"fondo": B, "borde": "#cf1630", "lugar": "izquierda"},
        textos=[{"t": "✽", "color": "#1c2a68", "y": 28, "tam": 8},
                {"t": "parmalat", "color": "#1c2a68", "y": 33.6, "tam": 5.4, "ancho": 19, "estilo": "italic"}],
        short="#141414", medias="#141414",
        arquero=gk("#131315", short="#131315", medias=B, corte="raglan", costura="#6f745c",
                   textos=[{"t": "✽", "color": B, "y": 28, "tam": 8},
                           {"t": "parmalat", "color": B, "y": 33.6, "tam": 5.4, "ancho": 19, "estilo": "italic"}])),
    "boca-2001": kit(
        "Boca Juniors", "2001", "Titular Nike azul con franja amarilla ancha (Quilmes)", V01 + ": ante Racing",
        camiseta="#1c49ae", dibujo={"tipo": "franja", "color": "#f4c51d", "desde": 46, "hasta": 72},
        costados=[B], cuello={"tipo": "redondo", "color": "#1c49ae"}, puños="#1c49ae",
        escudo={"fondo": "#1c49ae", "borde": "#f4c51d", "y": 15.6},
        textos=[{"t": "Quilmes", "color": B, "y": 33.4, "tam": 6.4, "ancho": 24, "estilo": "italic", "gordo": True}],
        short="#1c49ae", medias="#1c49ae", mediasDetalle="#f4c51d",
        arquero=gk("#d9562c", cuello={"tipo": "redondo", "color": "#191b24", "ancho": 3.6}, short="#191b24", medias="#191b24")),
    "gimnasialp-2001": kit(
        "Gimnasia", "2001", "Titular Puma blanca con la franja azul (Manera)",
        V01 + ": ante Racing", camiseta=B, dibujo={"tipo": "franja", "color": "#1e2658", "desde": 46, "hasta": 74},
        cuello={"tipo": "redondo", "color": "#1e2658"}, puños="#1e2658",
        escudo={"fondo": B, "borde": "#1e2658", "lugar": "izquierda"},
        piezas=[{"d": "M20.4,28 H25.4 C28,28 28.6,26.6 32,26.6 C35.4,26.6 36,28 38.6,28 H43.6 V34.8 H38.6 C36,34.8 35.4,36.2 32,36.2 "
                      "C28.6,36.2 28,34.8 25.4,34.8 H20.4 Z", "color": "#28346f", "borde": "#c9d2ee", "grosor": 0.8}],
        textos=[{"t": "manera", "color": B, "y": 33.4, "tam": 5.6, "ancho": 20, "gordo": True}],
        short="#1e2658", shortRibete=B, medias=B),
    "nuevachicago-2001": kit(
        "Nueva Chicago", "2001", "Titular negra con bastones verdes y pantalón negro",
        "Cuadros de Chicago en el Apertura 2001 (ante Racing y Huracán)",
        camiseta="#121613", dibujo={"tipo": "bastones", "franjas": [["#121613", 1.5], ["#1b6e3e", 1.0]], "repetir": 3},
        mangas="#121613", mangasLisas=True, puños={"color": "#121613", "ribetes": ["#1b6e3e"]},
        cuello={"tipo": "redondo", "color": "#121613"}, tiras={"color": "#22884c", "n": 1, "grosor": 3, "hasta": "hombro"},
        escudo={"fondo": "#1b6e3e", "borde": B, "lugar": "centro", "y": 20.6, "ancho": 7.8},
        piezas=[{"d": "M29.30,13.10 L29.70,14.05 L30.73,14.14 L29.94,14.81 L30.18,15.81 L29.30,15.28 L28.42,15.81 L28.66,14.81 L27.87,14.14 L28.90,14.05 Z", "color": B}, {"d": "M34.70,13.10 L35.10,14.05 L36.13,14.14 L35.34,14.81 L35.58,15.81 L34.70,15.28 L33.82,15.81 L34.06,14.81 L33.27,14.14 L34.30,14.05 Z", "color": B}],
        short="#121613", medias="#121613", mediasDetalle="#1b6e3e",
        arquero=gk("#151515", corte="raglan", costura="#8a8a8a")),
    "chacarita-2001": kit(
        "Chacarita", "2001", "Titular a bastones rojos y negros con filetes blancos", V01 + ": ante Racing",
        camiseta="#c1141f",
        dibujo={"tipo": "bastones", "franjas": [["#c1141f", 2.0], ["#151515", 2.0], [B, 0.45]], "repetir": 2},
        cuello={"tipo": "v", "color": "#151515"}, puños="#151515",
        piezas=[{"d": "M25,5 L14.5,8.4 L12.5,8 L9,11.3 L14.2,14.4 L22,8 Z", "color": "#151515", "espejo": True},
                {"d": "M25.6,5.4 C23,10 19,14.4 14,18.2", "borde": B, "grosor": 0.8, "espejo": True}],
        short="#151515", medias="#151515", mediasDetalle="#c1141f"),
    "river-2001": kit(
        "River Plate", "2001", "Titular Adidas con la banda roja (Quilmes)", V01 + ": ante Racing",
        camiseta=B, dibujo={"tipo": "bandaR", "color": "#d6202c", "ancho": 8},
        tiras={"color": "#141414", "n": 3}, cuello={"tipo": "redondo", "color": "#141414"}, puños="#141414",
        textos=[{"t": "Quilmes", "color": "#141414", "y": 34, "tam": 5.4, "ancho": 19, "estilo": "italic"}],
        short="#141414", shortRibete=B, shortTiras=3, medias=B, mediasDetalle="#141414",
        arquero=gk("#16171c", corte="raglan", tiras={"color": "#a4a8af", "n": 3, "hasta": "cuello"},
                   textos=[{"t": "Quilmes", "color": B, "y": 31, "tam": 5.4, "ancho": 19, "estilo": "italic"}])),
    "banfield-2001": kit(
        "Banfield", "2001", "Titular blanca con la banda verde ancha (CartaSur)", V01 + ": ante Racing",
        camiseta=B, dibujo={"tipo": "bandaR", "color": "#1a9048", "ancho": 11, "pendiente": 0.95},
        cuello={"tipo": "polo", "color": "#1a9048"}, puños={"color": "#141a16", "ribetes": [B]},
        escudo={"fondo": "#1a9048", "borde": B, "lugar": "izquierda"},
        textos=[{"t": "CartaSur", "color": B, "y": 33, "tam": 5.6, "ancho": 22, "fondo": "#14743a", "forma": "rect",
                 "estilo": "italic"}],
        short=B, medias=B, mediasDetalle="#1a9048"),
    "lanus-2001": kit(
        "Lanús", "2001", "Titular granate con vivos blancos y cuello blanco (Royal)", V01 + ": ante Racing",
        camiseta="#611229", dibujo={"tipo": "franja", "color": B, "desde": 21, "hasta": 23.6, "cruzaMangas": False},
        costados=[B], cuello={"tipo": "polo", "color": B}, puños={"color": "#611229", "ribetes": [B, B]},
        escudo={"fondo": "#611229", "borde": B, "lugar": "izquierda", "y": 20.6},
        textos=[{"t": "ROYAL", "color": B, "y": 31.4, "tam": 5.6, "ancho": 22, "gordo": True},
                {"t": "♛", "color": B, "y": 39, "tam": 9}],
        short=B, medias=B, mediasDetalle="#611229"),
    "velez-2001": kit(
        "Vélez", "2001", "Suplente azul con vivos rojos y verdes, pantalón blanco", V01 + ": la final ante Racing",
        camiseta="#1d409f", corte="raglan", costura="#c9303c", puños={"color": "#1d409f", "ribetes": ["#2f9e55", B]},
        cuello={"tipo": "v", "color": B},
        escudo={"fondo": B, "borde": "#1d409f", "banda": "#1d409f", "lugar": "izquierda"},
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
# Camisetas armadas con fotos de otro partido de la misma temporada o que se vieron a medias.
SIN_VER_2001 = {("rc2001-f06", "belgrano")}
ARQUEROS.update({
    ("rc2001-f07", "racingclub"): GK_NEGRO,
    ("rc2001-f11", "racingclub"): GK_CELESTE_GRIS,
})


# Fabricante de cada camiseta: visto en los cuadros o listado en las fuentes de la temporada. Sin dato
# confirmado (Belgrano, Rafaela, Banfield y Central 2014; Talleres y Banfield 2001) no se dibuja ninguno.
MARCAS = {
    "racing-2014-titular": m("topper", AZUL),
    "racing-2014-suplente": m("topper", B),
    "defensayjusticia-2014": m("texto", "#146b2a", "Lyon"),
    "sanlorenzo-2014": m("lotto", B, mangas=True, mangasFondo="#d0142c", pecho=False),
    "tigre-2014": m("kappa", B, mangas=True),
    "arsenal-2014": m("lotto", "#d52a45", mangas=True, mangasFondo="#c8142f", colorMangas=B),
    "independiente-2014": m("puma", B),
    "lanus-2014": m("texto", B, "KDY"),
    "newells-2014": m("topper", B),
    "boca-1415-titular": m("nike", "#f4c51d"),
    "estudiantes-2014": m("adidas", "#151515"),
    "velez-2014": m("topper", B),
    "olimpo-2014": m("kappa", "#151515", mangas=True, x=17.6, y=14.6, tam=0.75),
    "gimnasialp-2014": m("texto", B, "penalty"),
    "quilmes-2014": m("lotto", B, mangas=True, mangasFondo="#d0142c", tam=0.8),
    "river-1415-titular": m("adidas", "#141414"),
    "godoycruz-2014": m("lotto", B, mangas=True, mangasFondo="#d0142c", pecho=False),
    "argentinosjuniors-2001": m("texto", B, "envion"),
    "independiente-2001": m("topper", B),
    "rosariocentral-2001": m("puma", B),
    "newells-2001": m("texto", B, "mitre"),
    "belgrano-2001": m("texto", "#15161c", "mitre", x=27.6, tam=0.85),
    "huracan-2001": m("texto", "#141414", "envion"),
    "sanlorenzo-2001": m("texto", B, "signia"),
    "union-2001": m("texto", "#161616", "mitre", fondo=B),
    "colon-2001": m("puma", B),
    "estudiantes-2001": m("texto", "#151515", "mitre", fondo=B),
    "boca-2001": m("nike", B, x=32, y=22.1, tam=0.8),
    "gimnasialp-2001": m("puma", "#1e2658"),
    "nuevachicago-2001": m("texto", B, "penalty", x=20.6, tam=0.85),
    "chacarita-2001": m("texto", B, "mitre"),
    "river-2001": m("adidas", "#141414"),
    "lanus-2001": m("texto", B, "le coq", y=20.6),
    "velez-2001": m("texto", B, "FILA"),
}
# Detalles que solo van en la copia de las camisetas compartidas con otras campañas (Boca y River 2014):
# la foto de la prenda de la temporada (footyheadlines.com) muestra el BBVA grande en el pecho.
AJUSTES = {
    "boca-1415-titular": {"dibujo": {"tipo": "franja", "color": "#f6b91a", "desde": 43, "hasta": 65},
                          "textos": [{"t": "BBVA", "color": "#0d1d4f", "y": 31.2, "tam": 7, "ancho": 21, "gordo": True}]},
    "river-1415-titular": {"textos": [{"t": "BBVA", "color": "#141414", "y": 32.5, "tam": 7.8, "ancho": 21,
                                       "gordo": True}]},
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
    "banfield": 9.4, "velezsarsfield": 9.6, "huracan": 9.6, "gimnasialp": 9.4, "chacarita": 12.2,
}
# Altura del escudo y de la marca cuando la camiseta no dice otra: los dos en la misma línea.
Y_PECHO = 17.4


def claro(color):
    r, g, b = (int(color[i:i + 2], 16) for i in (1, 3, 5))
    return (r * 299 + g * 587 + b * 114) / 1000 > 150


def del_club(buzo, slug, marca, parche=None):
    """El buzo del arquero con el escudo y, si no trae otra, la marca del equipo en un color que se vea."""
    out = con_escudo(buzo, slug, None)
    if marca and "marca" not in out:
        out["marca"] = {**marca, "color": "#15161c" if claro(out["camiseta"]) else B}
        if not marca.get("mangasFondo"):
            out["marca"].pop("colorMangas", None)
        else:
            out["marca"]["colorMangas"] = B
        for k in ("fondo", "x", "y", "tam"):
            out["marca"].pop(k, None)
        out["marca"]["y"] = out["escudo"].get("y", Y_PECHO)
    if parche and "insignia" not in out:
        out["insignia"] = parche
    return out


def con_escudo(prenda, slug, ref):
    """Copia de la camiseta (o del buzo) con el escudo del club. `ref` = el escudo genérico que dice dónde va."""
    ref = ref or prenda.get("escudo") or {"lugar": "izquierda"}
    centro = ref.get("lugar") != "izquierda"
    e = {"img": f"escudos/{slug}.png", "lugar": "centro" if centro else "izquierda",
         "ancho": ref.get("ancho") or ESCUDO_ANCHO[slug], "y": ref.get("y", Y_PECHO)}
    if "x" in ref:
        e["x"] = ref["x"]
    return {**prenda, "escudo": e}


def aplicar(kits, matches):
    for kid, v in {**KITS, **KITS_2001}.items():
        kits["kits"][kid] = v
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
            ref = original.get("escudo")
            # Las camisetas que ya usan otras campañas (Boca y River 2014) no se tocan: va una copia.
            propia = kid if kid in KITS or kid in KITS_2001 else kid + "-escudo"
            prenda = {**con_escudo(original, slug, ref), **AJUSTES.get(kid, {})}
            marca = MARCAS.get(kid)
            if marca:
                prenda["marca"] = {"y": Y_PECHO, **marca}
            prenda["arquero"] = del_club(original.get("arquero") or GK_SIN_VER, slug, marca)
            kits["kits"][propia] = prenda
            entrada = {"kit": propia, "estado": ver, "fuente": V01 if mid in POR_PARTIDO_2001 else V14}
            if (mid, slug) in ARQUEROS:
                entrada["arquero"] = del_club(ARQUEROS[(mid, slug)], slug, marca, original.get("insignia"))
            fila[slug] = entrada
        camp["partidos"][mid] = fila
    kits["campanas"]["previa-racing"] = camp
