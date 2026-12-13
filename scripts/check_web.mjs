// node scripts/check_web.mjs · datos locales, sin red ni escrituras
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const read = f => readFileSync(f,'utf8').replaceAll('\r','');
const json = f => JSON.parse(read(f));
const tables = read('tablas.html');
const ctx = vm.createContext({});
ctx.window = ctx;
for (const f of ['js/clubes.js','js/standings-fix.js']) vm.runInContext(read(f), ctx);
const header = tables.indexOf('const LEAGUE =');
const tail = tables.indexOf('\n}', tables.indexOf('async function loadAll()')) + 2;
assert.ok(header > 0 && tail > header);
vm.runInContext(tables.slice(header,tail),ctx);
const src = json('data/fixtures/standings.json').response[0].league.standings;
const mixed = [[{group:'Tabla Anual',team:{id:451},points:63,all:{played:32}}], ...src.slice().reverse(),src[0]];
assert.equal(ctx.sfZonasTemporada(mixed).temporada.length,4);
assert.equal(ctx.sfZonasTemporada(src.slice(0,3)),null);
async function calculate(input) {
  ctx.fetch = async url => url.includes('/api/') ? Response.json({ response: [{league:{standings:input}}] }) : Response.json(json(url.split('?')[0]));
  const d = await ctx.loadAll();
  assert.equal(d.torneoLabel,'Clausura');
  assert.equal(d.anual.length,30);
  assert.equal(d.zonaA.length,15);
  assert.equal(d.zonaB.length,15);
  for (const row of d.anual) assert.ok(row.all.played <= 32 && row.all.played === row.all.win + row.all.draw + row.all.lose);
  return JSON.stringify(d);
}
assert.equal(await calculate(mixed),await calculate(src));
assert.equal(await calculate([]),await calculate(src));
const ranking = json('data/lideres_liga.json');
const matches = json('data/partidos/index.json').filter(p=>p.competicion===ranking.torneo);
assert.equal(matches.length,ranking.partidos);
for (const [field,top] of [['goles',ranking.goles],['asist',ranking.asists]]) {
  const totals = new Map();
  for (const m of matches) {
    const jugadores = json('data/partidos/'+m.id+'.json').jugadores;
    for (const [team,items] of Object.entries(jugadores)) for (const j of items) {
      assert.ok(j.min == null || (j.min >= 0 && j.min <= 120), m.id + ' · ' + j.nombre);
      if (!(j[field]>0)) continue;
      const id = j.id != null ? 'id'+j.id : team+':'+j.nombre;
      totals.set(id, (totals.get(id)||0)+Number(j[field]));
    }
  }
  assert.deepEqual(Object.entries(top), [...totals].sort((a,b)=>b[1]-a[1]).slice(0,5));
}
const a = {window:{}, document:{createElement(){return {setAttribute(){},remove(){}};}}};
vm.runInNewContext(read('js/votos-locales.js'), a);
const votos = a.window.TA_VOTOS;
let map={}, saves=0, calls=0, notice='';
const button = {setAttribute(){},addEventListener(type,fn){this.click=fn;},after(e){notice=e.textContent;}};
const row={id:'test',likes:5};
votos.conectarLike({boton:button, fila:row, dispositivo:()=> 'local-test', leer:()=>({...map}),guardar:m=>{map=m;saves++;}, pintar:()=>{}});
for (const fail of [()=>Promise.reject(Error('sin red')),()=>Response.error(),()=>Response.json([{}])]) {
  votos.enviar = fail;
  await button.click();
  assert.ok(notice); assert.equal(row.likes,5); assert.equal(saves,0); assert.equal(button.disabled,false);
}
votos.enviar = async()=>{calls++;return Response.json([{liked:true,likes:6}]);};
await Promise.all([button.click(),button.click()]);
assert.equal(calls,1);assert.equal(saves,1);assert.equal(map.test,true);assert.equal(row.likes,6);
votos.enviar = async()=>Response.json([{liked:false,likes:5}]);
await button.click();
assert.equal(map.test,undefined);assert.equal(row.likes,5);
console.log('OK · cuatro zonas, agregados, respaldo, ranking de liga y confirmación de likes');
