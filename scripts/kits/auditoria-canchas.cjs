// Recorre TODOS los partidos de Futbolero (o las colecciones de COLLS) y cuenta los nombres que tapan una
// camiseta u otro nombre, y las figuras que se salen de la cancha. Correrla después de tocar la ubicación
// (js/campanas-core.js, scripts/campanas-puestos.*) o el tamaño de las figuras: el objetivo es 0.
// Necesita el server local (python3 -m http.server 3040 --bind 127.0.0.1). Tarda varios minutos.
// Uso: node scripts/kits/auditoria-canchas.cjs salida.json
// Variables: COLLS=boca,river (filtra por nombre de archivo) · RIVAL=1 (mide también la cancha del rival)
//            VW/VH (390x844 celular, 1366x768 compu) · PORT (3040)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const root = path.join(__dirname, '../..'), port = process.env.PORT || 3040, out = process.argv[2] || 'auditoria.json';
const base = `http://127.0.0.1:${port}/campanas.html`;
const COLLS = (process.env.COLLS || '').split(',').filter(Boolean);
const cat = require(path.join(root, 'data/campanas/catalog.json')).collections.filter(c => !COLLS.length || COLLS.some(x => c.file.includes(x)));
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +(process.env.VW || 390), height: +(process.env.VH || 844) }, deviceScaleFactor: 1 });
  await p.route('**/*', r => new URL(r.request().url()).hostname === '127.0.0.1' ? r.continue() : r.abort());
  const res = {};
  for (const c of cat) {
    const d = require(path.join(root, c.file));
    for (const m of d.matches) {
      await p.goto(base + '?collection=' + d.id + '&route=complete'); await p.locator('[data-action="campaign-play"]').waitFor();
      const entries = d.matches.filter(x => x.id !== m.id).map(x => ({ collectionId: d.id, matchId: x.id, mode: 'formation', formationClub: c.clubSlug || 'all', bestScore: 11, attempts: 1, completedAt: '2026-10-01T10:00:00Z', updatedAt: '2026-10-01T10:00:00Z' }));
      await p.evaluate(([e]) => { localStorage.clear(); localStorage.setItem('tribunapp.futbolero.progress.v1', JSON.stringify({ schemaVersion: 1, entries: e })); localStorage.setItem('tribunapp.futbolero.profile.v1', JSON.stringify({ route: 'complete', mode: 'formation', numeros: true, reglas: true })); }, [entries]);
      await p.reload(); await p.locator('[data-action="campaign-play"]').click();
      try { await p.locator('.play-main .pitch').first().waitFor({ timeout: 3000 }); } catch (e) { res[d.id + ':' + m.id] = 'sin cancha'; continue; }
      if (process.env.RIVAL) { const t = p.locator('[data-action="toggle-rival"]'); if (await t.count()) { await t.first().click(); await p.waitForTimeout(150); } }
      res[d.id + ':' + m.id] = await p.evaluate(() => {
        const all = [], pitches = [...document.querySelectorAll('.play-main .pitch')];
        for (const pitch of pitches) {
          if (pitch.classList.contains('unknown')) { all.push('cancha sin puestos'); continue; }
          const f = [...pitch.querySelectorAll('.fig')].map(e => ({ n: e.querySelector('.fig-num')?.textContent, k: e.querySelector('.fig-main').getBoundingClientRect(), l: e.querySelector('.fig-label').getBoundingClientRect() }));
          const hit = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1; const o = [];
          for (let i = 0; i < f.length; i++) for (let j = 0; j < f.length; j++) if (i !== j) { if (hit(f[i].l, f[j].k)) o.push(f[i].n + 'N/' + f[j].n + 'C'); if (i < j && hit(f[i].l, f[j].l)) o.push(f[i].n + 'N/' + f[j].n + 'N'); if (i < j && hit(f[i].k, f[j].k)) o.push(f[i].n + 'C/' + f[j].n + 'C'); }
          const pr = pitch.getBoundingClientRect(); const fuera = f.filter(x => x.l.bottom > pr.bottom + 1 || x.k.top < pr.top - 1).map(x => x.n + ' afuera');
          all.push(...o.concat(fuera).map(x => (pitches.length > 1 ? pitches.indexOf(pitch) + ':' : '') + x));
        }
        return all;
      });
    }
  }
  fs.writeFileSync(out, JSON.stringify(res, null, 1));
  const vals = Object.values(res);
  console.log('partidos', vals.length, 'con problemas', vals.filter(v => !Array.isArray(v) || v.length).length, '→', out);
  await b.close();
})();
