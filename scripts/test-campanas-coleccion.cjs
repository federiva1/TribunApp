// node --test scripts/test-campanas-coleccion.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const historia = require('../js/campanas-historia.js');
const catalogo = require('../js/campanas-camisetas.js');
const { crear, meta } = require('../js/campanas-coleccion.js');
const indice = require('../data/campanas/indice-historicas.json');
const { campanas: uniformes } = require('../data/campanas/kits.json');
const album = crear(indice, catalogo);

function marca(matchId, mode, bestScore) {
  return { collectionId: 'historicas-v1', matchId, mode, bestScore };
}

function puntos(id, once, resultado, goles) {
  const filas = [marca(id, 'formation', once)];
  if (resultado !== undefined) filas.push(marca(id, 'result', resultado));
  if (goles !== undefined) filas.push(marca(id, 'scorers', goles));
  return filas;
}

test('La meta es el menor entero que alcanza el 70 % del máximo de esa fecha', () => {
  for (let max = 4; max <= 19; max++) {
    assert.ok(meta(max) * 10 >= max * 7);
    assert.ok((meta(max) - 1) * 10 < max * 7);
  }
  const id = '2001-racingclub-1';
  assert.equal(album.partidos.get(id).meta, 13);
  const antes = album.resolver(puntos(id, 11, 1));
  assert.equal(antes.puntos.get(id), 12);
  assert.equal(antes.ganadas.size, 0);
  const despues = album.resolver(puntos(id, 11, 1, 1));
  assert.deepEqual(album.novedades(antes, despues), ['argentinosjuniors-2001']);
});

test('El especial y el torneo comparten Racing–Argentinos sin duplicar premios, puntos ni partidos', () => {
  const id = '2001-racingclub-1';
  const filas = ['previa-racing', 'apertura-2001'].flatMap(origen => {
    const datos = historia.preparar(require('../data/campanas/' + origen + '.json'));
    const m = datos.matches.find(m => m.id === id);
    const rival = uniformes[origen].partidos[m.previa.partido].argentinosjuniors;
    assert.equal(rival.kit, 'argentinosjuniors-2001');
    return puntos(m.id, 9, 4);
  });
  const titular = album.resolver(filas);
  assert.deepEqual([...titular.ganadas], ['argentinosjuniors-2001']);
  assert.equal(titular.jugados.get('2001-racingclub'), 1);
  assert.equal(titular.puntos.get(id), 13);
  assert.equal(album.fichas.get('argentinosjuniors-2001').partidos.filter(p => p.id === id).length, 1);
  // Colón vs. Argentinos, F15. Siete de diez puntos alcanzan justo para la suplente.
  const blanca = album.resolver([...filas, ...puntos('2001-colon-15', 2, 4, 1)]);
  assert.deepEqual(album.novedades(titular, blanca), ['argentinosjuniors-2001-blanca']);
  assert.equal(blanca.ganadas.size, 2);
});

test('Argentinos 2007 de blanco con dos pantalones suma una sola camiseta, incluso si se repitió el once', () => {
  const arsenal = puntos('2007-arsenal-8', 3, 4);
  const central = puntos('2007-rosariocentral-15', 0, 4);
  const primera = album.resolver(arsenal);
  const segunda = album.resolver(central);
  assert.deepEqual([...primera.ganadas], ['cl07-argentinosjuniors-suplente']);
  assert.deepEqual(primera.ganadas, segunda.ganadas);
  assert.deepEqual(album.novedades(primera, album.resolver([...arsenal, ...central])), []);
});

test('La revancha conserva el mejor puntaje de cada etapa y una práctica no se guarda', () => {
  const match = historia.preparar(require('../data/campanas/previa-racing.json')).matches.find(m => m.id === '2001-racingclub-1');
  const datos = new Map();
  const storage = {
    getItem: k => datos.get(k), setItem: (k, v) => datos.set(k, v), removeItem: k => datos.delete(k)
  };
  const abrir = key => historia.abrir(storage, { key });
  const progreso = abrir('hincha');
  const intento = [];
  function guardar(mode, points, opciones = {}) {
    const solved = new Set(match.historiaJuego.indices.slice(0, points).map(i => 'home-' + i));
    progreso.guardar({ match, mode, points, solved, details: {}, hints: {}, ...opciones }, false);
  }
  guardar('formation', 7);
  guardar('result', 4);
  guardar('formation', 11, { practica: true });
  const inicial = album.resolver(progreso.list());
  assert.equal(inicial.puntos.get(match.id), 11);
  assert.equal(inicial.ganadas.size, 0);
  guardar('formation', 9, { intento });
  guardar('result', 1, { intento });
  const revancha = album.resolver(abrir('hincha').list());
  assert.equal(revancha.puntos.get(match.id), 13);
  assert.deepEqual(album.novedades(inicial, revancha), ['argentinosjuniors-2001']);
  assert.deepEqual(album.resolver([...intento, ...progreso.list()]).puntos, revancha.puntos);
  assert.equal(album.resolver(abrir('otro-hincha').list()).ganadas.size, 0);
});

test('Se descartan marcas ajenas a las campañas, prácticas, datos inválidos y bonus sin el once', () => {
  const id = '2001-racingclub-1';
  const estado = album.resolver([
    { ...marca(id, 'formation', 11), collectionId: 'otra' },
    { ...marca(id, 'formation', 11), practica: true },
    ...puntos('inexistente', 11, 4), ...puntos('2007-rosariocentral-15', 11, 4), ...puntos(id, 12, 4, 3),
    marca(id, 'formation', -1), marca(id, 'formation', 1.5)
  ]);
  assert.equal(estado.puntos.size, 0);
  assert.equal(estado.jugados.size, 0);
  assert.equal(estado.ganadas.size, 0);
});

test('Completar una campaña otorga el sello de campeón aunque la camiseta ya esté en la colección', () => {
  const fechas = album.campanas.get('2001-lanus').partidos.map(p => marca(p.id, 'formation', 0));
  const ganada = puntos('2001-lanus-18', 8, 4);
  const antes = album.resolver([...ganada, ...fechas.slice(0, -1)]);
  const despues = album.resolver([...ganada, ...fechas]);
  assert.deepEqual([...antes.ganadas], ['racing-2001-celeste']);
  assert.equal(antes.sellos.size, 0);
  assert.deepEqual(despues.ganadas, antes.ganadas);
  assert.deepEqual([...despues.sellos], ['racing-2001-celeste']);
  assert.deepEqual(album.novedades(antes, despues), ['racing-2001-celeste']);
  assert.deepEqual(album.novedades(despues, album.resolver([...fechas, ...ganada])), []);
});

test('En la Libertadores se ganan ambas camisetas de la fecha, con ida y vuelta distintas para San Lorenzo', () => {
  const ida = puntos('lib2014-sanlorenzo-13', 3, 4);
  const vuelta = puntos('lib2014-sanlorenzo-14', 1, 4);
  const primera = album.resolver(ida);
  assert.deepEqual(primera.ganadas, new Set(['lib14-nacionalpy-titular', 'casla-lotto-final-ida-2014']));
  assert.deepEqual(album.novedades(primera, album.resolver([...ida, ...vuelta])), ['casla-lotto-final-vuelta-2014']);
});

test('Las prendas sin fecha salen al cerrar una campaña vinculada y no se duplican por tener otros recorridos', () => {
  const cerrar = id => album.campanas.get(id).partidos.map(p => marca(p.id, 'formation', 0));
  const belgrano = cerrar('2007-belgrano');
  assert.equal(album.resolver(belgrano.slice(1)).ganadas.size, 0);
  const local = album.resolver(belgrano);
  assert.deepEqual(local.ganadas, new Set(['casla-lotto-titular-2007', 'cl07-belgrano-suplente']));
  const gremio = 'lib14-gremio-suplente';
  const newells = cerrar('lib2014-newellsoldboys');
  const ciclon = cerrar('lib2014-sanlorenzo');
  const una = album.resolver(newells);
  assert.ok(una.ganadas.has(gremio));
  assert.ok(album.resolver(ciclon).ganadas.has(gremio));
  assert.ok(!album.novedades(una, album.resolver([...newells, ...ciclon])).includes(gremio));
});

test('Las 194 camisetas tienen una vía jugable y cada partido otorga la ropa que figura en su ficha', () => {
  const filas = [];
  const elegibles = new Set();
  for (const torneo of Object.keys(catalogo.torneos)) {
    const datos = historia.preparar(require('../data/campanas/' + torneo + '.json'));
    for (const m of datos.matches) {
      const { maximo, indices, side } = m.historiaJuego;
      const ropa = uniformes[torneo].partidos[m.previa.partido];
      const rival = side === 'home' ? m.awaySlug : m.homeSlug;
      const premios = [catalogo.modelos[ropa[rival].kit].id];
      if (torneo === 'libertadores-2014') premios.push(catalogo.modelos[ropa[m.previa.club].kit].id);
      const p = album.partidos.get(m.id);
      assert.deepEqual(p.premios, premios, m.id);
      assert.equal(p.meta, meta(maximo), m.id);
      premios.forEach(id => elegibles.add(id));
      filas.push(...puntos(m.id, indices.length, 4, m.scorers.length ? Math.min(4, m.scorers.length) : undefined));
    }
  }
  const completo = album.resolver(filas);
  assert.equal(completo.puntos.size, 1190);
  assert.equal(completo.completas.size, 65);
  assert.equal(completo.sellos.size, 4);
  assert.equal(elegibles.size, 175);
  assert.equal(completo.ganadas.size, 194);
  assert.deepEqual(completo.ganadas, new Set(album.fichas.keys()));
  for (const id of catalogo.extras) {
    const ficha = album.fichas.get(id);
    assert.equal(ficha.partidos.length, 0, id);
    assert.ok(ficha.campanas.length, id);
  }
});
