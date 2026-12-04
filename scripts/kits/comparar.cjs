// Dibuja kits de data/campanas/kits.json con js/kit-figura.js, cada uno al lado de su referencia (opcional),
// en un PNG para mirarlos. Es el paso de "comparar y corregir" de cada pasada de camisetas (ver AGENTS.md).
// Uso: node scripts/kits/comparar.cjs salida.png kitId[=referencia.png] kitId[=referencia.png] ...
//   (la referencia sale de referencia.py; KITS=otro/kits.json para probar un archivo sin tocar el real)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const root = path.join(__dirname, '../..');
const KF = require(path.join(root, 'js/kit-figura.js'));
const kits = JSON.parse(fs.readFileSync(process.env.KITS || path.join(root, 'data/campanas/kits.json'), 'utf8')).kits;
const cells = process.argv.slice(3).map(a => {
  const [id, ref] = a.split('=');
  const k = kits[id]; if (!k) throw new Error('no existe el kit ' + id);
  const img = ref ? `<img src="data:image/png;base64,${fs.readFileSync(path.resolve(ref)).toString('base64')}" style="height:210px;image-rendering:pixelated">` : '';
  return `<div style="display:flex;flex-direction:column;align-items:center;gap:4px;font:11px sans-serif;color:#fff;background:#1d6b3a;padding:6px;border-radius:6px"><div style="display:flex;gap:10px;align-items:center">${KF.kitFiguraSVG(k, { ancho: 150 })}${img}</div>${id}</div>`;
});
const html = `<body style="margin:0;background:#111;display:flex;flex-wrap:wrap;gap:8px;padding:8px;width:1200px">${cells.join('')}</body>`;
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1216, height: 400 } }); await p.setContent(html); await p.screenshot({ path: process.argv[2], fullPage: true }); await b.close(); })();
