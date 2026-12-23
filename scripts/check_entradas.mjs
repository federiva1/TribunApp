import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const window = {};
runInNewContext(readFileSync('js/entradas.js','utf8'), {window});
const campo = {maxLength:32, setCustomValidity(){}, addEventListener(){}, reportValidity(){}};
const leer = (value, opcional=false) => window.nombreRefuerzo({...campo,value},opcional,true);
assert.equal(leer('  joão  da Silva  '),'João Da Silva');
assert.equal(leer("O'Neill-Díaz"),"O'Neill-Díaz");
assert.equal(leer('Jose\u0301'),'José');
assert.equal(leer(' ',true),'');
assert.equal(leer('a'.repeat(32)),'A'+'a'.repeat(31));
for (const v of ['','123','a'.repeat(33),'Nombre#','A\u202eB']) assert.equal(leer(v),null);
const sql = readFileSync('db/002_cuentas.sql','utf8');
assert.ok(readFileSync('js/pagina-cuenta.js','utf8').includes("fetch('data/clubes_cuentas.json')"));
const clubes = JSON.parse(readFileSync('data/clubes_cuentas.json','utf8')).map(c=>c.slug).sort();
const liga = JSON.parse(readFileSync('data/equipos.json','utf8')).map(c=>c.slug).sort();
const regla = readFileSync('plantel.html','utf8').match(/^const SOLO_LOCAL = (.+);$/m)[1];
assert.deepEqual(liga.filter(SLUG=>runInNewContext(regla,{SLUG})), liga.filter(c=>!clubes.includes(c)));
for (const columna of ['club','equipo_hincha']) {
  const lista = sql.split('and '+columna+' in (')[1].split(')')[0];
  assert.deepEqual(lista.replaceAll("'",'').split(', ').sort(),clubes);
}
console.log('OK · nombres, acentos, límites y clubes admitidos');
