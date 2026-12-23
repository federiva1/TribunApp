// node scripts/check_web.mjs · datos locales, sin red ni escrituras
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const read = f => readFileSync(f,'utf8').replaceAll('\r','');
const json = f => JSON.parse(read(f));
const tables = read('tablas.html');
assert.deepEqual([...tables.matchAll(/data-tab="([^"]+)"/g)].map(m => m[1]), ['apertura','promedios']);
assert.match(tables, /class="tab active" data-tab="apertura"/);
const ctx = vm.createContext({});
ctx.window = ctx;
vm.runInContext(read('js/clubes.js'), ctx);
const header = tables.indexOf('const BASE_PROMEDIOS');
const tail = tables.indexOf('function slugFromId');
assert.ok(header > 0 && tail > header);
vm.runInContext(tables.slice(header,tail),ctx);
const ejemplo = (torneo, h, a, fase = null) => ({
  torneo, fase, home:{slug:'godoycruz'}, away:{slug:'deportivomadryn'},
  home_score:h, away_score:a, status:{finished:true,utcTime:'2027-02-01T20:00:00Z'}
});
ctx.fetch = async () => Response.json([ejemplo('Apertura',1,0),ejemplo('Clausura',1,1),ejemplo('Apertura',2,0,'Final')]);
const d = await ctx.loadAll();
for (const rows of Object.values(d)) {
  assert.equal(rows.length,30);
  assert.equal(new Set(rows.map(t => t.team.id)).size, 30);
  assert.ok(!rows.some(t => ['aldosivi','estudiantesderiocuarto'].includes(t.slug)));
}
const pts = (tab, slug) => d[tab].find(t => t.slug === slug).points;
assert.equal(pts('apertura','godoycruz'),3);
assert.deepEqual([...read('fixture.html').matchAll(/data-copa="([^"]+)"/g)].map(m => m[1]),
  ['libertadores','sudamericana','copaargentina']);
assert.equal(pts('anual','godoycruz'),4);
assert.equal(pts('promedios','deportivomadryn'),1);
assert.equal(pts('promedios','lanus'),100);
assert.ok(ctx.tablaRegular([]).every(t => !t.all.played && !t.points));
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
console.log('OK · torneos 2027, anual y promedios, ranking de liga y confirmación de likes');

// Dos F14 con el mismo rival y sin ID del proveedor deben conservar sus votos por separado.
const comunidad = read('tribunapp-equipo.html');
const slug = 'argentinosjuniors', rival = 'clubatleticoplatense';
const ambos = json('data/calendario_2027.json').fechas.filter(f => f.fecha === 14);
const fixturesJson = ambos.map(f => {
  const [local, visita] = f.partidos.find(par => par.includes(slug) && par.includes(rival));
  return { torneo:f.torneo, fecha:f.fecha, home:{slug:local}, away:{slug:visita},
    api_id:'', status:{utcTime:f.referencia + 'T19:00:00Z'} };
});
assert.deepEqual(fixturesJson.map(p => p.home.slug), [slug, rival]);
const votosPorTorneo = {slug, fixturesJson, NAMES_ES:{}, copasJson:{}, PART_INDEX:[], allForms:[],
  allPunts:ambos.map(f => ({match_date:f.referencia, rival:'Platense'}))};
const dias = comunidad.slice(comunidad.indexOf('function _dDiff('), comunidad.indexOf('function compByDate('));
const agrupar = comunidad.slice(comunidad.indexOf('function _diaAR('), comunidad.indexOf('if (!matches.length)'));
vm.runInNewContext(dias + agrupar, votosPorTorneo);
assert.equal(votosPorTorneo.matches.length, 2);
for (const m of votosPorTorneo.matches) {
  assert.equal(m.punts.length, 1);
  assert.equal(m.punts[0].match_date, m.date);
  assert.equal(ctx.etiquetaFechaLiga(m.match.torneo, m.match.fechaNum), m.match.torneo + ' · F14');
}
console.log('OK · Argentinos y Platense conservan las dos localías y votaciones separadas');

const clubHtml = read('club.html');
const aviso = clubHtml.slice(clubHtml.indexOf('function partidoEnJuego('),clubHtml.indexOf('// ---- Navegación ----'));
const mensaje = vm.runInNewContext(aviso+'; avisoPuntajes');
const inicio = '2026-12-12T22:00:00Z', ahora = Date.parse(inicio)+3600000;
const jugando = {utcTime:inicio,short:'HT',finished:false};
const finalizado = {...jugando,short:'PEN',finished:true};
assert.match(mensaje(jugando,inicio,true,false,ahora),/cuando termine/);
assert.match(mensaje(jugando,inicio,false,true,ahora),/cuando termine/);
assert.match(mensaje({utcTime:inicio,short:'NS'},inicio,true,false,ahora),/cuando termine/);
assert.match(mensaje(finalizado,inicio,true,false,ahora),/preparando/);
assert.match(mensaje(finalizado,inicio,true,true,ahora),/ya cerró/);
assert.match(mensaje(null,inicio,false,false,ahora),/ya cerró/);
assert.match(mensaje(null,null,false,false,ahora),/cuando termine/);
const tarjeta = clubHtml.slice(clubHtml.indexOf('function _renderScoresMatch()'),clubHtml.indexOf('// Tags de rival:'));
const nodo = {};
const vista = {document:{getElementById:()=>nodo},CLUBES_CONFIG:{},CLUB:{nombre:'River'},CLUB_SLUG:'riverplate',
  escapeHtml:s=>s,etiquetaFecha:n=>'F'+n,COPA:false,PUNTAJES_OPEN:false,
  estadoPartidoActual:{short:'HT',utcTime:new Date(Date.now()-60000).toISOString()},
  RIVAL:'Central',RIVAL_SLUG:'rosariocentral',FECHA_NUM:20,SCORES_RIVAL:'Independiente',
  SCORES_RIVAL_SLUG:'independiente',SCORES_RIVAL_ESCUDO:'',SCORES_FECHA_NUM:19,SCORES_MARCADOR:'6-1'};
vm.runInNewContext(aviso+tarjeta+';_renderScoresMatch()',vista);
assert.match(nodo.innerHTML,/F20.*VS.*Central/);
assert.doesNotMatch(nodo.innerHTML,/Independiente|6 - 1/);
vista.PUNTAJES_OPEN = true;
vista._renderScoresMatch();
assert.match(nodo.innerHTML,/F19.*6 - 1.*Independiente/);
const csp = JSON.parse(read('vercel.json')).headers.flatMap(h=>h.headers).find(h=>h.key==='Content-Security-Policy').value;
assert.doesNotMatch(csp,/cdnjs[.]cloudflare|html2canvas[.]hertzen/);
assert.match(csp,/script-src[^;]+cdn[.]jsdelivr[.]net/);
for (const file of ['auth-retorno.html','cuenta.html']) assert.match(read(file),/script-src 'self';/);
console.log('OK · avisos en juego, espera de ficha, cierre y orígenes de scripts');
