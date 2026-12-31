// El álbum se reconstruye con las marcas de la identidad activa, incluidas las anteriores al álbum.
(function (root) {
  "use strict";
  const meta = maximo => Math.ceil(maximo * 7 / 10);

  function crear(indice, catalogo) {
    const { modelos, torneos } = catalogo;
    const fichas = new Map(), partidos = new Map(), campanas = new Map();
    for (const m of Object.values(modelos)) {
      if (!fichas.has(m.id)) fichas.set(m.id, { ...m, partidos: [], campanas: [] });
    }
    for (const [id, datos] of Object.entries(indice)) {
      const torneo = modelos[datos.fechas[0].rival].torneo;
      const campeona = modelos[torneos[torneo].kitCampeon].id;
      const campana = { ...datos, id, torneo, campeona, premios: [campeona], partidos: [] };
      campanas.set(id, campana);
      for (const f of datos.fechas) {
        const premio = modelos[f.rival].id;
        const partido = { id: id + "-" + f.numero, campana: id, meta: meta(f.maximo),
          maximo: f.maximo, once: f.once, numero: f.numero, probable: !!f.probable,
          fecha: "Fecha " + f.numero, premios: [premio] };
        partidos.set(partido.id, partido);
        campana.partidos.push(partido);
        fichas.get(premio).partidos.push(partido);
      }
      const ficha = fichas.get(campeona);
      ficha.campanas.push(campana);
      ficha.campeona = true;
    }

    function resolver(marcas) {
      const mejores = new Map(), ganadas = new Set(), completas = new Set(), sellos = new Set();
      for (const fila of marcas) {
        if (fila.collectionId !== "historicas-v1" || !partidos.has(fila.matchId) ||
            !Number.isInteger(fila.bestScore) || fila.bestScore < 0 || fila.practica) continue;
        const p = partidos.get(fila.matchId);
        const tope = fila.mode === "formation" ? p.once : fila.mode === "result" ? 4 :
          fila.mode === "scorers" ? p.maximo - p.once - 4 : -1;
        if (fila.bestScore > tope || (fila.mode === "formation" && fila.formationClub &&
            fila.formationClub !== campanas.get(p.campana).club)) continue;
        const actual = mejores.get(fila.matchId) || {};
        actual[fila.mode] = Math.max(actual[fila.mode] || 0, fila.bestScore);
        mejores.set(fila.matchId, actual);
      }
      const puntos = new Map(), jugados = new Map(), revelados = new Set();
      for (const [id, etapas] of mejores) {
        if (etapas.formation === undefined) continue;
        const p = partidos.get(id);
        const suma = etapas.formation + (etapas.result || 0) + (etapas.scorers || 0);
        puntos.set(id, suma);
        if (etapas.result !== undefined || etapas.scorers !== undefined) revelados.add(id);
        jugados.set(p.campana, (jugados.get(p.campana) || 0) + 1);
        if (suma >= p.meta) ganadas.add(p.premios[0]);
      }
      for (const [id, n] of jugados) {
        const c = campanas.get(id);
        if (n !== c.partidos.length) continue;
        completas.add(id);
        sellos.add(c.campeona);
        ganadas.add(c.campeona);
      }
      return { puntos, jugados, ganadas, completas, sellos, revelados };
    }
    function novedades(anterior, actual) {
      const ids = [...actual.ganadas].filter(id => !anterior.ganadas.has(id));
      // El sello también se gana si la camiseta ya salió jugando contra el campeón.
      for (const id of actual.sellos) if (!anterior.sellos.has(id) && !ids.includes(id)) ids.unshift(id);
      return ids;
    }
    return { fichas, partidos, campanas, torneos, resolver, novedades };
  }

  const api = { crear, meta };
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.CampanasColeccion = api;
})(typeof window === "undefined" ? null : window);
