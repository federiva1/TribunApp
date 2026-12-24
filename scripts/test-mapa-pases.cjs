// Con un servidor en la raíz del repo (python -m http.server 3031).
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const liga = new Set(require('../data/equipos.json').map(e=>e.slug));
const pases = require('../data/mercado.json').movimientos.filter(m=>
  !m.descartado && m.origen!==m.destino && liga.has(m.origen) && liga.has(m.destino));
const base = process.env.BASE || 'http://127.0.0.1:3031';

(async()=>{
  const browser = await chromium.launch({channel:process.env.CHANNEL});
  try {
    const p = await browser.newPage({viewport:{width:390,height:830},hasTouch:true,reducedMotion:'reduce'});
    const errores = [];
    p.on('pageerror',e=>errores.push(e.message));
    p.setDefaultTimeout(6000);
    await p.route('**/*', r=>r.request().url().startsWith(base+'/') && r.request().method()==='GET' ? r.continue() : r.abort());
    await p.goto(base+'/#mapa');
    await p.waitForSelector('.mp-club');
    assert.equal(await p.locator('.mp-club').count(),liga.size);
    assert.equal(await p.locator('.mp-pase').count(),pases.length);
    for (const width of [320,390,768,1024,1280]) {
      await p.setViewportSize({width,height:900});
      for (const modo of ['Red','Circular']) {
        await p.locator('.mp-modos button',{hasText:modo}).tap();
        const problemas = await p.evaluate(()=>{
          const caja = document.querySelector('.mp-plano').getBoundingClientRect();
          const centros = [...document.querySelectorAll('.mp-club circle')].map(e=>{
            const r=e.getBoundingClientRect();
            return {x:r.left+r.width/2,y:r.top+r.height/2,r:r.width/2,id:e.parentNode.dataset.club};
          });
          return centros.filter((a,i)=>a.x-a.r<caja.left || a.x+a.r>caja.right || a.y-a.r<caja.top ||
            a.y+a.r>caja.bottom || centros.some((b,j)=>j<i && Math.hypot(a.x-b.x,a.y-b.y)<a.r+b.r));
        });
        assert.deepEqual(problemas,[],modo+' a '+width+'px');
      }
    }
    await p.reload();
    await p.waitForSelector('.mp-club');
    assert.equal(await p.locator('.mp-modos [aria-pressed=true]').innerText(),'Circular');
    await p.locator('.mp-modos button').first().tap();
    if (pases.length) {
      const id=pases[0].destino;
      const nodo=p.locator('.mp-club[data-club="'+id+'"] circle');
      await nodo.tap();
      const relacionados=pases.filter(m=>[m.origen,m.destino].includes(id));
      assert.equal(await p.locator('.mp-item').count(),relacionados.length);
      assert.equal(await p.locator('.mp-elegido.mp-pase').count(),relacionados.length);
      await p.locator('.mp-item').first().tap();
      await p.waitForSelector('.mp-detalle .mk-nota');
      await p.locator('.mp-cab button').tap();
      for(const [i,estado] of ['confirmado','negociación','seguimiento'].entries()){
        await p.locator('.mp-filtros button').nth(i+1).tap();
        assert.equal(await p.locator('.mp-pase:visible').count(),pases.filter(m=>m.estado===estado).length);
      }
    }
    await p.locator('[title="Acercar"]').tap();
    assert.match(await p.locator('.mp-plano svg > g').getAttribute('transform'),/scale\(1\.35\)/);
    await p.locator('[title="Restablecer vista"]').tap();
    assert.equal(await p.locator('.mp-pase:visible').count(),pases.length);
    await p.locator('.mk-vistas a').first().tap();
    await p.waitForSelector('.mk-filtros');
    assert.deepEqual(errores,[]);
    console.log('OK · mapas, filtros, detalle y navegación · '+liga.size+' clubes y '+pases.length+' conexiones');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
