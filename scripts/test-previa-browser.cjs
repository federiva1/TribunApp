// Recorre la previa de la final en el navegador (previa.html → data/campanas/previa-final-2026.json): elegir la
// campaña de River o la de Central (un escudo cada una; la elegida despliega sus 5 partidos), "Jugar todo" con el
// 11 de ese club (el 11, el resultado y los goleadores; la semi de 2023 terminó 0-0 y no tiene goleadores), la frase
// de cada partido recién con el resultado a la vista, la pantalla final con "Jugar la campaña de…", "Volver al
// inicio", volver a jugar (un partido o la campaña entera), los links ?equipo= y ?partido=, la confirmación de
// "Saltar partido" y "No me acuerdo" en el resultado, y los eventos de Google Analytics.
// Con un server en la raíz del repo:  python -m http.server 3031  →  node scripts/test-previa-browser.cjs
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const previa = require('../data/campanas/previa-final-2026.json');
const BASE = process.env.BASE || 'http://127.0.0.1:3031';
const ANTES = '2026-12-10T15:00:00Z';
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
    // 1) En el celular, antes de la final: elegir la campaña de River y jugar los cinco con "Jugar todo".
    const { page, errors } = await abrir(browser, { width: 390, height: 844 }, ANTES);
    assert.match(await page.textContent('.previa-hero .eyebrow'), /PREVIA DE LA FINAL/);
    assert.match(await page.title(), /Previa de la final/);
    // Arriba: el título, cómo se juega, las etiquetas y los dos escudos, sin la leyenda de "¿Te acordás del once?"
    // (pedidos de Fede del 8/12).
    const LEYENDA = /^Jugalos todos seguidos o elegí uno\. Escribí los apellidos del once: 1 punto por jugador; después, el resultado y los goleadores suman extra\.$/;
    assert.deepEqual(await page.$$eval('.previa-hero-text p', p => p.map(x => x.className)), ['previa-hero-legend']);
    assert.match(await page.textContent('.previa-hero-legend'), LEYENDA);
    assert.deepEqual(await page.$$eval('.hero-tags .tag', t => t.map(x => x.textContent)), ['5 PARTIDOS', 'EL 11 · RESULTADO · GOLEADORES']);
    assert.equal(await page.locator('.previa-vs img').count(), 2);
    assert.match(await page.textContent('.previa-hero-when'), /Final · Sábado 12\/12 · 19:00/);
    assert.doesNotMatch(await page.innerText('body'), /futbolero|hasta 4|Armá tu|te acordás del (11|once)/i);
    // Debajo, una campaña por equipo; ningún partido hasta elegir.
    assert.equal(await page.textContent('.previa-pick h2'), '¿Con qué equipo jugás?');
    assert.deepEqual(await page.$$eval('.previa-pick-club', b => b.map(x => x.querySelector('small').textContent + ' ' + x.querySelector('span').textContent)), ['Campaña de River', 'Campaña de Central']);
    assert.equal(await page.locator('.previa-match, .previa-campana, .campaign-start').count(), 0);
    // El título llega de borde a borde: cada renglón mide lo mismo que la tarjeta.
    const anchos = await page.$eval('.previa-title', t => [t.clientWidth, ...[...t.querySelectorAll('.fit-line')].map(l => l.getBoundingClientRect().width)]);
    for (const w of anchos.slice(1)) assert.ok(Math.abs(w - anchos[0]) <= 2, `renglón de ${w}px en ${anchos[0]}px`);
    // Tocar el escudo de River despliega sus cinco partidos.
    await page.click('.previa-pick [data-previa-hincha="riverplate"]');
    await page.waitForSelector('.previa-campana');
    assert.deepEqual(await eventos(page, 'previa_hincha'), [{ club: 'riverplate', desde: 'inicio' }]);
    assert.equal(await page.getAttribute('.previa-pick-club.active', 'data-previa-hincha'), 'riverplate');
    assert.equal(await page.textContent('.previa-campana h2'), 'Los 5 partidos con el 11 de River');
    // Con la campaña abierta, la explicación pasa de arriba a la cabecera de la campaña.
    assert.equal(await page.locator('.previa-hero-legend').count(), 0);
    assert.match(await page.textContent('.previa-campana-head p'), LEYENDA);
    assert.equal(await page.locator('.previa-campana .previa-match').count(), 5);
    assert.equal((await page.textContent('[data-previa-todo]')).trim(), 'Jugar todo →');
    assert.match(await page.textContent('.previa-todo-sub'), /Los 5 partidos seguidos, de 2007 a 2023/);
    assert.equal(await page.locator('.previa-campana [data-previa-play]').count(), 5, 'un Jugar por partido');
    // "Jugar todo" es la opción principal; los partidos de a uno van debajo, en un carrusel (un partido a la vista,
    // se pasa con las flechas o tocando el año).
    assert.equal(await page.locator('.previa-campana .primary').count(), 1);
    assert.match(await page.textContent('.previa-uno'), /O jugá de a uno/i);
    const anioActual = () => page.$eval('.previa-dot[aria-current="true"] .y-l', d => d.textContent);
    const esperarAnio = anio => page.waitForFunction(a => document.querySelector('.previa-dot[aria-current="true"] .y-l')?.textContent === a, anio);
    assert.deepEqual(await page.$$eval('.previa-dot .y-l', d => d.map(x => x.textContent)), ['2007', '2009', '2016', '2022', '2023']);
    assert.equal(await anioActual(), '2007');
    assert.ok(await page.isDisabled('[data-slide-step="-1"]'));
    await page.click('[data-slide-step="1"]');
    await esperarAnio('2009');
    await page.click('[data-slide-to="4"]');
    await esperarAnio('2023');
    // El año cambia apenas pasa la mitad del recorrido; el partido queda a la vista cuando termina de deslizar.
    await page.waitForFunction(() => { const t = document.querySelector('.previa-track'), r = t.getBoundingClientRect(); return Math.abs(t.children[4].getBoundingClientRect().left - r.left) < 2; });
    assert.ok(await page.isDisabled('[data-slide-step="1"]'));
    await page.click('[data-slide-to="0"]');
    await esperarAnio('2007');
    assert.equal(await page.locator('.previa-campana [data-action="previa-inicio"]').count(), 2);
    assert.match(await page.textContent('.previa-campana-foot'), /Jugar la campaña de Central/);
    // La primera tarjeta: el 3-3 de 2007, con la fecha real y sin la frase (contaría el resultado).
    assert.equal(await page.textContent('.previa-match .eyebrow'), 'Partido 1 de 5');
    assert.equal(await page.textContent('.previa-match .fecha-partido-dato'), '30 de septiembre de 2007');
    assert.equal(await page.textContent('.previa-match .fecha-partido-dia'), 'Domingo');
    assert.equal(await page.locator('.previa-historia').count(), 0);
    assert.doesNotMatch(await page.innerText('body'), /Falcao|Alario|Fabbiani/);

    const river = deClub('riverplate');
    await page.click('[data-previa-todo]');
    assert.deepEqual(await eventos(page, 'previa_jugar_todo'), [{ club: 'riverplate' }]);
    for (const [i, m] of river.entries()) {
      await page.waitForSelector('.pitch');
      assert.match(await page.textContent('.pitch-head h2'), /River Plate/, `${m.id}: el once de River`);
      assert.equal(await page.locator('[data-numbers], .pitch-options, .game-id').count(), 0);
      if (i === 0) {
        assert.equal(await page.textContent('.match-board .fecha-partido-dato'), '30 de septiembre de 2007');
        assert.match(await page.textContent('.match-board .fecha-partido-torneo'), /Apertura 2007 · Fecha 11 · Monumental/);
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
        // Goleadores (con el triplete de Alario y el doblete de Véliz: un toque por gol).
        assert.equal(await page.textContent('.previa-reto h3'), '¿Te acordás quién hizo los goles?');
        await page.click('[data-bonus="scorers"]');
        await page.waitForSelector('[data-goal]');
        for (const [k, name] of m.scorers.entries()) await page.click(`[data-goal="${m.scorerTeams[k]}|${name}"]`);
        await page.click('[data-action="confirm-scorers"]');
        await page.waitForSelector('.completion');
        assert.equal(await page.textContent('.completion h2'), `Acertaste ${m.scorers.length} de ${m.scorers.length} goles`);
      } else {
        // La semi de 2023 terminó 0-0: no hay ronda de goleadores.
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
    // Google Analytics: un previa_jugar por partido (con el club), un previa_etapa por etapa (sin goleadores en el
    // 0-0) y un solo previa_completa, al terminar el 11 del quinto partido.
    assert.deepEqual((await eventos(page, 'previa_jugar')).map(e => e.partido), river.map(m => m.id));
    assert.ok((await eventos(page, 'previa_jugar')).every(e => e.club === 'riverplate'));
    const etapas = await eventos(page, 'previa_etapa');
    assert.equal(etapas.length, river.length * 3 - 1);
    assert.deepEqual(etapas[0], { partido: river[0].id, etapa: 'once', puntos: 11, salteado: 0 });
    assert.deepEqual(await eventos(page, 'previa_completa'), [{ puntos: total - 4, club: 'riverplate' }]);
    assert.equal(await page.locator('[data-action="share-previa"]').count(), 0);

    // "Jugar la campaña de Central": se despliegan los mismos cinco, de cero, con el otro once.
    await page.click('.previa-end [data-previa-hincha="rosariocentral"]');
    await page.waitForSelector('.previa-campana');
    assert.deepEqual((await eventos(page, 'previa_hincha')).at(-1), { club: 'rosariocentral', desde: 'cierre' });
    assert.equal(await page.textContent('.previa-campana h2'), 'Los 5 partidos con el 11 de Central');
    assert.equal(await page.locator('.previa-campana .previa-match.done').count(), 0);
    assert.match(await page.textContent('.previa-match .previa-xi'), /El 11 de Rosario Central/);
    // "Volver al inicio": los dos escudos, sin ninguna campaña desplegada, cada uno con lo que lleva jugado.
    await page.click('.previa-campana-top [data-action="previa-inicio"]');
    assert.equal(await page.locator('.previa-campana, .previa-pick-club.active').count(), 0);
    assert.equal(await page.locator('.previa-hero-legend').count(), 1);
    assert.match(await page.textContent('[data-previa-hincha="riverplate"] em'), new RegExp(`Completa · ${total} pts`));
    assert.equal(await page.textContent('[data-previa-hincha="rosariocentral"] em'), '5 partidos');
    // Con River, los cinco jugados y la frase de cada partido; tocar de nuevo el escudo la cierra.
    await page.click('.previa-pick [data-previa-hincha="riverplate"]');
    assert.equal(await page.locator('.previa-match.done').count(), 5);
    assert.equal(await page.locator('.previa-dot.done').count(), 5);
    assert.equal((await page.textContent('.previa-campana-actions .primary')).trim(), 'Ver tu campaña →');
    const historias = await page.$$eval('.previa-historia', h => h.map(x => x.textContent));
    assert.equal(historias.length, 5);
    assert.match(historias[0], /Empate agónico de Falcao/);
    assert.match(historias[4], /Broun figura.*Rosario Central ganó 2 a 0 por penales/);
    await page.click('.previa-pick [data-previa-hincha="riverplate"]');
    assert.equal(await page.locator('.previa-campana').count(), 0);
    // Al volver a entrar arranca en los dos escudos (lo jugado queda).
    await page.reload();
    await page.waitForSelector('.previa-pick');
    assert.equal(await page.locator('.previa-campana').count(), 0);
    assert.match(await page.textContent('[data-previa-hincha="riverplate"] em'), /Completa/);
    await page.click('.previa-pick [data-previa-hincha="riverplate"]');

    // Jugar de nuevo un partido desde su tarjeta: arranca de cero (el 11 vacío y el resultado tapado).
    const [m1] = river;
    await page.click(`[data-previa-replay="${m1.id}"]`);
    await page.waitForSelector('.play-bar');
    assert.match(await page.textContent('.play-bar .counter'), /^0 \/ 11/);
    assert.match(await page.textContent('.score-value'), /\? — \?/);
    await page.click('.section-bar [data-action="home"]');
    // De vuelta en la campaña abierta, con "Seguir jugando".
    assert.equal(await page.locator('.previa-match.done').count(), 4);
    assert.equal(await page.locator('.previa-historia').count(), 4, 'sin la frase del que se vuelve a jugar');
    assert.equal((await page.textContent('[data-previa-todo]')).trim(), 'Seguir jugando →');
    await page.click('[data-previa-todo]');
    await jugarOnce(page, m1);
    await page.click('.section-bar [data-action="home"]');
    assert.equal(await page.locator('.previa-match.done').count(), 5);
    // La campaña entera de nuevo: pide confirmación y arranca por el primer partido.
    await page.click('[data-action="previa-end"]');
    await page.click('[data-action="previa-reset"]');
    assert.match(await page.textContent('[data-action="previa-reset"]'), /¿Seguro\?/);
    await page.click('[data-action="previa-reset"]');
    await page.waitForSelector('.play-bar');
    assert.match(await page.textContent('.pitch-head h2'), /River Plate/);
    await page.click('.section-bar [data-action="home"]');
    assert.equal(await page.locator('.previa-match.done').count(), 0);
    assert.deepEqual(errors, []);
    await page.close();

    // 2) Link de cada club (?equipo=central): entra directo a su lista. "Saltar partido" pide confirmación y
    //    "No me acuerdo" muestra cómo terminó y deja el desafío de los goleadores.
    {
      const { page, errors } = await abrir(browser, { width: 390, height: 844 }, ANTES, '?equipo=central', '.previa-campana');
      assert.deepEqual(await eventos(page, 'previa_hincha'), [{ club: 'rosariocentral', desde: 'link' }]);
      assert.equal(await page.textContent('.previa-campana h2'), 'Los 5 partidos con el 11 de Central');
      const [a, b] = deClub('rosariocentral');
      await page.click(`[data-previa-play="${a.id}"]`);
      await page.waitForSelector('.pitch');
      assert.match(await page.textContent('.pitch-head h2'), /Rosario Central/);
      await escribir(page, a[lado(a) + 'XI'][0].name);
      await page.click('.game-actions [data-action="next"]');
      await page.waitForSelector('#skip-dialog[open]');
      await page.click('#skip-dialog [value="stay"]');
      await page.waitForSelector('#skip-dialog', { state: 'detached' });
      assert.match(await page.textContent('.play-bar .counter'), /^1 \/ 11/);
      await page.click('.game-actions [data-action="next"]');
      await page.click('#skip-dialog [value="skip"]');
      await page.waitForFunction(() => document.querySelector('.match-board .fecha-partido-dato')?.textContent.includes('2009'));
      await jugarOnce(page, b);
      await page.click('.previa-reto [data-action="skip-result"]');
      await page.waitForSelector('.previa-reto [data-bonus="scorers"]');
      assert.equal(await page.textContent('.completion h2'), 'Así terminó');
      assert.match(await page.textContent('.completion .previa-sumaste'), new RegExp(`${b.home} ${b.score} ${b.away}`));
      assert.deepEqual(errors, []);
      await page.close();
    }

    // 3) ?partido= abre un partido directo con el 11 de ese club (y deja elegido el equipo).
    {
      const { page, errors } = await abrir(browser, { width: 1366, height: 900 }, ANTES, '?partido=espn-468782-central', '.pitch');
      assert.match(await page.textContent('.pitch-head h2'), /Rosario Central/);
      assert.match(await page.textContent('.match-board .fecha-partido-torneo'), /Copa Argentina 2016 · Final/);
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
      assert.equal(await page.getAttribute('.previa-pick-club.active', 'data-previa-hincha'), 'rosariocentral');
      // De vuelta en la campaña, el carrusel con ese partido (la final de 2016) a la vista.
      assert.equal(await page.$eval('.previa-dot[aria-current="true"] .y-l', d => d.textContent), '2016');
      assert.equal(await page.$eval('.previa-track', t => { const r = t.getBoundingClientRect(); return [...t.children].findIndex(c => Math.abs(c.getBoundingClientRect().left - r.left) < 2); }), 2);
      assert.deepEqual(errors, []);
      await page.close();
    }

    // 4) Los nombres largos no se cortan (pedido de Fede, 8/12): un compuesto pasa al renglón de abajo
    //    ("Kily / González") y uno largo ensancha su caja. Con el 11 entero a la vista (Me rindo) y el rival.
    for (const width of [320, 390, 1366]) {
      for (const id of ['espn-223346-central', 'espn-261137-river', 'espn-690686-central']) {
        const { page, errors } = await abrir(browser, { width, height: 800 }, ANTES, `?partido=${id}`, '.pitch');
        await page.click('[data-action="toggle-rival"]');
        await page.click('[data-action="give-up"]');
        await page.click('[data-action="give-up"]');
        await page.waitForSelector('.completion');
        const cortados = await page.$$eval('.pitch .fig-name', ns => ns.filter(n => n.scrollWidth > n.clientWidth + 1 || [...n.querySelectorAll('.fw')].some(w => w.getBoundingClientRect().right > n.getBoundingClientRect().right + 0.5)).map(n => n.textContent));
        assert.deepEqual(cortados, [], `${width}px ${id}`);
        if (width === 320 && id === 'espn-223346-central') {
          const kily = await page.$$eval('.pitch .fig-name', ns => { const n = ns.find(x => x.textContent === 'Kily González'); return n && new Set([...n.querySelectorAll('.fw')].map(w => Math.round(w.getBoundingClientRect().top))).size; });
          assert.equal(kily, 2, 'Kily González en dos renglones');
        }
        assert.deepEqual(errors, []);
        await page.close();
      }
    }

    // 5) Pantalla angosta: nada se sale de la página (los dos escudos y la lista).
    for (const width of [320, 360]) {
      for (const query of ['', '?equipo=river']) {
        const angosta = await abrir(browser, { width, height: 740 }, ANTES, query);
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
