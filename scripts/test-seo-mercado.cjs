// Después de generar la salida estática, probar con BASE apuntando a un servidor
// que resuelva las rutas cortas de vercel.json. Sin BASE solo se valida el HTML.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const equipos = require('../data/equipos.json');
const {movimientos} = require('../data/mercado.json');
const {SLUG_ALIAS} = require('../js/clubes.js');
const dir = process.argv[2] || 'public';
const leer = ruta => fs.readFileSync(path.join(dir, ruta), 'utf8');
const sitio = 'https://www.tribunapp.com.ar';
const mercado = '/mercado-de-pases';
const mapa = leer('sitemap.xml');
const rutas = JSON.parse(leer('index.html').match(/<script id="mk-rutas"[^>]*>(.*?)<\/script>/)[1]);
function revisar(ruta, indexar) {
  const html = leer(ruta + '.html');
  assert.ok(html.includes(`rel="canonical" href="${sitio}${ruta}"`), ruta);
  assert.equal(mapa.includes(`<loc>${sitio}${ruta}</loc>`), indexar, ruta);
  assert.equal(html.includes('noindex,follow'), !indexar);
  assert.equal((html.match(/<h1\b/g)||[]).length, 1);
  return html;
}
const { fuentePublica } = require('../js/mercado.js');
for (const url of ['https://tribuna.com/es/news/1', 'https://www.tribuna.com/a', 'https://x.com/', 'javascript:alert(1)', 'http://otro.com/nota']) {
  assert.equal(fuentePublica({fuentes:[{ medio:'Medio', url }]}), null);
}
const publicadas = new Map(JSON.parse(leer('data/mercado.json')).movimientos.map(m => [m.id, m]));
assert.equal(publicadas.size, movimientos.length);
const hrefFuente = m => 'href="' + publicadas.get(m.id).fuente.url.replaceAll('&', '&amp;') + '"';
const general = revisar(mercado, true);
assert.equal((general.match(/class="mk-fuente"/g) || []).length, movimientos.filter(fuentePublica).length);
assert.doesNotMatch(general, /tribuna\.com/i);
for (const m of movimientos) {
  const ficha = publicadas.get(m.id);
  assert.ok(!('fuentes' in ficha));
  const elegidas = m.fuentes.filter(f => f.principal);
  assert.ok(elegidas.length <= 1, m.id);
  const original = elegidas[0] || m.fuentes.at(-1);
  if (!fuentePublica(m)) {
    assert.ok(!ficha.fuente);
    continue;
  }
  assert.equal(ficha.fuente.url, new URL(original.url).href);
  assert.match(ficha.fuente.url, /^https:\/\/[^/]+\/.+/);
  assert.ok(!ficha.fuente.medio.includes('captura'));
  assert.ok(general.includes(hrefFuente(m)));
}
for (const {slug} of equipos) {
  const ruta = mercado + '/' + SLUG_ALIAS[slug];
  assert.ok(general.includes(`href="${ruta}"`));
  const hay = movimientos.some(m => [m.origen,m.destino,m.club,...(m.relacionados||[])].includes(slug));
  revisar(ruta, hay);
}
for (const m of movimientos.filter(m => m.salidaConfirmada && !m.destino && m.rutaSEO)) {
  assert.equal(rutas[m.id], '/noticias/' + m.rutaSEO);
}
for (const [id, ruta] of Object.entries(rutas)) {
  const m = movimientos.find(m => m.id === id);
  if (m.estado !== 'confirmado') {
    assert.ok(m.salidaConfirmada && m.origen && !m.destino && m.tituloSEO);
    assert.equal(ruta, '/noticias/' + m.rutaSEO);
    assert.ok(leer(ruta + '.html').includes('Salida confirmada · Destino por definir'));
  }
  assert.ok(general.includes(`href="${ruta}"`));
  const html = revisar(ruta, true);
  const portada = html.match(/<article class="mk-portada\b[\s\S]*?<\/article>/)[0];
  assert.equal((portada.match(/class="mk-fuente"/g) || []).length, publicadas.get(id).fuente ? 1 : 0);
  if (publicadas.get(id).fuente) assert.ok(portada.includes(hrefFuente(m)));
  const ld = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
  assert.ok(!html.includes('mk-fuentes') && !html.includes('Fuentes y antecedentes'));
  assert.equal(ld.articleBody, m.detalle);
  assert.equal(ld.mainEntityOfPage, sitio + ruta);
}
console.log('HTML y sitemap OK:', equipos.length, 'clubes,', Object.keys(rutas).length, 'noticias');

async function probar(base) {
  const browser = await require('playwright').chromium.launch({channel: process.env.CHANNEL});
  try {
    const p = await browser.newPage({ viewport:{width: 375,height:812} });
    p.setDefaultTimeout(6000);
    await p.route('**/*', r => r.request().url().startsWith(base + '/') &&
      !r.request().url().includes('/api/') && r.request().method() === 'GET' ? r.continue() : r.abort());
    const errores = [];
    p.on('pageerror', e => errores.push(e.message));
    const cabe = async () => assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 375, p.url());
    await p.goto(base + '/');
    await p.waitForSelector('.mk-mini');
    const link = p.locator('.mk-mini').first();
    const href = await link.getAttribute('href');
    assert.match(href, /^\/mercado-de-pases\/[a-z]+$/);
    await link.click();
    await p.waitForSelector('.mk-balance');
    await p.waitForURL(base + href);
    await p.goto(base + '/#mercado/n/N-20261223-41');
    await p.waitForURL(base + rutas['N-20261223-41']);
    await p.waitForSelector('.mk-portada');
    await cabe();
    await p.click('.mk-volver');
    await p.waitForSelector('.mk-balance');
    assert.equal(p.url(),base + mercado + '/talleres');
    await p.click('.mk-numeros .llega');
    await p.click('.mk-columna.llega a[href*="kudelka"]');
    await p.waitForSelector('.mk-portada');
    await p.goto(base + '/index.html#mercado/racingclub');
    await p.waitForSelector('.mk-balance');
    assert.equal(p.url(),base + mercado + '/racing');
    await p.click('.mk-numeros .neg');
    await p.waitForSelector('.mk-columna.neg');
    await cabe();
    await p.click('.mk-volver-lista');
    await p.click('.mk-todos');
    await p.waitForSelector('.mk-mas');
    await p.click('.mk-clubes a[href="/mercado-de-pases/instituto"]');
    await p.waitForSelector('.mk-balance');
    await p.click('a[href*="/noticias/instituto-compro"]');
    await p.waitForSelector('.mk-portada .mk-viaje .mk-kit');
    await cabe();
    await p.goto(base + '/#noticias');
    await p.waitForSelector('.mk-mas');
    await p.goto(base + '/#mercado/n/' + movimientos.find(m => m.estado==='negociación').id);
    await p.waitForSelector('.mk-foco');
    await p.click('#ta-secciones a[href="/"]');
    await p.waitForSelector('.mk-mini');
    assert.deepEqual(errores, []);
    console.log('Navegación móvil OK');
  } finally {await browser.close();}
}
if (process.env.BASE) probar(process.env.BASE).catch(e=>{console.error(e);process.exitCode=1;});
