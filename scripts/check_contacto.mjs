// Pruebas locales. No leen datos del responsable real ni contactan Vercel.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import contacto from '../api/contacto.js';
const origen = 'https://www.tribunapp.com.ar';
const falso = { nombre:'Nombre de prueba', domicilio:'Calle de prueba 123 & <piso>', correo:'prueba@example.invalid' };
const leer = f => readFileSync(f, 'utf8');
const endpoint = (query='', host=origen, headers={Accept:'application/json'}, method='GET') =>
  contacto(new Request(host+'/api/contacto'+query, { headers, method }));

delete process.env.TRIBUNAPP_CONTACTO;
process.env.VERCEL_ENV='production';
assert.equal(endpoint().status,503);
for (const invalido of ['malformado','null','{}',JSON.stringify({...falso,domicilio:' '}),
  JSON.stringify({...falso,correo:'incompleto'}),JSON.stringify({...falso,nombre:'dos\nlineas'})]) {
  process.env.TRIBUNAPP_CONTACTO=invalido;
  assert.equal(endpoint('?responsable=1').status,503);
}
process.env.TRIBUNAPP_CONTACTO = JSON.stringify({...falso,otro:'ignorar'});
for (const stage of ['preview','development','']) {
  process.env.VERCEL_ENV=stage;
  const r=endpoint('?responsable=1');
  assert.equal(r.status,404);
  assert.doesNotMatch(await r.text(),/Nombre de prueba|Calle de prueba|prueba@example/);
}
process.env.VERCEL_ENV='production';
for (const otro of ['https://vista.vercel.app','http://127.0.0.1:3032','https://tribunapp.com.ar']) {
  assert.equal(endpoint('?responsable=1',otro).status,404);
}
assert.equal(endpoint('',origen,{},'POST').status,405);
assert.equal(endpoint('',origen,{Origin:'https://otro.example'}).status,403);
assert.equal(endpoint('?responsable=1&otro=2').status,400);
assert.deepEqual(await endpoint().json(),{correo:falso.correo});
const titular=endpoint('?responsable=1');
assert.match(titular.headers.get('Cache-Control'),/no-store/);
assert.match(titular.headers.get('X-Robots-Tag'),/noindex/);
assert.deepEqual(await titular.json(),falso);
const directo=endpoint('?responsable=1',origen,{});
assert.match(directo.headers.get('content-type'),/^text\/plain/);
const texto=await directo.text();
assert.ok(Object.values(falso).every(v=>texto.includes(v)));
assert.equal(await endpoint('',origen,{}).text(), 'Contacto de TribunApp\n'+falso.correo);

async function pagina(conTitular,origin=origen,problema=false) {
  const nombre={}, domicilio={};
  const bloque={hidden:true,querySelector:s=>s.includes('nombre')?nombre:domicilio};
  const enlace={href:origin+'/api/contacto'+(conTitular?'?responsable=1':''),removeAttribute(k){delete this[k]}};
  const aviso={hidden:true};
  const ids={contacto:enlace,'aviso-contacto':aviso,'datos-responsable':conTitular?bloque:null};
  let llamadas=0;
  const ctx={document:{getElementById:k=>ids[k]},location:{origin},fetch:async(url,opts)=>{
    llamadas++;
    assert.equal(opts.credentials,'omit');
    assert.equal(opts.cache,'no-store');
    if(problema) throw new Error();
    return contacto(new Request(url,opts));
  }};
  await vm.runInNewContext(leer('js/contacto.js'),ctx);
  if(origin!==origen) {
    assert.equal(llamadas,0);
    assert.equal(enlace.href,undefined);
    assert.equal(aviso.hidden,false);
  } else if(problema) {
    assert.equal(aviso.hidden,false);
    assert.ok(enlace.href.includes('/api/contacto'));
  } else {
    assert.equal(llamadas,1);
    assert.equal(enlace.href,'mailto:'+falso.correo);
    assert.equal(aviso.hidden,true);
  }
  const mostrar=conTitular && origin===origen && !problema;
  assert.equal(bloque.hidden,!mostrar);
  assert.equal(nombre.textContent,mostrar?falso.nombre:undefined);
  assert.equal(domicilio.textContent,mostrar?falso.domicilio:undefined);
}
const portada=leer('index.html');
assert.doesNotMatch(portada, /href="\/baja.html"/);
assert.ok(leer('baja.html').includes('url=privacidad.html#baja'));
assert.ok(leer('privacidad.html').includes('id="baja"'));
for (const p of ['privacidad','condiciones']) {
  const doc=leer(p+'.html'), titular=p==='privacidad';
  assert.ok(portada.includes('href="/'+p+'.html"'));
  assert.ok(doc.includes('src="/js/contacto.js" defer'));
  assert.ok(doc.includes('id="contacto" href="/api/contacto'+(titular?'?responsable=1':'')+'"'));
  assert.ok(doc.includes(titular?'id="responsable"':'privacidad.html#responsable'));
  assert.equal(doc.includes('id="datos-responsable"'),titular);
  if (titular) assert.ok(doc.includes('href="#responsable"'));
  assert.deepEqual(doc.match(/<script\b[^>]*>/gi), ['<script src="/js/contacto.js" defer>']);
  assert.doesNotMatch(doc,/googletagmanager|js\/cuenta\.js|mailto:|@|\/cuenta\.html/);
  await pagina(titular);
  await pagina(titular,'https://vista.vercel.app');
  await pagina(titular,origen,true);
}
console.log('OK · portada, privacidad, condiciones, baja, contacto, preview, modo sin JS y fallas de conexión');
