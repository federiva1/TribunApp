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
      const slug = m[lado + 'Slug'];
      const prenda = kits.campanas[coleccion.id].partidos[m.id]?.[slug];
      assert.ok(kits.kits[prenda?.kit], m.id + ' ' + slug);
      if (coleccion.previa.clave) {
        const numeros = [...once, ...m[lado + 'Subs']].map(j => j.n);
        assert.ok(numeros.every(n => Number.isInteger(n) && n >= 1 && n <= 99), m.id + ' ' + slug);
        assert.equal(new Set(numeros).size, numeros.length, m.id + ' ' + slug);
        const modelo = kits.kits[prenda.kit];
        assert.equal(modelo.equipo, m[lado], m.id);
        assert.equal(modelo.temporada, String(coleccion.year));
        assert.ok(['confirmado', 'probable'].includes(prenda.estado));
        if (prenda.estado === 'confirmado') assert.ok(prenda.fuente?.startsWith('https://'), m.id);
        if (slug === 'sanlorenzo') assert.equal(prenda.estado, 'confirmado');
      }
      assert.ok(require('node:fs').existsSync(require('node:path').join(__dirname, '../escudos', slug + '.png')), slug);
      assert.equal(core.pitchLayout(once, true).spots.length, 11, m.id);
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

const clausura = require('../data/campanas/clausura-2007.json');
const libertadores = require('../data/campanas/libertadores-2014.json');

test('Cada dorsal corregido identifica al titular de esa fecha', () => {
  for (const [torneo, club, fecha, jugadores] of [
    [clausura, 'argentinosjuniors', 11, { Kuhl: 34, Scotti: 29 }],
    [clausura, 'quilmes', 10, { Ibáñez: 15, Olivares: 19 }],
    [clausura, 'rosariocentral', 19, { Grabowski: 34, Borzani: 24 }],
    [clausura, 'sanlorenzo', 12, { Acevedo: 5 }],
    [clausura, 'racingclub', 16, { Mercado: 32 }],
    [libertadores, 'atleticoparanaense', 5, { Cleberson: 4 }]
  ]) {
    const m = torneo.matches.find(m => m.fecha === fecha && [m.homeSlug, m.awaySlug].includes(club));
    const once = m.homeSlug === club ? m.homeXI : m.awayXI;
    for (const [nombre, n] of Object.entries(jugadores)) {
      assert.equal(once.find(j => j.n === n)?.name, nombre, m.id + ' #' + n);
    }
  }
});

test('Clausura 2007 completo y las cinco campañas argentinas de la Copa', () => {
  revisar(clausura, 190);
  revisar(libertadores, 50);
  const anteriores = historia.preparar(require('../data/campanas/transicion-2014.json')).matches;
  const locales = historia.preparar(clausura).matches;
  const copa = historia.preparar(libertadores).matches;
  assert.equal(locales.length, 380);
  assert.equal(copa.length, 50);
  assert.equal(new Set([...anteriores, ...locales, ...copa].map(m => m.id)).size, 810);
  assert.equal(new Set(clausura.matches.map(m => [m.homeSlug, m.awaySlug].sort().join('/'))).size, 190);
  for (const {slug} of clausura.previa.clubes) assert.equal(locales.filter(m => m.previa.club === slug).length, 19);
  const cantidades = {arsenal: 10, lanus: 12, newellsoldboys: 6, sanlorenzo: 14, velezsarsfield: 8};
  assert.deepEqual(libertadores.previa.clubes.map(c => c.slug).sort(), Object.keys(cantidades));
  for (const [slug, total] of Object.entries(cantidades)) {
    const lista = copa.filter(m => m.previa.club === slug);
    assert.equal(lista.length, total);
    lista.forEach((m, i) => assert.equal(m.id, 'lib2014-' + slug + '-' + (i + 1)));
  }
  assert.equal(copa[0].homeSlug, 'caracas');
  assert.equal(copa[0].previa.etapa, 'Primera fase · Ida');
  const octavos = copa.find(m => m.id === 'lib2014-sanlorenzo-8');
  assert.deepEqual(octavos.penales, [2, 4]);
  assert.deepEqual(octavos.scorers, ['Dudu']);
  const final = copa.at(-1);
  assert.equal(final.previa.etapa, 'Final · Vuelta');
  assert.deepEqual(final.scorers, ['Ortigoza']);
  assert.ok(final.goalEvents[0].penalty);
  const titulo = locales.find(m => m.id === '2007-sanlorenzo-18');
  assert.deepEqual([titulo.awaySlug, titulo.homeGoals, titulo.awayGoals], ['arsenal', 4, 2]);
  assert.equal(locales.concat(copa).filter(m => m.previa.club === 'sanlorenzo' && m.previa.historia).length, 33);
  assert.deepEqual(locales.find(m => m.id === '2007-riverplate-2').scorers, ['Farías', 'Farías']);
  assert.deepEqual(require('../data/campanas/indice-historicas.json'), require('./campanas-ampliacion.cjs').indice);
});

test('Hay titular y suplente de cada club, incluidos los rivales de Copa', () => {
  const referencias = require('./datos/fuentes-camisetas.json');
  for (const [torneo, total] of [[clausura, 20], [libertadores, 24]]) {
    const {porDefecto, partidos} = kits.campanas[torneo.id];
    assert.equal(Object.keys(porDefecto).length, total);
    assert.deepEqual(Object.keys(referencias[torneo.id]).sort(), Object.keys(porDefecto).sort());
    assert.equal(Object.keys(partidos).length, torneo.matches.length);
    for (const club of torneo.previa.clubes) assert.equal(club.kit, porDefecto[club.slug]);
    for (const [slug, titular] of Object.entries(porDefecto)) {
      const suplente = titular.replace('titular', 'suplente');
      assert.notEqual(titular, suplente);
      assert.equal(kits.kits[suplente].equipo, kits.kits[titular].equipo, slug);
      assert.notDeepEqual(kits.kits[suplente], kits.kits[titular]);
    }
  }
});

test('La ropa se asigna por encuentro y conserva las inscripciones de cada final', () => {
  function modelo(torneo, fecha, club = 'sanlorenzo') {
    const m = torneo.matches.find(m => m.fecha === fecha && [m.homeSlug, m.awaySlug].includes(club));
    return kits.kits[kits.campanas[torneo.id].partidos[m.id][club].kit];
  }
  const leyendas = k => k.textos.map(t => t.t);
  assert.ok(!leyendas(modelo(clausura, 1)).includes('WAL'));
  assert.ok(leyendas(modelo(clausura, 3)).includes('WAL'));
  assert.equal(modelo(clausura, 2).nombre, 'Lotto en Santa Fe');
  assert.equal(modelo(clausura, 3).nombre, 'Wal-Mart sobre fondo blanco');
  assert.equal(modelo(clausura, 7).nombre, 'Suplente');
  assert.equal(modelo(clausura, 9, 'racingclub').nombre, 'Suplente');
  assert.equal(modelo(clausura, 12).nombre, 'Titular');
  for (const [n, dia, texto] of [[13, '06', 'FINAL IDA'], [14, '13', 'FINAL VUELTA']]) {
    const final = leyendas(modelo(libertadores, n));
    for (const t of [texto, dia + ' DE AGOSTO DE 2014', 'Banco Ciudad', 'LIBERTADORES']) assert.ok(final.includes(t));
  }
  assert.equal(modelo(libertadores, 1, 'lanus').short, '#ffffff');
  assert.equal(modelo(libertadores, 2, 'lanus').nombre, 'Titular');
  assert.equal(modelo(libertadores, 8).nombre, 'Con medias azules en Porto Alegre');
  assert.ok(!leyendas(kits.kits['sanlorenzo-2014']).includes('LIBERTADORES'));
  assert.ok(!kits.kits['lib14-arsenal-titular'].textos.some(t => t.d === 'jhg-2014'));
});

test('Las 112 variantes se dibujan sin piezas perdidas ni referencias SVG cruzadas', () => {
  const {kitFiguraSVG} = require('../js/kit-figura.js');
  const cantidades = {'2007': 0, '2014': 0};
  const ids = new Set();
  for (const [id, k] of Object.entries(kits.kits)) {
    const nuevo = /^(cl07-|lib14-|casla-lotto-)/.test(id);
    assert.equal(!!k.confeccion, nuevo, id);
    if (!nuevo) continue;
    cantidades[k.temporada]++;
    for (const pieza of [...k.piezas, ...(k.shortPiezas || [])]) {
      if (pieza.d) assert.match(pieza.d, /^[MLHVCSQAZmlhvcsqaz0-9 ,.\-]+$/, id);
    }
    if (k.shortEscudo) assert.ok(k.escudo?.img, id);
    const svg = kitFiguraSVG(k);
    assert.doesNotMatch(svg, /NaN|undefined|Infinity/, id);
    const propios = new Set();
    for (const [, clave] of svg.matchAll(/\bid="([^"]+)"/g)) {
      assert.ok(!ids.has(clave), id + ' repite ' + clave);
      ids.add(clave);
      propios.add(clave);
    }
    for (const [, enlace] of svg.matchAll(/url\(#([^)]+)\)/g)) {
      assert.ok(propios.has(enlace), id + ' referencia ' + enlace);
    }
    if (k.shortEscudo) assert.equal((svg.match(/<image /g) || []).length, 2, id);
  }
  assert.deepEqual(cantidades, {'2007': 49, '2014': 63});
});

test('Argentinos 2007 lleva hombros lisos y cambia de pantalón con la blanca', () => {
  const slug = 'argentinosjuniors';
  const modelos = kits.kits;
  const roja = modelos['cl07-argentinosjuniors-titular'];
  const blanca = modelos['cl07-argentinosjuniors-suplente'];
  const variante = modelos['cl07-argentinosjuniors-shortrojo'];
  for (const k of [roja, blanca, variante]) {
    assert.ok(!k.tiras && !k.costura && !k.tirantes);
    assert.ok(k.piezas.every(p => !p.borde), 'Sin vivos diagonales en los hombros');
    assert.equal(k.textos.filter(t => t.t === 'Inquinat').length, 2);
    assert.ok(k.textos.some(t => t.t === 'LIDERAR'));
  }
  assert.deepEqual(variante.piezas, blanca.piezas);
  assert.equal(variante.short, roja.camiseta);
  assert.equal(blanca.short, '#ffffff');
  const usos = kits.campanas[clausura.id].partidos;
  for (const fecha of [8, 12, 13, 14, 15]) {
    const m = clausura.matches.find(p => p.fecha === fecha && [p.homeSlug, p.awaySlug].includes(slug));
    assert.equal(modelos[usos[m.id][slug].kit], fecha === 15 ? blanca : variante);
  }
});

test('El dibujo de la Copa conserva los distintivos de cada camiseta y separa la Transición', () => {
  const k = kits.kits;
  const arsenal = k['lib14-arsenal-titular'];
  assert.equal(arsenal.mangas, arsenal.camiseta);
  assert.notEqual(k['arsenal-2014-titular'].mangas, arsenal.mangas);
  assert.ok(arsenal.textos.some(t => t.t === 'LIBERTADORES'));
  assert.equal(k['casla-lotto-suplente-2007'].escudo, undefined);
  assert.ok(k['cl07-independiente-titular'].escudo.x > 32);
  assert.equal(k['cl07-independiente-suplente'].escudo, undefined);
  for (const [final, cantidad] of [['ida', 1], ['vuelta', 2]]) {
    const uniforme = k['casla-lotto-final-' + final + '-2014'];
    assert.equal(uniforme.textos.filter(t => t.t === 'despegar').length, cantidad);
  }
});
