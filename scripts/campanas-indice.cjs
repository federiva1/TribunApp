// Índice liviano del álbum. El puntaje y el orden salen del mismo recorrido que usa el juego.
// Desde la raíz, después de regenerar los torneos y sus camisetas: node scripts/campanas-indice.cjs
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { preparar } = require('../js/campanas-historia.js');
const { campanas } = require('../data/campanas/kits.json');

function generar() {
  const indice = {};
  for (const torneo of ['apertura-2001', 'transicion-2014']) {
    const data = require('../data/campanas/' + torneo + '.json');
    for (const m of preparar(data).matches) {
      const { campana, side, indices, maximo } = m.historiaJuego;
      const club = m.previa.club;
      const ruta = club === 'racingclub' ? 'previa-racing.html?equipo=' + data.year : torneo + '.html?equipo=' + club;
      const fila = indice[campana] ||= { club, nombre: m[side], torneo: data.title, ruta, total: 0, maximo: 0, fechas: [] };
      const rival = m[side === 'home' ? 'awaySlug' : 'homeSlug'];
      const ropa = campanas[torneo].partidos[m.previa.partido][rival];
      const fecha = { numero: m.fecha, once: indices.length, maximo, rival: ropa.kit };
      if (ropa.estado === 'probable') fecha.probable = true;
      assert.equal(m.id, campana + '-' + fecha.numero);
      fila.fechas.push(fecha);
      fila.total++;
      fila.maximo += maximo;
    }
  }
  assert.equal(Object.keys(indice).length, 40);
  for (const c of Object.values(indice)) assert.equal(new Set(c.fechas.map(f => f.numero)).size, 19);
  return indice;
}

if (require.main === module) {
  const filas = Object.entries(generar()).map(([id, {fechas, ...datos}]) => {
    const encabezado = JSON.stringify(datos).slice(0, -1);
    const detalle = fechas.map(f => '    ' + JSON.stringify(f)).join(',\n');
    return '  ' + JSON.stringify(id) + ': ' + encabezado + ',"fechas":[\n' + detalle + '\n  ]}';
  });
  fs.writeFileSync(path.join(__dirname, '../data/campanas/indice-historicas.json'), '{\n' + filas.join(',\n') + '\n}\n');
}
module.exports = { generar };
