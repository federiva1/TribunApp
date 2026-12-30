// node --test scripts/test-volantes-campanas.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const { pitchLayout } = require('../js/campanas-core.js');
const racing = require('../data/campanas/previa-racing.json');

function enSemicirculoPropio({ x, y }) {
  // El círculo mide 24% del ancho y la cancha tiene una proporción de 68 por 92.
  return y > 50 && Math.hypot(x - 50, (y - 50) * 92 / 68) <= 12;
}

for (const torneo of ['apertura-2001', 'transicion-2014']) {
  test(torneo + ' ubica al cinco o al doble cinco en su propio campo en los 380 onces', () => {
    const { matches } = require('../data/campanas/' + torneo + '.json');
    assert.equal(matches.length, 190);
    for (const m of matches) for (const side of ['home', 'away']) {
      const xi = m[side + 'XI'], id = m.id + ' ' + m[side];
      const { spots } = pitchLayout(xi, true);
      assert.deepEqual(spots.map(s => s.index), xi.map((_, i) => i), id);
      assert.ok(spots.every(s => s.room / 2 <= Math.min(s.x, 100 - s.x)), id);
      const enCirculo = spots.filter(enSemicirculoPropio);
      const puestos = enCirculo.map(s => xi[s.index].pos).sort();
      const unico = xi.find(p => p.pos === 'DM' || p.pos === 'CM');
      if (unico) {
        assert.deepEqual(puestos, [unico.pos], id);
        assert.equal(enCirculo[0].x, 50, id);
      } else {
        const doble = xi.some(p => p.pos === 'CM-L') ? ['CM-L', 'CM-R'] : ['LM', 'RM'];
        assert.deepEqual(puestos, doble, id);
        const [izq, der] = doble.map(pos => enCirculo.find(s => xi[s.index].pos === pos));
        assert.ok(izq.x < 50 && der.x > 50 && der.x - izq.x >= 20, id);
      }
    }
  });
}

test('Bastía va detrás de Chatruc y Barros Schelotto pese a llevar el 7', () => {
  const m = racing.matches.find(m => m.previa.grupo === '2001' && m.previa.corta === 'F3');
  const xi = m.awayXI;
  const { spots } = pitchLayout(xi, true);
  const puesto = nombre => spots[xi.findIndex(p => p.name === nombre)];
  const bastia = puesto('Bastía');
  assert.equal(xi[bastia.index].n, 7);
  assert.ok(enSemicirculoPropio(bastia));
  assert.ok(puesto('Chatruc').y < bastia.y && puesto('Barros Schelotto').y < bastia.y);
  assert.deepEqual(pitchLayout(xi), pitchLayout(xi, false));
});
