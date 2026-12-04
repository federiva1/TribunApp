// Saca una captura de la cancha de Futbolero de uno o varios partidos, tal como la ve el hincha, y cuenta
// los nombres que tapan una camiseta u otro nombre. Sirve para mirar camisetas y ubicación en el juego.
// Necesita el server local: python3 -m http.server 3040 --bind 127.0.0.1 (desde la raíz del repo).
// Uso: node scripts/kits/captura-partido.cjs carpeta coleccion:partido:club[,coleccion:partido:club...]
//   ej. node scripts/kits/captura-partido.cjs /tmp/capturas boca-libertadores-2007:espn-216615:bocajuniors
// Variables: RIVAL=1 muestra también la cancha del rival · ALL=1 captura todo el panel (las dos canchas)
//            VW/VH tamaño de pantalla (390x844 = celular; 1366x900 = compu) · PORT (3040)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const port = process.env.PORT || 3040, base = `http://127.0.0.1:${port}`;
const [outDir, list] = process.argv.slice(2);
if (!outDir || !list) { console.error('uso: captura-partido.cjs carpeta coleccion:partido:club[,...]'); process.exit(1); }
fs.mkdirSync(outDir, { recursive: true });
async function abrir(p, coll, target, club) {
  await p.goto(`${base}/campanas.html?collection=${coll}&route=complete`); await p.locator('[data-action="campaign-play"]').waitFor();
  const data = await (await p.request.get(`${base}/data/campanas/${coll}.json`)).json();
  // Marca los demás partidos como jugados para que "Jugar" abra justo este.
  const entries = data.matches.filter(m => m.id !== target).map(m => ({ collectionId: data.id, matchId: m.id, mode: 'formation', formationClub: club, bestScore: 11, attempts: 1, completedAt: '2026-10-01T10:00:00Z', updatedAt: '2026-10-01T10:00:00Z' }));
  await p.evaluate(([e]) => { localStorage.clear(); localStorage.setItem('tribunapp.futbolero.progress.v1', JSON.stringify({ schemaVersion: 1, entries: e })); localStorage.setItem('tribunapp.futbolero.profile.v1', JSON.stringify({ route: 'complete', mode: 'formation', numeros: true, reglas: true })); }, [entries]);
  await p.reload(); await p.locator('[data-action="campaign-play"]').click(); await p.locator('.play-main .pitch').first().waitFor();
}
(async () => {
  const b = await chromium.launch();
  for (const c of list.split(',')) {
    const [coll, id, club] = c.split(':');
    const p = await b.newPage({ viewport: { width: +(process.env.VW || 390), height: +(process.env.VH || 844) }, deviceScaleFactor: 1 });
    await p.route('**/*', r => new URL(r.request().url()).hostname === '127.0.0.1' ? r.continue() : r.abort());
    await abrir(p, coll, id, club || 'all');
    if (process.env.RIVAL) { const t = p.locator('[data-action="toggle-rival"]'); if (await t.count()) { await t.first().click(); await p.waitForTimeout(400); } }
    await p.waitForTimeout(250);
    const file = path.join(outDir, `${coll}-${id}${process.env.RIVAL ? '-rival' : ''}.png`);
    await (process.env.ALL ? p.locator('.play-main') : p.locator('.play-main .pitch').first()).screenshot({ path: file });
    const ov = await p.evaluate(() => {
      const f = [...document.querySelectorAll('.play-main .pitch .fig')].map(e => ({ n: e.querySelector('.fig-num')?.textContent, k: e.querySelector('.fig-main').getBoundingClientRect(), l: e.querySelector('.fig-label').getBoundingClientRect() }));
      const hit = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1; const out = [];
      for (let i = 0; i < f.length; i++) for (let j = 0; j < f.length; j++) if (i !== j) { if (hit(f[i].l, f[j].k)) out.push(f[i].n + ' nombre/' + f[j].n + ' camiseta'); if (i < j && hit(f[i].l, f[j].l)) out.push(f[i].n + ' nombre/' + f[j].n + ' nombre'); }
      return out;
    });
    console.log(file, 'superposiciones:', ov.join(' ') || 'ninguna');
    await p.close();
  }
  await b.close();
})();
