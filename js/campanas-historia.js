// Reglas de las campañas históricas. La misma ficha puede abrirse desde el especial o desde el torneo.
(function (root) {
  "use strict";
  const collectionId = "historicas-v1";
  function preparar(data) {
    const grupos = new Map();
    const matches = [];
    for (const original of data.matches) {
      const torneo = data.previa.porClub;
      const year = torneo ? data.year : original.previa.grupo;
      for (const club of torneo ? [original.homeSlug, original.awaySlug] : [original.previa.club]) {
        const campana = year + "-" + club;
        const grupo = torneo ? club : String(year);
        const previa = { ...original.previa, grupo, club, partido: original.id,
          historia: torneo ? original.previa.historias?.[club] || "" : original.previa.historia };
        const oldId = torneo ? original.id + "-" + club : original.id;
        const id = campana + "-" + Number(previa.corta.slice(1));
        const side = original.homeSlug === club ? "home" : "away";
        const xi = original[side + "XI"];
        const anterior = grupos.get(campana);
        const orden = (anterior?.orden || 0) + 1;
        const completo = [1, 10, 19].includes(orden);
        const indices = xi.flatMap((p, i) => completo || !anterior.ids.has(p.playerId) ? [i] : []);
        const maximo = indices.length + 4 + Math.min(4, original.scorers.length);
        grupos.set(campana, { orden, ids: new Set(xi.map(p => p.playerId)) });
        matches.push({ ...original, id, previa, historiaJuego: { campana, oldId, orden, side, indices, maximo } });
      }
    }
    return { ...data, id: collectionId, origen: data.id, matches };
  }

  // Solo se muestran titulares del último once visto en esta corrida. Si hubo un salto,
  // también se tapan los cambios de la fecha para no regalar respuestas que suman puntos.
  function ocultos(partido, anterior) {
    const h = partido.historiaJuego, previo = anterior?.historiaJuego;
    const repiten = new Set(previo?.campana === h.campana && previo.orden < h.orden
      ? anterior[previo.side + "XI"].map(p => p.playerId) : []);
    return partido[h.side + "XI"].flatMap((p, i) =>
      h.indices.includes(i) || !repiten.has(p.playerId) ? [h.side + "-" + i] : []);
  }

  function siguiente(pendientes, partido) {
    return pendientes.find(m => m.historiaJuego.orden > partido.historiaJuego.orden);
  }

  // Las fichas del ranking son fijas, aunque el hincha elija empezar con un once distinto.
  function aciertos(r) {
    const h = r.match.historiaJuego;
    return h.indices.filter(i => {
      const k = h.side + "-" + i;
      return r.solved.has(k) && !(r.hints[k] >= 2);
    }).map(i => r.match[h.side + "XI"][i].playerId);
  }

  // El índice del álbum evita descargar los dos torneos para mostrar sus premios.
  let catalogo;
  function indice() {
    if (!catalogo) catalogo = fetch("data/campanas/indice-historicas.json", {
      signal: typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined
    }).then(res => {
      if (!res.ok) throw Error("No se pudo cargar el índice de campañas");
      return res.json();
    }).catch(e => { catalogo = null; throw e; });
    return catalogo;
  }

  let totales;
  function maximos() {
    if (!totales) totales = Promise.all(["apertura-2001", "transicion-2014"].map(async name => {
      const res = await fetch("data/campanas/" + name + ".json");
      if (!res.ok) throw Error("No se pudo cargar el torneo");
      return preparar(await res.json()).matches;
    })).then(listas => {
      const suma = {};
      for (const { historiaJuego: h } of listas.flat()) suma[h.campana] = (suma[h.campana] || 0) + h.maximo;
      return suma;
    }).catch(e => { totales = null; throw e; });
    return totales;
  }

  // Cada identidad tiene sus marcas y borradores. Nunca se importa una partida del invitado al perfil.
  const clave = key => "tribunapp.historicas.v1." + key;
  const etapas = ["formation", "result", "scorers"];
  function leer(storage, key, error = () => {}) {
    try {
      const rows = JSON.parse(storage.getItem(clave(key)) || "[]");
      if (!Array.isArray(rows)) throw Error("Marcas inválidas");
      return rows.filter(e => e && e.collectionId === collectionId && typeof e.matchId === "string" &&
        etapas.includes(e.mode) && Number.isInteger(e.bestScore) && e.bestScore >= 0 && e.bestScore <= 11);
    } catch (e) { error(e); return []; }
  }

  const prefijoBorrador = key => "tribunapp.borradores.v1." + encodeURIComponent(key) + "/";
  function borradores(storage, key) {
    const inicio = prefijoBorrador(key), lista = [];
    try {
      for (let i = 0; i < storage.length; i++) {
        const k = storage.key(i);
        if (!k?.startsWith(inicio)) continue;
        const state = JSON.parse(storage.getItem(k));
        if (state?.updatedAt) lista.push({ matchId: k.slice(inicio.length), updatedAt: state.updatedAt });
      }
    } catch { /* El acceso a localStorage puede estar bloqueado. */ }
    return lista;
  }

  function abrir(storage, identity, error) {
    const key = identity.key;
    const marcas = new Map();
    const id = (partido, modo) => partido + "/" + modo;
    function integrar(rows) {
      for (const row of rows) {
        const k = id(row.matchId, row.mode), prev = marcas.get(k);
        if (!prev || row.bestScore > prev.bestScore) marcas.set(k, { ...row, collectionId });
      }
    }
    function escribir() {
      try { storage.setItem(clave(key), JSON.stringify([...marcas.values()])); }
      catch (e) { error(e); }
    }
    integrar(leer(storage, key, error));
    integrar(identity.entries || []);
    if (identity.entries?.length) escribir();

    // Los borradores se escriben por separado para no serializar todo el torneo con cada apellido.
    const temporales = new Map();
    const borrador = matchId => prefijoBorrador(key) + matchId;
    function cargar(matchId) {
      if (!temporales.has(matchId)) {
        try { temporales.set(matchId, JSON.parse(storage.getItem(borrador(matchId)) || "null")); }
        catch (e) { error(e); }
      }
      return temporales.get(matchId);
    }
    function apuntar(matchId, state) {
      temporales.set(matchId, state);
      try {
        if (state) storage.setItem(borrador(matchId), JSON.stringify(state));
        else storage.removeItem(borrador(matchId));
      } catch (e) { error(e); }
    }
    function recordar(r) {
      if (r.completed || r.practica || r.intento) return;
      const state = { mode: r.mode, updatedAt: new Date().toISOString() };
      if (r.mode === "formation") {
        if (!r.solved.size && !r.revealed.size && !Object.keys(r.hints).length) return;
        Object.assign(state, { solved: [...r.solved], revealed: [...r.revealed], hints: r.hints });
      }
      if (r.mode === "result") {
        if (!r.prediction?.some(Boolean)) {
          if (cargar(r.match.id)?.prediction) apuntar(r.match.id, null);
          return;
        }
        state.prediction = r.prediction;
      }
      if (r.mode === "scorers") {
        // El mismo equipo puede tener un nombre corto diferente en el especial y en el torneo.
        const autor = id => [id.startsWith(r.match.home + "|") ? "home" : "away", id.slice(id.indexOf("|") + 1)];
        Object.assign(state, { selected: r.selected.map(autor), scorerHints: r.scorerHints,
          eliminated: [...r.eliminated].map(autor) });
      }
      apuntar(r.match.id, state);
    }
    function guardar(r, skipped) {
      const matchId = r.match.id, mode = r.mode, k = id(matchId, mode);
      const row = { collectionId, matchId, mode, bestScore: r.points, skipped, detail: r.details[mode],
        updatedAt: new Date().toISOString() };
      if (mode === "formation") {
        row.formationClub = r.match.previa.club;
        row.solved = aciertos(r);
      }
      if (r.practica) return row;
      if (r.intento) r.intento.push(row);
      else apuntar(matchId, null);
      // Una revancha inconclusa o peor nunca quita lo ya sumado.
      integrar(leer(storage, key, error));
      integrar([row]);
      escribir();
      return row;
    }
    // Una sola posición por jugador y campaña. Los borradores de otras fechas no la cambian.
    const posiciones = new Map();
    function posicion(campana, valor) {
      const k = "tribunapp.recorrido.v1." + encodeURIComponent(key) + "/" + campana;
      try {
        if (valor) {
          posiciones.set(k, valor);
          storage.setItem(k, JSON.stringify(valor));
        } else if (!posiciones.has(k)) posiciones.set(k, JSON.parse(storage.getItem(k)));
      } catch (e) { error(e); }
      return posiciones.get(k);
    }
    return { list: () => [...marcas.values()], guardar, recordar, cargar, posicion };
  }

  function restaurar(r, draft, core) {
    if (r.intento || r.practica || !draft) return;
    if (!r.completed && draft.mode === "formation") {
      for (const k of r.ocultos) {
        const nivel = draft.hints?.[k];
        if ([1,2,3].includes(nivel)) r.hints[k] = nivel;
        if (draft.revealed?.includes(k)) r.revealed.add(k);
        else if (draft.solved?.includes(k)) {
          r.solved.add(k);
          if (r.puntuables.includes(k)) r.points += core.pointsForPlayer(r.hints[k]);
        }
      }
    } else if (r.completed && draft.mode !== "formation" && !Object.hasOwn(r.scores, draft.mode)) {
      if (draft.mode === "result" && !r.resultRevealed) r.prediction = draft.prediction;
      else if (draft.mode === "scorers" && r.resultRevealed && r.match.scorers.length) {
        const autor = ([side, nombre]) => r.match[side] + "|" + nombre;
        r.selected = (draft.selected || []).map(autor);
        r.scorerHints = draft.scorerHints || 0;
        r.eliminated = new Set((draft.eliminated || []).map(autor));
      } else return;
      r.mode = draft.mode;
      r.completed = false;
      r.points = 0;
    }
  }
  const api = { preparar, ocultos, siguiente, aciertos, indice, maximos, abrir, leer, borradores, restaurar };
  if (typeof module === "object") module.exports = api;
  if (root) root.CampanasHistoria = api;
})(typeof window === "undefined" ? null : window);
