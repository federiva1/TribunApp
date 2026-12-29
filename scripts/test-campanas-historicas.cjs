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
      const candidatos = once.map((player, i) => ({ player, key: lado + '-' + i }));
      for (const { player, key } of candidatos) {
        const nombres = [player.name, ...(player.accepted_answers || [])];
        assert.ok(nombres.some(n => core.matchGuess(n, candidatos).key === key), m.id + ' ' + player.name);
      }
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

for (const torneo of [require('../data/campanas/apertura-2001.json'), require('../data/campanas/transicion-2014.json')]) {
  test(torneo.id + ' tiene 190 cruces y coincide con la campaña de Racing', () => {
    revisar(torneo, 190);
    assert.equal(torneo.previa.clubes.length, 20);
    const cruces = torneo.matches.map(m => [m.homeSlug, m.awaySlug].sort().join('/'));
    assert.equal(new Set(cruces).size, 190);
    for (const club of torneo.previa.clubes) {
      assert.equal(torneo.matches.filter(m => [m.homeSlug, m.awaySlug].includes(club.slug)).length, 19);
    }
    for (const m of torneo.matches) {
      assert.ok(m.goalEvents.every(g => g.minute != null), m.id);
      if (![m.homeSlug, m.awaySlug].includes('racingclub')) continue;
      const r = racing.matches.find(x => x.dateISO === m.dateISO && x.homeSlug === m.homeSlug && x.awaySlug === m.awaySlug);
      assert.ok(r, m.id);
      assert.equal(m.score, r.score);
      assert.deepEqual(m.scorers, r.scorers);
      for (const lado of ['homeXI', 'awayXI']) {
        const puestos = xi => xi.map(j => [j.playerId, j.pos]);
        assert.deepEqual(puestos(m[lado]), puestos(r[lado]), m.id);
      }
    }
  });
}

test('Los apellidos breves se aceptan solo por coincidencia exacta', () => {
  const jugadores = [{ key: 'uno', player: { name: 'Ré' } }, { key: 'dos', player: { name: 'Rébola' } }];
  assert.equal(core.matchGuess('re', jugadores).key, 'uno');
  assert.equal(core.matchGuess('re', jugadores.slice(1)).status, 'none');
  assert.equal(core.matchGuess('r', jugadores).status, 'none');
});
