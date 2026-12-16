// Recorre la previa que está en previa.html, hoy la del Trofeo de Campeones (data/campanas/previa-trofeo-2026.json;
// hasta el 14/12 fue la de la final, previa-final-2026.json): elegir la campaña de River o la de Belgrano (un escudo
// cada una; la elegida despliega sus 5 partidos), "Jugar todo" con el 11 de ese club (el 11, el resultado y los
// goleadores), la frase de cada partido recién con el resultado a la vista, la pantalla final con "Jugar la campaña de…", "Volver al
// inicio", volver a jugar (un partido o la campaña entera), los links ?equipo= y ?partido=, la confirmación de
// "Saltar partido" y "No me acuerdo" en el resultado, y los eventos de Google Analytics.
// Con un server en la raíz del repo:  python -m http.server 3031  →  node scripts/test-previa-browser.cjs
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PW || 'playwright');
const previa = require('../data/campanas/previa-trofeo-2026.json');
const BASE = process.env.BASE || 'http://127.0.0.1:3031';
const ANTES = '2026-12-17T15:00:00Z';
const deClub = club => previa.matches.filter(m => m.previa.club === club);
const lado = m => (m.homeSlug === m.previa.club ? 'home' : 'away');

async function abrir(browser, viewport, now, query = '', esperar = '.previa-hero') {
  const page = await browser.newPage({ viewport });
  // Aunque el perfil del juego tenga "sin número", en la previa los números se ven siempre.
  await page.addInitScript(() => localStorage.setItem('tribunapp.futbolero.profile.v1', JSON.stringify({ numeros: false })));
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route(/googletagmanager|fonts\.g/, r => r.abort());
  if (now) await page.clock.setFixedTime(new Date(now));
  await page.goto(`${BASE}/previa.html${query}`);
  await page.waitForSelector(esperar);
  return { page, errors };
}
async function jugarOnce(page, m) {
  for (const p of m[lado(m) + 'XI']) await escribir(page, p.name);
  await page.waitForSelector('.completion');
}
// Los eventos de Google Analytics que mandó la página (el gtag inline los deja en dataLayer aunque el tag no cargue).
const eventos = (page, nombre) => page.evaluate(n => (window.dataLayer || []).map(a => Array.from(a))
  .filter(a => a[0] === 'event' && a[1] === n).map(a => a[2]), nombre);
async function escribir(page, nombre) {
  if (!(await page.isVisible('#guess-input'))) await page.click('.bar-search-btn');
  await page.fill('#guess-input', nombre);
  await page.press('#guess-input', 'Enter');
}

(async () => {
  const browser = await chromium.launch();
  try {
    // El cartel abre la portada sin elegir equipo y la vuelta a la home conserva lo jugado.
    for (const width of [320, 1366]) {
      const home=await browser.newPage({viewport:{width,height:844}});
      const errors=[];
      home.on('pageerror',e=>errors.push(e.message));
      home.setDefaultTimeout(6000);
      await home.route(/googletagmanager|fonts\.g|\/api\//,r=>r.abort());
      await home.clock.setFixedTime(new Date(ANTES));
      await home.goto(BASE+'/index.html');
      const banner=home.locator('#previa-banner');
      await banner.waitFor();
      assert.ok(await banner.evaluate(a=>a.scrollWidth<=a.clientWidth && a.getBoundingClientRect().right<=innerWidth));
      assert.equal(await banner.locator('img').count(),2);
      await banner.click();
      await home.waitForSelector('.cup .team');
      assert.equal(await home.locator('.previa-inicio-web').count(),0);
      for(const selector of ['.cup .team','.ranking-tabs button']){
        const fills=await home.locator(selector).evaluateAll(nodes=>nodes.map(n=>getComputedStyle(n).backgroundImage));
        assert.equal(fills.length,2);
        if(selector==='.cup .team') assert.deepEqual(fills,['none','none']);
        else assert.notEqual(fills[0],fills[1]);
      }
      await home.click('[data-previa-hincha="riverplate"]');
      await home.click('.rowgame');
      await jugarOnce(home,deClub('riverplate')[0]);
      await home.click('.previa-back');
      assert.equal(await home.locator('#campanas a[href="index.html"]').count(),0);
      await home.click('#site-header .logo-wrap');
      await banner.waitFor();
      assert.equal(new URL(home.url()).pathname,'/index.html');
      await banner.click();
      await home.waitForSelector('.cup');
      assert.match(await home.textContent('.cup .riverplate span'),/1 de 5 · 11 pts/);
      assert.equal(await home.locator('#campanas a[href="index.html"]').count(),0);
      await home.click('#site-header .logo-wrap');
      await banner.waitFor();
      assert.deepEqual(errors,[]);
      await home.close();
    }
    // 1) En el celular, antes del partido: elegir la campaña de River y jugar los cinco con "Jugar todo".
    const { page, errors } = await abrir(browser, { width: 390, height: 844 }, ANTES);
    assert.match(await page.textContent('.cup h1'), /Te acordás del 11/);
    assert.match(await page.textContent('.date'), /19\/12 · 19:00/);
    assert.equal(await page.locator('.cup .team img').count(), 2);
    assert.match(await page.textContent('#previa-sync'), /Invitado/);
    // Tocar el escudo de River despliega sus cinco partidos.
    await page.click('.previa-pick [data-previa-hincha="riverplate"]');
    await page.waitForSelector('.previa-campana');
    assert.deepEqual(await eventos(page, 'previa_hincha'), [{ club:'riverplate', desde:'inicio' }]);
    assert.match(await page.textContent('.clubtop h1'), /River/);
    assert.deepEqual(await page.locator('.rowgame strong').allTextContents(), ['2011','2013','2018','2023','2026']);
    assert.match(await page.textContent('.rowgame'), /Promoción/);
    assert.equal(await page.locator('.previa-historia').count(), 0);
    assert.doesNotMatch(await page.innerText('body'), /Scocco|Chino Luna|Nico Fernández|primer título/);

    const river = deClub('riverplate');
    await page.click('[data-previa-todo]');
    assert.deepEqual(await eventos(page, 'previa_jugar_todo'), [{ club: 'riverplate' }]);
    for (const [i, m] of river.entries()) {
      await page.waitForSelector('.pitch');
      assert.match(await page.textContent('.pitch-head h2'), /River Plate/, `${m.id}: el once de River`);
      assert.equal(await page.locator('[data-numbers], .pitch-options, .game-id').count(), 0);
      if (i === 0) {
        assert.equal(await page.textContent('.match-board .fecha-partido-dato'), '22 de junio de 2011');
        assert.match(await page.textContent('.match-board .fecha-partido-torneo'), /Promoción 2011 · Ida · Gigante de Alberdi/);
      }
      await jugarOnce(page, m);
      assert.equal(await page.textContent('.completion h2'), '¡Once perfecto!');
      assert.equal(await page.textContent('.previa-reto h3'), '¿Te acordás del resultado?');
      // Resultado exacto.
      await page.click('[data-bonus="result"]');
      await page.fill('input[name="home"]', String(m.homeGoals));
      await page.fill('input[name="away"]', String(m.awayGoals));
      await page.click('#result-form .primary');
      await page.waitForSelector('.completion');
      assert.match(await page.textContent('.completion'), /¡Resultado exacto!\s*Sumaste 4 puntos más\./);
      if (m.scorers.length) {
        // Goleadores (con los dobletes de Scocco y Nico Fernández: un toque por gol).
        assert.equal(await page.textContent('.previa-reto h3'), '¿Te acordás quién hizo los goles?');
        await page.click('[data-bonus="scorers"]');
        await page.waitForSelector('[data-goal]');
        for (const [k, name] of m.scorers.entries()) await page.click(`[data-goal="${m.scorerTeams[k]}|${name}"]`);
        await page.click('[data-action="confirm-scorers"]');
        await page.waitForSelector('.completion');
        assert.equal(await page.textContent('.completion h2'), `Acertaste ${m.scorers.length} de ${m.scorers.length} goles`);
      } else {
        // Un 0-0 no tiene ronda de goleadores (no hay en esta previa; sí en la de la final).
        assert.equal(await page.locator('.previa-reto').count(), 0);
      }
      assert.equal(await page.textContent('.previa-onward-row [data-action="next"]'), i < river.length - 1 ? 'Siguiente partido →' : 'Ver tu previa →');
      await page.click('.previa-onward-row [data-action="next"]');
      if (i < river.length - 1) await page.waitForSelector('.previa-back');
    }
    await page.waitForSelector('.previa-end');
    const total = river.reduce((n, m) => n + 11 + 4 + Math.min(4, m.scorers.length), 0);
    assert.equal(await page.textContent('.previa-end .eyebrow'), 'CAMPAÑA DE RIVER COMPLETA');
    assert.equal(await page.textContent('.previa-end h2'), `${total} puntos`);
    assert.match(await page.textContent('.previa-end'), /Jugaste los 5 partidos con el 11 de River/);
    // Google Analytics: un previa_jugar por partido (con el club), un previa_etapa por etapa (sin goleadores en un
    // 0-0) y un solo previa_completa, al terminar el 11 del quinto partido.
    assert.deepEqual((await eventos(page, 'previa_jugar')).map(e => e.partido), river.map(m => m.id));
    assert.ok((await eventos(page, 'previa_jugar')).every(e => e.club === 'riverplate'));
    const etapas = await eventos(page, 'previa_etapa');
    assert.equal(etapas.length, river.reduce((n, m) => n + (m.scorers.length ? 3 : 2), 0));
    assert.deepEqual(etapas[0], { partido: river[0].id, etapa: 'once', puntos: 11, salteado: 0 });
    assert.deepEqual(await eventos(page, 'previa_completa'), [{ puntos: total - 4 - Math.min(4, river.at(-1).scorers.length), club: 'riverplate' }]);
    assert.equal(await page.locator('[data-action="share-previa"]').count(), 0);

    // "Jugar la campaña de Belgrano": se despliegan los mismos cinco, de cero, con el otro once.
    await page.click('.previa-end [data-previa-hincha="belgrano"]');
    await page.waitForSelector('.previa-campana');
    assert.match(await page.textContent('.clubtop h1'), /Belgrano/);
    assert.equal(await page.locator('.partidos article.done').count(), 0);
    await page.click('.run [data-action=previa-inicio]');
    assert.equal(await page.locator('.previa-campana').count(), 0);
    assert.match(await page.textContent('[data-previa-hincha="riverplate"] span'), new RegExp(`Completa · ${total} pts`));
    assert.match(await page.textContent('[data-previa-hincha="belgrano"] span'), /Apertura/);
    await page.click('.previa-pick [data-previa-hincha="riverplate"]');
    assert.equal(await page.locator('.partidos article.done').count(), 5);
    assert.equal((await page.textContent('.clubtop .primary')).trim(), 'Ver mi campaña →');
    const historias = await page.$$eval('.previa-historia', h => h.map(x => x.textContent));
    assert.equal(historias.length, 5);
    assert.equal(historias[0], "Belgrano ganó la ida de la Promoción en el Gigante de Alberdi con goles de Mansanelli y Pereyra.");
    assert.match(historias[4], /Doblete de Nico Fernández/);
    await page.click('.run [data-action=previa-inicio]');
    assert.equal(await page.locator('.previa-campana').count(), 0);
    // Al volver a entrar arranca en los dos escudos (lo jugado queda).
    await page.reload();
    await page.waitForSelector('.previa-pick');
    assert.equal(await page.locator('.previa-campana').count(), 0);
    assert.match(await page.textContent('[data-previa-hincha="riverplate"] span'), /Completa/);
    await page.click('.previa-pick [data-previa-hincha="riverplate"]');

    // Jugar de nuevo un partido desde su tarjeta: arranca de cero (el 11 vacío y el resultado tapado).
    const [m1] = river;
    await page.click(`[data-previa-replay="${m1.id}"]`);
    await page.waitForSelector('.play-bar');
    assert.match(await page.textContent('.play-bar .counter'), /^0 \/ 11/);
    assert.match(await page.textContent('.score-value'), /\? — \?/);
    await page.click('.section-bar [data-action="home"]');
    // De vuelta en la campaña abierta, con "Seguir jugando".
    assert.equal(await page.locator('.partidos article.done').count(), 4);
    assert.equal(await page.locator('.previa-historia').count(), 4, 'sin la frase del que se vuelve a jugar');
    assert.equal((await page.textContent('[data-previa-todo]')).trim(), 'Seguir jugando →');
    await page.click('[data-previa-todo]');
    await jugarOnce(page, m1);
    await page.click('.section-bar [data-action="home"]');
    assert.equal(await page.locator('.partidos article.done').count(), 5);
    // La campaña entera de nuevo: pide confirmación y arranca por el primer partido.
    await page.click('[data-action="previa-end"]');
    await page.click('[data-action="previa-reset"]');
    assert.match(await page.textContent('[data-action="previa-reset"]'), /¿Seguro\?/);
    await page.click('[data-action="previa-reset"]');
    await page.waitForSelector('.play-bar');
    assert.match(await page.textContent('.pitch-head h2'), /River Plate/);
    await page.click('.section-bar [data-action="home"]');
    assert.equal(await page.locator('.partidos article.done').count(), 0);
    assert.deepEqual(errors, []);
    await page.close();

    // 2) Link de cada club (?equipo=belgrano): entra directo a su lista. "Saltar partido" pide confirmación y
    //    "No me acuerdo" muestra cómo terminó y deja el desafío de los goleadores.
    {
      const { page, errors } = await abrir(browser, { width: 390, height: 844 }, ANTES, '?equipo=belgrano', '.previa-campana');
      assert.deepEqual(await eventos(page, 'previa_hincha'), [{ club: 'belgrano', desde: 'link' }]);
      assert.match(await page.textContent('.clubtop h1'), /Belgrano/);
      const [a, b] = deClub('belgrano');
      await page.click(`[data-previa-play="${a.id}"]`);
      await page.waitForSelector('.pitch');
      assert.match(await page.textContent('.pitch-head h2'), /Belgrano/);
      await escribir(page, a[lado(a) + 'XI'][0].name);
      await page.click('.game-actions [data-action="next"]');
      await page.waitForSelector('#skip-dialog[open]');
      await page.click('#skip-dialog [value="stay"]');
      await page.waitForSelector('#skip-dialog', { state: 'detached' });
      assert.match(await page.textContent('.play-bar .counter'), /^1 \/ 11/);
      await page.click('.game-actions [data-action="next"]');
      await page.click('#skip-dialog [value="skip"]');
      await page.waitForFunction(() => document.querySelector('.match-board .fecha-partido-dato')?.textContent.includes('2013'));
      await jugarOnce(page, b);
      await page.click('.previa-reto [data-action="skip-result"]');
      await page.waitForSelector('.previa-reto [data-bonus="scorers"]');
      assert.equal(await page.textContent('.completion h2'), 'Así terminó');
      assert.match(await page.textContent('.completion .previa-sumaste'), new RegExp(`${b.home} ${b.score} ${b.away}`));
      await page.click('.previa-back');
      assert.doesNotMatch(await page.innerText('.partidos'), /Vangioni|Chino Luna/);
      assert.deepEqual(errors, []);
      await page.close();
    }

    // 3) ?partido= abre un partido directo con el 11 de ese club (y deja elegido el equipo).
    {
      const { page, errors } = await abrir(browser, { width: 1366, height: 900 }, ANTES, '?partido=espn-690425-belgrano', '.pitch');
      assert.match(await page.textContent('.pitch-head h2'), /Belgrano/);
      assert.match(await page.textContent('.match-board .fecha-partido-torneo'), /Copa de la Liga 2023 · Cuartos de final/);
      // En la compu, con una cancha: las herramientas en un panel al costado.
      const caja = sel => page.$eval(sel, e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
      let cancha = await caja('.play-main .team-pitch'), barra = await caja('.play-bar');
      assert.ok(barra.x >= cancha.x + cancha.w, 'panel a la derecha de la cancha');
      // Con el rival a la vista: las dos canchas ocupan juntas el ancho del marcador y la barra va debajo de ellas.
      await page.click('[data-action="toggle-rival"]');
      const tablero = await caja('.play-info .match-board'), canchas = await page.$$eval('.play-main .team-pitch', t => t.map(e => { const r = e.getBoundingClientRect(); return { x: r.left, w: r.width, bottom: r.bottom }; }));
      barra = await caja('.play-bar');
      assert.equal(canchas.length, 2);
      assert.ok(Math.abs(canchas[0].x - tablero.x) <= 1 && Math.abs(canchas[1].x + canchas[1].w - tablero.x - tablero.w) <= 1, 'las dos canchas, de borde a borde del marcador');
      assert.ok(Math.abs(barra.x - tablero.x) <= 1 && Math.abs(barra.w - tablero.w) <= 1, 'la barra, del ancho del marcador');
      assert.ok(barra.y + barra.h <= 900 + 1, 'la barra se ve sin scrollear (pegada abajo)');
      assert.match(await page.textContent('[data-action="toggle-rival"]'), /Ocultar/);
      await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
      barra = await caja('.play-bar');
      assert.ok(barra.y >= Math.max(...canchas.map(c => c.bottom)) - await page.evaluate(() => scrollY) - 1, 'al final, debajo de las canchas');
      await page.click('[data-action="toggle-rival"]');
      cancha = await caja('.play-main .team-pitch'); barra = await caja('.play-bar');
      assert.ok(barra.x >= cancha.x + cancha.w, 'Ocultar vuelve al panel');
      await page.click('.previa-back');
      await page.waitForSelector('.previa-campana');
      assert.match(await page.textContent('.clubtop h1'), /Belgrano/);
      assert.equal(await page.locator('.rowgame').count(), 5);
      assert.deepEqual(errors, []);
      await page.close();
    }

    // 4) Los nombres largos no se cortan (pedido de Fede, 8/12): un compuesto pasa al renglón de abajo
    //    y uno largo ensancha su caja ("Martínez Quarta", "González Pírez"). Con el 11 entero a la vista (Me rindo)
    //    y el rival.
    for (const width of [320, 390, 1366]) {
      for (const id of ['promocion-2011-ida-belgrano', 'espn-690425-river', 'espn-401873392-river']) {
        const { page, errors } = await abrir(browser, { width, height: 800 }, ANTES, `?partido=${id}`, '.pitch');
        const left=await page.locator('.score-team img').first().boundingBox();
        const right=await page.locator('.score-team img').last().boundingBox();
        assert.ok(left.x < right.x && Math.abs(left.y-right.y)<1);
        await page.click('[data-action="toggle-rival"]');
        await page.click('[data-action="give-up"]');
        await page.click('[data-action="give-up"]');
        await page.waitForSelector('.completion');
        const cortados = await page.$$eval('.pitch .fig-name', ns => ns.filter(n => n.scrollWidth > n.clientWidth + 1 || [...n.querySelectorAll('.fw')].some(w => w.getBoundingClientRect().right > n.getBoundingClientRect().right + 0.5)).map(n => n.textContent));
        assert.deepEqual(cortados, [], `${width}px ${id}`);
        assert.deepEqual(errors, []);
        await page.close();
      }
    }

    // 5) Pantalla angosta: nada se sale de la página (los dos escudos y la lista).
    for (const width of [320, 360]) {
      for (const query of ['', '?equipo=river']) {
        const angosta = await abrir(browser, { width, height: 740 }, ANTES, query, query ? '.previa-campana' : '.cup');
        const ancho = await angosta.page.evaluate(() => document.documentElement.scrollWidth);
        assert.ok(ancho <= width, `${width}px ${query}: la página mide ${ancho}`);
        await angosta.page.close();
      }
    }
    console.log('previa ok');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
