"""Camisetas de las campañas de Racing (lo usa scripts/previa-racing.py).

Cada kit sale de cuadros de los videos del partido en YouTube (i.ytimg.com). `POR_PARTIDO` dice qué se puso cada
equipo en cada partido; lo que no está ahí usa el porDefecto. `confirmado` = se vio en ese partido.
"""

C, B, AZUL = "#63b9ea", "#ffffff", "#141c3f"


def kit(equipo, temporada, nombre, fuente, **forma):
    return {"equipo": equipo, "temporada": temporada, "nombre": nombre, **forma, "fuente": fuente}


def gk(color, cuello=None, short=None, medias=None, **extra):
    """Buzo del arquero. El rival sin `arquero` usa el buzo genérico: no se lo vio en ningún cuadro."""
    return {"camiseta": color, "cuello": cuello or color, "short": short or color, "medias": medias or color, **extra}


# Saja (e Ibáñez ante Rafaela) de celeste entero en todos los partidos donde se lo ve.
SAJA = gk("#9ed3ef", cuello=B)


V14 = "Cuadros de los videos del Torneo de Transición 2014 (Fútbol para Todos)"

KITS = {
    "racing-2014-titular": kit(
        "Racing Club", "2014", "Titular Topper 2014 (bastones anchos celestes y blancos, «dueño de una pasión»)",
        V14 + ": Milito, Hauche y Bou de frente y de espaldas",
        camiseta=B, dibujo={"tipo": "bastones", "colores": [C, B], "n": 7}, tajos=AZUL,
        cuello={"tipo": "redondo", "color": B, "ribetes": ["#cfe8f6"]}, puños={"color": C, "ribetes": [B]},
        escudo={"fondo": B, "borde": AZUL, "banda": C, "lugar": "izquierda"},
        textos=[{"t": "dueño", "color": AZUL, "y": 28.5, "tam": 8, "ancho": 21, "estilo": "italic"},
                {"t": "de una pasión", "color": AZUL, "y": 33, "tam": 3.6, "ancho": 20, "estilo": "italic"}],
        short="#161e3d", medias="#161e3d", mediasDetalle=C, arquero=SAJA),
    "racing-2014-suplente": kit(
        "Racing Club", "2014", "Suplente Topper 2014 (azul petróleo con hombros más claros y puños celestes)",
        V14 + ": ante Arsenal, Belgrano, Rafaela y Banfield",
        camiseta="#14264a", dibujo={"tipo": "franja", "color": "#1d6fb8", "desde": 0, "hasta": 30},
        laterales="#14264a", tajos="#36aee0", puños={"color": "#36aee0", "ribetes": ["#14264a"]},
        cuello={"tipo": "redondo", "color": "#101a36"},
        escudo={"fondo": B, "borde": "#36aee0", "lugar": "izquierda"},
        textos=[{"t": "dueño", "color": B, "y": 28.5, "tam": 8, "ancho": 21, "estilo": "italic"},
                {"t": "de una pasión", "color": B, "y": 33, "tam": 3.6, "ancho": 20, "estilo": "italic"}],
        short="#101c36", medias="#101c36", mediasDetalle="#36aee0", arquero=SAJA),
    "defensayjusticia-2014": kit(
        "Defensa y Justicia", "2014", "Titular amarilla con verde (DAR SALUD)", V14 + ": partido ante Racing",
        camiseta="#f5da1c", dibujo={"tipo": "franja", "color": "#229a3c", "desde": 80, "hasta": 92},
        laterales="#229a3c", cuello={"tipo": "v", "color": "#229a3c"}, puños="#229a3c",
        escudo={"fondo": "#229a3c", "borde": "#f5da1c", "lugar": "izquierda"},
        textos=[{"t": "DAR SALUD", "color": "#3b3b2a", "y": 31, "tam": 4.6, "ancho": 20}],
        short="#f5da1c", medias="#f5da1c", mediasDetalle="#229a3c", arquero=gk("#6d2c84")),
    "sanlorenzo-2014": kit(
        "San Lorenzo", "2014", "Titular Lotto azulgrana con pantalón blanco", V14 + ": partido ante Racing",
        camiseta="#151a45", dibujo={"tipo": "bastones", "colores": ["#151a45", "#bd1230"], "n": 7},
        cuello={"tipo": "v", "color": "#bd1230"}, puños="#bd1230",
        textos=[{"t": "BancoCiudad", "color": B, "y": 30, "tam": 4.4, "ancho": 21}],
        short=B, shortRibete="#bd1230", medias=B, mediasDetalle="#bd1230"),
    "tigre-2014": kit(
        "Tigre", "2014", "Titular violeta con rayas rojas en diagonal (Macro)", V14 + ": partido ante Racing",
        camiseta="#3b2a80", dibujo={"tipo": "diagonales", "color": "#d61f37", "paso": 6.4, "grosor": 1.5},
        cuello={"tipo": "redondo", "color": "#3b2a80"}, puños="#2456b8",
        textos=[{"t": "Macro", "color": B, "y": 28, "tam": 6, "ancho": 16}],
        short=B, medias=B, mediasDetalle="#2456b8", arquero=gk("#4a2a86", short="#1c1c22")),
    "arsenal-2014": kit(
        "Arsenal", "2014", "Titular Lotto blanca con banda roja y costados celestes", V14 + ": partido ante Racing",
        camiseta=B, laterales="#8fd3f0",
        dibujo={"tipo": "bandaR", "color": "#d52a45", "ancho": 9, "pendiente": 1.0, "centro": 36},
        cuello={"tipo": "redondo", "color": B, "ribetes": ["#cfd6dc"]}, puños="#8fd3f0",
        textos=[{"t": "LA NUEVA", "color": "#f4c542", "y": 34, "tam": 4.2, "ancho": 17, "fondo": "#4a1d22", "forma": "rect"}],
        short=B, shortRibete="#8fd3f0", medias="#79b8e8", mediasFranjas={"color": "#d52a45", "n": 1, "desde": 8, "alto": 2},
        arquero=gk("#c8162b", short="#181818")),
    "independiente-2014": kit(
        "Independiente", "2014", "Titular Puma roja entera (OCA)", V14 + ": el clásico ante Racing",
        camiseta="#d0121d", cuello={"tipo": "redondo", "color": B}, puños="#d0121d",
        textos=[{"t": "OCA", "color": B, "y": 31, "tam": 7.5, "ancho": 16}],
        short="#d0121d", medias="#d0121d", arquero=gk("#16181f")),
    "lanus-2014": kit(
        "Lanús", "2014", "Titular granate (YAMAHA)", V14 + ": partido ante Racing",
        camiseta="#5e1830", cuello={"tipo": "v", "color": "#5e1830", "ribetes": ["#3f0f20"]},
        escudo={"fondo": "#5e1830", "borde": "#e9d9de", "lugar": "izquierda", "estrellas": 2},
        textos=[{"t": "YAMAHA", "color": B, "y": 33, "tam": 6.2, "ancho": 21}],
        short="#5e1830", medias="#5e1830", arquero=gk("#17181c")),
    "newells-2014": kit(
        "Newell's", "2014", "Titular Topper roja y negra a mitades", V14 + ": partido ante Racing",
        camiseta="#c8102e", dibujo={"tipo": "mitades", "color": "#151515"},
        cuello={"tipo": "redondo", "color": "#151515"}, puños="#c8102e",
        textos=[{"t": "BancoCiudad", "color": B, "y": 31, "tam": 4.4, "ancho": 21}],
        short=B, medias=B, mediasDetalle="#c8102e",
        arquero=gk("#35aee8", cuello="#14204a")),
    "belgrano-2014": kit(
        "Belgrano", "2014", "Suplente blanca con cuello y puños celeste violáceo", V14 + ": partido ante Racing",
        camiseta=B, cuello={"tipo": "v", "color": "#8ea2e0"}, puños="#8ea2e0",
        escudo={"fondo": "#8ea2e0", "borde": "#2b3560", "lugar": "izquierda"}, short=B, medias=B,
        arquero=gk("#23884c", cuello="#151515", short="#151515", medias=B)),
    "rafaela-2014": kit(
        "Atlético de Rafaela", "2014", "Titular blanca con bastones celestes anchos (SanCor)",
        V14 + ": los dos goles a Racing",
        camiseta=B, dibujo={"tipo": "bastones", "colores": ["#2585dc", B], "n": 5},
        mangas="#2585dc", mangasLisas=True, puños=B, cuello={"tipo": "redondo", "color": B},
        textos=[{"t": "SanCor", "color": B, "y": 31, "tam": 6, "ancho": 19, "fondo": "#1747a6", "forma": "ovalo",
                 "estilo": "italic"}],
        short=B, medias=B, mediasDetalle="#2585dc"),
    "estudiantes-2014": kit(
        "Estudiantes", "2014", "Titular a bastones rojos y blancos, cuello negro (DIRECTV)",
        V14 + ": partido ante Racing",
        camiseta=B, dibujo={"tipo": "bastones", "colores": ["#cf1228", B], "n": 7}, laterales="#151515",
        cuello={"tipo": "v", "color": "#151515"}, puños="#151515",
        textos=[{"t": "DIRECTV", "color": B, "y": 30, "tam": 4.6, "ancho": 20, "fondo": "#151515", "forma": "rect"}],
        short="#151515", medias="#151515", arquero=gk("#1a1c20")),
    "velez-2014": kit(
        "Vélez", "2014", "Azul con pantalón blanco", V14 + ": partido ante Racing",
        camiseta="#1d3a98", cuello={"tipo": "redondo", "color": B}, puños=B, short=B, medias=B,
        mediasDetalle="#1d3a98", arquero=gk("#ea3b8b")),
    "olimpo-2014": kit(
        "Olimpo", "2014", "Titular Kappa amarilla a bastones negros (Bingo Bahía)", V14 + ": partido ante Racing",
        camiseta="#f4ba1b", dibujo={"tipo": "bastones", "colores": ["#f4ba1b", "#151515"], "n": 5},
        mangas="#f4ba1b", mangasLisas=True, cuello={"tipo": "redondo", "color": "#151515"}, puños="#151515",
        textos=[{"t": "BINGO", "color": "#151515", "y": 33, "tam": 4.8, "ancho": 16, "fondo": B, "forma": "rect"}],
        short=B, medias="#f4ba1b", mediasDetalle="#151515"),
    "gimnasialp-2014": kit(
        "Gimnasia", "2014", "Azul marino con franja blanca ancha", V14 + ": partido ante Racing",
        camiseta="#141f43", dibujo={"tipo": "franja", "color": B, "desde": 44, "hasta": 76},
        cuello={"tipo": "v", "color": "#141f43"}, short=B, medias=B, mediasDetalle="#141f43"),
    "banfield-2014": kit(
        "Banfield", "2014", "Titular blanca con banda verde y medias a rayas", V14 + ": partido ante Racing",
        camiseta=B, dibujo={"tipo": "bandaR", "color": "#13803e", "ancho": 6, "pendiente": 0.9, "centro": 30},
        cuello={"tipo": "v", "color": "#13803e"}, puños="#13803e", short=B, shortRibete="#13803e",
        medias="#13803e", mediasFranjas={"color": B, "n": 3, "desde": 2, "alto": 2.6}),
    "quilmes-2014": kit(
        "Quilmes", "2014", "Azul marino con pantalón blanco (Quilmes)", V14 + ": partido ante Racing",
        camiseta="#131f3c", cuello={"tipo": "redondo", "color": "#131f3c", "ribetes": [B]}, puños="#2f9ad4",
        textos=[{"t": "Quilmes", "color": B, "y": 31, "tam": 7, "ancho": 21, "estilo": "italic"}],
        short=B, medias=B, mediasDetalle="#131f3c"),
    "rosariocentral-2014": kit(
        "Rosario Central", "2014", "Titular amarilla y azul con pantalón blanco", V14 + ": partido ante Racing",
        camiseta="#f6c612", dibujo={"tipo": "bastones", "colores": ["#f6c612", "#15235e"], "n": 7},
        cuello={"tipo": "redondo", "color": "#15235e"}, short=B, medias=B, arquero=gk("#1b1b1f")),
    "godoycruz-2014": kit(
        "Godoy Cruz", "2014", "Azul Lotto con rayitas blancas abajo, cuello y pantalón blancos",
        V14 + ": la final del torneo ante Racing",
        camiseta="#2039a0", dibujo={"tipo": "bastones", "franjas": [["#2039a0", 2.4], [B, 0.35]], "repetir": 4, "desde": 48},
        cuello={"tipo": "v", "color": B}, puños=B,
        textos=[{"t": "Mendoza", "color": B, "y": 28, "tam": 5.4, "ancho": 19, "estilo": "italic"},
                {"t": "CASINO", "color": "#ff5a5a", "y": 40, "tam": 4.4, "ancho": 15}],
        short=B, shortRibete="#2039a0", medias=B, mediasDetalle="#2039a0"),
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
    ("espn-399350", "riverplate"): gk("#3fae2a", cuello="#e3e31a", tiras={"color": "#e3e31a", "n": 3}),
}


def aplicar(kits, matches):
    for kid, v in KITS.items():
        kits["kits"][kid] = v
    camp = {"porDefecto": DEFECTO, "partidos": {}}
    vistos = {m["id"]: m for m in matches}
    for mid, (racing, rival) in POR_PARTIDO.items():
        m = vistos.get(mid)
        if not m:
            continue
        otro = m["awaySlug"] if m["homeSlug"] == "racingclub" else m["homeSlug"]
        fila = {}
        for slug, kid in (("racingclub", racing), (otro, rival)):
            assert kid in kits["kits"], kid
            entrada = {"kit": kid, "estado": "confirmado", "fuente": V14}
            if (mid, slug) in ARQUEROS:
                entrada["arquero"] = ARQUEROS[(mid, slug)]
            fila[slug] = entrada
        camp["partidos"][mid] = fila
    kits["campanas"]["previa-racing"] = camp
