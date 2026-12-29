// node --test scripts/test-campanas-historicas.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('../js/campanas-core.js');
const racing = require('../data/campanas/previa-racing.json');
const kits = require('../data/campanas/kits.json');

function revisar(coleccion, cantidad) {
  const partidos = coleccion.matches;
  assert.equal(partidos.length, cantidad);
  assert.equal(new Set(partidos.map(m => m.id)).size, cantidad);
  for (const m of partidos) {
    for (const lado of ['home', 'away']) {
      const once = m[lado + 'XI'];
      assert.equal(once.length, 11, m.id);
      assert.equal(new Set(once.map(j => j.playerId)).size, 11, m.id);
      const prenda = kits.campanas[coleccion.id].partidos[m.id][m[lado + 'Slug']];
      assert.ok(kits.kits[prenda.kit], m.id);
      const goles = m.goalEvents.filter(g => (g.team === m[lado]) !== !!g.ownGoal);
      assert.equal(goles.length, m[lado + 'Goals'], m.id);
    }
    assert.equal(m.scorers.length, m.homeGoals + m.awayGoals, m.id);
    if (m.scorers.length) {
      const elegidos = m.scorers.map((nombre, i) => m.scorerTeams[i] + '|' + nombre);
      assert.ok(core.scoreScorers(elegidos, m, 0).correct, m.id);
    }
  }
}

test('Racing tiene las dos campañas completas', () => {
  revisar(racing, 38);
  for (const anio of ['2001', '2014']) {
    const fechas = racing.matches.filter(m => m.previa.grupo === anio).map(m => m.previa.corta);
    assert.equal(new Set(fechas).size, 19);
  }
});
