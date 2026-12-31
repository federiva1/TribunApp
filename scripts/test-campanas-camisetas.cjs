// node --test scripts/test-campanas-camisetas.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const { modelos, torneos } = require('../js/campanas-camisetas.js');
const { kits, campanas } = require('../data/campanas/kits.json');

test('Cada conjunto tiene una ficha y los cambios de pantalón o medias no duplican la camiseta', () => {
  const frentes = new Map();
  for (const [id, modelo] of Object.entries(modelos)) {
    assert.ok(kits[id], id);
    assert.ok(torneos[modelo.torneo], id);
    assert.equal(modelos[modelo.id], modelo);
    const frente = Object.fromEntries(Object.entries(kits[id]).filter(([clave]) =>
      !/^(short|medias|arquero$|nombre$|fuente$)/.test(clave)));
    if (frentes.has(modelo.id)) assert.deepEqual(frente, frentes.get(modelo.id), id);
    frentes.set(modelo.id, frente);
  }
  assert.equal(Object.keys(modelos).length, 95);
  assert.equal(frentes.size, 90);
  assert.equal(new Set([...frentes.values()].map(f => JSON.stringify(f))).size, frentes.size);
  assert.notEqual(modelos['argentinosjuniors-2001'], modelos['argentinosjuniors-2001-blanca']);
  assert.equal(modelos['banfield-2014-naranja-blanco'], modelos['banfield-2014-naranja']);
});

test('Cada camiseta pertenece a su club y torneo y tiene al menos una fecha', () => {
  const sinFecha = new Set(Object.values(modelos).map(m => m.id));
  for (const torneo of Object.keys(torneos)) {
    const { partidos, porDefecto } = campanas[torneo];
    const fichas = Object.values(modelos).filter(m => m.torneo === torneo);
    for (const m of fichas) assert.ok(porDefecto[m.club], m.id);
    for (const lados of Object.values(partidos)) {
      for (const [club, { kit }] of Object.entries(lados)) {
        assert.equal(modelos[kit]?.club, club, kit);
        assert.equal(modelos[kit].torneo, torneo, kit);
        sinFecha.delete(modelos[kit].id);
      }
    }
  }
  assert.deepEqual([...sinFecha], []);
});

test('El premio del campeón corresponde al modelo del día de la consagración', () => {
  const fechas = {
    'apertura-2001': 'ap01-f19-velezsarsfield-racingclub',
    'transicion-2014': 'tr14-f19-racingclub-godoycruz'
  };
  for (const [torneo, partido] of Object.entries(fechas)) {
    const { campeon, kitCampeon } = torneos[torneo];
    assert.equal(campanas[torneo].partidos[partido][campeon].kit, kitCampeon);
    assert.equal(modelos[kitCampeon].id, kitCampeon);
  }
  const normal = modelos['racing-2014-suplente'], homenaje = modelos['racing-2014-suplente-1967'];
  assert.ok(homenaje.especial && normal.id !== homenaje.id);
});
