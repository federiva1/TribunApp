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
    "SanCor": ("SanCor", "lobster", 400, "normal", {}),
    "CartaSur": ("CartaSur", "carter-one", 400, "normal", {}),
    "LA CAPITAL": ("LA CAPITAL", "alfa-slab-one", 400, "normal", {"ancho": 0.9}),
    "AdeS": ("AdeS", "libre-caslon-text", 700, "normal", {"aire": -0.02}),
    "ROYAL": ("ROYAL", "playfair-display", 700, "normal", {"aire": 0.03}),
    "BINGO": ("BINGO", "libre-caslon-text", 700, "normal", {}),
    "BAHÍA": ("BAHÍA", "libre-caslon-text", 700, "normal", {}),
    "Lago": ("Lago", "libre-caslon-text", 700, "normal", {}),
    "DAR SALUD": ("DAR SALUD", "libre-caslon-text", 700, "normal", {"aire": 0.04}),
    "QUÍMICOS": ("QUÍMICOS", "barlow", 700, "normal", {"aire": 0.06}),
    "ELECTROQUÍMICOS": ("ELECTROQUÍMICOS", "barlow", 700, "normal", {"aire": 0.06}),
    "Rápido Tata": ("Rápido Tata", "nunito", 900, "italic", {}),
    "Banco Ciudad": ("Banco Ciudad", "fira-sans", 700, "normal", {}),
    "Macro": ("Macro", "source-sans-3", 700, "normal", {}),
    "Kappa": ("Kappa", "nunito", 900, "normal", {"ancho": 1.15}),
    "CBSé": ("CBSé", "nunito", 900, "italic", {}),
    "»OCA": ("»OCA", "nunito", 900, "normal", {}),
    "YAMAHA": ("YAMAHA", "archivo-black", 400, "normal", {}),
    "BBVA": ("BBVA", "archivo", 800, "normal", {"aire": 0.02}),
    "DIRECTV": ("DIRECTV", "source-sans-3", 700, "normal", {"aire": 0.02}),
    "Mendoza": ("MendozA", "nunito", 800, "normal", {}),
    "CATA": ("CATA", "montserrat", 900, "italic", {}),
    "de una pasión": ("de una pasión", "fira-sans-condensed", 600, "italic", {}),
    "RACING": ("RACING", "barlow-semi-condensed", 700, "normal", {"aire": 0.16}),
    "SKY": ("SKY", "exo-2", 900, "italic", {}),
    "TELEVISION SATELITAL": ("TELEVISION SATELITAL", "barlow", 700, "normal", {"aire": 0.04}),
    "AMANCO": ("AMANCO", "cinzel", 900, "normal", {"ancho": 1.1}),
    "TUBOSISTEMAS": ("TUBOSISTEMAS", "archivo-black", 400, "normal", {"aire": 0.02}),
    "CABLEHOGAR": ("CABLEHOGAR", "barlow-condensed", 700, "normal", {"aire": 0.03}),
    "CTI": ("CTI", "montserrat", 900, "italic", {}),
    "MÓVIL": ("MÓVIL", "montserrat", 900, "italic", {}),
    "CableVisión": ("CableVisión", "fira-sans", 700, "normal", {}),
    "200": ("200", "barlow-condensed", 800, "normal", {"ancho": 0.86}),
    "VET": ("VET", "barlow", 800, "italic", {}),
    "parmalat": ("parmalat", "archivo", 700, "normal", {"aire": -0.03}),
    "manera": ("manera", "nunito", 800, "normal", {}),
    "TOPPER": ("TOPPER", "exo-2", 800, "italic", {}),
    "penalty": ("penalty", "nunito", 900, "italic", {}),
    "Mitre": ("Mitre", "alfa-slab-one", 400, "normal", {"inclina": 12, "ancho": 0.8}),
    "Mtr": ("Mtr", "alfa-slab-one", 400, "normal", {"inclina": 12, "ancho": 0.8}),
    "Lotería de": ("Lotería de", "nunito", 800, "normal", {}),
    "la Provincia": ("la Provincia", "nunito", 800, "normal", {}),
    "BAHÍA BLANCA": ("BAHÍA BLANCA", "nunito", 900, "normal", {}),
    "Gobierno de Bahía Blanca": ("Gobierno de Bahía Blanca", "archivo", 600, "normal", {}),
    "Polacrin.": ("Polacrin.", "nunito", 900, "normal", {}),
    "SAJA": ("SAJA", "archivo-black", 400, "normal", {}),
    "envión": ("envión", "exo-2", 800, "italic", {}),
    "Lyon": ("LYON", "barlow", 800, "italic", {"aire": 0.04}),
    "KDY": ("KDY", "exo-2", 900, "italic", {}),
    "SIGNIA": ("SIGNIA", "barlow", 800, "normal", {"aire": 0.05}),
    "lotto": ("lotto", "nunito", 900, "normal", {"ancho": 1.2}),
    "olympikus": ("olympikus", "exo-2", 800, "italic", {}),
    "Banco": ("Banco", "nunito", 900, "normal", {}),
    "Provincia": ("Provincia", "nunito", 900, "normal", {}),
    "Banco Municipal": ("Banco Municipal", "libre-caslon-text", 700, "normal", {}),
    "Tersuave": ("Tersuave", "alfa-slab-one", 400, "normal", {"ancho": 0.85}),
    "URQUIZA": ("URQUIZA", "montserrat", 900, "italic", {}),
    "NEC": ("NEC", "archivo", 800, "normal", {"ancho": 1.25}),
    "SANCOR": ("SANCOR", "montserrat", 800, "normal", {}),
    "SEGUROS": ("SEGUROS", "montserrat", 800, "normal", {}),
    "Prevención": ("Prevención", "nunito", 800, "normal", {}),
    "Salud": ("Salud", "nunito", 800, "normal", {}),
    "LA": ("LA", "archivo-black", 400, "normal", {}),
    "NUEVA": ("NUEVA", "archivo-black", 400, "normal", {}),
    "seguros": ("seguros", "nunito", 900, "italic", {}),
    "EL SURCO": ("EL SURCO", "barlow", 700, "normal", {"aire": 0.05}),
    "despegar": ("despegar", "nunito", 900, "normal", {}),
    "Sinteplast": ("Sinteplast", "nunito", 900, "italic", {}),
    "AR": ("AR", "archivo", 800, "normal", {}),
    "UM": ("UM", "archivo", 800, "normal", {}),
    "UNIVERSIDAD": ("UNIVERSIDAD", "barlow", 700, "normal", {}),
    "DE MENDOZA": ("DE MENDOZA", "barlow", 700, "normal", {}),
    "FOX": ("FOX", "archivo-black", 400, "normal", {}),
    "SPORTS": ("SPORTS", "archivo-black", 400, "normal", {}),
    "flecha": ("flecha", "source-sans-3", 900, "italic", {"inclina": 4}),
    "BUS": ("BUS", "archivo", 900, "italic", {"ancho": 1.2}),
}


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
    SALIDA.write_text("// Los auspiciantes de las camisetas de Racing 2001 y 2014, en contornos. Lo genera scripts/previa-racing-letras.py.\n"
                      "// Tipografías libres (SIL OFL): " + ", ".join(sorted({v[1] for v in LETRAS.values()})) + ".\n"
                      "window.KIT_LETRAS = " + json.dumps(out, ensure_ascii=False, indent=0) + ";\n", encoding="utf-8")
    print(len(out), "nombres,", SALIDA.stat().st_size, "bytes")
