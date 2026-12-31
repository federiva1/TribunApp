"""Genera el Clausura 2007 y la Libertadores 2014 desde scripts/datos.
Ejecutar python -X utf8 scripts/san-lorenzo.py después de los torneos de Racing.
"""
from collections import Counter
import importlib.util
import json
from pathlib import Path
import subprocess
import sys

from indumentaria_campanas import aplicar
from torneo_espn import ficha

RAIZ = Path(__file__).resolve().parent.parent
DESTINO = RAIZ / "data" / "campanas"
spec = importlib.util.spec_from_file_location("racing", RAIZ / "scripts" / "previa-racing.py")
racing = importlib.util.module_from_spec(spec)
spec.loader.exec_module(racing)

HISTORIAS = {
    2007: [
        "Bottinelli y el Malevo Ferreyra marcaron en dos minutos. Así arrancó el equipo de Ramón Díaz.",
        "El Lobo Ledesma rescató un punto en Santa Fe a cuatro minutos del final.",
        "Roberto Jiménez hizo el único gol antes del descanso.",
        "El Pocho Lavezzi abrió la cuenta en la Bombonera. La Gata Fernández y el Cuqui Silvera completaron el 3 a 0.",
        "Banfield se puso en ventaja a los nueve minutos. La Gata lo dio vuelta con un gol en cada tiempo.",
        "Otro gol de Gastón Fernández, esta vez en el Gigante de Arroyito.",
        "Del 1 a 2 al 3 a 2 y otra vez empate. Bottinelli puso el 4 a 3 definitivo contra el Rojo.",
        "Con el gol de Silvera, el Ciclón encadenó seis triunfos.",
        "Estudiantes le sacó el invicto en La Plata. El descuento de Lavezzi llegó en tiempo agregado.",
        "Después de la primera derrota, la Gata volvió a darle los tres puntos al Ciclón.",
        "Silvera abrió el marcador y, después del empate de Villar, lo ganó en Mendoza.",
        "Dos tiros libres de Adrián González y un gol de Lavezzi antes del descanso. Chicago descontó dos veces en la segunda mitad.",
        "Vélez se puso dos arriba en ocho minutos. Tula descontó, pero no alcanzó.",
        "El clásico con River fue el único partido del campeón en el que no hizo goles.",
        "El Gallego Méndez rompió el cero en Rosario a siete minutos del final.",
        "Le ganaron a Racing con goles de Fernández, Tula e Hirsig. Faltaban tres fechas.",
        "En La Paternal, Carrera empató el partido que había abierto Tula.",
        "Obolo había empatado con dos goles para Arsenal. Otro doblete, el de la Gata en el segundo tiempo, le dio el título a San Lorenzo.",
        "Ya campeón, el Ciclón lo dio vuelta en Quilmes y cerró el torneo con 45 puntos.",
    ],
    2014: [
        "El camino a la primera Copa arrancó con una derrota en el Maracaná.",
        "Ángel Correa marcó el primer gol azulgrana de la Copa y dejó los tres puntos en el Bajo Flores.",
        "Matos abrió la cuenta y Canales empató para Unión Española en el tramo final.",
        "Volvió a marcar Canales. San Lorenzo quedó con cuatro puntos en cuatro partidos.",
        "Blandi puso en ventaja al Ciclón en Quito. Sornoza empató de penal sobre la hora.",
        "Con el segundo gol de Piatti, el Ciclón pasó por diferencia de gol. En Chile, Independiente del Valle ganaba 5 a 4.",
        "Correa hizo el único gol de la ida ante Grêmio.",
        "Grêmio igualó la serie en Porto Alegre. San Lorenzo ganó 4 a 2 por penales y pasó a cuartos.",
        "Gentiletti le dio al Ciclón una ventaja mínima para viajar a Belo Horizonte.",
        "El gol de Piatti en el Mineirão valió el pase a semifinales. Bruno Rodrigo empató la vuelta.",
        "Matos abrió la goleada en el Nuevo Gasómetro. Más hizo dos, Mercier y Buffarini completaron el 5 a 0.",
        "Bolívar ganó en La Paz. El 5 a 1 en el global metió a San Lorenzo en su primera final de Libertadores.",
        "Matos adelantó al Ciclón en Asunción. Julio Santa Cruz empató en tiempo agregado.",
        "Con el penal de Ortigoza, San Lorenzo levantó su primera Libertadores el 13 de agosto de 2014.",
    ],
}
COPA = {
    "arsenal": (10, "Nacional de Paraguay lo eliminó en cuartos de final."),
    "lanus": (12, "Empezó en la primera fase contra Caracas y llegó a cuartos de final."),
    "newellsoldboys": (6, "Terminó tercero en el grupo 6, con ocho puntos."),
    "sanlorenzo": (14, "El equipo del Patón Bauza ganó la primera Libertadores del club."),
    "velezsarsfield": (8, "Ganó cinco partidos en su grupo y llegó a octavos de final."),
}


def controlar_tabla(partidos, tabla):
    assert len({tuple(sorted((m["homeSlug"], m["awaySlug"]))) for m in partidos}) == 190
    for slug, (_, puntos, favor, contra) in tabla.items():
        fechas, pts, gf, gc = [], 0, 0, 0
        for m in partidos:
            if slug not in (m["homeSlug"], m["awaySlug"]):
                continue
            fechas.append(m["fecha"])
            a, b = m["homeGoals"], m["awayGoals"]
            if slug == m["awaySlug"]:
                a, b = b, a
            gf += a
            gc += b
            pts += 3 if a > b else int(a == b)
        assert sorted(fechas) == list(range(1, 20)), slug
        assert (pts, gf, gc) == (puntos, favor, contra), (slug, pts, gf, gc)


def torneo(kits, anio, nombre, titulo):
    base = json.loads((racing.DATOS / f"{nombre}-base.json").read_text(encoding="utf-8"))
    equipos = base["equipos"]
    copa = anio == 2014
    elegibles = COPA if copa else base["tabla"]
    matches = []
    ordenados = sorted(base["partidos"], key=lambda p: (p["dia"], p["espn"]))
    for p in ordenados:
        m = ficha(p, equipos, racing, "lib14" if copa else "cl07", titulo)
        prev = m["previa"]
        if copa:
            assert sum(s in COPA for s in (p["local"], p["visitante"])) == 1
            prev["etapa"] = p["fase"] + " · " + p["tramo"]
            prev["corta"] = "P" + str(p["fecha"])
            m["zone"] = titulo + " · " + prev["etapa"]
            if "penales" in p:
                m["penales"] = p["penales"]
                prev["aclaracion"] = "San Lorenzo ganó 4 a 2 por penales. La tanda no suma goles al partido."
        if p["espn"] == 214090:
            prev["aclaracion"] = "Se suspendió con River arriba 2 a 1. Para el juego vale el 2 a 0 oficial de la AFA."
        if "inicio" in p:
            prev["reanudacion"] = True
            m["zone"] += " · Reanudación"
        if "casla" in p:
            prev["historias"] = {"sanlorenzo": HISTORIAS[anio][p["fecha"] - 1]}
        matches.append(m)
    assert len(matches) == len({m["id"] for m in matches}) == (50 if copa else 190)
    if copa:
        assert Counter(s for m in matches for s in (m["homeSlug"], m["awaySlug"]) if s in COPA) == {
            s: v[0] for s, v in COPA.items()}
    else:
        controlar_tabla(matches, base["tabla"])
    clubes = []
    for slug in sorted(elegibles, key=lambda s: equipos[s]["nombre"]):
        equipo = equipos[slug]["nombre"]
        if copa:
            cierre = COPA[slug][1]
        else:
            puesto, puntos, *_ = elegibles[slug]
            cierre = (f"{equipo} terminó {puesto}º con {puntos} puntos." if puesto > 1 else
                      "El Ciclón de Ramón Díaz fue campeón con 14 triunfos, 3 empates y 2 derrotas.")
        clubes.append({"slug": slug, "club": slug, "nombre": equipo, "subtitulo": titulo, "cierre": cierre})
    datos = {
        "id": nombre, "title": titulo, "year": anio, "version": 1, "achievement": titulo,
        "description": ("Los cinco equipos argentinos, desde la primera fase hasta la final." if copa else
                        "Los 20 equipos del Clausura. Elegí un club y jugá sus 19 fechas."),
        "provenance": base["fuentes"],
        "previa": {"nombre": titulo, "tipo": "campanas", "porClub": True, "ruta": f"/{nombre}.html",
                   "clave": "lib2014" if copa else "2007", "clubes": clubes, "cruces": []},
        "matches": matches,
    }
    aplicar(kits, datos, ordenados)
    (DESTINO / f"{nombre}.json").write_text(json.dumps(datos, ensure_ascii=False, separators=(",", ":")) + "\n",
                                           encoding="utf-8")
    print(titulo, len(clubes), "equipos jugables,", len(matches), "partidos")


if __name__ == "__main__":
    kits = json.loads(racing.KITS_JSON.read_text(encoding="utf-8"))
    torneo(kits, 2007, "clausura-2007", "Clausura 2007")
    torneo(kits, 2014, "libertadores-2014", "Libertadores 2014")
    racing.KITS_JSON.write_text(json.dumps(kits, ensure_ascii=False), encoding="utf-8")
    subprocess.run([sys.executable, "-X", "utf8", str(RAIZ / "scripts/kits/formatear-kits.py"),
                    str(racing.KITS_JSON)], check=True)
