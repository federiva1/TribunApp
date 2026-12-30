// Mercado de pases. Las páginas generadas y el carrusel de Clubes
// comparten data/mercado.json y data/equipos.json.
// Solo lee: no escribe planteles, cuentas ni votos. Todo el texto entra con textContent.
//
// Enlaces anteriores, también disponibles al usar el HTML sin generar:
//   #mercado            todo el mercado
//   #mercado/boca       el mercado de un club (alias de URL_ALIAS o slug)
//   #mercado/n/{id}     una noticia: abre el mercado y la resalta (es el link que se comparte)
//   #noticias           links viejos del piloto: abren el mercado
(() => {
  'use strict';

  // El generador recibe el historial editorial. En la web solo viaja la fuente elegida.
  function fuentePublica(m) {
    if (m.ocultarFuente) return null;
    const f = m.fuente || m.fuentes?.find(item => item.principal) || m.fuentes?.at(-1);
    if (!f?.medio) return null;
    let url;
    try { url = new URL(f.url); } catch { return null; }
    if (url.protocol !== 'https:' || url.username || url.password || url.pathname === '/') return null;
    if (/(^|\.)tribuna\.com\.?$/i.test(url.hostname) || /\btribuna\.com\b/i.test(f.medio)) return null;
    if (url.hostname !== 'x.com') return { medio: f.medio, url: url.href, tipo: 'nota' };
    const x = /^\/([a-zA-Z0-9_]{1,15})(\/status\/\d+)?\/?$/.exec(url.pathname);
    if (!x) return null;
    return { medio: '@' + x[1], url: url.href, tipo: x[2] ? 'post' : 'perfil' };
  }

  function descripcionFuente({ medio, tipo }) {
    const accion = tipo === 'perfil' ? 'Ver perfil de ' + medio + ' en X'
      : tipo === 'post' ? 'Ver publicación de ' + medio + ' en X' : 'Leer la nota de ' + medio;
    return accion + ' (nueva pestaña)';
  }

  if (typeof document === 'undefined') {
    module.exports = { fuentePublica, descripcionFuente };
    return;
  }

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
  const rutas = JSON.parse(document.getElementById('mk-rutas')?.textContent || 'null');
  const raiz = '/mercado-de-pases';
  const rutaClub = c => raiz + (c ? '/' + alias(c) : '');
  const enlaceNota = id => rutas?.[id] || (rutas ? raiz : '') + '#mercado/n/' + id;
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
  function persona(m) {
    // El rol pertenece a la noticia cuando la misma persona cambia de función.
    const p = datos.personas[m.persona] || { nombre: 'Sin nombre', rol: '' };
    return m.rol ? { ...p, rol: m.rol } : p;
  }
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
  const toca = (m, c) => m.club === c || m.origen === c || m.destino === c || (m.relacionados || []).includes(c);
  const enCarpeta = (m, c) => !m.descartado && (m.estado === 'negociación' || m.estado === 'seguimiento') && toca(m, c);
  const llega = (m, c) => m.estado === 'confirmado' && m.destino === c;
  // La procedencia histórica solo ilustra el recorrido. El balance usa el vendedor real.
  const procedencia = m => m.origen || m.clubAnterior;
  function noticiasClub(c) {
    if (!c) return datos.movimientos;
    // El pase sigue en negociación hasta la firma. Solo el club de origen
    // cuenta la baja y la ve entre sus confirmaciones.
    return datos.movimientos.filter(m => toca(m, c)).map(m =>
      m.salidaConfirmada && m.estado !== 'confirmado' && m.origen === c
        ? {...m, estado:'confirmado', destino:null, etiqueta:'Salida'} : m);
  }
  function balance(c, lista) {
    return {
      llegan: lista.filter(m => llega(m, c)).length,
      salen: lista.filter(m => m.estado === 'confirmado' && m.origen === c).length,
      carpeta: lista.filter(m => enCarpeta(m, c)).length,
    };
  }

  function cargar() {
    carga ||= Promise.all(['equipos', 'mercado'].map(n =>
      fetch('/data/' + n + '.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw Error(n); return r.json(); })))
      .then(([equipos, base]) => {
        for (const c of equipos) { LIGA.add(c.slug); NOMBRES.set(c.slug, c.nombre); }
        for (const [s, [n]] of Object.entries(base.externos || {})) NOMBRES.set(s, n);
        // Cada revisión del día se ordena por estado. La hora corresponde al informe editorial.
        base.movimientos = base.movimientos.filter(m => Object.hasOwn(ESTADOS, m.estado));
        base.movimientos.sort((a, b) => b.fecha.localeCompare(a.fecha)
          || (b.horaRevision || '').localeCompare(a.horaRevision || '')
          || ORDEN[a.estado] - ORDEN[b.estado]);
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
    const slug = cual === 'origen' ? procedencia(m) : m[cual];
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
    // Si el fin de ciclo y la designación se anunciaron por separado,
    // cada nota muestra su club y conserva su propia fecha y balance.
    if (m.club || (m.vinculado && (!m.origen || !m.destino))) {
      lado(r, m, m.club ? 'club' : m.origen ? 'origen' : 'destino', opts);
      if (opts.mini) el(r, 'span', 'mk-continua', m.etiqueta);
      return r;
    }
    lado(r, m, 'origen', opts);
    const f = el(r, 'span', 'mk-flecha');
    f.setAttribute('role', 'img');
    f.setAttribute('aria-label', m.clubAnterior ? 'club anterior a su llegada a' : m.estado === 'seguimiento' ? 'vinculado con' : 'pasa a');
    if (!opts.mini && (m.compraTrasPrestamo || m.compraAlJugador) && m.estado === 'confirmado' && procedencia(m) && m.destino) {
      f.classList.add('mk-compra');
      const cambio = el(f, 'span', 'mk-cambio');
      cambio.append(kit(procedencia(m), m.dorsalOrigen, 24), kit(m.destino, '', 24));
    }
    lado(r, m, 'destino', opts);
    return r;
  }

  function meta(padre, m, opts = {}) {
    const e = ESTADOS[m.estado] || ESTADOS.seguimiento;
    const fila = el(padre, 'div', 'mk-meta');
    el(fila, 'span', 'mk-estado', m.descartado ? 'Descartado' : e.txt);
    if (m.etiqueta) el(fila, 'span', 'mk-etiqueta', m.etiqueta);
    const der = el(fila, 'span', 'mk-der');
    if (opts.club) {
      const d = llega(m, opts.club) ? ['llega', 'Llega'] : m.origen === opts.club ? ['sale', 'Se va'] : null;
      if (d && m.estado === 'confirmado') el(der, 'span', 'mk-dir ' + d[0], d[1]);
    }
    if (opts.fecha) el(der, 'span', 'mk-fecha', cuando(m.fecha));
    return fila;
  }

  function tituloNota(padre, m, nombre) {
    const h = el(padre, 'h3');
    if (rutas?.[m.id]) el(h, 'a', 'mk-link', nombre + ' ↗').href = rutas[m.id];
    else h.textContent = nombre;
  }

  function mostrarFuente(padre, m) {
    const f = fuentePublica(m);
    if (!f) return;
    const pie = el(padre, 'div', 'mk-fuente');
    pie.dataset.tipo = f.tipo;
    el(pie, 'span', null, 'Fuente');
    const link = el(pie, 'a', null, f.medio);
    link.href = f.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.setAttribute('aria-label', descripcionFuente(f));
    if (f.tipo === 'perfil') el(pie, 'span', null, 'Perfil');
  }

  function tarjeta(padre, m, opts = {}) {
    const p = persona(m);
    const a = el(padre, 'article', 'mk-nota ' + (ESTADOS[m.estado] || ESTADOS.seguimiento).cls);
    a.id = 'nota-' + m.id;
    meta(a, m, opts);
    const cab = el(a, 'div', 'mk-cab');
    tituloNota(cab, m, p.nombre);
    if (p.rol) el(cab, 'span', 'mk-rol', p.rol);
    recorrido(a, m, opts);
    if (m.detalle) el(a, 'p', 'mk-detalle', m.detalle);
    mostrarFuente(a, m);
    return a;
  }

  // La noticia destacada: el último pase confirmado, con los escudos grandes y la camiseta
  // que viaja de un club al otro (una sola vez; con movimiento reducido queda quieta).
  function destacada(padre, m, opts) {
    const p = persona(m);
    const a = el(padre, 'article', 'mk-dest ok');
    a.id = 'nota-' + m.id;
    a.style.setProperty('--c1', colorClub(procedencia(m)));
    a.style.setProperty('--c2', colorClub(m.destino));
    meta(a, m, { ...opts, fecha: true });
    const esc = el(a, 'div', 'mk-escena');
    lado(esc, m, 'origen', { ...opts, px: 72, largo: true });
    const pista = el(esc, 'div', 'mk-pista');
    pista.setAttribute('aria-hidden', 'true');
    const viaje = el(pista, 'span', 'mk-viaje');
    const dt = p.rol === 'DT' ? 'DT' : '';
    viaje.append(kit(procedencia(m), dt || m.dorsalOrigen, 46), kit(m.destino, dt, 46));
    lado(esc, m, 'destino', { ...opts, px: 72, largo: true });
    const txt = el(a, 'div', 'mk-dest-txt');
    tituloNota(txt, m, p.nombre);
    if (p.rol) el(txt, 'span', 'mk-rol', p.rol);
    if (m.detalle) el(txt, 'p', null, m.detalle);
    mostrarFuente(txt, m);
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
    const url = location.origin + (rutas?.[m.id] || '/#mercado/n/' + m.id);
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
    if (h === 'mapa' || h === 'mapa-circular') return { seccion: 'mercado', mapa: true };
    if (h === 'noticias') return { seccion: 'mercado' };
    if (h !== 'mercado' && !h.startsWith('mercado/')) return { seccion: 'clubes' };
    const [, a, b] = h.split('/');
    if (a === 'n' && b) return { seccion: 'mercado', nota: b };
    return { seccion: 'mercado', club: a ? deAlias(a) : '' };
  }

  function escribirHash() {
    if (rutas) return;
    const h = '#mercado' + (st.club ? '/' + alias(st.club) : '');
    if (location.hash !== h) history.replaceState(null, '', h);
  }

  function filtrarClub(c) {
    if (rutas) {
      location.assign(rutaClub(st.club === c ? '' : c));
      return;
    }
    st.club = st.club === c ? '' : c;
    st.todo = false;
    escribirHash();
    if (st.club) track('mercado_club', { club: st.club });
    pintar();
    panel.querySelector('.mk-filtros')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  function pintarUltimo() {
    if (!ultimo) return;
    const equipo = m => [m.destino, m.club, m.origen, ...(m.relacionados || [])].find(c => LIGA.has(c));
    const lista = datos.movimientos.filter(m => m.estado !== 'seguimiento' && equipo(m)).slice(0, 12);
    ultimo.replaceChildren();
    if (!lista.length) { ultimo.hidden = true; return; }
    const cab = el(ultimo, 'div', 'mk-u-cab');
    const t = el(cab, 'div', 'mk-eyebrow');
    el(t, 'b', null, 'Mercado de pases');
    const controles = el(ultimo, 'div', 'mk-u-controles');
    const anterior = el(controles, 'button', 'mk-u-flecha', '←');
    anterior.type = 'button';
    anterior.setAttribute('aria-label', 'Noticias anteriores');
    anterior.disabled = true;
    const siguiente = el(controles, 'button', 'mk-u-flecha', '→');
    siguiente.type = 'button';
    siguiente.setAttribute('aria-label', 'Noticias siguientes');
    const ver = el(cab, 'a', 'mk-vertodo', 'Ver todo');
    ver.hidden = true;
    ver.href = rutas ? raiz : '#mercado';
    ver.onclick = () => track('mercado_desde_inicio', { a: 'todo' });
    const fila = el(controles, 'div', 'mk-u-fila');
    controles.append(siguiente);
    for (const m of lista) {
      const a = el(fila, 'a', 'mk-mini ' + ESTADOS[m.estado].cls);
      const club = equipo(m);
      a.href = rutas ? rutaClub(club) : '#mercado/' + alias(club);
      a.onclick = () => track('mercado_desde_inicio', { a: m.id });
      meta(a, m, { compartir: false });
      el(a, 'h3', null, persona(m).nombre);
      recorrido(a, m, { px: 22, mini: true });
    }
    let vistos = 0;
    function actualizarCarrusel() {
      if (!fila.clientWidth) return;
      const primera = fila.querySelector('.mk-mini');
      const paso = primera ? primera.getBoundingClientRect().width + 10 : 1;
      const pos = Math.round(fila.scrollLeft / paso);
      vistos = Math.max(vistos, pos + Math.max(1, Math.floor((fila.clientWidth + 10) / paso)));
      anterior.disabled = pos === 0;
      siguiente.disabled = fila.scrollLeft + fila.clientWidth >= fila.scrollWidth - 2;
      ver.hidden = vistos < Math.min(6, lista.length);
    }
    const mover = dir => {
      const tarjeta = fila.querySelector('.mk-mini');
      if (tarjeta) fila.scrollBy({ left: dir * (tarjeta.getBoundingClientRect().width + 10), behavior: 'smooth' });
    };
    anterior.onclick = () => mover(-1);
    siguiente.onclick = () => mover(1);
    fila.addEventListener('scroll', actualizarCarrusel, { passive: true });
    new ResizeObserver(actualizarCarrusel).observe(fila);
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

  function vistas(padre, mapa) {
    const fila = el(padre, 'nav', 'mk-vistas');
    fila.setAttribute('aria-label', 'Vista del mercado');
    const noticias = el(fila, 'a', '', 'Noticias');
    noticias.href = rutas ? rutaClub(st.club) : '#mercado';
    const red = el(fila, 'a', '', 'Mapa de pases');
    red.href = (rutas ? raiz : '') + '#mapa';
    (mapa ? red : noticias).setAttribute('aria-current', 'page');
  }

  let cerrarMapa;
  async function mostrarMapa() {
    panel.replaceChildren();
    const marco = el(panel, 'div', 'mk-mapa');
    const cab = el(marco, 'header');
    el(cab, 'h1', '', 'Mapa de pases');
    vistas(cab, true);
    const { iniciarMapa } = await import('./mapa-pases.js');
    if (!marco.isConnected) return;
    cerrarMapa = iniciarMapa(marco, {
      clubes: [...LIGA], movimientos: datos.movimientos, toca, nombre, corto, persona, el, tarjeta,
      enlaceClub: c => rutas ? rutaClub(c) : '#mercado/' + alias(c), estados: ESTADOS
    });
    track('mercado_mapa');
  }

  function pintar(foco) {
    if (!panel) return;
    const club = st.club;
    const base = noticiasClub(club);
    const lista = base.filter(m => !st.estado || m.estado === st.estado);
    panel.replaceChildren();

    // Encabezado
    const hero = el(panel, 'header', 'mk-hero');
    el(hero, 'h1', null, rutas && club ? 'Mercado de pases de ' + nombre(club) : 'Mercado de pases');
    el(hero, 'p', null, 'Altas, bajas, renovaciones y negociaciones de los 30 clubes de la Liga.');
    vistas(panel, false);

    // Filtros: escudos y estados
    const filtros = el(panel, 'div', 'mk-filtros');
    const clubes = el(filtros, 'div', 'mk-clubes');
    clubes.setAttribute('role', 'group');
    clubes.setAttribute('aria-label', 'Elegí un club');
    const todos = el(clubes, rutas ? 'a' : 'button', 'mk-todos', 'Todos');
    if (rutas) todos.href = raiz;
    else todos.type = 'button';
    todos.setAttribute('aria-pressed', String(!club));
    if (!rutas) todos.onclick = () => { if (st.club) filtrarClub(st.club); };
    const orden = [...LIGA].sort((a, b) => corto(a).localeCompare(corto(b), 'es'));
    for (const c of orden) {
      const n = datos.movimientos.filter(m => toca(m, c)).length;
      const b = el(clubes, rutas ? 'a' : 'button', n ? '' : 'vacio');
      if (rutas) b.href = rutaClub(club === c ? '' : c);
      else b.type = 'button';
      b.title = nombre(c) + (n ? ` · ${n} ${n === 1 ? 'novedad' : 'novedades'}` : ' · sin novedades');
      b.setAttribute('aria-label', b.title);
      b.setAttribute('aria-pressed', String(club === c));
      escudo(b, c, 28);
      if (!rutas) b.onclick = () => filtrarClub(c);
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
      const bal = balance(club, base);
      const caja = el(panel, 'section', 'mk-balance');
      caja.style.setProperty('--c', colorClub(club));
      escudo(caja, club, 64);
      const t = el(caja, 'div', 'mk-bal-tit');
      el(t, 'h2', null, nombre(club));
      const ir = el(t, 'a', null, 'Ir al club');
      ir.href = enlaceClub(club);
      const nums = el(caja, 'div', 'mk-numeros');
      for (const [n, txt, cls] of [[bal.llegan, 'Llegaron', 'llega'], [bal.carpeta, 'En carpeta', 'neg'], [bal.salen, 'Se fueron', 'sale']]) {
        const d = el(nums, 'button', cls);
        d.type = 'button';
        d.disabled = !n;
        d.setAttribute('aria-label', 'Ver ' + txt.toLowerCase() + ' de ' + nombre(club));
        d.onclick = () => pintarColumnas(club, cls);
        el(d, 'strong', null, String(n));
        el(d, 'span', null, txt);
      }
    }

    if (!lista.length) {
      const v = el(panel, 'div', 'mk-vacio');
      el(v, 'p', null, club ? `Por ahora no hay novedades de ${nombre(club)}${st.estado ? ' en este estado' : ''}.` : 'No hay novedades en este estado.');
      const b = el(v, 'button', null, 'Ver todo el mercado');
      b.type = 'button';
      b.onclick = () => { if (rutas) return location.assign(raiz); st.club = ''; st.estado = ''; escribirHash(); pintar(); };
      return;
    }

    const opts = { club, filtrar: filtrarClub };
    // Destacada: el último pase confirmado con los dos clubes (no se repite abajo).
    const dest = lista.find(m => m.estado === 'confirmado' && procedencia(m) && m.destino);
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

  function pintarColumnas(club, seleccion) {
    panel.querySelector('.mk-columnas')?.remove();
    panel.querySelectorAll(':scope > :is(.mk-dia, .mk-dest, .mk-mas, .mk-vacio)').forEach(n => n.remove());
    const balance = panel.querySelector('.mk-balance');
    const volver = balance.querySelector('.mk-volver-lista') || el(balance, 'button', 'mk-volver-lista', '← Volver a noticias por día');
    volver.type = 'button';
    volver.onclick = () => pintar();
    const columnas = el(panel, 'div', 'mk-columnas');
    const grupos = [
      ['llega', 'Llegaron', m => llega(m, club)],
      ['neg', 'En carpeta', m => enCarpeta(m, club)],
      ['sale', 'Se fueron', m => m.estado === 'confirmado' && m.origen === club]
    ];
    const lista = noticiasClub(club);
    for (const [cls, titulo, incluir] of grupos) {
      const seccion = el(columnas, 'section', 'mk-columna ' + cls);
      el(seccion, 'h3', null, titulo);
      const fichas = lista.filter(incluir);
      // El orden estable conserva la fecha y la hora dentro de cada estado.
      if (cls === 'neg') fichas.sort((a, b) => ORDEN[a.estado] - ORDEN[b.estado]);
      if (!fichas.length) el(seccion, 'p', 'mk-col-vacia', 'Todavía no hay noticias.');
      for (const m of fichas) tarjeta(seccion, m, { club, filtrar: filtrarClub, fecha: true });
    }
    panel.querySelectorAll('.mk-numeros button').forEach(b => b.setAttribute('aria-pressed', String(b.classList.contains(seleccion))));
    const elegida = columnas.querySelector('.mk-columna.' + seleccion);
    elegida.classList.add('seleccionada');
    if (matchMedia('(max-width: 760px)').matches) {
      balance.querySelector('.mk-numeros').scrollIntoView({ block: 'start', behavior: 'instant' });
    } else {
      elegida.scrollIntoView({ block: 'nearest' });
    }
  }

  async function abrir() {
    cerrarMapa?.();
    cerrarMapa = null;
    let h = leerHash();
    const pagina = panel.hasAttribute('data-club');
    if (rutas && h.mapa && !pagina) return location.replace(raiz + location.hash);
    if (rutas && !h.mapa && h.seccion === 'mercado' && (!pagina || !h.nota || rutas[h.nota])) {
      const club = Object.hasOwn(SLUG_ALIAS, h.club) ? h.club : '';
      location.replace(h.nota ? enlaceNota(h.nota) : rutaClub(club));
      return;
    }
    if (pagina && !h.mapa) h = {seccion: 'mercado', club: panel.dataset.club, nota: h.nota};
    for (const a of nav.querySelectorAll('a')) {
      a.setAttribute('aria-current', a.getAttribute('href') === (rutas && pagina ? raiz : '#' + h.seccion) ? 'page' : 'false');
    }
    const enMercado = h.seccion === 'mercado';
    if (home) home.hidden = enMercado;
    panel.hidden = !enMercado;
    try {
      if (!datos) {
        if (enMercado && !pagina) panel.replaceChildren(el(null, 'p', 'mk-cargando', 'Cargando el mercado…'));
        await cargar();
        pintarUltimo();
      }
      if (!enMercado) return;
      st.club = h.club && LIGA.has(h.club) ? h.club : '';
      st.estado = '';
      st.todo = false;
      if (h.mapa) await mostrarMapa();
      else pintar(h.nota);
      if (!h.nota) window.scrollTo({ top: 0 });
      track('mercado_ver', { club: st.club || 'todos', nota: h.nota || '' });
    } catch (e) {
      if (!enMercado || (pagina && panel.querySelector('.mk-grilla'))) return;
      panel.replaceChildren();
      el(panel, 'p', 'mk-cargando', 'No se pudo cargar el mercado.');
      const b = el(panel, 'button', 'mk-reintentar', 'Reintentar');
      b.type = 'button';
      b.onclick = abrir;
    }
  }

  const portada = panel?.querySelector('.mk-portada');
  if (portada) {
    portada.style.setProperty('--club', colorClub(portada.dataset.equipo));
    const viaje = portada.querySelector('.mk-viaje');
    if (viaje) viaje.append(kit(viaje.dataset.origen, '', 46), kit(viaje.dataset.destino, '', 46));
  }

  if (nav && panel && (home || panel.hasAttribute('data-club'))) {
    nav.hidden = false;
    window.addEventListener('hashchange', abrir);
    abrir();
  }
})();
