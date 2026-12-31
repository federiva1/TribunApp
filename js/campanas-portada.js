(() => {
  'use strict';

  // El mismo archivo trae las camisetas y los nombres de los 20 clubes de cada torneo.
  // Si falla la descarga, las tarjetas siguen mostrando los escudos y se puede entrar igual.
  const prendas = fetch('data/campanas/kits.json').then(r => r.ok ? r.json() : null).catch(() => null);
  prendas.then(datos => {
    if (!datos || !window.kitFiguraSVG) return;
    for (const figura of document.querySelectorAll('[data-camiseta]')) {
      const kit = datos.kits[figura.dataset.camiseta];
      if (!kit) continue;
      figura.innerHTML = kitFiguraSVG(kit, { solo: true });
    }
  });

  const catalogo = window.CampanasHistoria.indice().catch(() => null);
  const seccion = document.getElementById('mis-campanas');
  const lista = seccion.querySelector('.hist-lista');
  const boton = seccion.querySelector('button');
  const torneos = {
    '2001': { titulo: 'Apertura 2001', ruta: 'apertura-2001' },
    '2014': { titulo: 'Transición 2014', ruta: 'transicion-2014' }
  };

  function expandir(todas) {
    [...lista.children].forEach((a, i) => { a.hidden = !todas && i >= 4; });
    boton.textContent = todas ? 'Ver menos' : 'Ver todas (' + lista.childElementCount + ')';
    boton.setAttribute('aria-expanded', String(todas));
    boton.hidden = lista.childElementCount <= 4;
  }
  boton.onclick = () => expandir(boton.getAttribute('aria-expanded') !== 'true');

  async function misCampanas(identidad) {
    const datos = await prendas;
    if (!datos) return;
    const historia = window.CampanasHistoria;
    let storage;
    try { storage = window.localStorage; } catch { /* La cuenta puede tener marcas remotas. */ }
    const marcas = !identidad.key ? [] : identidad.entries.length
      ? historia.abrir(storage, identidad, () => {}).list()
      : historia.leer(storage, identidad.key);
    catalogo.then(indice => {
      const album = window.CampanasAlbum?.iniciar(indice, datos.kits, marcas);
      if (!album) return;
      const entrada = document.querySelector('.alb-entrada');
      entrada.innerHTML = CampanasAlbum.camiseta + 'Mi colección <span>' + album.total() + '</span> →';
      entrada.hidden = false;
      if (location.hash === '#coleccion') album.abrir();
    });
    if (!identidad.key) return;
    const borradores = historia.borradores(storage, identidad.key);
    const grupos = new Map();
    for (const fila of [...marcas, ...borradores]) {
      const partes = /^(2001|2014)-([a-z0-9]+)-(?:[1-9]|1[0-9])$/.exec(fila.matchId);
      if (!partes) continue;
      const [, anio, club] = partes, torneo = torneos[anio];
      const uniforme = datos.campanas[torneo.ruta].porDefecto[club];
      const nombre = datos.kits[uniforme]?.equipo;
      if (!nombre) continue;
      const id = anio + '-' + club;
      const g = grupos.get(id) || { anio, club, torneo, nombre, hechos: 0, puntos: 0, fecha: 0 };
      if (fila.mode === 'formation') g.hechos++;
      if (fila.mode) g.puntos += fila.bestScore;
      else g.pendiente = true;
      g.fecha = Math.max(g.fecha, Date.parse(fila.updatedAt) || 0);
      grupos.set(id, g);
    }

    lista.replaceChildren();
    for (const g of [...grupos.values()].sort((a, b) => b.fecha - a.fecha)) {
      const a = document.createElement('a');
      a.href = g.club === 'racingclub' ? 'previa-racing.html?equipo=' + g.anio : g.torneo.ruta + '.html?equipo=' + g.club;
      const escudo = document.createElement('img');
      escudo.alt = '';
      escudo.src = 'escudos/' + g.club + '.png';
      const texto = document.createElement('span');
      const titulo = document.createElement('strong');
      titulo.textContent = g.nombre + ' · ' + g.torneo.titulo;
      const detalle = document.createElement('small');
      detalle.textContent = g.hechos + ' de 19 partidos · ' + g.puntos + (g.puntos === 1 ? ' punto' : ' puntos') +
        (g.pendiente ? ' · En juego' : '');
      texto.append(titulo, detalle);
      a.append(escudo, texto);
      lista.append(a);
    }
    expandir(false);
    seccion.hidden = !grupos.size;
  }

  window.CampanasRanking?.portada(misCampanas);
  // Volver con Atrás puede restaurar una versión anterior al último partido o al cambio de jugador.
  window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
})();
