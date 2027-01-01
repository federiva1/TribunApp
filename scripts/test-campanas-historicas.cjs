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
      const dorsales = once.map(j => j.n);
      assert.ok(dorsales.every(n => Number.isInteger(n) && n > 0 && n < 100), m.id + ' ' + lado);
      assert.equal(new Set(dorsales).size, 11, m.id + ' ' + lado);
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

test('Racing 2001 conserva el 1 de Pezzuti, el 25 de Campagnuolo y el 19 de Chatruc', () => {
  for (const m of racing.matches.filter(m => m.previa.grupo === '2001')) {
    const once = m.homeSlug === 'racingclub' ? m.homeXI : m.awayXI;
    const arquero = once[0];
    assert.deepEqual([arquero.playerId, arquero.n], m.fecha === 1 ? ['rc01-pez', 1] : ['rc01-cam', 25], m.id);
    const chatruc = once.find(j => j.playerId === 'rc01-cha');
    if (chatruc) assert.equal(chatruc.n, 19, m.id);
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
        const puestos = xi => xi.map(j => [j.playerId, j.pos, j.n]);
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

const historia = require('../js/campanas-historia.js');

test('Cada fecha puede ser un debut sin revelar titulares ni cambiar el máximo de puntos', () => {
  for (const torneo of [require('../data/campanas/apertura-2001.json'), require('../data/campanas/transicion-2014.json')]) {
    const previos = new Map();
    for (const m of historia.preparar(torneo).matches) {
      const h = m.historiaJuego, anteriores = previos.get(h.campana) || [];
      const inicio = historia.ocultos(m);
      assert.equal(inicio.length, 11, m.id);
      const puntos = h.indices.map(i => h.side + '-' + i);
      assert.deepEqual(historia.aciertos({ match: m, solved: new Set(inicio), hints: {} }),
        h.indices.map(i => m[h.side + 'XI'][i].playerId), m.id);
      if (anteriores.length) assert.deepEqual(historia.ocultos(m, anteriores.at(-1)), puntos, m.id);
      for (const a of anteriores) {
        const vistos = new Set(a[a.historiaJuego.side + 'XI'].map(p => p.playerId));
        const tapados = historia.ocultos(m, a);
        for (const k of puntos) assert.ok(tapados.includes(k), m.id);
        m[h.side + 'XI'].forEach((p, i) => {
          if (!tapados.includes(h.side + '-' + i)) assert.ok(vistos.has(p.playerId), m.id);
        });
      }
      anteriores.push(m);
      previos.set(h.campana, anteriores);
    }
  }
});

test('El recorrido respeta los postergados y termina sin volver a las fechas anteriores', () => {
  const partidos = historia.preparar(racing).matches.filter(m => m.previa.grupo === '2001');
  const fecha = n => partidos.find(m => m.previa.corta === 'F' + n);
  const restantes = partidos.filter(m => m !== fecha(4));
  assert.equal(historia.siguiente(restantes, fecha(3)), fecha(5));
  assert.equal(historia.ocultos(fecha(5), fecha(3)).length, 2);
  assert.equal(historia.siguiente(restantes, fecha(11)), fecha(15));
  assert.equal(historia.siguiente(restantes, fecha(15)), fecha(12));
  assert.equal(historia.siguiente(restantes, fecha(19)), undefined);
});

test('Al retomar la misma fecha se recuperan también los nombres sin puntaje y se respeta el perfil', () => {
  const m = historia.preparar(racing).matches[2];
  const h = m.historiaJuego, ocultos = historia.ocultos(m);
  const puntuables = h.indices.map(i => h.side + '-' + i);
  const extra = ocultos.find(k => !puntuables.includes(k));
  const r = {match:m, mode:'formation', ocultos, puntuables, points:0, hints:{}, solved:new Set(), revealed:new Set()};
  const borrador = {mode:'formation', solved:[extra, ...puntuables], hints:{[puntuables[0]]:2}};
  historia.restaurar(r, borrador, core);
  assert.equal(r.points, 2);
  assert.equal(r.solved.size, 4);
  assert.equal(historia.aciertos(r).length, 2);
  const mapa = new Map();
  const storage = { getItem: k => mapa.get(k) ?? null, setItem: (k,v) => mapa.set(k,v) };
  const abrir = key => historia.abrir(storage, {key}, assert.fail);
  abrir('invitado.uno').posicion(h.campana, {id:m.id, anterior:null});
  assert.equal(abrir('invitado.uno').posicion(h.campana).id, m.id);
  assert.equal(abrir('demo.uno').posicion(h.campana), null);
  assert.equal(abrir('invitado.uno').posicion('2014-racingclub'), null);
});
