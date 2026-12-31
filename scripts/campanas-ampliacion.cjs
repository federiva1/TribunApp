// La 005 original se conserva intacta. La ampliación solo incorpora las nuevas referencias.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { preparar } = require('../js/campanas-historia.js');
const { actualScorers } = require('../js/campanas-core.js');

const torneos = ['apertura-2001', 'transicion-2014', 'clausura-2007', 'libertadores-2014'];
const indice = {}, nuevas = [];
const kits = require('../data/campanas/kits.json').campanas;
for (const torneo of torneos) {
  const data = require('../data/campanas/' + torneo + '.json');
  for (const m of preparar(data).matches) {
    const { campana, side, maximo, indices } = m.historiaJuego;
    const club = m.previa.club;
    const especial = club === 'racingclub' && ['apertura-2001', 'transicion-2014'].includes(torneo);
    const ruta = especial ? 'previa-racing.html?equipo=' + data.year : torneo + '.html?equipo=' + club;
    const fila = indice[campana] ||= { club, nombre: m[side], torneo: data.title, ruta, total: 0, maximo: 0 };
    assert.equal(fila.ruta, ruta);
    fila.total++;
    fila.maximo += maximo;
    // Una ficha por perspectiva jugable, sin nombres de jugadores ni respuestas.
    const ropa = kits[torneo].partidos[m.previa.partido];
    const rival = m[side === 'home' ? 'awaySlug' : 'homeSlug'];
    const fecha = { numero: m.fecha, once: indices.length, maximo, rival: ropa[rival].kit };
    if (ropa[rival].estado === 'probable') fecha.probable = true;
    if (torneo === 'libertadores-2014') {
      fecha.propia = ropa[club].kit;
      fecha.etapa = m.previa.etapa;
    }
    (fila.fechas ||= []).push(fecha);
    if (!['clausura-2007', 'libertadores-2014'].includes(torneo)) continue;
    nuevas.push({
      partido: m.id, campana, titulares: indices.map(i => String(m[side + 'XI'][i].playerId)),
      local_goles: m.homeGoals, visita_goles: m.awayGoals,
      goles: actualScorers(m).map(id => (id.startsWith(m.home + '|') ? m.homeSlug : m.awaySlug) + id.slice(id.indexOf('|')))
    });
  }
}
assert.equal(Object.keys(indice).length, 65);
assert.equal(nuevas.length, 430);
assert.equal(new Set(nuevas.map(f => f.partido)).size, nuevas.length);

function ampliacion() {
  const plantilla = fs.readFileSync(path.join(__dirname, '../db/006_campanas_san_lorenzo.sql'), 'utf8');
  const payload = JSON.stringify(nuevas);
  assert.ok(!payload.includes('$fichas$') && plantilla.includes('$fichas$[]$fichas$'));
  return plantilla.replace('$fichas$[]$fichas$', () => '$fichas$' + payload + '$fichas$');
}

module.exports = { nuevas, indice, ampliacion };
if (require.main === module) {
  assert.equal(process.argv.length, 3, 'Usá --indice o indicá un archivo SQL nuevo fuera de la web.');
  if (process.argv[2] === '--indice') {
    fs.writeFileSync(path.join(__dirname, '../data/campanas/indice-historicas.json'), JSON.stringify(indice, null, 2).replace(/\{\n +"numero":[^{}]+?\}/g,
      ficha => JSON.stringify(JSON.parse(ficha))) + '\n');
  } else {
    fs.writeFileSync(process.argv[2], ampliacion(), { flag: 'wx' });
    console.log('430 fichas para revisar. No se ejecutó SQL.');
  }
}
