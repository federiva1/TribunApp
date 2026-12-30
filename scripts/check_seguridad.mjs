// node scripts/check_seguridad.mjs desde la raíz. Todo el tráfico está simulado.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import sports from '../api/apisports.js';
import fotmob from '../api/fotmob.js';
const read = file => readFileSync(file, 'utf8');
for (const name of readdirSync('.').filter(n => n.endsWith('.html'))) {
  const html = read(name);
  for (const [tag, attrs, code] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (!/\bsrc=|type=["']application\//.test(attrs)) new vm.Script(code, { filename: name });
  }
  assert.doesNotMatch(html, /select=[^&\s`'"]*device_id/);
}
for (const file of readdirSync('js').filter(n => n.endsWith('.js'))) {
  const code = read('js/'+file);
  // El mapa de pases se carga como módulo. Comprobar también su sintaxis sin ejecutarlo.
  if (/^\s*(import|export)\s/m.test(code)) execFileSync(process.execPath, ['--input-type=module','--check'], { input: code });
  else new vm.Script(code, {filename:file});
}
assert.ok(JSON.parse(read('vercel.json')).headers.length);
assert.doesNotMatch(read('equipo.html'), /createClient|_authOpenModal/);
const calls = [];
global.fetch = async (url, opts) => {
  calls.push([url, opts]);
  return Response.json({response:[]});
};
process.env.API_SPORTS_KEY = 'test';
const req = (path,opts) => new Request('https://prueba.invalid/api/'+path,opts);
for (const [query,cache] of [
  ['standings?league=128&season=2027&path=standings','max-age=60'],
  ['fixtures?path=fixtures&live=all','no-store'],
  ['fixtures/events?fixture=234&path=fixtures%2Fevents','s-maxage=30'],
  ['?path=fixtures&path=lineups&fixture=234','s-maxage=30'],
  ['fixtures?live=all','no-store'], ['fixtures?id=123','no-store'],
  ['fixtures/players?fixture=234','s-maxage=30'], ['fixtures/events?fixture=234','s-maxage=30'],
  ['fixtures/statistics?fixture=345','s-maxage=30'], ['fixtures/lineups?fixture=345','s-maxage=30'],
  ['fixtures?team=42&season=2027&league=130','max-age=60'],
  ['standings?league=128&season=2027','max-age=60'], ['?path=fixtures&id=12','no-store']
]) {
  const res = await sports(query.startsWith('?') ?
    req('apisports'+query) : req('apisports/'+query));
  assert.equal(res.status,200,query);
  assert.ok(res.headers.get('cache-control').includes(cache));
  const [url, opts] = calls.at(-1);
  assert.equal(new URL(url).hostname,'v3.football.api-sports.io');
  assert.equal(new URL(url).searchParams.has('path'),false);
  assert.equal(opts.headers['x-apisports-key'],'test');
}
// El proxy debe funcionar también en runtimes sin AbortSignal.timeout.
const timeout = AbortSignal.timeout;
try {
  AbortSignal.timeout = undefined;
  const res = await sports(req('apisports/fixtures?path=fixtures&live=all'));
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), {response:[]});
  const fm = await fotmob(req('fotmob?home=riverplate&away=tigre&date=2027-12-01'));
  assert.equal(fm.status,200);
  assert.ok(calls.at(-1)[1].signal && calls.at(-1)[1].redirect === 'manual');
  // Redirecciones: dentro del mismo sitio se siguen; a otro origen se cortan.
  const { providerText } = await import('../lib/edge.js');
  const fetchRed = global.fetch;
  try {
    global.fetch = async (u) => String(u).endsWith('/fixtures')
      ? new Response(null, { status: 308, headers: { location: '/teams/1/fixtures/club' } })
      : new Response('ok', { status: 200 });
    assert.equal(await providerText('https://www.fotmob.com/teams/1/fixtures', {}, 1000), 'ok');
    global.fetch = async () => new Response(null, { status: 302, headers: { location: 'https://otro.invalid/x' } });
    await assert.rejects(providerText('https://www.fotmob.com/teams/1/fixtures', {}, 1000));
  } finally { global.fetch = fetchRed; }
  const fetchOK = global.fetch;
  try {
    global.fetch = async () => new Response('sin servicio',{status:503});
    const unavailable = await sports(req('apisports/fixtures?live=all'));
    assert.equal(unavailable.status,502);
    assert.equal(unavailable.headers.get('cache-control'),'no-store');
  } finally { global.fetch = fetchOK; }
} finally { AbortSignal.timeout = timeout; }
const count = calls.length;
assert.equal((await sports(req('apisports/standings?league=128&season=2027&extra=1'))).status,400);
assert.equal((await sports(req('apisports/fixtures?live=all&path=standings'))).status,400);
assert.equal((await sports(req('apisports/fixtures?id=1&id=2'))).status,400);
assert.equal((await sports(req('apisports/players?id=1'))).status,400);
assert.equal((await sports(req('apisports/fixtures?id=1',{method:'POST'}))).status,405);
assert.equal((await fotmob(req('fotmob?home=riverplate&away=tigre&date=2027-02-31'))).status,400);
assert.equal((await fotmob(req('fotmob',{headers:{origin:'https://otro.invalid'}}))).status,403);
assert.equal(calls.length,count);
const { checkRequest } = await import('../lib/edge.js');
const limited=req('fotmob',{headers:{'x-vercel-forwarded-for':'192.0.2.1'}});
for(let n=0;n<120;n++) assert.equal(checkRequest(limited),undefined);
assert.equal(checkRequest(limited).status,429);
const local = new Map();
const window = {};
vm.runInNewContext(read('js/votos-locales.js'),{window,localStorage:{
  getItem:k=>local.get(k), setItem:(k,v)=>local.set(k,v)
}});
const row = {id:'12345678-1234-4123-8123-123456789012'};
const v = window.TA_VOTOS;
v.recordar(row.id);
assert.equal(v.esMia(row),true);
window.TA_CUENTA = {user:{id:'A'},estadoListo:true};
assert.equal(v.esMia(row),false);
const conflict = name => Response.json({code:'23505',message:'constraint "'+name+'"'},{status:409});
assert.equal(await v.duplicado(conflict('formaciones_unique_user_idx'),'formaciones'),true);
assert.equal(await v.duplicado(conflict('otro'),'formaciones'),false);
console.log('OK · scripts, cabeceras, proxies, límites y recibos de votos');
