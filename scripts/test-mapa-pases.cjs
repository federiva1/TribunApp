// Con un servidor en la raíz del repo (python -m http.server 3031).
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const liga = new Set(require('../data/equipos.json').map(e=>e.slug));
const {movimientos,personas} = require('../data/mercado.json');
const noticias = movimientos.filter(m=>!m.descartado);
const delClub = (m,id)=>[m.club,m.origen,m.destino,...(m.relacionados||[])].includes(id);
const panel = (...ids)=>noticias.filter(m=>ids.some(c=>delClub(m,c)));
const pases = noticias.filter(m=>m.origen!==m.destino && liga.has(m.origen) && liga.has(m.destino));
const base = process.env.BASE || 'http://127.0.0.1:3031';

async function comprobarOrden(padre,items) {
  const ids=await padre.locator('.mp-item').evaluateAll(filas=>filas.map(f=>f.dataset.movimiento));
  const enMapa=items.filter(m=>pases.includes(m)).map(m=>m.id);
  const otras=items.filter(m=>!pases.includes(m)).map(m=>m.id);
  assert.deepEqual(ids.slice(0,enMapa.length).sort(),enMapa.sort());
  assert.deepEqual(ids.slice(enMapa.length).sort(),otras.sort());
  assert.deepEqual(await padre.locator('.mp-resumen').allTextContents(),[
    enMapa.length && 'En el mapa · '+enMapa.length,
    otras.length && 'Otros movimientos · '+otras.length
  ].filter(Boolean));
}

// En el teléfono el desplazamiento vertical puede empezar sobre un escudo.
// Usar el gesto del navegador para incluir la cancelación al hacer scroll.
async function probarGestos(p) {
  const cdp=await p.context().newCDPSession(p);
  const escudo=p.locator('.mp-club circle').first();
  const reordenar=p.locator('.mp-controles button');
  async function deslizar(dx,dy) {
    const r=await escudo.boundingBox();
    for (let i=0;i<=6;i++) {
      await cdp.send('Input.dispatchTouchEvent',{
        type:i?'touchMove':'touchStart',
        touchPoints:[{x:r.x+r.width/2+dx*i/6,y:r.y+r.height/2+dy*i/6}]
      });
    }
    // Soltar el dedo en reposo para que no siga desplazándose por inercia.
    await p.waitForTimeout(120);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }
  await p.locator('.mp-plano').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
  const inicio=await p.evaluate(()=>window.scrollY);
  await deslizar(0,-72);
  await p.waitForFunction(y=>window.scrollY>y,inicio);
  assert.equal(await reordenar.isVisible(),false,'Desplazar la página no mueve los escudos');
  await escudo.scrollIntoViewIfNeeded();
  const r=await escudo.boundingBox();
  await deslizar(r.x>190?-60:60,0);
  await reordenar.waitFor({state:'visible'});
  await reordenar.tap();
  await reordenar.waitFor({state:'hidden'});
  await cdp.detach();
}

// Comprobar el color efectivo del SVG. La clase de préstamo sola no detecta
// si una regla de selección termina pintando el trazo de rojo o verde.
async function probarColores(p) {
  const fallos = await p.evaluate(datos=>{
    const errores = [];
    const colores = clase=>getComputedStyle(document.querySelector('.mp-leyenda .'+clase),'::before').backgroundColor;
    const azul=colores('mp-prestamo'), amarillo=colores('mp-carpetas');
    const rojo=colores('mp-baja'), verde=colores('mp-alta');
    const lineas = new Map([...document.querySelectorAll('.mp-pase')].map(g=>[g.dataset.movimiento,g]));
    const tocar = c=>document.querySelector('.mp-club[data-club="'+c+'"]').dispatchEvent(new MouseEvent('click'));
    function revisar(seleccion) {
      for (const m of datos) {
        const sale=seleccion.includes(m.origen), llega=seleccion.includes(m.destino);
        if (seleccion.length && !sale && !llega) continue;
        const g=lineas.get(m.id);
        const prestamo=g.classList.contains('mp-prestamo');
        const trazo=getComputedStyle(g.querySelector('.mp-linea')).stroke;
        const brillo=getComputedStyle(g.querySelector('.mp-luz')).stroke;
        const esperado=prestamo ? azul : m.estado!=='confirmado' ? amarillo : sale===llega ? 'degradado' : sale ? rojo : verde;
        const correcto=esperado==='degradado' ? trazo.startsWith('url(') : trazo===esperado;
        if (!correcto || trazo!==brillo || g.style.display==='none') {
          errores.push({id:m.id,seleccion,esperado,trazo,brillo});
        }
      }
    }
    revisar([]);
    for (const c of new Set(datos.flatMap(m=>[m.origen,m.destino]))) {
      tocar(c); revisar([c]); tocar(c);
    }
    for (const {origen,destino} of datos.filter(m=>m.estado==='confirmado')) {
      tocar(origen); tocar(destino); revisar([origen,destino]); tocar(destino); tocar(origen);
    }
    return errores;
  },pases.map(({id,estado,origen,destino})=>({id,estado,origen,destino})));
  assert.deepEqual(fallos,[]);
}

(async()=>{
  const browser = await chromium.launch({channel:process.env.CHANNEL});
  try {
    const p = await browser.newPage({viewport:{width:390,height:830},hasTouch:true,reducedMotion:'reduce'});
    const errores = [];
    p.on('pageerror',e=>errores.push(e.message));
    p.setDefaultTimeout(12000);
    await p.route('**/*', r=>r.request().url().startsWith(base+'/') && r.request().method()==='GET' ? r.continue() : r.abort());
    await p.goto(base+'/#mapa');
    await p.waitForSelector('.mp-club');
    assert.equal(await p.locator('.mp-club').count(),liga.size);
    assert.equal(await p.locator('.mp-pase').count(),pases.length);
    assert.equal(await p.locator('.mp-modos [aria-pressed=true]').innerText(),'Actividad');
    assert.equal(await p.locator('[title="Acercar"],[title="Alejar"],[title="Pausar movimiento"],[title="Reanudar movimiento"]').count(),0);
    const actividad = await p.locator('.mp-club').evaluateAll(ns=>ns.map(n=>({
      id:n.dataset.club, r:Number(n.querySelector('circle').getAttribute('r'))
    })));
    const total = id=>pases.filter(m=>[m.origen,m.destino].includes(id)).length;
    for (const a of actividad) for (const b of actividad) {
      if (total(a.id)>total(b.id)) assert.ok(a.r>b.r, a.id+' debe superar a '+b.id);
    }
    for (const m of pases) {
      if (!['Préstamo','Fin de préstamo','Opción de compra'].includes(m.etiqueta)) continue;
      const nombre=personas[m.persona].nombre;
      const arista=p.locator('.mp-pase').filter({hasText:nombre});
      if (await arista.count()===1) assert.equal(await arista.evaluate(g=>g.classList.contains('mp-prestamo')),m.etiqueta==='Préstamo',nombre);
    }
    await probarColores(p);
    // Un movimiento con un club ajeno a Primera se lee sin agregar un nodo.
    const externo = noticias.find(m=>m.origen && m.destino && liga.has(m.origen)!==liga.has(m.destino));
    if (externo) {
      const local=liga.has(externo.origen)?externo.origen:externo.destino;
      const escudo=p.locator('.mp-club[data-club="'+local+'"] circle');
      await escudo.tap();
      await comprobarOrden(p,panel(local));
      assert.equal(await p.locator('.mp-pase:visible').count(),total(local));
      const otro=externo.origen===local?externo.destino:externo.origen;
      await p.locator('.mp-item').filter({hasText:personas[externo.persona].nombre})
        .filter({has:p.locator('img[src="/escudos/'+otro+'.png"]')}).first().tap();
      await p.waitForSelector('.mp-detalle .mk-nota');
      assert.equal(await p.locator('.mp-enlaces button').count(),0);
      assert.equal(await p.locator('.mp-club').count(),liga.size);
      assert.equal(await p.locator('.mp-pase.mp-elegido').count(),total(local));
      await p.locator('.mp-cab button').tap();
      await escudo.tap();
    }
    for (const width of [320,375,390,428,768,1024,1280]) {
      await p.setViewportSize({width,height:900});
      for (const modo of ['Actividad','Circular']) {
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
        if (width<=428) {
          const caja=await p.locator('.mp-plano').boundingBox();
          assert.ok(caja.height/caja.width<1.2,'Evitar alargar los anillos en el teléfono');
          assert.equal(await p.locator('.mp-pase:visible').count(),pases.length);
          assert.equal(await p.locator('.mp-club ellipse').evaluateAll(es=>
            es.every(e=>e.getBoundingClientRect().width>=24)),true,'Área táctil de los escudos');
        }
        if (width===390 && modo==='Actividad') await probarGestos(p);
      }
    }
    await p.reload();
    await p.waitForSelector('.mp-club');
    assert.equal(await p.locator('.mp-modos [aria-pressed=true]').innerText(),'Circular');
    await probarColores(p);
    await p.locator('.mp-modos button').first().tap();
    if (pases.length) {
      const id=pases[0].destino;
      const nodo=p.locator('.mp-club[data-club="'+id+'"] circle');
      await nodo.tap();
      const relacionados=pases.filter(m=>[m.origen,m.destino].includes(id));
      assert.equal(await p.locator('.mp-item').count(),panel(id).length);
      assert.equal(await p.locator('.mp-elegido.mp-pase').count(),relacionados.length);
      await p.locator('.mp-item').first().tap();
      await p.waitForSelector('.mp-detalle .mk-nota');
      await p.locator('.mp-cab button').tap();
      // Elegir las dos puntas de un mismo pase permite probar la deduplicación.
      const otro=pases[0].origen;
      const segundo=p.locator('.mp-club[data-club="'+otro+'"] circle');
      await segundo.tap();
      const union=pases.filter(m=>[m.origen,m.destino].some(c=>c===id||c===otro));
      const grupos=p.locator('.mp-grupos details');
      assert.equal(await grupos.count(),2);
      assert.equal(await p.locator('.mp-club[aria-pressed=true]').count(),2);
      assert.equal(await p.locator('.mp-pase:visible').count(),union.length);
      assert.equal(Number(await p.locator('.mp-filtros b').first().innerText()),panel(id,otro).length);
      for(const i of [0,1]) {
        const grupo=grupos.nth(i);
        await grupo.locator('summary').tap();
        await comprobarOrden(grupo,panel([id,otro][i]));
      }
      await grupos.first().locator('.mp-item').first().tap();
      await p.locator('.mp-cab button').tap();
      assert.equal(await p.locator('.mp-grupos details[open]').count(),2);
      await p.locator('.mp-modos button').last().tap();
      assert.equal(await p.locator('.mp-club[aria-pressed=true]').count(),2);
      await p.locator('.mp-filtros button').nth(1).tap();
      assert.equal(await p.locator('.mp-pase:visible').count(),union.filter(m=>m.estado==='confirmado').length);
      await p.locator('.mp-filtros button').last().tap();
      assert.equal(await p.locator('.mp-pase:visible').count(),union.filter(m=>m.estado!=='confirmado').length);
      for(const [i,estado] of ['negociación','seguimiento'].entries()){
        await p.locator('.mp-subfiltros button').nth(i).tap();
        assert.equal(await p.locator('.mp-pase:visible').count(),union.filter(m=>m.estado===estado).length);
        await comprobarOrden(grupos.first(),panel(id).filter(m=>m.estado===estado));
      }
      await p.locator('.mp-filtros button').first().tap();
      await segundo.tap();
      assert.equal(await p.locator('.mp-pase:visible').count(),relacionados.length);
      await segundo.tap();
      await p.locator('.mp-limpiar').tap();
      assert.equal(await p.locator('.mp-club[aria-pressed=true]').count(),0);
    }
    assert.equal(await p.locator('.mp-pase:visible').count(),pases.length);
    assert.equal(await p.locator('.mp-item').count(),pases.length);
    await p.locator('.mk-vistas a').first().tap();
    await p.waitForSelector('.mk-filtros');
    assert.deepEqual(errores,[]);
    console.log('OK · mapas, filtros, detalle y navegación · '+liga.size+' clubes y '+pases.length+' conexiones');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
