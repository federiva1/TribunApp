// HTML para el mercado y las noticias. Se reconstruye con cada despliegue.
const assert = require('node:assert/strict');
const { SLUG_ALIAS } = require('./clubes.js');
const { movimientos, personas, externos } = require('../data/mercado.json');

module.exports = function generarMercado({ inicio, equipos, urls, escribir, esc, cambiar }) {
  const dominio = 'https://www.tribunapp.com.ar';
  const mercado = '/mercado-de-pases';
  const nombres = new Map(equipos.map(c => [c.slug, c.nombre]));
  const ruta = c => c ? mercado + '/' + SLUG_ALIAS[c] : mercado;
  const delClub = (m, c) => [m.club, m.destino, m.origen, ...(m.relacionados || [])].includes(c);
  const orden = ['confirmado', 'negociación', 'seguimiento'];
  const lista = [...movimientos].sort((a,b) => b.fecha.localeCompare(a.fecha) ||
    (b.horaRevision || '').localeCompare(a.horaRevision || '') || orden.indexOf(a.estado) - orden.indexOf(b.estado));
  const noticias = new Map();
  const rutas = {};
  const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const fecha = m => new Date(m.fecha + 'T12:00:00Z').toLocaleDateString('es-AR',
    { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  for (const m of lista) {
    const club = [m.destino, m.club, m.origen].find(c => nombres.has(c));
    // Conservar el enlace de una baja ya publicada si se reabre la negociación del destino.
    const bajaPublicada = m.salidaConfirmada && m.origen && !m.destino && m.rutaSEO && m.tituloSEO;
    if (!club || (m.estado !== 'confirmado' && !bajaPublicada) || !m.detalle || !m.fuentes?.length || m.sinPagina) continue;
    const persona = personas[m.persona].nombre;
    const equipo = nombres.get(club);
    const dt = (m.rol || personas[m.persona].rol) === 'DT';
    let titulo;
    if (m.club) titulo = m.etiqueta === 'Retiro' ? `El retiro de ${persona} tras su paso por ${equipo}` :
      `${persona} sigue en ${equipo}`;
    else if (club === m.origen) titulo = `${persona} deja ${equipo}`;
    else if (m.compraAlJugador || m.compraTrasPrestamo) titulo = `${persona} sigue en ${equipo} tras la compra`;
    else if (dt) titulo = `${persona} al frente de ${equipo}`;
    else titulo = `${persona}, refuerzo de ${equipo}`;
    if (m.tituloSEO) titulo = m.tituloSEO;
    const clave = m.rutaSEO || slug(titulo) + '-2027';
    assert.ok(/^[a-z0-9-]+$/.test(clave) && !noticias.has(clave), 'Revisar rutaSEO para ' + m.id);
    rutas[m.id] = '/noticias/' + clave;
    noticias.set(clave, { m, club, titulo });
  }
  const mapa = '<script id="mk-rutas" type="application/json">' +
    JSON.stringify(rutas).replaceAll('<', '\\u003c') + '</script>';
  const portada = cambiar(inicio, 'href="#mercado"', 'href="/mercado-de-pases"')
    .replace('<nav id="ta-secciones" aria-label="Secciones principales" hidden>', '<nav id="ta-secciones" aria-label="Secciones principales">')
    .replace('</head>', mapa + '\n</head>');
  const cab = portada.slice(0, portada.indexOf('<section id="ta-mercado"'))
    .replace('<head>', '<head>\n<base href="/">')
    .replace('href="#clubes"', 'href="/"')
    .replace('href="/mercado-de-pases"', 'href="/mercado-de-pases" aria-current="page"');
  const pie = inicio.slice(inicio.indexOf('<footer'), inicio.indexOf('</footer>') + 9);
  const scripts = inicio.slice(inicio.indexOf('<script src="js/ui-help.js">'));
  assert.ok(cab.endsWith('</nav>\n') || cab.trim().endsWith('</nav>'));
  assert.ok(pie && scripts.includes('header-menu.js'));

  function pagina(path, titulo, descripcion, html, { articulo, vacio } = {}) {
    const url = dominio + path;
    if (!vacio) urls.push(url);
    const meta = `<title>${esc(titulo)} | TribunApp</title>
<meta name="description" content="${esc(descripcion)}">
<link rel="canonical" href="${url}">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descripcion)}">
<meta property="og:type" content="${articulo ? 'article' : 'website'}">${vacio ? '\n<meta name="robots" content="noindex,follow">' : ''}`;
    let head = cambiar(cab, /<title>[^<]*<\/title>[\s\S]*?<meta property="og:type" content="website">/, meta);
    if (articulo) {
      const schema = { '@context': 'https://schema.org', '@type': 'NewsArticle', headline: titulo,
        datePublished: articulo.fecha, mainEntityOfPage: url, articleBody: articulo.detalle,
        author: { '@type': 'Organization', name: 'TribunApp', url: dominio + '/' } };
      head = head.replace(mapa, () =>
        '<script type="application/ld+json">' + JSON.stringify(schema).replaceAll('<','\\u003c') + '</script>');
    }
    escribir(path.slice(1) + '.html', head + html + pie +
      '<script src="/js/clubes.js"></script><script src="/js/club-colors.js"></script><script src="/js/kits.js"></script>' + scripts);
  }
  function fuente(m) {
    if (!m.fuenteX) return '';
    const post = /^https:\/\/x\.com\/([a-zA-Z0-9_]{1,15})\/status\/\d+$/.exec(m.fuenteX);
    assert.ok(post && m.fuentes.some(f => f.url === m.fuenteX), 'Revisar fuenteX de ' + m.id);
    return '<div class="mk-origen-x"><span>Fuente</span><a href="' + esc(post[0]) +
      '" target="_blank" rel="noopener noreferrer" aria-label="Ver publicación de @' + esc(post[1]) +
      ' en X (nueva pestaña)">@' + esc(post[1]) + '</a></div>';
  }
  function resumen(m, club) {
    const estado = club && m.origen === club && m.salidaConfirmada ? 'confirmado' : m.estado;
    const texto = esc(personas[m.persona].nombre);
    const titulo = rutas[m.id] ? `<a class="mk-link" href="${rutas[m.id]}">${texto} ↗</a>` : texto;
    return `<article class="mk-nota"><time datetime="${m.fecha}">${fecha(m)} · ${esc(m.descartado ? 'descartado' : estado)}</time>
      <h3>${titulo}</h3><p class="mk-detalle">${esc(m.detalle)}</p>${fuente(m)}</article>`;
  }
  const enlaces = equipos.map(({slug:c, nombre}) =>
    `<a href="${ruta(c)}" title="${esc(nombre)}"><img src="/escudos/${c}.png" width="28" height="28" alt="${esc(nombre)}"></a>`).join('');
  for (const c of ['', ...nombres.keys()]) {
    const titulo = c ? 'Mercado de pases de ' + nombres.get(c) : 'Mercado de pases';
    const desc = c ? `Altas, bajas, renovaciones y negociaciones de ${nombres.get(c)} en la Liga Profesional 2027.` :
      'Altas, bajas, renovaciones y negociaciones de los 30 clubes de la Liga Profesional 2027.';
    const items = c ? lista.filter(m => delClub(m,c)) : lista;
    const contenido = items.length ? items.map(m => resumen(m,c)).join('') : '<p>Por ahora no hay novedades.</p>';
    pagina(ruta(c), titulo + ' 2027', desc, `<main id="ta-mercado" data-club="${c}">
      <header class="mk-hero"><h1>${esc(titulo)}</h1><p>${esc(desc)}</p></header>
      <nav class="mk-clubes mk-filtros" aria-label="Elegí un club">${enlaces}</nav>
      <div class="mk-grilla">${contenido}</div></main>`, {vacio: !items.length});
  }
  function escena(m) {
    const origen = m.origen || m.clubAnterior;
    if (!origen || !m.destino) return '';
    const lado = c => `<div class="mk-club"><img src="/escudos/${esc(c)}.png" alt=""><span>${esc(nombres.get(c) || externos[c][0])}</span></div>`;
    return `<div class="mk-escena">${lado(origen)}
      <div class="mk-pista" aria-hidden="true"><span class="mk-viaje" data-origen="${esc(origen)}" data-destino="${esc(m.destino)}"></span></div>
      ${lado(m.destino)}</div>`;
  }
  for (const {m, club, titulo} of noticias.values()) {
    const otros = lista.filter(x => x !== m && delClub(x,club)).slice(0, 4);
    const nombre = esc(nombres.get(club));
    const relacionados = [m.origen,m.destino].filter(c => nombres.has(c) && c !== club).map(c =>
      `<a href="${ruta(c)}">Mercado de ${esc(nombres.get(c))} →</a>`).join('');
    pagina(rutas[m.id], titulo, m.detalle, `<main id="ta-mercado" class="mk-articulo">
      <a class="mk-volver" href="${ruta(club)}">← Mercado de ${nombre}</a>
      <article class="mk-portada ok" data-equipo="${club}">
        <header><img src="/escudos/${club}.png" width="54" height="54" alt="${nombre}">
        <div><strong>${m.estado === 'confirmado' ? 'Confirmado · ' + esc(m.etiqueta) : 'Salida confirmada · Destino por definir'}</strong><time datetime="${m.fecha}">${fecha(m)}</time></div></header>
        <h1>${esc(titulo)}</h1>${escena(m)}<p>${esc(m.detalle)}</p>${fuente(m)}
      </article>
      <nav class="mk-siguientes"><a href="${ruta(club)}">Ver mercado de ${nombre} →</a>${relacionados}</nav>
      ${otros.length ? `<h2>Más novedades de ${nombre}</h2><div class="mk-grilla">${otros.map(resumen).join('')}</div>` : ''}
      </main>`, {articulo: m});
  }
  console.log('Mercado:', equipos.length, 'clubes y', noticias.size, 'noticias');
  return portada;
};
