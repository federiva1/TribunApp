#!/usr/bin/env python3
"""Los nombres de los auspiciantes de las campañas de Racing (2001 y 2014), pasados de letra a dibujo.

Con <text> cada teléfono usaba su tipografía y «Quilmes» o «LA CAPITAL» no se parecían a los de la camiseta.
Acá cada nombre toma una tipografía libre (SIL OFL) elegida mirando la foto y queda como contorno, igual en todos lados.
Escribe js/kit-letras-racing.js (`window.KIT_LETRAS`), que carga previa-racing.html antes de kit-figura.js: en la camiseta,
`d` dice qué clave usar (lo pone previa-racing-kits.py). Sin el archivo, la palabra sale con <text>, como antes.
Solo hace falta correrlo si cambia un nombre:

    pip install fonttools brotli
    mkdir fuentes && cd fuentes && npm pack @fontsource/{familia} && tar xzf … -C {familia}
    python3 scripts/previa-racing-letras.py fuentes
"""

import json
import sys
from pathlib import Path

from fontTools.pens.basePen import BasePen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.ttLib import TTFont

SALIDA = Path(__file__).resolve().parent.parent / "js" / "kit-letras-racing.js"
ANCHO = 500   # unidades enteras: con coordenadas relativas el archivo queda en la mitad

# clave: (texto, familia, peso, estilo, opciones). Opciones: aire (entre letras, en em), ancho (estira o angosta),
# inclina (grados). La clave es el texto del auspiciante en previa-racing-kits.py.
LETRAS = {
    "Quilmes": ("Quilmes", "oleo-script", 700, "normal", {"inclina": 6}),
    "CartaSur": ("CartaSur", "carter-one", 400, "normal", {}),
    "LA CAPITAL": ("LA CAPITAL", "alfa-slab-one", 400, "normal", {"ancho": 1.05}),
    "Lago": ("Lago", "alfa-slab-one", 400, "normal", {"aire": 0.03}),
    "DAR SALUD": ("DAR SALUD", "libre-caslon-text", 700, "normal", {"aire": 0.04}),
    "QUÍMICOS": ("QUÍMICOS", "barlow", 700, "normal", {"aire": 0.06}),
    "ELECTROQUÍMICOS": ("ELECTROQUÍMICOS", "barlow", 700, "normal", {"aire": 0.06}),
    "Rápido Tata": ("Rápido Tata", "nunito", 900, "italic", {}),
    "Banco Ciudad": ("Banco Ciudad", "fira-sans", 700, "normal", {}),
    "Macro": ("Macro", "source-sans-3", 700, "normal", {}),
    "Kappa": ("Kappa", "nunito", 900, "normal", {"ancho": 1.15}),
    "CBSé": ("CBSé", "archivo-black", 400, "normal", {"ancho": 0.8, "inclina": 4}),
    "»OCA": ("»OCA", "nunito", 900, "normal", {}),
    "YAMAHA": ("YAMAHA", "archivo-black", 400, "normal", {}),
    "BBVA": ("BBVA", "archivo", 800, "normal", {"aire": 0.02}),
    "DIRECTV": ("DIRECTV", "barlow-semi-condensed", 700, "normal", {"aire": 0.03}),
    "Mendoza": ("MendozA", "nunito", 800, "normal", {}),
    "CATA": ("CATA", "montserrat", 900, "italic", {}),
    # Las letras en arco de «LAUCHA», el buzo de Lucchetti (Banfield 2001).
    **{q: (q, "archivo-black", 400, "normal", {}) for q in "LAUCH"},
    "RACING": ("RACING", "barlow-semi-condensed", 700, "normal", {"aire": 0.16}),
    "SKY": ("SKY", "exo-2", 900, "italic", {}),
    # La palabra ancha y chata del pecho de Racing 2001.
    "RACING-2001": ("RACING", "saira", 600, "normal", {"ancho": 1.62, "aire": 0.2}),
    "TELEVISION SATELITAL": ("TELEVISION SATELITAL", "open-sans", 700, "normal", {"ancho": 0.92}),
    "TELEVISION": ("TELEVISION", "barlow", 700, "normal", {"aire": 0.05}),
    "SATELITAL": ("SATELITAL", "barlow", 700, "normal", {"aire": 0.05}),
    "AMANCO": ("AMANCO", "cinzel", 900, "normal", {"ancho": 1.1}),
    "TUBOSISTEMAS": ("TUBOSISTEMAS", "archivo-black", 400, "normal", {"aire": 0.02}),
    # La H de Cablehogar son cuatro pastillas de colores: van aparte, en la camiseta.
    "CABLE": ("CABLE", "fira-sans", 700, "italic", {"aire": 0.05}),
    "OGAR": ("OGAR", "fira-sans", 700, "italic", {"aire": 0.02}),
    "CTi": ("CTı", "montserrat", 800, "italic", {}),
    "Diario": ("Diario", "barlow-condensed", 700, "normal", {"aire": 0.02}),
    "MÓVIL": ("MÓVIL", "exo-2", 800, "italic", {"ancho": 1.25}),
    "CableVisión": ("CableVisión", "archivo", 700, "normal", {"aire": -0.03}),
    "200": ("200", "barlow-condensed", 800, "normal", {"ancho": 0.86}),
    "VET": ("VET", "barlow", 800, "italic", {}),
    "parmalat": ("parmalat", "archivo", 700, "normal", {"aire": -0.035, "ancho": 0.94}),
    "manera": ("manera", "archivo", 700, "normal", {}),
    "FIDEOS": ("FIDEOS", "libre-caslon-text", 700, "normal", {"aire": 0.02}),
    "signia": ("signia", "nunito", 800, "normal", {}),
    # «adidas» a secas es el logo de las tres tiras.
    "adidas-palabra": ("adidas", "montserrat", 700, "normal", {"aire": -0.02}),
    "CASLA": ("CASLA", "league-gothic", 400, "normal", {"ancho": 0.8, "aire": 0.02}),
    "nanque": ("nanque", "nunito", 900, "normal", {"ancho": 1.25}),
    "le coq sportif": ("le coq sportif", "varela-round", 400, "normal", {"aire": -0.02}),
    "PENALTY": ("PENALTY", "archivo", 900, "italic", {"ancho": 0.9}),
    "C.A.N.CH.": ("C.A.N.CH.", "barlow-condensed", 700, "normal", {"aire": 0.02, "ancho": 1.1}),
    "YBK": ("YBK", "barlow-condensed", 700, "normal", {}),
    "creativa": ("creativa", "barlow-condensed", 700, "normal", {}),
    "TOPPER": ("TOPPER", "exo-2", 800, "italic", {}),
    "penalty": ("penalty", "nunito", 900, "italic", {}),
    "Mitre": ("Mitre", "alfa-slab-one", 400, "normal", {"inclina": 12, "ancho": 0.8}),
    "Mtr": ("Mtr", "alfa-slab-one", 400, "normal", {"inclina": 12, "ancho": 0.8}),
    "Lotería de": ("Lotería de", "nunito", 800, "normal", {}),
    "la Provincia": ("la Provincia", "nunito", 800, "normal", {}),
    "BAHÍA BLANCA": ("BAHÍA BLANCA", "nunito", 900, "normal", {}),
    "Gobierno de Bahía Blanca": ("Gobierno de Bahía Blanca", "archivo", 700, "normal", {}),
    "Polacrin.": ("Polacrin.", "nunito", 900, "normal", {}),
    "SAJA": ("SAJA", "archivo-black", 400, "normal", {}),
    "envión": ("envión", "exo-2", 800, "italic", {}),
    "Lyon": ("LYON", "barlow", 800, "italic", {"aire": 0.04}),
    "KDY": ("KDY", "exo-2", 900, "italic", {}),
    "lotto": ("lotto", "nunito", 900, "normal", {"ancho": 1.2}),
    "olympikus": ("olympikus", "exo-2", 800, "italic", {}),
    "Banco": ("Banco", "nunito", 900, "normal", {}),
    "Provincia": ("Provincia", "nunito", 900, "normal", {}),
    "Banco Municipal": ("Banco Municipal", "libre-caslon-text", 700, "normal", {}),
    "URQUIZA": ("URQUIZA", "montserrat", 900, "italic", {}),
    "NEC": ("NEC", "archivo", 800, "normal", {"ancho": 1.25}),
    "SANCOR": ("SANCOR", "montserrat", 800, "normal", {}),
    "SEGUROS": ("SEGUROS", "montserrat", 800, "normal", {}),
    "Prevención": ("Prevención", "nunito", 800, "normal", {}),
    "Salud": ("Salud", "nunito", 800, "normal", {}),
    "LIDERAR": ("LIDERAR", "fira-sans", 700, "normal", {"aire": 0.02}),
    "PLP": ("PLP", "archivo", 800, "normal", {"ancho": 1.1}),
    "RapiCuota$": ("RapiCuota$", "carter-one", 400, "normal", {"aire": 0.03}),
    "NETSHOES": ("NETSHOES", "exo-2", 800, "normal", {"aire": 0.03}),
    "reusch": ("reusch", "nunito", 900, "normal", {}),
    "OLYMPIKUS": ("OLYMPIKUS", "exo-2", 900, "italic", {}),
    "Bahía Verde": ("Bahía Verde", "nunito", 800, "italic", {}),
    "MUNICIPIO": ("MUNICIPIO", "barlow", 700, "normal", {}),
    "LANÚS": ("LANÚS", "barlow", 700, "normal", {}),
    "NET": ("NET", "exo-2", 300, "normal", {}),
    "EL SURCO": ("EL SURCO", "barlow", 700, "normal", {"aire": 0.05}),
    "despegar": ("despegar", "nunito", 900, "normal", {}),
    "Sinteplast": ("Sinteplast", "nunito", 900, "italic", {}),
    "UM": ("UM", "libre-caslon-text", 700, "normal", {}),
    "UNIVERSIDAD": ("UNIVERSIDAD", "barlow", 700, "normal", {}),
    "DE MORÓN": ("DE MORÓN", "barlow", 700, "normal", {}),
    # La marca Penalty de 2014 (Gimnasia y Banfield): el ala va aparte, calcada.
    "PENALTY-2014": ("PENALTY", "exo-2", 700, "italic", {"ancho": 1.15, "aire": 0.02}),
    "20°": ("20º", "archivo", 800, "normal", {}),
    "CAMPEÓN": ("CAMPEÓN", "archivo", 700, "normal", {}),
    "MUNDIAL": ("MUNDIAL", "archivo", 700, "normal", {}),
    "CHEVROLET": ("CHEVROLET", "montserrat", 700, "normal", {}),
    "Polacrin": ("Polacrin", "nunito", 900, "normal", {}),
    "20 AÑOS": ("20 AÑOS", "barlow", 700, "normal", {}),
    "FOX": ("FOX", "anton", 400, "normal", {"ancho": 1.42, "aire": -0.02}),
    "SPORTS": ("SPORTS", "anton", 400, "normal", {"ancho": 1.15, "aire": 0.01}),
    "PONEMOS TODO": ("PONEMOS TODO", "archivo-black", 400, "normal", {"ancho": 0.85}),
    # Las que suman las camisetas de los torneos completos (scripts/torneos-kits.py).
    "Francés": ("Francés", "open-sans", 400, "normal", {}),
    "espíritu grande": ("espíritu grande", "nunito", 400, "normal", {}),
    "Auditoría": ("Auditoría", "nunito", 700, "normal", {}),
    "7": ("7", "archivo-black", 400, "normal", {"ancho": 0.9}),
    "40": ("40", "archivo-black", 400, "normal", {}),
    "75": ("75", "archivo", 700, "normal", {"ancho": 1.1}),
}

# Lo que no es letra, en el mismo cuadro de 500 unidades: la flechita de Mitre (camisetas de 2001) y la viborita de Envión.
DIBUJOS = {
    # La cinta con los colores de Italia adentro del cuello de Vélez 2014: va tres veces, una por color.
    "cinta-cuello": "M-250-30Q0 60 250-30L246-8Q0 84-246-8Z",
    # El «200» de Colón 2001, alto y de trazo recto (el 2 parece una Z).
    # El frente liso del cuello de Gimnasia 2001 (en centésimos): ahí se cortan los vivos azules.
    "cuello-frente": "M-250-150Q0-60 250-150L300 40Q0 130-300 40Z",
    "200-vet": "M-228-181H-92V-96L-163 108H-96V181H-250V112L-181-108H-228ZM-72-181H78V181H-72ZM-18-124V124H24V-124ZM100-181H250V181H100ZM154-124V124H196V-124Z",
    # El óvalo inclinado de SKY (Chacarita 2001).
    "sky-2001-ovalo": "M94-193C152-196 226-164 243-118C250-96 247-74 239-52C224-8 200 46 168 79C134 114 86 145 37 163C-10 181-66 200-112 196C-152 192-196 178-215 144C-236 108-254 62-249 22C-245-22-222-66-187-99C-148-136-88-160-37-174C6-186 50-191 94-193Z",
    # Nanque (Banfield 2001): dos mitades negras con la estrella de cuatro puntas al medio.
    "nanque-ojo": "M-250 0C-214-86-130-150-40-160H40C130-150 214-86 250 0C214 86 130 150 40 160H-40C-130 150-214 86-250 0ZM0-118C-14-44-52-10-190 0C-52 10-14 44 0 118C14 44 52 10 190 0C52-10 14-44 0-118Z",
    "mitre-flecha": "M-250-170L250 0L-250 170L-190 70L40 0L-190-70Z",
    "estrella": "M0-250L58-81L238-77L95 31L147 202L0 100L-147 202L-95 31L-238-77L-58-81Z",
    "envion-vibora": "M-250-20C-120-90 20-120 130-100C210-85 250-40 240 10C230 60 170 90 120 60C90 40 95 0 125-10C130 20 160 30 175 5C185-30 150-60 90-65C-10-72-120-50-250-20Z",
}
# La cara de Rodrigo con «¡No me olviden!», la dedicatoria y la firma (Belgrano 2001): calcada de la foto de la prenda en
# capas de grises, de la más oscura a la más clara.
ESTAMPA = Path(__file__).resolve().parent / "datos" / "estampa-belgrano-2001.json"
# Los auspiciantes con letra propia (Quilmes, CartaSur, Royal, SKY, flecha BUS, Penalty) y el gallo de Le Coq: calcados de las
# fotos de las camisetas de 2001 que mandó Fede.
LOGOS = Path(__file__).resolve().parent / "datos" / "logos-rivales-2001.json"
# «dueño de una pasión», el Topper con la flecha arriba, Quilmes, SanCor y el dragón del buzo de Saja, calcados de los cuadros
# de 2014; La Nueva, JHG, Tersuave, Provincia, Bingo Bahía, la Copa de 1967 y demás, de las fotos de las prendas.
LOGOS_2014 = Path(__file__).resolve().parent / "datos" / "logos-2014.json"


class Trazo(BasePen):
    """Path con coordenadas relativas y enteras."""

    def __init__(self, glifos):
        super().__init__(glifos)
        self.out, self.p = [], (0, 0)

    def _rel(self, letra, *pts):
        base, nums = self.p, []
        for x, y in pts:
            q = (round(x), round(y))
            nums += [q[0] - base[0], q[1] - base[1]]
        self.p = q
        self.out.append(letra + "".join((str(n) if n < 0 or not i else " " + str(n)) for i, n in enumerate(nums)))

    def _moveTo(self, p):
        self._rel("m", p)
        self.ini = self.p

    def _lineTo(self, p):
        self._rel("l", p)

    def _curveToOne(self, a, b, c):
        self._rel("c", a, b, c)

    def _qCurveToOne(self, a, b):
        self._rel("q", a, b)

    def _closePath(self):
        self.out.append("z")
        self.p = self.ini


def dibujo(fuentes, texto, familia, peso, estilo, op):
    """El texto como path de ANCHO unidades, centrado; las letras altas quedan centradas en y = 0."""
    from math import radians, tan
    f = TTFont(next((fuentes / familia / "package" / "files").glob(f"{familia}-latin-{peso}-{estilo}.woff2")))
    glifos, cmap, em = f.getGlyphSet(), f.getBestCmap(), f["head"].unitsPerEm
    kern = {}
    if "GPOS" in f:
        for lk in f["GPOS"].table.LookupList.Lookup:
            for st in lk.SubTable:
                st = getattr(st, "ExtSubTable", st)
                if st.LookupType != 2:
                    continue
                cob = st.Coverage.glyphs
                if st.Format == 1:
                    for g, ps in zip(cob, st.PairSet):
                        for r in ps.PairValueRecord:
                            kern.setdefault((g, r.SecondGlyph), getattr(r.Value1, "XAdvance", 0) or 0)
                else:
                    c1, c2 = st.ClassDef1.classDefs, st.ClassDef2.classDefs
                    nombres = {cmap.get(ord(c)) for c in texto}
                    for a in nombres & set(cob):
                        for b in nombres:
                            v = st.Class1Record[c1.get(a, 0)].Class2Record[c2.get(b, 0)].Value1
                            kern.setdefault((a, b), getattr(v, "XAdvance", 0) or 0)
    x, puestos, antes = 0, [], None
    for c in texto:
        g = cmap[ord(c)]
        x += kern.get((antes, g), 0)
        puestos.append((g, x))
        x += glifos[g].width + op.get("aire", 0) * em
        antes = g
    sx, inc = op.get("ancho", 1), tan(radians(op.get("inclina", 0)))
    caja = BoundsPen(glifos)
    for g, px in puestos:
        glifos[g].draw(TransformPen(caja, (sx, 0, inc, 1, px * sx, 0)))
    x0, _, x1, _ = caja.bounds
    alta = BoundsPen(glifos)
    glifos[cmap[ord("H")]].draw(alta)
    alto = alta.bounds[3]
    k = ANCHO / (x1 - x0)
    pluma = Trazo(glifos)
    for g, px in puestos:
        glifos[g].draw(TransformPen(pluma, (sx * k, 0, inc * k, -k, (px * sx - (x0 + x1) / 2) * k, alto / 2 * k)))
    return "".join(pluma.out)


if __name__ == "__main__":
    fuentes = Path(sys.argv[1])
    out = {k: dibujo(fuentes, *v) for k, v in LETRAS.items()}
    out.update(DIBUJOS)
    out.update(json.loads(ESTAMPA.read_text("utf-8")))
    out.update(json.loads(LOGOS.read_text("utf-8")))
    out.update(json.loads(LOGOS_2014.read_text("utf-8")))
    SALIDA.write_text("// Los auspiciantes de las camisetas de Racing 2001 y 2014, en contornos. Lo genera scripts/previa-racing-letras.py.\n"
                      "// Tipografías libres (SIL OFL): " + ", ".join(sorted({v[1] for v in LETRAS.values()})) + ".\n"
                      "window.KIT_LETRAS = " + json.dumps(out, ensure_ascii=False, indent=0) + ";\n", encoding="utf-8")
    print(len(out), "nombres,", SALIDA.stat().st_size, "bytes")
