// node --test scripts/test-campanas-coleccion.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const historia = require('../js/campanas-historia.js');
const catalogo = require('../js/campanas-camisetas.js');
const { crear, meta } = require('../js/campanas-coleccion.js');
const indice = require('../data/campanas/indice-historicas.json');
const { campanas: uniformes } = require('../data/campanas/kits.json');
const album = crear(indice, catalogo);

test('El índice publicado coincide con los dos torneos y la ropa por partido', () => {
  assert.deepEqual(indice, require('./campanas-indice.cjs').generar());
});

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

test('Banfield 2014 de naranja con dos pantalones suma una sola camiseta', () => {
  const defensa = puntos('2014-defensayjusticia-2', 2, 4, 1);
  const rafaela = puntos('2014-atleticorafaela-11', 1, 4, 2);
  const primera = album.resolver(defensa);
  const segunda = album.resolver(rafaela);
  assert.deepEqual([...primera.ganadas], ['banfield-2014-naranja']);
  assert.deepEqual(primera.ganadas, segunda.ganadas);
  assert.deepEqual(album.novedades(primera, album.resolver([...defensa, ...rafaela])), []);
});

test('El resultado puede dar la camiseta cuando no cambió ningún titular', () => {
  const id = '2001-nuevachicago-3';
  const antes = album.resolver(puntos(id, 0));
  assert.ok(!antes.revelados.has(id));
  const despues = album.resolver(puntos(id, 0, 4));
  assert.ok(despues.revelados.has(id));
  assert.deepEqual(album.novedades(antes, despues), ['gimnasialp-2001']);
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
    ...puntos('inexistente', 11, 4), ...puntos('2001-nuevachicago-3', 11, 4), ...puntos(id, 12, 4, 3),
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

test('La suplente de Racing con la Copa de 1967 y la común ofrecen desafíos distintos', () => {
  const comun = puntos('2014-arsenal-4', 0, 4);
  const homenaje = puntos('2014-banfield-15', 1, 4);
  const primera = album.resolver(comun);
  assert.deepEqual([...primera.ganadas], ['racing-2014-suplente']);
  assert.deepEqual(album.novedades(primera, album.resolver([...comun, ...homenaje])), ['racing-2014-suplente-1967']);
});

test('Los modelos de San Lorenzo de los dos torneos se consiguen jugando contra él', () => {
  const filas = [...puntos('2001-nuevachicago-1', 9, 4), ...puntos('2014-quilmes-4', 2, 4, 1)];
  assert.deepEqual(album.resolver(filas).ganadas, new Set(['sanlorenzo-2001', 'sanlorenzo-2014-azul']));
});

test('Las 90 camisetas tienen una vía jugable y cada partido otorga la ropa que figura en su ficha', () => {
  const filas = [];
  const elegibles = new Set();
  for (const torneo of Object.keys(catalogo.torneos)) {
    const datos = historia.preparar(require('../data/campanas/' + torneo + '.json'));
    for (const m of datos.matches) {
      const { maximo, indices, side } = m.historiaJuego;
      const ropa = uniformes[torneo].partidos[m.previa.partido];
      const rival = side === 'home' ? m.awaySlug : m.homeSlug;
      const premios = [catalogo.modelos[ropa[rival].kit].id];
      const p = album.partidos.get(m.id);
      assert.deepEqual(p.premios, premios, m.id);
      assert.equal(p.meta, meta(maximo), m.id);
      assert.equal(p.once, indices.length, m.id);
      assert.equal(p.probable, ropa[rival].estado === 'probable', m.id);
      premios.forEach(id => elegibles.add(id));
      filas.push(...puntos(m.id, indices.length, 4, m.scorers.length ? Math.min(4, m.scorers.length) : undefined));
    }
  }
  const completo = album.resolver(filas);
  assert.equal(completo.puntos.size, 760);
  assert.equal(completo.completas.size, 40);
  assert.equal(completo.sellos.size, 2);
  assert.equal(elegibles.size, 90);
  assert.equal(completo.ganadas.size, 90);
  assert.deepEqual(completo.ganadas, new Set(album.fichas.keys()));
});
