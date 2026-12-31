"""Arma data/campanas/transicion-2014.json (los 190 partidos de la Transición 2014, para jugar con cualquiera de los 20
equipos) y le asigna las camisetas en data/campanas/kits.json -> campanas["transicion-2014"].

  - Partidos: scripts/datos/transicion-2014-base.json (ver `fuentes` y `formato` en el archivo).
  - Las frases de los 19 de Racing son las de scripts/previa-racing.py.
  - Camisetas: scripts/torneos-kits.py, con la que usó cada equipo en cada fecha.

Cada partido se guarda una sola vez; js/campanas-ui.js arma el de cada club (`previa.porClub`). Correr después de
scripts/previa-racing.py, que deja las camisetas en kits.json.

    python scripts/transicion-2014.py
"""
import importlib.util
import json
import sys
from collections import Counter
from pathlib import Path

from torneo_espn import ficha

RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / "data" / "campanas" / "transicion-2014.json"
KITS_JSON = RAIZ / "data" / "campanas" / "kits.json"
COLECCION = "transicion-2014"


def modulo(nombre, archivo):
    spec = importlib.util.spec_from_file_location(nombre, RAIZ / "scripts" / archivo)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def partido(p, equipos, racing, historias):
    m = ficha(p, equipos, racing, "tr14", "Transición 2014")
    if "racingclub" in (p["local"], p["visitante"]):
        m["previa"]["historias"] = {"racingclub": historias[p["fecha"]]}
    return m


def main():
    sys.path.insert(0, str(RAIZ / "scripts"))
    base = json.loads((RAIZ / "scripts" / "datos" / "transicion-2014-base.json").read_text(encoding="utf-8"))
    equipos, racing = base["equipos"], modulo("previa_racing", "previa-racing.py")
    historias = dict(racing.F2014)
    matches = [partido(p, equipos, racing, historias) for p in base["partidos"]]
    matches.sort(key=lambda m: (m["dateISO"], m["fecha"], m["id"]))
    assert len({m["id"] for m in matches}) == 190
    veces = Counter(s for m in matches for s in (m["homeSlug"], m["awaySlug"]))
    assert len(veces) == 20 and set(veces.values()) == {19}
    clubes = [{"slug": s, "club": s, "nombre": e["nombre"], "subtitulo": "Transición 2014",
               "cierre": f"{e['nombre']} terminó {e['puesto']}º, con {e['puntos']} puntos." if e["puesto"] > 1
               else "El título del regreso de Milito."}
              for s, e in sorted(equipos.items(), key=lambda x: x[1]["nombre"].replace("é", "e"))]
    coleccion = {
        "id": COLECCION, "title": "Transición 2014", "version": 1, "year": 2014, "achievement": "Transición 2014",
        "description": "Los 20 equipos, partido por partido. Escribí el once de memoria y sumá con el resultado y los "
                       "goleadores.",
        "provenance": base["fuentes"],
        "previa": {"nombre": "Transición 2014", "tipo": "campanas", "porClub": True, "ruta": "/transicion-2014.html",
                   "portada": {"ribbon": "Transición 2014", "titulo": "Elegí tu equipo"}, "clubes": clubes, "cruces": []},
        "matches": matches,
    }
    SALIDA.write_text(json.dumps(coleccion, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")

    kits = json.loads(KITS_JSON.read_text(encoding="utf-8"))
    modulo("torneos_kits", "torneos-kits.py").aplicar_2014(kits, matches)
    KITS_JSON.write_text(json.dumps(kits, ensure_ascii=False), encoding="utf-8")
    argv, sys.argv = sys.argv, ["formatear-kits", str(KITS_JSON)]
    modulo("formatear", "kits/formatear-kits.py")
    sys.argv = argv
    print(f"{len(matches)} partidos -> {SALIDA.relative_to(RAIZ)}")


if __name__ == "__main__":
    main()
