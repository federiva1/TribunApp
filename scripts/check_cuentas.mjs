// Sesiones ficticias. No lee credenciales ni contacta servicios.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { createHash } from 'node:crypto';

const read = f => readFileSync(f,'utf8');
const login = read('js/cuenta.js');
const html = read('plantel.html');
const A = {user:{id:'A'},access_token:'test-a'};
const B = {user:{id:'B'},access_token:'test-b'};
async function browser(session, opts = {}) {
  const ctx = {session, steps:[], storage: new Map(), eventos:{}};
  if (session) ctx.storage.set('tribunapp-auth','sesion de prueba');
  if (opts.pkce) ctx.storage.set('tribunapp-auth-code-verifier','pendiente');
  const localStorage = {getItem(k){
    if (opts.bloqueado) throw new Error('Sin almacenamiento');
    return ctx.storage.get(k) ?? null;
  }};
  const auth = {
    async getSession() { return {data:{session:ctx.session}, error:ctx.failed}; },
    onAuthStateChange(fn) { ctx.change=fn; },
    async exchangeCodeForSession(code) { ctx.steps.push(code); return {data:{session}}; }
  };
  const client = {
    auth, from(){ return this; }, select(){ return this; }, eq(){ return this; },
    async maybeSingle(){ return {data:opts.noProfile ? null : {id:session.user.id,username:opts.incompleto ? null : 'Prueba',equipo_hincha:'riverplate',publico:true,publicacion_confirmada:opts.publicar}}; }
  };
  const window = {
    TA_ORIGEN_PRUEBAS:opts.autorizado, addEventListener(k,fn){ctx.eventos[k]=fn;},
    supabase:{createClient(url,key,options){ ctx.options=options;return client; }}
  };
  const document = {
    readyState:'complete', body:{}, getElementById(){return null;}, createElement(){return {};},
    head:{appendChild(s){ if(opts.fail) s.onerror(); else s.onload(); }}
  };
  const location = {
    origin:opts.origin || 'https://www.tribunapp.com.ar',
    pathname:opts.callback ? '/auth-retorno.html' : '/club.html',
    search:opts.cancelado?'?error=access_denied':'?code=prueba', reload(){ctx.reload=true;}, replace(url){ctx.steps.push(url);}
  };
  vm.runInNewContext(login, {window,document,location,localStorage,URLSearchParams,setTimeout,clearTimeout,
    SUPABASE_URL:opts.url || 'https://ieujdkthaoujtnndkiqo.supabase.co',SUPABASE_KEY:opts.key || 'test',history:{replaceState(){ctx.steps.push('limpio');}}});
  const c=window.TA_CUENTA;
  await c.listo;
  return Object.assign(ctx,{c,document});
}
for (const [archivo,lib] of [['js/cuenta.js','supabase-2.45.4.js'],['equipo.html','html2canvas-1.4.1.min.js'],['club.html','html2canvas-1.4.1.min.js']]) {
  const hash = createHash('sha384').update(readFileSync('js/vendor/'+lib)).digest('base64');
  assert.ok(read(archivo).includes('/js/vendor/'+lib) && read(archivo).includes('sha384-'+hash));
}
assert.doesNotMatch(read('equipo.html'),/estado_mundial\.json/);
assert.doesNotMatch(read('puntuar.html'),/<script src="js\//);
const sinSDK = await browser(null,{fail:true,key:'sb_publishable_test'});
assert.equal(sinSDK.c.estadoListo,true);
assert.equal(sinSDK.c.client,null);
assert.equal(JSON.stringify(await sinSDK.c.firmaVoto()),'{"headers":{"apikey":"sb_publishable_test"},"extra":{}}');
sinSDK.storage.set('tribunapp-auth','otra pestaña');
await assert.rejects(sinSDK.c.firmaVoto());
sinSDK.eventos.storage({key:'tribunapp-auth'});
assert.equal(sinSDK.reload,true);
for (const caso of [{pkce:true},{bloqueado:true},{origin:'https://preview.invalid'}]) {
  const estado = await browser(null,{fail:true,...caso});
  await assert.rejects(estado.c.firmaVoto());
}
const sinRetorno = await browser(null,{fail:true,callback:true});
assert.deepEqual(sinRetorno.steps,['limpio','/cuenta.html?ingreso=error']);
await assert.rejects(sinRetorno.c.firmaVoto());
const guest = await browser(null);
assert.equal((await guest.c.firmaVoto()).extra.user_id,undefined);
assert.equal(guest.options.auth.flowType,'pkce');
assert.equal(guest.options.auth.detectSessionInUrl,false);
assert.deepEqual(guest.steps,[]);
const staging = {origin:'http://localhost:3031', autorizado:'http://localhost:3031',
  url:'https://pruebas.invalid',key:'sb_publishable_prueba'};
const pruebas = await browser(null,staging);
assert.equal((await pruebas.c.firmaVoto()).headers.Authorization, undefined);
const otra = await browser(A,staging);
assert.equal((await otra.c.firmaVoto()).headers.Authorization, 'Bearer test-a');
for (const settings of [{url:undefined}, {autorizado:undefined}, {origin:'https://www.tribunapp.com.ar'}]) {
  const {c} = await browser(A,{...staging, ...settings});
  await assert.rejects(c.firmaVoto());
}
const anterior = await browser(A,{incompleto:true});
assert.equal(anterior.c.perfilCompleto(),false);
assert.equal(anterior.c.perfil.publico,false);
await assert.rejects(anterior.c.firmaVoto());
assert.equal((await browser(B,{publicar:true})).c.perfil.publico,true);
assert.deepEqual((await browser(null,{callback:true,cancelado:true})).steps,['limpio','/cuenta.html?ingreso=cancelado']);
const user = await browser(A);
assert.equal(user.c.perfilCompleto(),true);
assert.equal(user.c.perfil.publico,false);
assert.equal((await user.c.firmaVoto()).extra.user_id,'A');
user.failed=true;
await assert.rejects(user.c.firmaVoto());
user.failed=false;
user.session=null;
await assert.rejects(user.c.firmaVoto());
user.change('SIGNED_IN',B);
assert.equal(user.reload,true);
assert.equal(user.document.body.hidden,true);
await assert.rejects(user.c.firmaVoto());
for (const opts of [{fail:true},{noProfile:true},{origin:'https://preview.invalid'}]) {
  const {c} = await browser(A,opts);
  await assert.rejects(c.firmaVoto());
}
assert.deepEqual((await browser(B,{callback:true})).steps,['limpio','prueba','/cuenta.html']);
assert.deepEqual((await browser(null,{callback:true})).steps,['limpio','prueba','/cuenta.html?ingreso=error']);
assert.doesNotMatch(read('auth-retorno.html'), /analytics|gtag|googletagmanager/);
assert.doesNotMatch(read('cuenta.html')+read('js/pagina-cuenta.js'), /name="publico" checked|user_metadata|\.from\('(puntajes|formaciones)'\)|p-mail|user\??\.email/);
assert.match(read('js/pagina-cuenta.js'), /prompt:\s*'select_account'/);
const pie = read('index.html').match(/<footer class="pie-sitio">([\s\S]*?)<\/footer>/)?.[1];
assert.ok(pie?.includes('TribunApp'));
for (const pagina of ['privacidad','condiciones']) {
  assert.ok(pie.includes('href="/'+pagina+'.html"'));
  const contenido = read(pagina+'.html');
  assert.match(contenido, /<h1>[^<]+<\/h1>/);
  assert.doesNotMatch(contenido, /<script\b|googletagmanager/);
}

const extract = (a,b) => {
  const start = html.indexOf(a), end = html.indexOf(b,start);
  assert.ok(start >= 0 && end > start);
  return html.slice(start,end);
};
const sync = extract('const SOLO_LOCAL =','const TEMPORADA =') + extract('const firma = s =>','// Un estado guardado') +
  extract('const NUBE =','function nubePintar()') +
  extract('function vigente()', '// Si cierra la pestaña');
const guestDraft = {jugadores:[{name:'invitado'}],xi:[]};
const saved = {jugadores:[{name:'cuenta A'}],xi:[]};
const shared = new Map([['club',JSON.stringify(guestDraft)]]);
async function plantel(user, remote, change=false, estado={}) {
  const ops=[];
  const db = {
    from(){return this;}, select(){return this;},eq(k,v){ops.push([k,v]);return this;},
    update(){ops.push(['update']);return this;}, insert(){ops.push(['insert']);return this;},
    async maybeSingle(){
      if(change) c.user=B.user;
      return typeof remote === 'function' ? remote() : {data:remote};
    }
  };
  const c = {estadoListo:true,client:db,user,...estado};
  const ctx = vm.createContext({
    window:{TA_CUENTA:c},SLUG:estado.slug || 'club',LS_KEY:'club',ST:null,PLANTEL_ACTUAL:[],
    nubePintar(){},normalizar:s=>s,desdePlantel:s=>s,
    clearTimeout(){},setTimeout(fn,ms){ if(estado.simularEspera && ms===12000) fn(); },localStorage:{getItem:k=>shared.get(k),setItem:(k,v)=>shared.set(k,v)}
  });
  vm.runInContext(sync,ctx);
  await ctx.nubeIniciar();
  return {ctx,ops,db,c};
}
for (const slug of ['godoycruz', 'deportivomadryn']) {
  const prueba = await plantel(A.user, saved, false, {slug});
  assert.equal(vm.runInContext('NUBE.estado', prueba.ctx),'local');
  assert.equal(prueba.ops.length,0);
}
const local = await plantel(null,null,false,(await browser(null,{fail:true})).c);
assert.equal(vm.runInContext('NUBE.estado',local.ctx),'local');
assert.equal(local.ctx.ST.jugadores[0].name,'invitado');
const temporal = await plantel(null,null,false,(await browser(A,{fail:true})).c);
assert.equal(vm.runInContext('NUBE.estado',temporal.ctx),'temporal');
assert.equal(temporal.ctx.ST.jugadores.length,0);
temporal.ctx.ST.jugadores.push({name:'solo temporal'});
temporal.ctx.guardar();
assert.deepEqual(JSON.parse(shared.get('club')),guestDraft);
assert.equal(temporal.ops.length,0);
let responder;
const demorada = new Promise(resolve=>{responder=resolve;});
const pausados = [
  await plantel(A.user,null,false,{estadoListo:false}),
  await plantel(A.user,()=>({error:{message:'Servicio pausado'}})),
  await plantel(A.user,()=>{throw new Error('Sin red');}),
  await plantel(A.user,()=>demorada,false,{simularEspera:true}),
  await plantel(A.user,null,false,{listo:new Promise(()=>{}),simularEspera:true})
];
for (const prueba of pausados) {
  assert.equal(vm.runInContext('NUBE.estado',prueba.ctx),'temporal');
  assert.equal(prueba.ctx.ST.jugadores.length,0);
  prueba.ctx.ST.jugadores.push({name:'borrador temporal'});
  prueba.ctx.guardar();
  await prueba.ctx.nubeSubir();
  assert.equal(prueba.ops.some(([k])=>k==='insert'||k==='update'),false);
}
responder({data:{datos:saved,actualizado_at:'v1'}});
await new Promise(resolve=>setImmediate(resolve));
assert.equal(pausados[3].ctx.ST.jugadores[0].name,'borrador temporal');
assert.equal(vm.runInContext('NUBE.listo',pausados[3].ctx),false);
assert.deepEqual(JSON.parse(shared.get('club')),guestDraft);
console.log('OK · cuenta sin servicio, lectura fallida, espera y respuesta tardía sin sobrescribir planteles');
console.log('OK · integridad local, caída de biblioteca, invitado, sesión incierta y plantel temporal');
const a=await plantel(A.user,{datos:saved,actualizado_at:'v1'});
assert.equal(a.ctx.ST.jugadores[0].name,'cuenta A');
a.ctx.guardar();
a.db.maybeSingle=async()=>({data:null});
await a.ctx.nubeSubir();
assert.ok(a.ops.some(([k,v])=>k==='actualizado_at' && v==='v1'));
assert.equal(vm.runInContext('NUBE.estado',a.ctx),'conflicto');
assert.equal(a.ops.some(([k])=>k==='insert'),false);
const b=await plantel(B.user,null);
assert.equal(b.ctx.ST.jugadores.length,0);
assert.equal(b.ops.some(([k])=>k==='insert'),false);
assert.equal((await plantel(null,null)).ctx.ST.jugadores[0].name,'invitado');
await assert.rejects(plantel(A.user,{datos:saved,actualizado_at:'v1'},true));
console.log('OK · invitado, cuentas A/B, PKCE, cancelación, perfil antiguo, sesión vencida, versión y borrado');
