// Recorre el mercado de pases en el navegador (index.html → js/mercado.js con
// data/mercado.json): "Lo último del mercado" en la solapa Clubes, la portada del mercado (destacada + 12 y
// "Ver N noticias más"), el filtro por club y por estado, el club en la URL (#mercado/{alias o slug}), el link
// de una noticia (#mercado/n/{id}), Compartir, #noticias (links viejos), volver a Clubes, el movimiento reducido,
// la ausencia del mercado en club.html, el encabezado y el color de las tarjetas.
// Las cantidades salen del mismo data/mercado.json, así la prueba sigue sirviendo cuando cambia el corte.
// Con un server en la raíz del repo:  python -m http.server 3031  →  node scripts/test-mercado-browser.cjs
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const mercado = require('../data/mercado.json');
const equipos = require('../data/equipos.json');
const BASE = process.env.BASE || 'http://127.0.0.1:3031';
const PRIMERAS = 12;   // igual que js/mercado.js

// Lo que tiene que mostrar la página, calculado con las mismas reglas que js/mercado.js.
const ORDEN = { 'confirmado': 0, 'negociación': 1, 'seguimiento': 2 };
const movs = mercado.movimientos.filter(m => Object.hasOwn(ORDEN, m.estado)).sort((a, b) => (b.fecha + (b.horaRevision || '')).localeCompare(a.fecha + (a.horaRevision || '')) || ORDEN[a.estado] - ORDEN[b.estado]);
const toca = (m, c) => m.club === c || m.origen === c || m.destino === c || (m.relacionados || []).includes(c);
const esDestacada = m => m.estado === 'confirmado' && (m.origen || m.clubAnterior) && m.destino;
const dest = movs.find(esDestacada);
const primeraPagina = (dest ? 1 : 0) + Math.min(movs.length - (dest ? 1 : 0), PRIMERAS);
const { SLUG_ALIAS } = require('../js/clubes.js');
const equipoInicio = m => [m.destino, m.club, m.origen, ...(m.relacionados || [])].find(c => equipos.some(e => e.slug === c));
const enUltimo = movs.filter(m => m.estado !== 'seguimiento' && equipoInicio(m)).slice(0, 12);
const porClub = equipos.map(e => ({ ...e, n: movs.filter(m => toca(m, e.slug)).length })).sort((a, b) => b.n - a.n);
const conNovedades = porClub[0];
const sinNovedades = porClub.find(e => !e.n);
const balance = c => ({
  llegan: movs.filter(m => m.estado === 'confirmado' && m.destino === c).length,
  salen: movs.filter(m => (m.estado === 'confirmado' || m.salidaConfirmada) && m.origen === c).length,
  carpeta: movs.filter(m => !m.descartado && !(m.salidaConfirmada && m.origen === c)
    && ['negociación', 'seguimiento'].includes(m.estado) && toca(m, c)).length,
});

async function abrir(browser, ruta, opciones = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...opciones });
  // Sin base, sin GA y sin APIs en vivo: la prueba no escribe nada en producción.
  await ctx.route('**/*', r => {
    const url = new URL(r.request().url());
    if (url.origin !== new URL(BASE).origin || url.pathname.startsWith('/api/') || r.request().method() !== 'GET') return r.abort();
    return r.continue();
  });
  const page = await ctx.newPage();
  const errores = [];
  page.on('pageerror', e => errores.push(e.message));
  await page.goto(BASE + ruta);
  return { ctx, page, errores };
}
const notas = page => page.locator('#ta-mercado .mk-nota, #ta-mercado .mk-dest').count();

(async () => {
  assert.ok(movs.length, 'data/mercado.json sin movimientos');
  const browser = await chromium.launch(process.env.CHANNEL ? { channel: process.env.CHANNEL } : {});
  const todos = [];
  try {
    // --- Inicio: solapa Clubes con "Lo último del mercado" ---
    const { ctx, page, errores } = await abrir(browser, '/index.html');
    todos.push(errores);
    const clubes = [...equipos.map(e => e.slug), ...Object.keys(mercado.externos)];
    for (const m of movs) {
      for (const slug of [m.origen, m.destino, m.clubAnterior, m.club, ...(m.relacionados || [])].filter(Boolean))
        assert.ok(clubes.includes(slug), 'Falta registrar ' + slug);
      if (m.compraTrasPrestamo) assert.ok(m.origen && m.destino && m.origen !== m.destino, m.id);
    }
    const faltantes = await page.evaluate(async slugs => {
      const resultados = await Promise.all(slugs.map(async slug => {
        const img = new Image();
        img.src = '/escudos/' + slug + '.png';
        try { await img.decode(); } catch { return slug + ' sin escudo'; }
        if (!KITS[slug] || !CSS.supports('background', kitBackground(KITS[slug], 46))) return slug + ' sin camiseta';
      }));
      return resultados.filter(Boolean);
    }, clubes);
    assert.deepEqual(faltantes, []);
    await page.waitForSelector('#ta-ultimo .mk-mini');
    assert.equal(await page.locator('#ta-ultimo .mk-mini').count(), enUltimo.length, 'Lo último: cantidad');
    assert.equal(await page.locator('#ta-ultimo .mk-mini.seg').count(), 0, 'Lo último no muestra seguimientos');
    assert.deepEqual(await page.locator('#ta-ultimo .mk-mini').evaluateAll(ns => ns.map(n => n.getAttribute('href'))),
      enUltimo.map(m => '#mercado/' + SLUG_ALIAS[equipoInicio(m)]), 'Lo último respeta el orden de las revisiones del día');
    assert.ok(await page.locator('#ta-ultimo .mk-vertodo').isHidden());
    for (let i = 0; i < 6; i++) {
      await page.click('#ta-ultimo .mk-u-flecha[aria-label="Noticias siguientes"]');
      await page.waitForTimeout(350);
    }
    assert.ok(await page.locator('#ta-ultimo .mk-vertodo').isVisible());
    // Header nuevo: los botones en la cápsula; tarjetas de Clubes con el color del club.
    await page.waitForSelector('#main .equipo-card');
    assert.equal(await page.locator('#clubes-2027 .equipo-card').count(), 30);
    assert.equal(await page.locator('#archivo-2026, #playoffs').count(), 0);
    const capsula = await page.evaluate(() => getComputedStyle(document.querySelector('#site-header .header-actions')).borderTopStyle);
    assert.equal(capsula, 'solid', 'header: la cápsula de los botones (css/header.css)');
    const sinColor = await page.evaluate(() => [...document.querySelectorAll('#main .equipo-card')]
      .filter(a => !a.style.getPropertyValue('--cc')).length);
    assert.equal(sinColor, 0, 'cada tarjeta de Clubes lleva --cc');

    await page.click('#ta-ultimo .mk-mini >> nth=1');
    await page.waitForSelector('#ta-mercado .mk-balance');
    const elegido = equipoInicio(enUltimo[1]);
    assert.ok(page.url().endsWith('#mercado/' + SLUG_ALIAS[elegido]));
    assert.equal(await notas(page), movs.filter(m => toca(m, elegido)).length);

    // --- Portada del mercado: destacada + 12 y "Ver N noticias más" ---
    await page.click('#ta-secciones a[href="#mercado"]');
    await page.waitForSelector('#ta-mercado .mk-balance', {state: 'detached'});
    assert.equal(await page.locator('.mk-clubes button[aria-label]').count(), equipos.length);
    for (const slug of ['deportivomadryn','godoycruz']) {
      assert.equal(await page.locator(`.mk-clubes img[src$="/${slug}.png"]`).count(), 1);
    }
    assert.equal(await notas(page), primeraPagina, 'primera página del mercado');
    if (dest) assert.equal(await page.getAttribute('#ta-mercado .mk-dest', 'id'), 'nota-' + dest.id, 'destacada');
    if (movs.length > primeraPagina) {
      assert.equal(await page.textContent('.mk-mas'), `Ver ${movs.length - primeraPagina} noticias más`);
      await page.click('.mk-mas');
      assert.equal(await notas(page), movs.length, 'Ver más: todas');
    }

    const fuentes = await page.locator('#ta-mercado .mk-fuente a').evaluateAll(links =>
      links.map(a => [a.closest('article').id, a.href, a.target, a.rel]));
    const { fuentePublica } = require('../js/mercado.js');
    const enlaces = new Map(movs.filter(fuentePublica).map(m => ['nota-' + m.id, fuentePublica(m).url]));
    assert.equal(fuentes.length, enlaces.size);
    for (const [id, url, target, rel] of fuentes) {
      assert.equal(url, enlaces.get(id), id);
      assert.equal(target, '_blank');
      assert.ok(rel.includes('noopener'));
      enlaces.delete(id);
    }
    assert.equal(enlaces.size, 0);

    for (const m of movs.filter(m => m.club || m.vinculado)) {
      const clubes = [m.club, m.origen, m.destino].filter(Boolean);
      assert.equal(clubes.length, 1, 'cada noticia sin pase o con un cambio de rol identifica a un club');
      if (m.vinculado) {
        const otro = movs.find(n => n.id === m.vinculado);
        assert.ok(otro && otro.id !== m.id && otro.vinculado === m.id && otro.persona === m.persona);
        const rol = m.rol || mercado.personas[m.persona].rol;
        assert.equal(await page.locator('#nota-' + m.id + ' .mk-rol').textContent(), rol);
      }
      const ruta = page.locator('#nota-' + m.id + ' .mk-ruta');
      assert.equal(await ruta.locator('img').count(), 1);
      assert.equal(await ruta.locator('img').getAttribute('src'), '/escudos/' + clubes[0] + '.png');
      assert.equal(await ruta.locator('.mk-flecha, .mk-nada').count(), 0);
    }

    // --- Filtro por estado ---
    for (const [estado, cls, txt] of [['negociación', 'neg', 'Negociaciones'], ['seguimiento', 'seg', 'En seguimiento']]) {
      const n = movs.filter(m => m.estado === estado).length;
      await page.click(`.mk-estados button:has-text("${txt}")`);
      assert.equal(await page.locator(`#ta-mercado .mk-nota.${cls}`).count(), n, 'filtro ' + estado);
      assert.equal(await notas(page), n, 'filtro ' + estado + ': solo ese estado');
      await page.click(`.mk-estados button:has-text("${txt}")`);
    }
    // En seguimiento la línea es punteada y sin flecha: no se lee como un pase.
    if (movs.some(m => m.estado === 'seguimiento')) {
      await page.click('.mk-estados button:has-text("En seguimiento")');
      const punta = await page.evaluate(() =>
        getComputedStyle(document.querySelector('#ta-mercado .mk-nota.seg .mk-flecha'), '::after').display);
      assert.equal(punta, 'none', 'seguimiento sin punta de flecha');
      await page.click('.mk-estados button:has-text("En seguimiento")');
    }

    // --- Club en la URL, balance y "Todos" ---
    await page.click(`.mk-clubes button[aria-label^="${conNovedades.nombre} ·"]`);
    await page.waitForSelector('#ta-mercado .mk-balance');
    assert.equal(await notas(page), conNovedades.n, 'novedades del club (incluye relacionados)');
    const b = balance(conNovedades.slug);
    assert.deepEqual(await page.locator('.mk-balance .mk-numeros strong').allTextContents(),
      [b.llegan, b.carpeta, b.salen].map(String), 'balance del club');
    assert.ok(/#mercado\/[a-z]+$/.test(page.url()), 'club en la URL');
    await page.click('.mk-todos');
    assert.ok(page.url().endsWith('#mercado'), 'Todos vuelve a #mercado');

    assert.equal(await page.locator('.mk-compartir').count(), 0, 'sin botones de compartir');
    await page.click('.mk-clubes button[aria-label^="Atlético Tucumán ·"]');
    await page.click('.mk-numeros .llega');
    assert.equal(await page.locator('.mk-columnas .llega .mk-nota').count(), balance('atleticotucuman').llegan);
    assert.equal(await page.locator('.mk-columnas .sale .mk-nota').count(), balance('atleticotucuman').salen);
    for (const grupo of ['sale', 'llega', 'sale']) await page.click('.mk-numeros .' + grupo);
    assert.equal(await page.locator('.mk-volver-lista').count(), 1);
    const fondos = await page.locator('.mk-columna').evaluateAll(cols => cols.map(c => getComputedStyle(c).backgroundImage));
    assert.equal(new Set(fondos).size, 3);
    assert.equal(await page.locator('.mk-vivo, .mk-badge').count(), 0);
    await page.click('.mk-volver-lista');
    assert.equal(await page.locator('.mk-columnas').count(), 0);
    await page.click('.mk-todos');

    // --- Club por slug en la URL y vuelta a Clubes ---
    await page.goto(BASE + '/index.html#mercado/' + conNovedades.slug);
    await page.waitForSelector('#ta-mercado .mk-balance');
    assert.equal(await page.textContent('.mk-balance h2'), conNovedades.nombre);
    await page.click('#ta-secciones a[href="#clubes"]');
    await page.waitForSelector('#ta-mercado', { state: 'hidden' });
    assert.ok(await page.isVisible('#main'), 'vuelve a Clubes');

    // --- Links viejos del piloto ---
    await page.goto(BASE + '/index.html#noticias');
    await page.waitForSelector('#ta-mercado .mk-hero');
    await ctx.close();

    // --- Movimiento reducido: la camiseta de la destacada queda quieta ---
    if (dest) {
      const r = await abrir(browser, '/index.html#mercado', { reducedMotion: 'reduce' });
      todos.push(r.errores);
      await r.page.waitForSelector('.mk-viaje');
      assert.equal(await r.page.evaluate(() => getComputedStyle(document.querySelector('.mk-viaje')).animationName), 'none');
      await r.ctx.close();
    }

    // El club elegido sigue visible incluso al final de la tira en pantallas pequeñas.
    const movil = await abrir(browser, '/index.html#mercado/velez', { viewport: {width: 340, height: 760} });
    todos.push(movil.errores);
    await movil.page.waitForSelector('.mk-balance');
    const seleccionado = await movil.page.locator('.mk-clubes [aria-pressed=true]').boundingBox();
    assert.ok(seleccionado.x >= 0 && seleccionado.x + seleccionado.width <= 340);
    await movil.page.goto(BASE + '/index.html#mercado/deportivomadryn');
    await movil.page.waitForFunction(() => document.querySelector('.mk-balance h2')?.textContent === 'Deportivo Madryn');
    assert.equal(await movil.page.evaluate(() => document.documentElement.scrollWidth), 340);
    await movil.page.goto(BASE + '/index.html#mercado/atleticotucuman');
    for (const grupo of ['sale', 'llega', 'sale']) {
      await movil.page.click('.mk-numeros .' + grupo);
      const titulo = await movil.page.locator('.mk-columna.' + grupo + ' > h3').boundingBox();
      assert.ok(titulo.y > 0 && titulo.y < 380, 'columna elegida visible en celular');
      assert.equal(await movil.page.locator('.mk-volver-lista').count(), 1);
    }
    assert.equal(await movil.page.evaluate(() => document.documentElement.scrollWidth), 340);
    await movil.page.click('.mk-clubes button[aria-label^="Racing"]');
    const amarillo = movil.page.locator('.mk-numeros .neg');
    assert.equal(await amarillo.locator('span').textContent(), 'En carpeta');
    assert.equal(await amarillo.locator('strong').textContent(), String(balance('racingclub').carpeta));
    await amarillo.click();
    const columna = movil.page.locator('.mk-columna.neg');
    assert.equal(await columna.locator('h3').first().textContent(), 'En carpeta');
    const etiquetas = await columna.locator('.mk-estado').allTextContents();
    assert.deepEqual(etiquetas, movs.filter(m => toca(m, 'racingclub') && !m.descartado && m.estado !== 'confirmado')
      .sort((a, b) => ORDEN[a.estado] - ORDEN[b.estado])
      .map(m => m.estado === 'seguimiento' ? 'En seguimiento' : 'En negociación'));
    assert.equal(await movil.page.evaluate(() => document.documentElement.scrollWidth), 340);
    await movil.page.goto(BASE + '/index.html#mercado/instituto');
    await movil.page.waitForSelector('#nota-N-20261223-28');
    await movil.page.click('.mk-numeros .llega');
    const compra = movil.page.locator('.mk-columna.llega #nota-N-20261223-28');
    const kits = await compra.locator('.mk-cambio .mk-kit').evaluateAll(ns => ns.map(n => n.style.background));
    assert.equal(kits.length, 2);
    assert.ok(kits[0] && kits[1] && kits[0] !== kits[1]);
    assert.equal(await movil.page.evaluate(() => document.documentElement.scrollWidth), 340);
    for (const [slug, grupo, id] of [
      ['argentinosjuniors', 'sale', 'N-20261223-28'],
      ['estudiantes', 'llega', 'mercado-2027-TA-J-000410'],
      ['atleticotucuman', 'llega', 'N-20261222-21'],
      ['defensayjusticia', 'llega', 'borgogno-defensa-2027']
    ]) {
      await movil.page.goto(BASE + '/index.html#mercado/' + slug);
      await movil.page.waitForSelector('.mk-balance > img[src$="/' + slug + '.png"]');
      await movil.page.click('.mk-numeros .' + grupo);
      const ficha = movil.page.locator('.mk-columna.' + grupo + ' #nota-' + id);
      assert.equal(await ficha.locator('.mk-club img').count(), 2);
      const fondos = await ficha.locator('.mk-cambio .mk-kit').evaluateAll(ns => ns.map(n => n.style.background));
      assert.equal(new Set(fondos.filter(Boolean)).size, 2);
      assert.equal(await movil.page.evaluate(() => document.documentElement.scrollWidth), 340);
    }
    for (const m of movs.filter(m => m.salidaConfirmada && m.estado !== 'confirmado')) {
      for (const [slug, grupo] of [[m.origen,'sale'], ...(m.destino ? [m.destino] : m.relacionados || []).map(c => [c,'neg'])]) {
        if (!equipos.some(e => e.slug === slug)) continue;
        await movil.page.goto(BASE + '/index.html#mercado/' + slug);
        await movil.page.waitForSelector('.mk-balance > img[src$="/' + slug + '.png"]');
        const b = balance(slug);
        assert.deepEqual(await movil.page.locator('.mk-numeros strong').allTextContents(),
          [b.llegan, b.carpeta, b.salen].map(String));
        await movil.page.click('.mk-numeros .' + grupo);
        assert.equal(await movil.page.locator('.mk-columnas #nota-' + m.id).count(), 1);
        assert.equal(await movil.page.locator('.mk-columna.' + grupo + ' #nota-' + m.id).count(), 1);
      }
    }
    await movil.ctx.close();

    const tecnicos = require('../data/dt_actuales.json');
    assert.deepEqual(Object.keys(tecnicos).sort(), equipos.map(e => e.slug).sort());
    // Incluso los clubes con novedades tienen el mercado solo en el inicio.
    for (const equipo of [conNovedades, sinNovedades].filter(Boolean)) {
      const club = await abrir(browser, '/club.html?c=' + equipo.slug);
      todos.push(club.errores);
      await club.page.waitForSelector('.club-grid #tile-plantel');
      assert.equal(await club.page.locator('.ch-dt b').textContent(), tecnicos[equipo.slug]);
      if (await club.page.locator('.club-grid.pretemporada').count()) {
        assert.deepEqual(await club.page.locator('.club-tile:visible .club-tile-title').allTextContents(), ['ARMÁ TU PLANTEL']);
        assert.equal(await club.page.locator('.tile-nuevo').count(), 0);
      }
      assert.equal(await club.page.locator('#ch-merc, .mk-nota, script[src$="/mercado.js"], link[href$="/mercado.css"]').count(), 0);
      assert.equal(await club.page.evaluate(() => performance.getEntriesByType('resource')
        .some(r => new URL(r.name).pathname === '/data/mercado.json')), false, 'el club no pide el mercado');
      await club.ctx.close();
    }

    assert.deepEqual(todos.flat(), [], 'errores de la página');
    console.log(`OK · mercado: ${movs.length} noticias (primera página ${primeraPagina}), Lo último ${enUltimo.length}, ` +
      `${conNovedades.nombre} ${conNovedades.n}${sinNovedades ? ', ' + sinNovedades.nombre + ' sin novedades' : ''}`);
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
