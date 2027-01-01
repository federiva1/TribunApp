"""Completa los números del Apertura sin cambiar las respuestas ni las claves de las partidas."""
import json
from pathlib import Path


def completar_dorsales(partidos):
    ruta = Path(__file__).with_name("datos") / "dorsales-apertura-2001.json"
    equipos = json.loads(ruta.read_text(encoding="utf-8"))
    for partido in partidos:
        fecha = str(partido["fecha"])
        for lado in ("home", "away"):
            club = partido[lado + "Slug"]
            jugadores = equipos[club]["jugadores"]
            usados = set()
            for jugador in partido[lado + "XI"] + partido[lado + "Subs"]:
                # Conservamos los números que ya traía la campaña de Racing.
                if jugador.get("n") is None:
                    ficha = jugadores[jugador["playerId"]]
                    jugador["n"] = ficha.get("fechas", {}).get(fecha, ficha["n"])
                n = jugador["n"]
                if type(n) is not int or not 1 <= n <= 99 or n in usados:
                    raise ValueError(f"{partido['id']} · {club} · dorsal inválido o repetido {n} ({jugador['playerId']})")
                usados.add(n)
