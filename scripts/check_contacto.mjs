import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
const leer = f => readFileSync(f,'utf8');
const portada = leer('index.html');
for (const f of ['api/contacto.js','js/contacto.js']) assert.ok(!existsSync(f));
assert.doesNotMatch(portada,/href="\/baja.html"/);
assert.ok(leer('baja.html').includes('url=privacidad.html#baja'));
const privacidad=leer('privacidad.html');
for(const id of ['baja','perfil','soporte']) assert.ok(privacidad.includes('id="'+id+'"'));
let anterior;
for (const pagina of ['privacidad','condiciones']) {
  assert.ok(portada.includes('href="/'+pagina+'.html"'));
  const doc=leer(pagina+'.html');
  assert.doesNotMatch(doc,/<script\b|googletagmanager|datos-responsable|domicilio|\/api\/contacto|data-campo|TRIBUNAPP_CONTACTO|\son\w+=/i);
  assert.ok(doc.includes('id="soporte"'));
  const contacto=doc.match(/<p id="contacto">(.+?)<\/p>/)?.[1];
  assert.ok(contacto);
  if (anterior) assert.equal(contacto,anterior);
  anterior=contacto;
  const correo='soportetribunapp@gmail.com';
  assert.equal(contacto,'<a href="mailto:'+correo+'">'+correo+'</a>');
  assert.deepEqual(doc.match(/[\w.+-]+@[\w.-]+/g),[correo,correo]);
  assert.doesNotMatch(doc,/vista previa|pendiente de confirmación/i);
}
console.log('OK · navegación y avisos estáticos con un único correo de soporte');
