// Recorre la previa de las semis en el navegador: los 4 partidos (el 11, el resultado y los goleadores),
// la pantalla final con las dos semis, el link de cada semi según la hora y volver a jugar
// (un partido o la previa entera), la confirmación de "Saltar partido" y "No me acuerdo" en el resultado.
// Con un server en la raíz del repo:  python -m http.server 3031  →  node scripts/test-previa-browser.cjs
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const previa = require('../data/campanas/previa-semis-2026.json');
const BASE = process.env.BASE || 'http://127.0.0.1:3031';

async function abrir(browser, viewport, now) {
  const page = await browser.newPage({ viewport });
  // Aunque el perfil del juego tenga "sin número", en la previa los números se ven siempre.
  await page.addInitScript(() => localStorage.setItem('tribunapp.futbolero.profile.v1', JSON.stringify({ numeros: false })));
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route(/googletagmanager|fonts\.g/, r => r.abort());
  if (now) await page.clock.setFixedTime(new Date(now));
  await page.goto(`${BASE}/previa.html`);
  await page.waitForSelector('.previa-hero');
  return { page, errors };
}
async function jugarOnce(page, m) {
  const side = m.homeSlug === m.previa.club ? 'home' : 'away';
  for (const p of m[side + 'XI']) await escribir(page, p.name);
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
    // 1) Los cuatro partidos, en el celular, antes de las semis.
    const { page, errors } = await abrir(browser, { width: 390, height: 844 }, '2026-12-05T15:00:00Z');
    const ctas = await page.$$eval('.previa-domingo .previa-cta', as => as.map(a => [a.textContent.trim(), a.getAttribute('href')]));
    assert.deepEqual(ctas, [['Armá tu River o tu Independiente →', 'puntuar.html?p=river-independiente&modo=armar'],
      ['Armá tu Central o tu Boca →', 'puntuar.html?p=central-boca&modo=armar']]);
    assert.match(await page.textContent('.previa-block .previa-semi-when'), /Domingo 6\/12 · 19:00/);
    // La fecha real del partido, con peso: en la tarjeta (el primero: River 2-0 Independiente, 8 de febrero de 2025).
    assert.equal(await page.textContent('.previa-match .fecha-partido-dato'), '8 de febrero de 2025');
    assert.equal(await page.textContent('.previa-match .fecha-partido-dia'), 'Sábado');
    // Sin el nombre del juego (todavía no tiene) y sin "(hasta 4)".
    assert.doesNotMatch(await page.title(), /futbolero/i);
    assert.doesNotMatch(await page.innerText('body'), /futbolero|hasta 4/i);
    // El título llega de borde a borde: cada renglón mide lo mismo que la tarjeta.
    const anchos = await page.$eval('.previa-title', t => [t.clientWidth, ...[...t.querySelectorAll('.fit-line')].map(l => l.getBoundingClientRect().width)]);
    assert.equal(anchos.length, 3);
    for (const w of anchos.slice(1)) assert.ok(Math.abs(w - anchos[0]) <= 2, `renglón de ${w}px en ${anchos[0]}px`);
    await page.click('.campaign-start [data-previa-play]');
    for (const [i, m] of previa.matches.entries()) {
      await page.waitForSelector('.pitch');
      const side = m.homeSlug === m.previa.club ? 'home' : 'away';
      assert.match(await page.textContent('.pitch-head h2'), new RegExp(m[side]), `${m.id}: el once de ${m[side]}`);
      // Siempre con número: ni el botón Número ni Con número / Sin número.
      assert.equal(await page.locator('[data-numbers], .pitch-options').count(), 0);
      // Arriba solo el botón de volver (sin el título de la colección).
      assert.equal(await page.locator('.game-id').count(), 0);
      assert.match(await page.textContent('.previa-back'), /Volver a la previa/);
      if (i === 0) {
        // Dentro del partido, la fecha arriba del marcador.
        assert.equal(await page.textContent('.match-board .fecha-partido-dato'), '8 de febrero de 2025');
        assert.match(await page.textContent('.match-board .fecha-partido-torneo'), /Apertura 2025 · Fecha 4/);
        // La pista se ve en la caja del jugador (letras + si suma), sin aviso encima de la cancha.
        await page.click('[data-select]');
        await page.click('.fig-pop [data-action="hint"]');
        assert.match(await page.textContent('.fig-pop .pop-hint'), /Todavía suma 1 punto/);
        assert.match(await page.textContent('.fig-pop [data-action="hint"]'), /Otra pista/);
        assert.ok(await page.$eval('#game-message', el => el.classList.contains('quiet')), 'el aviso de la pista no se ve en la barra');
        await page.click('.fig-pop [data-action="deselect"]');
      }
      await escribir(page, m[side + 'XI'][0].name);
      assert.ok(await page.locator('.fig-num').count() > 0, `${m.id}: sin números`);
      for (const p of m[side + 'XI'].slice(1)) await escribir(page, p.name);
      await page.waitForSelector('.completion');
      // Después de cada 11, la invitación a armar el equipo para la semi de ese partido.
      const semi = previa.previa.semis.find(s => s.id === m.previa.semi);
      assert.equal(await page.getAttribute('.previa-next .previa-cta', 'href'), `puntuar.html?p=${semi.armar}&modo=armar`);
      // Una frase clara, sin el desglose de puntos.
      const xi = i === 0 ? 'Sumaste 11 de 11 puntos' : '¡Once perfecto!';
      assert.match(await page.textContent('.completion h2'), new RegExp(xi));
      assert.equal(await page.locator('.points-breakdown, .perfect-badge').count(), 0);
      // El desafío que sigue, como tarjeta de juego: la pregunta, cuánto suma, Jugar y "No me acuerdo".
      assert.match(await page.textContent('.previa-reto .eyebrow'), /Desafío 2 de 3/);
      assert.equal(await page.textContent('.previa-reto h3'), '¿Te acordás del resultado?');
      assert.equal(await page.textContent('.previa-reto-sum'), 'Sumá hasta 4 puntos más.');
      assert.doesNotMatch(await page.textContent('.previa-reto'), /Resultado exacto: 4/);
      assert.equal((await page.textContent('.previa-reto [data-bonus="result"]')).trim(), 'Jugar →');
      assert.match(await page.textContent('.previa-reto [data-action="skip-result"]'), /No me acuerdo/);
      // Sin Compartir ni Jugar de nuevo en el cierre (sin login no suman); seguir, aparte y abajo.
      assert.equal(await page.locator('.completion [data-action="share"], .completion [data-previa-replay]').count(), 0);
      assert.equal(await page.textContent('.previa-onward-row [data-action="skip-bonuses"]'), i < previa.matches.length - 1 ? 'Siguiente partido →' : 'Ver tu previa →');
      // Resultado exacto.
      await page.click('[data-bonus="result"]');
      await page.fill('input[name="home"]', String(m.homeGoals));
      await page.fill('input[name="away"]', String(m.awayGoals));
      await page.click('#result-form .primary');
      await page.waitForSelector('.completion');
      assert.match(await page.textContent('.completion'), /¡Resultado exacto!\s*Sumaste 4 puntos más\./);
      // Goleadores (con el gol en contra de 2021 y el doblete de Colidio).
      assert.match(await page.textContent('.previa-reto .eyebrow'), /Desafío 3 de 3/);
      assert.equal(await page.textContent('.previa-reto h3'), '¿Te acordás quién hizo los goles?');
      assert.equal(await page.locator('.previa-reto [data-action="skip-result"]').count(), 0);
      await page.click('[data-bonus="scorers"]');
      await page.waitForSelector('[data-goal]');
      for (const [k, name] of m.scorers.entries()) await page.click(`[data-goal="${m.scorerTeams[k]}|${name}"]`);
      await page.click('[data-action="confirm-scorers"]');
      await page.waitForSelector('.completion');
      assert.equal(await page.textContent('.completion h2'), `Acertaste ${m.scorers.length} de ${m.scorers.length} goles`);
      if (m.goalEvents.some(g => g.ownGoal)) assert.match(await page.textContent('.goal-summary'), /Torrent \(e\/c\)/);
      assert.equal(await page.locator('.previa-reto').count(), 0);
      await page.click('.previa-onward-row [data-action="next"]');
      if (i < previa.matches.length - 1) await page.waitForSelector('.previa-back');
    }
    await page.waitForSelector('.previa-end');
    const total = previa.matches.reduce((n, m) => n + 11 + 4 + Math.min(4, m.scorers.length), 0);
    assert.equal(await page.textContent('.previa-end h2'), `${total} puntos`);
    // Google Analytics: un previa_jugar por partido, un previa_etapa por etapa (11, resultado, goleadores)
    // y un solo previa_completa, al terminar el 11 del cuarto partido (con los puntos de ese momento: sin los bonus del último).
    assert.deepEqual((await eventos(page, 'previa_jugar')).map(e => e.partido), previa.matches.map(m => m.id));
    assert.deepEqual((await eventos(page, 'previa_jugar')).map(e => e.club), previa.matches.map(m => m.previa.club));
    const etapas = await eventos(page, 'previa_etapa');
    assert.equal(etapas.length, previa.matches.length * 3);
    assert.deepEqual(etapas[0], { partido: previa.matches[0].id, etapa: 'once', puntos: 11, salteado: 0 });
    assert.deepEqual(etapas.slice(0, 3).map(e => e.etapa), ['once', 'resultado', 'goleadores']);
    const ultimo = previa.matches[previa.matches.length - 1];
    assert.deepEqual(await eventos(page, 'previa_completa'), [{ puntos: total - 4 - Math.min(4, ultimo.scorers.length) }]);
    // El toque en el link de una semi también se cuenta (se frena la navegación para leerlo).
    await page.$eval('.previa-domingo .previa-cta', a => a.addEventListener('click', e => e.preventDefault()));
    await page.click('.previa-domingo .previa-cta');
    assert.deepEqual(await eventos(page, 'previa_semi_click'), [{ semi: previa.previa.semis[0].id, estado: 'pre', desde: 'lista' }]);
    assert.equal(await page.locator('.previa-domingo .previa-cta').count(), 2);
    assert.equal(await page.locator('[data-action="share-previa"]').count(), 0);
    // De vuelta en la previa: los 4 jugados, con su resultado.
    await page.click('.section-bar [data-action="home"]');
    assert.equal(await page.locator('.previa-match.done').count(), 4);
    assert.match(await page.textContent('.campaign-start h2'), /Previa completa/);

    // Jugar de nuevo un partido desde su tarjeta: arranca de cero (el 11 vacío y el resultado tapado).
    const [m1] = previa.matches;
    await page.click(`[data-previa-replay="${m1.id}"]`);
    await page.waitForSelector('.play-bar');
    assert.match(await page.textContent('.play-bar .counter'), /^0 \/ 11/);
    assert.match(await page.textContent('.score-value'), /\? — \?/);
    await page.click('.section-bar [data-action="home"]');
    assert.equal(await page.locator('.previa-match.done').count(), 3);
    assert.match(await page.textContent('.campaign-start h2'), /Seguí con la previa/);
    // Lo vuelve a jugar.
    await page.click(`[data-previa-play="${m1.id}"]`);
    await jugarOnce(page, m1);
    await page.click('.section-bar [data-action="home"]');
    assert.equal(await page.locator('.previa-match.done').count(), 4);

    // La previa entera de nuevo: pide confirmación y arranca por el primer partido.
    await page.click('[data-action="previa-end"]');
    await page.click('[data-action="previa-reset"]');
    assert.match(await page.textContent('[data-action="previa-reset"]'), /¿Seguro\?/);
    await page.click('[data-action="previa-reset"]');
    await page.waitForSelector('.play-bar');
    assert.match(await page.textContent('.pitch-head h2'), new RegExp(m1[m1.homeSlug === m1.previa.club ? 'home' : 'away']));
    await page.click('.section-bar [data-action="home"]');
    assert.equal(await page.locator('.previa-match.done').count(), 0);
    assert.equal(await page.locator('[data-previa-replay]').count(), 0);
    assert.deepEqual(errors, []);
    await page.close();

    // 2) "Saltar partido" pide confirmación; "No me acuerdo" muestra cómo terminó y deja el desafío de los goleadores.
    {
      const { page, errors } = await abrir(browser, { width: 390, height: 844 }, '2026-12-05T15:00:00Z');
      const [a, b] = previa.matches, club = (m) => m[m.homeSlug === m.previa.club ? 'home' : 'away'];
      await page.click(`[data-previa-play="${a.id}"]`);
      await page.waitForSelector('.pitch');
      await escribir(page, a[(a.homeSlug === a.previa.club ? 'home' : 'away') + 'XI'][0].name);
      await page.click('.game-actions [data-action="next"]');
      await page.waitForSelector('#skip-dialog[open]');
      assert.match(await page.textContent('#skip-dialog h2'), /¿Saltear este partido\?/);
      await page.click('#skip-dialog [value="stay"]');
      await page.waitForSelector('#skip-dialog', { state: 'detached' });
      assert.match(await page.textContent('.pitch-head h2'), new RegExp(club(a)));
      assert.match(await page.textContent('.play-bar .counter'), /^1 \/ 11/);
      await page.click('.game-actions [data-action="next"]');
      await page.waitForSelector('#skip-dialog[open]');
      await page.keyboard.press('Escape');
      await page.waitForSelector('#skip-dialog', { state: 'detached' });
      assert.match(await page.textContent('.pitch-head h2'), new RegExp(club(a)), 'Escape no saltea');
      await page.click('.game-actions [data-action="next"]');
      await page.click('#skip-dialog [value="skip"]');
      await page.waitForFunction((name) => document.querySelector('.pitch-head h2')?.textContent.includes(name), club(b));
      await jugarOnce(page, b);
      await page.click('.previa-reto [data-action="skip-result"]');
      await page.waitForSelector('.previa-reto [data-bonus="scorers"]');
      assert.equal(await page.textContent('.completion h2'), 'Así terminó');
      assert.match(await page.textContent('.completion .previa-sumaste'), new RegExp(`${b.home} ${b.score} ${b.away}`));
      assert.match(await page.textContent('.score-value'), new RegExp(b.score));
      assert.deepEqual(errors, []);
      await page.close();
    }

    // 3) Durante y después de cada semi, el link cambia (la landing decide qué mostrar).
    const vivo = await abrir(browser, { width: 1280, height: 860 }, '2026-12-06T22:30:00Z');
    const textos = await vivo.page.$$eval('.previa-domingo .previa-cta', as => as.map(a => a.textContent.trim()));
    assert.deepEqual(textos, ['Seguilo en vivo →', 'Armá tu Central o tu Boca →']);
    await vivo.page.close();
    const despues = await abrir(browser, { width: 1280, height: 860 }, '2026-12-07T05:00:00Z');
    const links = await despues.page.$$eval('.previa-domingo .previa-cta', as => as.map(a => a.getAttribute('href')));
    assert.deepEqual(links, ['puntuar.html?p=river-independiente&modo=puntuar', 'puntuar.html?p=central-boca&modo=puntuar']);
    await despues.page.close();

    // 4) Pantalla angosta: nada se sale de la página.
    for (const width of [320, 360]) {
      const angosta = await abrir(browser, { width, height: 740 }, '2026-12-05T15:00:00Z');
      const ancho = await angosta.page.evaluate(() => document.documentElement.scrollWidth);
      assert.ok(ancho <= width, `${width}px: la página mide ${ancho}`);
      await angosta.page.close();
    }
    console.log('previa ok');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
