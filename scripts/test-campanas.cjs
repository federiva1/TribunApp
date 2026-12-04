const assert = require('node:assert/strict');
const test = require('node:test');
const core = require('../js/campanas-core.js');
const collection = require('../data/campanas/apertura-2026.json');
const progress = require('../js/campanas-progress.js');
test('normalization accepts accents, case, whitespace and explicit aliases without fuzzy false positives', () => {
  assert(core.acceptedAnswer('  LOPEZ   MUÑOZ ', 'López Muñoz'));
  assert(core.acceptedAnswer('Cortez', 'Cortés'));
  assert(core.acceptedAnswer('Nacho', { name: 'Fernández', accepted_answers: ['Nacho'] }));
  assert(!core.acceptedAnswer('Lopez', 'López Muñoz'));
  assert(!core.acceptedAnswer('', ''));
});
test('the 11: one point per player with zero or one hint, none with two or when revealed', () => {
  assert.deepEqual([undefined, 0, 1, 2, 3, 9].map(h => core.pointsForPlayer(h)), [1, 1, 1, 0, 0, 0]);
  assert.equal(core.pointsForPlayer(0, true), 0);
});

test('hints: initials and length first, then half the letters, then the surname', () => {
  assert.equal(core.hintMask('Riquelme', 1), 'R _ _ _ _ _ _ _');
  assert.equal(core.hintMask('Martínez Quarta', 1), 'M _ _ _ _ _ _ _   Q _ _ _ _ _');
  assert.equal(core.hintMask('Riquelme', 2).replace(/[^_]/g, '').length, 4);
  assert.equal(core.hintMask('Riquelme', 3), 'Riquelme');
  assert.equal(core.hintMask('Riquelme', 0), '');
});
test('one box for the whole 11: exact names, surname parts, typos and ambiguity', () => {
  const xi = [
    { name: 'Martínez', fullName: 'Gonzalo Martínez', accepted_answers: ['Martínez', 'Gonzalo Martínez'] },
    { name: 'Martínez Quarta', fullName: 'Lucas Martínez Quarta', accepted_answers: ['Martínez Quarta', 'Lucas Martínez Quarta'] },
    { name: 'Guillermo Barros Schelotto', accepted_answers: ['Guillermo Barros Schelotto'] },
    { name: 'de la Cruz', fullName: 'Nicolás de la Cruz', accepted_answers: ['de la Cruz', 'Nicolás de la Cruz'] },
    { name: 'Pérez', fullName: 'Enzo Pérez', accepted_answers: ['Pérez', 'Enzo Pérez'] },
    { name: 'Ponzio', fullName: 'Leonardo Ponzio', accepted_answers: ['Ponzio', 'Leonardo Ponzio'] },
    { name: 'Riquelme', fullName: 'Juan Román Riquelme', accepted_answers: ['Riquelme', 'Juan Román Riquelme'] },
  ].map((player, i) => ({ key: 'k' + i, player }));
  const key = guess => { const r = core.matchGuess(guess, xi); return r.status === 'ok' ? r.key : r.status; };
  assert.equal(key('martinez'), 'k0', 'the exact name wins over a surname part');
  assert.equal(key('Quarta'), 'k1');
  assert.equal(key('Lucas Martínez Quarta'), 'k1');
  assert.equal(key('Schelotto'), 'k2');
  assert.equal(key('barros schelotto'), 'k2', 'compound surname without the first name');
  assert.equal(key('Guillermo'), 'none', 'a first name alone is not a surname');
  assert.equal(key('de la cruz'), 'k3');
  assert.equal(key('Ponsio'), 'k5');
  assert.equal(core.matchGuess('Ponsio', xi).typo, true);
  assert.equal(key('Riquelmi'), 'k6');
  assert.equal(key('Perz'), 'none', 'short names need the exact spelling');
  assert.equal(key('Pe'), 'none');
  assert.equal(key('Román'), 'none');
  const twins = [{ key: 'a', player: { name: 'Rodriguez' } }, { key: 'b', player: { name: 'Rodríguez' } }];
  assert.equal(core.matchGuess('rodriguez', twins).status, 'ambiguous');
});
test('result: exact 4, right winner or draw 1, otherwise 0', () => {
  const m = { homeGoals: 3, awayGoals: 1 };
  assert.equal(core.scoreResult(3, 1, m).points, 4);
  assert.equal(core.scoreResult(1, 0, m).points, 1);
  assert.equal(core.scoreResult(1, 1, m).points, 0);
  assert.equal(core.scoreResult(2, 2, { homeGoals: 0, awayGoals: 0 }).points, 1);
  assert.equal(core.scoreResult(0, 0, { homeGoals: 0, awayGoals: 0 }).points, 4);
});
test('match max is 19 and never leaks the score before it is revealed', () => {
  const boca = require('../data/campanas/boca-libertadores-2007.json');
  const nil = boca.matches.find(m => m.id === 'espn-213099'), seven = boca.matches.find(m => m.id === 'espn-213149');
  assert.equal(core.matchMax(seven, ['home']), 19);
  assert.equal(core.matchMax(nil, ['away']), 15);
  assert.equal(core.matchMax(nil, ['away'], false), 19);
});
test('every lineup gets a place on the pitch or stays unplaced, never both', () => {
  const all = [collection, ...require('../data/campanas/catalog.json').collections.map(c => require('../' + c.file))];
  for (const c of all) for (const m of c.matches) for (const side of ['home', 'away']) {
    const layout = core.pitchLayout(m[side + 'XI']);
    if (layout.mode === 'unknown') { assert.equal(layout.spots.length, 0); continue; }
    assert.equal(layout.spots.length, m[side + 'XI'].length, m.id);
    for (const s of layout.spots) assert(s.x >= 5 && s.x <= 95 && s.y >= 10 && s.y <= 95, m.id + ' ' + JSON.stringify(s));
    const keeper = layout.spots.find(s => core.positionRank(m[side + 'XI'][s.index].pos) === 0);
    assert.equal(keeper.y, 90, m.id);
  }
  assert.equal(core.pitchLayout(collection.matches[0].homeXI).mode, 'unknown', 'Apertura 2026 has no roles');
});

test('pitch lines are evenly spread: no hanging forwards and nobody stacked right in front of another', () => {
  const all = require('../data/campanas/catalog.json').collections.map(c => require('../' + c.file));
  const outfieldGap = spots => { const ys = spots.filter(s => s.y < 85).map(s => s.y).sort((a, b) => a - b); return Math.max(...ys.slice(1).map((y, i) => y - ys[i])); };
  for (const c of all) for (const m of c.matches) for (const side of ['home', 'away']) {
    const layout = core.pitchLayout(m[side + 'XI']);
    if (layout.mode === 'unknown') continue;
    const id = c.id + ' ' + m.id + ' ' + side;
    assert(outfieldGap(layout.spots) <= 29, id + ' lines too far apart');
    assert(Math.max(...layout.spots.filter(s => s.y < 85).map(s => s.y)) <= 76.5, id + ' a defender on top of the keeper');
    for (const low of layout.spots) for (const up of layout.spots) {
      const dy = low.y - up.y;
      if (dy >= 3.5 && Math.abs(up.x - low.x) < 15) assert(dy >= 13.5 - 1e-9, id + ' stacked: ' + JSON.stringify([up, low]));
    }
  }
  // Argentina–Camerún 1990 (5-3-2 without a playmaker): the midfield used to sit 34 % behind the forwards.
  const arg = all.find(c => c.id === 'argentina-mundial-1990'), cmr = arg.matches.find(m => m.id === 'espn-197982');
  assert(outfieldGap(core.pitchLayout(cmr.homeXI).spots) <= 25);
});
test('every scorer hint removes new non-scorers and the last leaves exactly the authors', () => {
  for (const match of core.eligible(collection.matches, 'all', 'scorers')) {
    const eliminated = new Set();
    const actual = new Set(core.actualScorers(match));
    for (let used = 0; used < 3; used++) {
      const removed = core.scorerHintPlan(match, eliminated, used);
      const wrongRemaining = core.scorerCandidates(match).filter(p => !actual.has(p.id) && !eliminated.has(p.id));
      if (wrongRemaining.length) assert(removed.length > 0, match.id);
      for (const id of removed) {
        assert(!actual.has(id), match.id);
        assert(!eliminated.has(id), match.id);
        eliminated.add(id);
      }
    }
    assert.deepEqual(new Set(core.scorerCandidates(match).filter(p => !eliminated.has(p.id)).map(p => p.id)), actual);
    assert.deepEqual(core.scorerHintPlan(match, eliminated, 2), []);
    assert.deepEqual(core.scorerHintPlan(match, new Set(), 3), []);
  }
});

test('archive pending modes honor zero and negative scores and scorer eligibility', () => {
  const match = core.eligible(collection.matches, 'all', 'scorers')[0];
  const values = new Map();
  const store = progress.open({ getItem: key => values.get(key), setItem: (key, value) => values.set(key, value) }, error => { throw error; });
  store.save(collection.id, match.id, 'scorers', 0, collection.version);
  assert.deepEqual(core.pendingModes(match, store.list()), ['formation']);
  store.save(collection.id, match.id, 'result', -5, collection.version);
  assert.deepEqual(core.pendingModes(match, store.list()), ['formation']);
  store.save(collection.id, match.id, 'formation', 0, collection.version);
  assert.deepEqual(core.pendingModes(match, store.list()), []);
  const zero = collection.matches.find(m => !m.scorers.length);
  assert.deepEqual(core.pendingModes(zero, []), ['formation']);
});
test('collection retains all matches, clubs, sources, complete starters and unique IDs', () => {
  assert.equal(collection.matches.length, 255);
  assert.equal(new Set(collection.matches.flatMap(m => [m.homeSlug, m.awaySlug])).size, 30);
  assert.equal(new Set(collection.matches.map(m => m.id)).size, 255);
  assert.equal(collection.matches.filter(m => m.scorers.length).length, 220);
  for (const m of collection.matches) {
    assert.equal(m.homeXI.length, 11, m.id);
    assert.equal(m.awayXI.length, 11, m.id);
    assert(m.source, m.id);
    assert.equal(m.scorers.length, m.homeGoals + m.awayGoals, m.id);
  }
});
test('all eligible scorer challenges are solvable including substitutes and repeated goals', () => {
  const eligible = core.eligible(collection.matches, 'all', 'scorers');
  assert.equal(eligible.length, 193);
  for (const m of eligible) {
    const actual = core.actualScorers(m);
    const candidates = core.scorerCandidates(m);
    assert(actual.every(id => candidates.some(p => p.id === id)), m.id);
    const max = Math.min(4, actual.length);
    assert.deepEqual(core.scoreScorers(actual.slice().reverse(), m, 0), { correct: true, score: max, max, cap: max, matched:actual.length,total:actual.length,wrong:0 });
    assert.deepEqual([0, 1, 2, 3].map(h => core.scoreScorers(actual, m, h).score), [0, 1, 2, 3].map(h => Math.max(0, max - h)));
    assert.equal(core.scoreScorers(actual.slice(1), m).correct, false);
  }
  const repeated = eligible.find(m => new Set(core.actualScorers(m)).size < m.scorers.length);
  assert(repeated);
  assert.equal(core.scoreScorers([...new Set(core.actualScorers(repeated))], repeated).score, Math.min(4, new Set(core.actualScorers(repeated)).size));
});
test('club filters accept slugs or names; no-goal and ambiguous games stay out of scorer mode', () => {
  assert.deepEqual(core.eligible(collection.matches, 'aldosivi', 'result'), core.eligible(collection.matches, 'Aldosivi', 'result'));
  assert.equal(core.eligible(collection.matches, 'all', 'formation').length, 255);
  assert(core.eligible(collection.matches, 'all', 'scorers').every(m => !m.scorerAmbiguous && !m.scorerIncomplete && m.scorers.length));
  const zero = collection.matches.find(m => !m.scorers.length);
  assert.equal(core.scoreScorers([], zero).correct, false);
});
test('effective prototype overrides retain original IDs and explicit team disambiguation', () => {
  assert.equal(collection.matches.filter(m => m.legacyIds.length).length, 10);
  const tigre = collection.matches.find(m => m.home === 'Tigre' && m.away === 'Argentinos Juniors');
  assert.equal(core.actualScorers(tigre)[0], 'Argentinos Juniors|Álvarez');
  assert.equal(core.actualScorers(tigre)[1], 'Tigre|Oviedo');
});
test('missing roster authors are selectable without fabricated shirt numbers or roles', () => {
  const m = collection.matches.find(m => core.scorerCandidates(m).some(p => p.rosterUnknown));
  const p = core.scorerCandidates(m).find(p => p.rosterUnknown);
  assert.equal(p.n, null);
  assert.equal(p.substitute, false);
  assert(core.actualScorers(m).includes(p.id));
  assert(m.qualityWarnings.length);
  assert.equal(core.eligible([m], 'all', 'scorers').length, 0);
  assert.equal(core.eligible([m], 'all', 'formation').length, 1);
  assert.equal(core.eligible([m], 'all', 'result').length, 1);
});
test('curated aliases accept complete names while preserving abbreviated source names', () => {
  const players = collection.matches.flatMap(m => m.homeXI.concat(m.awayXI));
  for (const [abbreviation, answer] of [['Sch.', 'Barros Schelotto'], ['Q.', 'Martínez Quarta'], ['P.', 'González Pírez'], ['Torr.', 'Silva Torrejón']]) {
    const player = players.find(p => p.name === abbreviation && p.accepted_answers);
    assert(player, abbreviation);
    assert(core.acceptedAnswer(answer, player));
    assert.equal(player.name, abbreviation);
  }
});
test('progress persists best scores and attempts independently for each mode and collection', () => {
  const values = new Map();
  const storage = { getItem: key => values.get(key) || null, setItem: (key, value) => values.set(key, value) };
  const store = progress.open(storage, error => { throw error; });
  store.save('apertura-2026', 'match-1', 'result', -5, 1);
  assert.equal(store.list()[0].bestScore, -5, 'a wrong first answer must not become a zero-point record');
  store.save('apertura-2026', 'match-1', 'result', 20, 1);
  store.save('apertura-2026', 'match-1', 'result', -5, 1);
  store.save('apertura-2026', 'match-1', 'formation', 66, 1);
  store.save('otra-campana', 'match-1', 'result', 0, 1);
  const restored = progress.open(storage, error => { throw error; }).list();
  assert.equal(restored.length, 3);
  const result = restored.find(entry => entry.collectionId === 'apertura-2026' && entry.mode === 'result');
  assert.equal(result.bestScore, 20);
  assert.equal(result.lastScore, -5);
  assert.equal(result.attempts, 3);
  assert(result.completedAt <= result.updatedAt);
  const copy = store.list(); copy[0].bestScore = 999;
  assert(!store.list().some(entry => entry.bestScore === 999));
});
test('unavailable storage preserves progress in memory and reports failure', () => {
  const errors = [];
  const store = progress.open({ getItem() { throw new Error('blocked'); }, setItem() { throw new Error('quota'); } }, error => errors.push(error));
  store.save('apertura-2026', 'match-1', 'result', 20, 1);
  assert.equal(store.list()[0].bestScore, 20);
  assert.equal(errors.length, 2);
});
test('corrupt JSON is recoverable and malformed records are omitted', () => {
  const errors = [];
  const corrupt = progress.open({ getItem: () => '{broken', setItem() {} }, error => errors.push(error));
  assert.deepEqual(corrupt.list(), []);
  assert.equal(errors.length, 1);
  const malformed = progress.open({ getItem: () => JSON.stringify({ schemaVersion: 1, entries: [{ matchId: 'a', collectionId: 'a', mode: 'unknown', bestScore: 20, attempts: 1 }, null] }), setItem() {} }, error => errors.push(error));
  assert.deepEqual(malformed.list(), []);
});
test('stored records require usable completion and update timestamps', () => {
  const valid = { collectionId: 'apertura-2026', matchId: 'match-1', mode: 'result', bestScore: 20, attempts: 1,
    updatedAt: '2026-09-18T12:00:00.000Z', completedAt: '2026-09-18T11:00:00.000Z' };
  assert(progress.validEntry(valid));
  const invalid = [];
  for (const field of ['updatedAt', 'completedAt']) {
    for (const value of [undefined, null, 123, '', 'not-a-date']) {
      const entry = { ...valid, [field]: value };
      assert(!progress.validEntry(entry), field + ': ' + value);
      invalid.push(entry);
    }
  }
  const storage = { getItem: () => JSON.stringify({ schemaVersion: 1, entries: [...invalid, valid] }), setItem() {} };
  const records = progress.open(storage, error => { throw error; }).list();
  assert.deepEqual(records, [valid]);
  assert.doesNotThrow(() => records.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)));
});
test('duplicate stored keys merge best score and attempts without inflating completion counts', () => {
  const early = { collectionId: 'apertura-2026', matchId: 'match-1', mode: 'result', bestScore: 20, attempts: 2,
    updatedAt: '2026-09-17T12:00:00.000Z', completedAt: '2026-09-17T11:00:00.000Z' };
  const late = { ...early, bestScore: -5, attempts: 4, updatedAt: '2026-09-18T12:00:00.000Z' };
  let raw = JSON.stringify({ schemaVersion: 1, entries: [early, late, { ...early, mode: 'formation' }] });
  const storage = { getItem: () => raw, setItem: (key, value) => { raw = value; } };
  const store = progress.open(storage, error => { throw error; });
  assert.equal(store.list().length, 2);
  const result = store.list().find(entry => entry.mode === 'result');
  assert.equal(result.bestScore, 20);
  assert.equal(result.attempts, 4);
  assert.equal(result.updatedAt, late.updatedAt);
  store.save('apertura-2026', 'match-1', 'result', 14, 1);
  assert.equal(store.list().length, 2);
  assert.equal(store.list().find(entry => entry.mode === 'result').attempts, 5);
  assert.equal(progress.open(storage, error => { throw error; }).list().length, 2);
});
test('lineups given only by lines get a believable place for every player (laterals wide, centrales in the middle)', () => {
  const assignSlots = require('./campanas-puestos.cjs');
  const all = require('../data/campanas/catalog.json').collections.map(c => require('../' + c.file));
  const lines = { G: 0, GK: 0, D: 1, M: 2, F: 3 };
  const { lineas } = require('./campanas-puestos.json');
  let placed = 0;
  for (const c of all) for (const m of c.matches) for (const side of ['home', 'away']) {
    const xi = m[side + 'XI'];
    if (!xi.some(p => p.slot)) continue;
    const fix = (lineas[c.id] || {})[m.id] || {};
    placed++;
    assert(xi.every(p => p.slot), m.id + ' every player or none');
    assert.equal(new Set(xi.map(p => p.slot)).size, 11, m.id + ' two players in the same spot');
    assert.equal(xi.filter(p => ['RB', 'RWB'].includes(p.slot)).length <= 1 && xi.filter(p => ['LB', 'LWB'].includes(p.slot)).length <= 1, true, m.id + ' two laterals on one side');
    for (const p of xi) {
      const line = fix[p.name] ?? p.pos;
      assert(line in lines, m.id + ' slots only replace generic lines');
      // Siete volantes: la fuente contó a los carrileros como volantes.
      if (/^(RWB|LWB)$/.test(p.slot) && line === 'M') continue;
      assert.equal(core.positionRank(p.slot === 'G' ? 'G' : p.slot), lines[line], m.id + ' ' + p.name + ' keeps the line the source gave');
    }
    assert.equal(core.pitchLayout(xi).mode, 'approx');
    // Re-running the importer step must not move anyone.
    const copy = JSON.parse(JSON.stringify(m));
    assert.deepEqual(assignSlots(copy, c.id)[side + 'XI'], xi, m.id + ' slots are stable');
  }
  assert(placed >= 200, 'line-only lineups are placed: ' + placed);
  const boca = all.find(c => c.id === 'boca-libertadores-2007'), final = boca.matches.find(m => m.id === 'espn-218995');
  const slot = name => final.awayXI.find(p => p.name === name).slot;
  assert.equal(slot('Ibarra'), 'RB'); assert.equal(slot('Rodríguez'), 'LB');
  assert.deepEqual([slot('Diaz'), slot('Morel Rodríguez')], ['CD-R', 'CD-L']);
  assert.deepEqual([slot('Banega'), slot('Ledesma'), slot('Cardozo'), slot('Riquelme')], ['DM', 'CM-R', 'CM-L', 'AM']);
  // Con carrileros, los volantes no se abren a la misma banda (final del 90: 5-3-2).
  for (const c of all) for (const m of c.matches) for (const side of ['home', 'away']) {
    const codes = m[side + 'XI'].map(p => p.slot);
    assert(!(codes.includes('RWB') && codes.includes('RM')) && !(codes.includes('LWB') && codes.includes('LM')), m.id + ' wing-back and wide midfielder on one side');
  }
  const final90 = all.find(c => c.id === 'argentina-mundial-1990').matches.find(m => m.id === 'espn-198023');
  const arg = name => final90.awayXI.find(p => p.name === name).slot, ger = name => final90.homeXI.find(p => p.name === name).slot;
  assert.deepEqual([arg('Basualdo'), arg('Sensini'), arg('Lorenzo'), arg('Burruchaga'), arg('Troglio')], ['RWB', 'LWB', 'DM', 'CM-R', 'CM-L']);
  assert.deepEqual([ger('Berthold'), ger('Brehme'), ger('Matthäus')], ['RB', 'LB', 'DM']);
  assert(['CD-R', 'CD', 'CD-L'].includes(ger('Kohler')));
});
test('Selección campaigns: confirmed kit for both teams in every match, a phase for every match and no repeated surname left short', () => {
  const kits = require('../data/campanas/kits.json');
  for (const id of ['argentina-mundial-1990', 'argentina-mundial-2022']) {
    const c = require('../data/campanas/' + id + '.json'), camp = kits.campanas[id];
    for (const m of c.matches) {
      assert(core.phaseName(m.zone), m.id + ' phase');
      for (const side of ['home', 'away']) {
        const over = camp.partidos[m.id]?.[m[side + 'Slug']];
        assert(over && over.estado === 'confirmado' && over.fuente && kits.kits[over.kit], m.id + ' ' + m[side] + ' kit');
        const all = [...m[side + 'XI'], ...(m[side + 'Subs'] || [])];
        for (const p of all) {
          const twin = all.find(q => q !== p && core.normalize(q.name).endsWith(' ' + core.normalize(p.name)));
          assert(!twin, m.id + ' ' + p.name + ' next to ' + twin?.name);
        }
      }
    }
  }
  const mexico = require('../data/campanas/argentina-mundial-2022.json').matches.find(m => m.id === 'espn-633807');
  const lautaro = mexico.homeXI.find(p => p.n === 22);
  assert.equal(lautaro.name, 'Lautaro Martínez');
  const dibu = { key: 'dibu', player: mexico.homeXI.find(p => p.n === 23) };
  assert.equal(core.matchGuess('Dibu', [dibu, { key: 'lautaro', player: lautaro }]).key, 'dibu');
  assert.equal(core.matchGuess('Martinez', [dibu, { key: 'lautaro', player: lautaro }]).status, 'ambiguous');
});

test('Argentina 1990 kits: no crest, plain sleeves with Adidas stripes (shoulder and V on the blue one), three stripes on the shorts', () => {
  const { kitFiguraSVG } = require('../js/kit-figura.js');
  const kits = require('../data/campanas/kits.json').kits;
  const ids = Object.keys(kits).filter(id => id.startsWith('arg-1990'));
  assert.equal(ids.length, 4);
  for (const id of ids) {
    const kit = kits[id], svg = kitFiguraSVG(kit);
    assert.equal(kit.escudo, undefined, id + ' goes without a crest');
    assert(!svg.includes('M-3,-3.4'), id + ' draws no crest');
    assert.equal((svg.match(/<polyline /g) || []).length, 6, id + ' has three stripes on each sleeve');
    assert.equal(kit.shortTiras, 3, id + ' has three stripes on the shorts');
    assert.equal(kit.tiras.hasta === 'cuello', kit.camiseta !== '#ffffff', id + ': only the blue one runs the stripes down the V');
  }
  // 2022: no crest either; the three black stripes run over the shoulder to the collar (not down a V) and
  // the sky-blue stripes leave wide white sides, as in the match templates. Other kits keep their crest.
  const ids22 = Object.keys(kits).filter(id => id.startsWith('arg-2022'));
  assert.equal(ids22.length, 4);
  for (const id of ids22) {
    const kit = kits[id], svg = kitFiguraSVG(kit);
    assert.equal(kit.escudo, undefined, id + ' goes without a crest');
    assert(!svg.includes('M-3,-3.4') && !/<clipPath id="kf\d+m">/.test(svg), id + ' no crest, stripes not clipped to the sleeve');
    assert.equal(kit.tiras.hasta, 'hombro');
    assert.equal(kit.shortTiras, 3);
  }
  assert.deepEqual(kits['arg-2022-titular'].dibujo.franjas.map(f => f[1]), [4, 6, 6, 6, 6, 6]);
  assert(kitFiguraSVG(kits['boca-1819-titular']).includes('M-3,-3.4'));
});
test('ESPN codes read by formation: Boca, River and Selección campaigns place every player where he played', () => {
  const load = id => require('../data/campanas/' + id + '.json');
  const six = ['boca-libertadores-2007', 'boca-liga-2022', 'river-libertadores-2015', 'river-libertadores-2018', 'argentina-mundial-1990', 'argentina-mundial-2022'];
  for (const id of six) for (const m of load(id).matches) for (const side of ['home', 'away'])
    assert.notEqual(core.pitchLayout(m[side + 'XI']).mode, 'unknown', id + ' ' + m.id + ' ' + side + ' has an empty pitch');
  const spotOf = (id, matchId) => {
    const m = load(id).matches.find(x => x.id === matchId);
    return name => {
      for (const side of ['home', 'away']) {
        const xi = m[side + 'XI'], i = xi.findIndex(p => p.name === name);
        if (i >= 0) return core.pitchLayout(xi).spots.find(s => s.index === i);
      }
      throw new Error(name + ' not in ' + matchId);
    };
  };
  // Racing-River 2018: "M" next to "CF-R" is the other striker (Pratto stood behind Scocco) and Racing's "SW" is the holding midfielder.
  let at = spotOf('river-libertadores-2018', 'espn-511433');
  assert(at('Pratto').y <= 25 && Math.abs(at('Pratto').x - at('Scocco').x) >= 20, 'Pratto up front, beside Scocco');
  assert(at('Dominguez').y < 66 && at('Dominguez').y > 45, 'SW in midfield');
  // Santa Fe-River 2018 (4-2-3-1): LM and RM are the double pivot, AM-L and AM-R the wingers.
  at = spotOf('river-libertadores-2018', 'espn-501016');
  for (const n of ['Perlaza', 'Roa']) assert(at(n).x > 30 && at(n).x < 70, n + ' in the middle');
  assert(at('Pajoy').x < at('Perlaza').x && at('Plata').x > at('Roa').x, 'wingers outside the pivot');
  // Final 2022 (4-3-3): LM and RM are the interiors, LF and RF the wingers.
  at = spotOf('argentina-mundial-2022', 'espn-633850');
  assert(at('Mac Allister').x > 25 && at('De Paul').x < 75 && at('Di María').x < at('Mac Allister').x && at('Messi').x > at('De Paul').x);
  // River 2018 (4-2-2-2): the pair behind the strikers opens wider than the double pivot instead of three columns.
  at = spotOf('river-libertadores-2018', 'espn-501045');
  assert(at('Martínez').x <= at('Pérez').x - 10 && at('Fernández').x >= at('Ponzio').x + 10);
  // Boca 2007: Cúcuta in the second leg (two players without a line) plays the first leg's diamond,
  // and Cienciano's seven midfielders include the two wing-backs.
  const b07 = load('boca-libertadores-2007'), slots = (matchId, side) => Object.fromEntries(b07.matches.find(x => x.id === matchId)[side + 'XI'].map(p => [p.name, p.slot]));
  const cuc = slots('espn-218898', 'away');
  assert.deepEqual([cuc.Florez, cuc.Torres, cuc.Pajoy, cuc.Martinez], ['DM', 'AM', 'CF-L', 'CF-R']);
  const cie = slots('espn-213115', 'away');
  assert.deepEqual([cie['De La Haza'], cie['Mariño Márquez'], cie['Saraz López']], ['RWB', 'LWB', 'CF']);
});
test('Boca, River and Selección campaigns dress every team: no grey kit, real home shirts for River 2015 and Boca 2022', () => {
  const kits = require('../data/campanas/kits.json');
  const src = require('fs').readFileSync(require('path').join(__dirname, '../js/kits.js'), 'utf8');
  const KITS = new Function(src + '; return KITS;')();
  const ids = ['boca-libertadores-2007', 'boca-liga-2022', 'river-libertadores-2015', 'river-libertadores-2018', 'argentina-mundial-1990', 'argentina-mundial-2022'];
  for (const id of ids) {
    const c = require('../data/campanas/' + id + '.json'), camp = kits.campanas[id] || {};
    for (const m of c.matches) for (const side of ['home', 'away']) {
      const slug = m[side + 'Slug'], kit = camp.partidos?.[m.id]?.[slug]?.kit || camp.porDefecto?.[slug];
      assert.ok(kit ? kits.kits[kit] : KITS[slug], `${id} ${m.id}: ${m[side]} sale gris`);
      if (kit) assert.ok(kits.kits[kit].fuente, `${kit} sin fuente`);
    }
  }
  const b22 = kits.campanas['boca-liga-2022'];
  assert.equal(b22.porDefecto.bocajuniors, 'boca-2223-titular');
  assert.equal(b22.partidos['espn-635327'].bocajuniors.kit, 'boca-2122-titular', 'antes del 1/7/2022 todavía la 2021-22');
  assert.equal(b22.partidos['espn-635341'].bocajuniors.estado, 'confirmado', 'estreno de la 2022-23 ante Banfield');
  const r15 = kits.campanas['river-libertadores-2015'];
  for (const final of ['espn-431453', 'espn-431452']) {
    assert.equal(r15.partidos[final].riverplate.kit, 'river-1415-titular');
    assert.equal(r15.partidos[final]['espn-232'].kit, 'tigres-1516-titular');
  }
  // Repaso por partido (4/12/2026): las alternativas que sí se usaron.
  const b07 = kits.campanas['boca-libertadores-2007'];
  assert.equal(b07.partidos['espn-216615'].bocajuniors.kit, 'boca-0607-suplente', 'en Liniers 2007, la blanca con rayitas');
  assert.equal(b22.partidos['espn-635496'].bocajuniors.kit, 'boca-2223-suplente', 'la blanca 2022-23 se estrenó ante Colón');
  assert.equal(b22.partidos['espn-635449'].rosariocentral.kit, 'rosariocentral-blanca', 'Central de blanco en la Bombonera');
  for (const c of [b07, b22]) for (const [mid, sides] of Object.entries(c.partidos))
    for (const [slug, o] of Object.entries(sides)) assert.ok(kits.kits[o.kit] && (o.fuente || kits.kits[o.kit].fuente), `${mid} ${slug}: kit inexistente o sin fuente`);
});
