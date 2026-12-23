// Mercado de pases (rama noticias).
// Tres lugares, un mismo archivo de datos (data/mercado.json + data/equipos.json):
//   · index.html  → la solapa "Mercado de pases" (#mercado) y "Lo último del mercado" arriba de Clubes.
//   · club.html   → el bloque del mercado del club (#ch-merc), debajo de las secciones.
// Solo lee: no escribe planteles, cuentas ni votos. Todo el texto entra con textContent.
//
// Direcciones (hash del inicio):
//   #mercado            todo el mercado
//   #mercado/boca       el mercado de un club (alias de URL_ALIAS o slug)
//   #mercado/n/{id}     una noticia: abre el mercado y la resalta (es el link que se comparte)
//   #noticias           links viejos del piloto: abren el mercado
(() => {
  'use strict';

  const ESTADOS = {
    'confirmado':  { txt: 'Confirmado',     filtro: 'Confirmados',    cls: 'ok'  },
    'negociación': { txt: 'En negociación', filtro: 'Negociaciones',  cls: 'neg' },
    'seguimiento': { txt: 'En seguimiento', filtro: 'En seguimiento', cls: 'seg' },
  };
  const ORDEN = { 'confirmado': 0, 'negociación': 1, 'seguimiento': 2 };
  const TZ = 'America/Argentina/Buenos_Aires';
  const ICONO_COMPARTIR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M16 6l-4-4-4 4M12 2v13"/></svg>';

  const LIGA = new Set();     // slugs de los 30 clubes de la liga
  const NOMBRES = new Map();  // slug → nombre completo (los 30 y los externos)
  let datos = null, carga = null;
  const st = { club: '', estado: '', todo: false };
  const PRIMERAS = 12;   // sin filtros, la lista arranca con estas y "Ver N más"

  // ---------- utilidades ----------
  function el(padre, tag, cls, texto) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (texto != null) n.textContent = texto;
    if (padre) padre.append(n);
    return n;
  }
  const nombre = s => NOMBRES.get(s) || s;
  const corto = s => (typeof CLUBES_CONFIG !== 'undefined' && CLUBES_CONFIG[s]?.nombreCorto) || nombre(s);
  const alias = s => (typeof SLUG_ALIAS !== 'undefined' && SLUG_ALIAS[s]) || s;
  const deAlias = a => (typeof URL_ALIAS !== 'undefined' && URL_ALIAS[a]) || a;
  const colorClub = s => (window.CLUB_COLORS && CLUB_COLORS[s]?.primary) || '#3b4766';
  const persona = m => datos.personas[m.persona] || { nombre: 'Sin nombre', rol: '' };
  const track = (n, p) => { try { if (typeof gtag === 'function') gtag('event', n, p || {}); } catch (e) { /* sin GA */ } };

  const hoy = () => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date());
  const dias = (a, b) => Math.round((Date.parse(a) - Date.parse(b)) / 864e5);
  const fechaLarga = iso => new Date(iso + 'T12:00:00-03:00')
    .toLocaleDateString('es-AR', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' })
    .replace(',', '');
  const mayus = t => t.charAt(0).toUpperCase() + t.slice(1);
  function cuando(iso) {
    const d = dias(hoy(), iso);
    return d === 0 ? 'Hoy' : d === 1 ? 'Ayer' : mayus(fechaLarga(iso));
  }
  function actualizado(iso) {
    const d = dias(hoy(), iso);
    return d <= 0 ? 'Actualizado hoy' : d === 1 ? 'Actualizado ayer' : `Actualizado hace ${d} días`;
  }

  const toca = (m, c) => m.club === c || m.origen === c || m.destino === c || (m.relacionados || []).includes(c);
  function balance(c) {
    const lista = datos.movimientos;
    return {
      llegan: lista.filter(m => m.estado === 'confirmado' && m.destino === c).length,
      salen: lista.filter(m => m.estado === 'confirmado' && m.origen === c).length,
      negocia: lista.filter(m => m.estado === 'negociación' && (m.origen === c || m.destino === c)).length,
    };
  }

  function cargar() {
    carga ||= Promise.all(['equipos', 'mercado'].map(n =>
      fetch('/data/' + n + '.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw Error(n); return r.json(); })))
      .then(([equipos, base]) => {
        for (const c of equipos) { LIGA.add(c.slug); NOMBRES.set(c.slug, c.nombre); }
        for (const [s, [n]] of Object.entries(base.externos || {})) NOMBRES.set(s, n);
        // Lo más nuevo primero; en el mismo día, confirmados, negociaciones y seguimientos.
        base.movimientos = base.movimientos.filter(m => Object.hasOwn(ESTADOS, m.estado));
        base.movimientos.sort((a, b) => b.fecha.localeCompare(a.fecha) || ORDEN[a.estado] - ORDEN[b.estado]);
        datos = base;
        return base;
      })
      .catch(e => { carga = null; throw e; });
    return carga;
  }

  // ---------- piezas ----------
  function escudo(padre, slug, px) {
    const img = el(padre, 'img');
    img.src = '/escudos/' + slug + '.png';
    img.alt = '';
    img.width = img.height = px;
    img.loading = 'lazy';
    return img;
  }

  function kit(slug, texto, px) {
    const k = el(null, 'span', 'mk-kit', texto || '');
    k.setAttribute('aria-hidden', 'true');
    k.style.width = k.style.height = px + 'px';
    k.style.fontSize = Math.round(px * 0.5) + 'px';
    if (slug && typeof kitBackground === 'function') k.style.background = kitBackground(clubKit(slug), px);
    if (typeof NUM_OUTLINE !== 'undefined') k.style.textShadow = NUM_OUTLINE;
    return k;
  }

  // Un lado del recorrido: escudo + nombre. Con `filtrar`, los clubes de la liga son botones.
  function lado(padre, m, cual, opts) {
    const slug = m[cual];
    const boton = slug && LIGA.has(slug) && opts.filtrar;
    const c = el(padre, boton ? 'button' : 'span', 'mk-club' + (cual === 'destino' ? ' mk-club-dest' : ''));
    if (boton) {
      c.type = 'button';
      c.title = 'Ver el mercado de ' + nombre(slug);
      c.onclick = () => opts.filtrar(slug);
    }
    if (slug) {
      escudo(c, slug, opts.px || 26);
      el(c, 'span', null, opts.largo ? nombre(slug) : corto(slug));
    } else {
      el(c, 'span', 'mk-nada', '?').setAttribute('aria-hidden', 'true');
      el(c, 'span', null, cual === 'origen' ? (persona(m).rol === 'DT' ? 'Nuevo DT' : 'Sin club') : 'Por definir');
    }
    return c;
  }

  // Recorrido origen → destino. En seguimiento la línea es punteada y sin flecha:
  // una aclaración o un interés no es un pase (regla editorial del piloto).
  function recorrido(padre, m, opts = {}) {
    const r = el(padre, 'div', 'mk-ruta');
    // Renovaciones y primeros contratos no tienen pase ni suman altas o bajas.
    if (m.club) {
      lado(r, m, 'club', opts);
      if (opts.mini) el(r, 'span', 'mk-continua', m.etiqueta);
      return r;
    }
    lado(r, m, 'origen', opts);
    const f = el(r, 'span', 'mk-flecha');
    f.setAttribute('role', 'img');
    f.setAttribute('aria-label', m.estado === 'seguimiento' ? 'vinculado con' : 'pasa a');
    lado(r, m, 'destino', opts);
    return r;
  }

  function meta(padre, m, opts = {}) {
    const e = ESTADOS[m.estado] || ESTADOS.seguimiento;
    const fila = el(padre, 'div', 'mk-meta');
    el(fila, 'span', 'mk-estado', e.txt);
    if (m.etiqueta) el(fila, 'span', 'mk-etiqueta', m.etiqueta);
    const der = el(fila, 'span', 'mk-der');
    if (opts.club) {
      const d = m.destino === opts.club ? ['llega', 'Llega'] : m.origen === opts.club ? ['sale', 'Se va'] : null;
      if (d && m.estado === 'confirmado') el(der, 'span', 'mk-dir ' + d[0], d[1]);
    }
    if (opts.fecha) el(der, 'span', 'mk-fecha', cuando(m.fecha));
    if (opts.compartir !== false) {
      const b = el(der, 'button', 'mk-compartir');
      b.type = 'button';
      b.title = 'Compartir';
      b.setAttribute('aria-label', 'Compartir la noticia de ' + persona(m).nombre);
      b.innerHTML = ICONO_COMPARTIR;
      b.onclick = () => compartir(m);
    }
    return fila;
  }

  function tarjeta(padre, m, opts = {}) {
    const p = persona(m);
    const a = el(padre, 'article', 'mk-nota ' + (ESTADOS[m.estado] || ESTADOS.seguimiento).cls);
    a.id = 'nota-' + m.id;
    meta(a, m, opts);
    const cab = el(a, 'div', 'mk-cab');
    el(cab, 'h3', null, p.nombre);
    if (p.rol) el(cab, 'span', 'mk-rol', p.rol);
    recorrido(a, m, opts);
    if (m.detalle) el(a, 'p', 'mk-detalle', m.detalle);
    return a;
  }

  // La noticia destacada: el último pase confirmado, con los escudos grandes y la camiseta
  // que viaja de un club al otro (una sola vez; con movimiento reducido queda quieta).
  function destacada(padre, m, opts) {
    const p = persona(m);
    const a = el(padre, 'article', 'mk-dest ok');
    a.id = 'nota-' + m.id;
    a.style.setProperty('--c1', colorClub(m.origen));
    a.style.setProperty('--c2', colorClub(m.destino));
    meta(a, m, { ...opts, fecha: true });
    const esc = el(a, 'div', 'mk-escena');
    lado(esc, m, 'origen', { ...opts, px: 72, largo: true });
    const pista = el(esc, 'div', 'mk-pista');
    pista.setAttribute('aria-hidden', 'true');
    const viaje = el(pista, 'span', 'mk-viaje');
    const dt = p.rol === 'DT' ? 'DT' : '';
    viaje.append(kit(m.origen, dt || m.dorsalOrigen, 46), kit(m.destino, dt, 46));
    lado(esc, m, 'destino', { ...opts, px: 72, largo: true });
    const txt = el(a, 'div', 'mk-dest-txt');
    el(txt, 'h3', null, p.nombre);
    if (p.rol) el(txt, 'span', 'mk-rol', p.rol);
    if (m.detalle) el(txt, 'p', null, m.detalle);
    return a;
  }

  // ---------- compartir ----------
  let toastT;
  function aviso(texto) {
    let t = document.querySelector('.mk-toast');
    if (!t) { t = el(document.body, 'div', 'mk-toast'); t.setAttribute('role', 'status'); }
    t.textContent = texto;
    t.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove('on'), 2200);
  }
  async function compartir(m) {
    const p = persona(m);
    const url = location.origin + '/#mercado/n/' + m.id;
    track('mercado_compartir', { nota: m.id });
    if (navigator.share) {
      try { await navigator.share({ title: p.nombre + ' · Mercado de pases', text: p.nombre + ': ' + m.detalle, url }); }
      catch (e) { /* el hincha cerró el menú */ }
      return;
    }
    try { await navigator.clipboard.writeText(url); aviso('Link copiado'); }
    catch (e) { aviso(url); }
  }

  // ===================================================================
  // INICIO (index.html)
  // ===================================================================
  const nav = document.getElementById('ta-secciones');
  const panel = document.getElementById('ta-mercado');
  const home = document.getElementById('main');
  const ultimo = document.getElementById('ta-ultimo');

  function leerHash() {
    let h;
    try { h = decodeURIComponent(location.hash.slice(1)); }
    catch { return { seccion: 'clubes' }; }
    if (h === 'noticias') return { seccion: 'mercado' };
    if (h !== 'mercado' && !h.startsWith('mercado/')) return { seccion: 'clubes' };
    const [, a, b] = h.split('/');
    if (a === 'n' && b) return { seccion: 'mercado', nota: b };
    return { seccion: 'mercado', club: a ? deAlias(a) : '' };
  }

  function escribirHash() {
    const h = '#mercado' + (st.club ? '/' + alias(st.club) : '');
    if (location.hash !== h) history.replaceState(null, '', h);
  }

  function filtrarClub(c) {
    st.club = st.club === c ? '' : c;
    st.todo = false;
    escribirHash();
    if (st.club) track('mercado_club', { club: st.club });
    pintar();
    panel.querySelector('.mk-filtros')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  function pintarUltimo() {
    if (!ultimo) return;
    const lista = datos.movimientos.filter(m => m.estado !== 'seguimiento').slice(0, 4);
    ultimo.replaceChildren();
    if (!lista.length) { ultimo.hidden = true; return; }
    const cab = el(ultimo, 'div', 'mk-u-cab');
    const t = el(cab, 'div', 'mk-eyebrow');
    el(t, 'span', 'mk-vivo');
    el(t, 'b', null, 'Mercado de pases');
    el(t, 'span', null, actualizado(datos.corte));
    const ver = el(cab, 'a', 'mk-vertodo', 'Ver todo');
    ver.href = '#mercado';
    ver.onclick = () => track('mercado_desde_inicio', { a: 'todo' });
    const fila = el(ultimo, 'div', 'mk-u-fila');
    for (const m of lista) {
      const a = el(fila, 'a', 'mk-mini ' + ESTADOS[m.estado].cls);
      a.href = '#mercado/n/' + m.id;
      a.onclick = () => track('mercado_desde_inicio', { a: m.id });
      meta(a, m, { compartir: false });
      el(a, 'h3', null, persona(m).nombre);
      recorrido(a, m, { px: 22, mini: true });
    }
    ultimo.hidden = false;
  }

  // Al reconstruir los filtros en celular, dejar a la vista la opción elegida.
  function mostrarSeleccion(fila) {
    const b = fila.querySelector('[aria-pressed="true"]');
    if (!b || fila.scrollWidth <= fila.clientWidth) return;
    const caja = fila.getBoundingClientRect();
    const boton = b.getBoundingClientRect();
    fila.scrollLeft += boton.left - caja.left - (caja.width - boton.width) / 2;
  }

  function pintar(foco) {
    if (!panel) return;
    const club = st.club;
    const base = datos.movimientos.filter(m => !club || toca(m, club));
    const lista = base.filter(m => !st.estado || m.estado === st.estado);
    panel.replaceChildren();

    // Encabezado
    const hero = el(panel, 'header', 'mk-hero');
    const eb = el(hero, 'div', 'mk-eyebrow');
    el(eb, 'span', 'mk-vivo');
    el(eb, 'span', null, actualizado(datos.corte));
    el(hero, 'h1', null, 'Mercado de pases');
    el(hero, 'p', null, 'Altas, bajas, renovaciones y negociaciones de los 30 clubes de la Liga.');

    // Filtros: escudos y estados
    const filtros = el(panel, 'div', 'mk-filtros');
    const clubes = el(filtros, 'div', 'mk-clubes');
    clubes.setAttribute('role', 'group');
    clubes.setAttribute('aria-label', 'Elegí un club');
    const todos = el(clubes, 'button', 'mk-todos', 'Todos');
    todos.type = 'button';
    todos.setAttribute('aria-pressed', String(!club));
    todos.onclick = () => { if (st.club) filtrarClub(st.club); };
    const orden = [...LIGA].sort((a, b) => corto(a).localeCompare(corto(b), 'es'));
    for (const c of orden) {
      const n = datos.movimientos.filter(m => toca(m, c)).length;
      const b = el(clubes, 'button', n ? '' : 'vacio');
      b.type = 'button';
      b.title = nombre(c) + (n ? ` · ${n} ${n === 1 ? 'novedad' : 'novedades'}` : ' · sin novedades');
      b.setAttribute('aria-label', b.title);
      b.setAttribute('aria-pressed', String(club === c));
      escudo(b, c, 28);
      b.onclick = () => filtrarClub(c);
    }
    const estados = el(filtros, 'div', 'mk-estados');
    estados.setAttribute('role', 'group');
    estados.setAttribute('aria-label', 'Filtrar por estado');
    for (const [clave, txt, cls] of [['', 'Todo', ''], ...Object.entries(ESTADOS).map(([k, e]) => [k, e.filtro, e.cls])]) {
      const n = clave ? base.filter(m => m.estado === clave).length : base.length;
      const b = el(estados, 'button', cls);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(st.estado === clave));
      if (cls) el(b, 'i');
      el(b, 'span', null, txt);
      el(b, 'b', null, String(n));
      b.onclick = () => { st.estado = st.estado === clave ? '' : clave; st.todo = false; escribirHash(); pintar(); };
    }

    mostrarSeleccion(clubes);
    mostrarSeleccion(estados);

    // Balance del club elegido
    if (club) {
      const bal = balance(club);
      const caja = el(panel, 'section', 'mk-balance');
      caja.style.setProperty('--c', colorClub(club));
      escudo(caja, club, 64);
      const t = el(caja, 'div', 'mk-bal-tit');
      el(t, 'h2', null, nombre(club));
      const ir = el(t, 'a', null, 'Ir al club');
      ir.href = 'club.html?c=' + encodeURIComponent(club);
      const nums = el(caja, 'div', 'mk-numeros');
      for (const [n, txt, cls] of [[bal.llegan, 'Llegaron', 'llega'], [bal.salen, 'Se fueron', 'sale'], [bal.negocia, 'Negocia', 'neg']]) {
        const d = el(nums, 'div', cls);
        el(d, 'strong', null, String(n));
        el(d, 'span', null, txt);
      }
    }

    if (!lista.length) {
      const v = el(panel, 'div', 'mk-vacio');
      el(v, 'p', null, club ? `Por ahora no hay novedades de ${nombre(club)}${st.estado ? ' en este estado' : ''}.` : 'No hay novedades en este estado.');
      const b = el(v, 'button', null, 'Ver todo el mercado');
      b.type = 'button';
      b.onclick = () => { st.club = ''; st.estado = ''; escribirHash(); pintar(); };
      return;
    }

    const opts = { club, filtrar: filtrarClub };
    // Destacada: el último pase confirmado con los dos clubes (no se repite abajo).
    const dest = lista.find(m => m.estado === 'confirmado' && m.origen && m.destino);
    if (dest) destacada(panel, dest, opts);

    const resto = lista.filter(m => m !== dest);
    const tope = club || st.estado || st.todo || foco ? resto.length : PRIMERAS;
    let grupo = null, dia = '';
    for (const m of resto.slice(0, tope)) {
      if (m.fecha !== dia) {
        dia = m.fecha;
        const sec = el(panel, 'section', 'mk-dia');
        const h = el(sec, 'h2', null, cuando(dia));
        if (dias(hoy(), dia) <= 1) el(h, 'span', null, fechaLarga(dia));
        grupo = el(sec, 'div', 'mk-grilla');
      }
      tarjeta(grupo, m, opts);
    }
    if (resto.length > tope) {
      const mas = el(panel, 'button', 'mk-mas', `Ver ${resto.length - tope} noticias más`);
      mas.type = 'button';
      mas.onclick = () => { st.todo = true; pintar(); };
    }

    if (foco) {
      const n = document.getElementById('nota-' + foco);
      if (n) {
        n.scrollIntoView({ block: 'center' });
        n.classList.add('mk-foco');
      }
    }
  }

  async function abrir() {
    const h = leerHash();
    for (const a of nav.querySelectorAll('a')) {
      a.setAttribute('aria-current', a.getAttribute('href') === '#' + h.seccion ? 'page' : 'false');
    }
    const enMercado = h.seccion === 'mercado';
    home.hidden = enMercado;
    panel.hidden = !enMercado;
    try {
      if (!datos) {
        if (enMercado) panel.replaceChildren(el(null, 'p', 'mk-cargando', 'Cargando el mercado…'));
        await cargar();
        pintarUltimo();
        contarHoy();
      }
      if (!enMercado) return;
      st.club = h.club && LIGA.has(h.club) ? h.club : '';
      st.estado = '';
      st.todo = false;
      pintar(h.nota);
      if (!h.nota) window.scrollTo({ top: 0 });
      track('mercado_ver', { club: st.club || 'todos', nota: h.nota || '' });
    } catch (e) {
      if (!enMercado) return;
      panel.replaceChildren();
      el(panel, 'p', 'mk-cargando', 'No se pudo cargar el mercado.');
      const b = el(panel, 'button', 'mk-reintentar', 'Reintentar');
      b.type = 'button';
      b.onclick = abrir;
    }
  }

  // Cartelito con las novedades del día en la solapa (solo si hay del día de hoy).
  function contarHoy() {
    const n = datos.movimientos.filter(m => m.fecha === hoy()).length;
    const a = nav.querySelector('a[href="#mercado"]');
    a.querySelector('.mk-badge')?.remove();
    if (n) el(a, 'span', 'mk-badge', String(n)).title = n === 1 ? '1 novedad hoy' : n + ' novedades hoy';
  }

  if (nav && panel && home) {
    nav.hidden = false;
    window.addEventListener('hashchange', abrir);
    abrir();
  }

  // ===================================================================
  // CLUB (club.html): el mercado del club, si tiene novedades
  // ===================================================================
  const bloque = document.getElementById('ch-merc');
  if (bloque && typeof CLUB_SLUG !== 'undefined' && CLUB_SLUG) {
    cargar().then(() => {
      const c = CLUB_SLUG;
      const lista = datos.movimientos.filter(m => toca(m, c));
      if (!lista.length) return;
      bloque.replaceChildren();
      const cab = el(bloque, 'div', 'mk-u-cab');
      const t = el(cab, 'div', 'mk-eyebrow');
      el(t, 'span', 'mk-vivo');
      el(t, 'b', null, 'Mercado de pases');
      el(t, 'span', null, actualizado(datos.corte));
      const ver = el(cab, 'a', 'mk-vertodo', lista.length > 3 ? `Ver las ${lista.length}` : 'Ver en el mercado');
      ver.href = '/#mercado/' + alias(c);
      ver.onclick = () => track('mercado_desde_club', { club: c });
      const bal = balance(c);
      const nums = el(bloque, 'div', 'mk-numeros mk-numeros-club');
      for (const [n, txt, cls] of [[bal.llegan, 'Llegaron', 'llega'], [bal.salen, 'Se fueron', 'sale'], [bal.negocia, 'Negocia', 'neg']]) {
        const d = el(nums, 'div', cls);
        el(d, 'strong', null, String(n));
        el(d, 'span', null, txt);
      }
      const grilla = el(bloque, 'div', 'mk-grilla');
      for (const m of lista.slice(0, 3)) tarjeta(grilla, m, { club: c });
      bloque.hidden = false;
    }).catch(() => { /* sin mercado, el club sigue igual */ });
  }
})();
