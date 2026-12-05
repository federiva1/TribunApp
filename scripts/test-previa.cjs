// Datos de la previa de las semis (previa.html): node --test scripts/test-previa.cjs
const assert = require('node:assert/strict');
const test = require('node:test');
const core = require('../js/campanas-core.js');
const previa = require('../data/campanas/previa-semis-2026.json');
const kits = require('../data/campanas/kits.json');

test('cuatro partidos, uno por semifinalista, en la cancha de su semi', () => {
  assert.equal(previa.matches.length, 4);
  const semis = new Map(previa.previa.semis.map(s => [s.id, s]));
  assert.equal(semis.size, 2);
  const clubs = previa.matches.map(m => m.previa.club).sort();
  assert.deepEqual(clubs, ['bocajuniors', 'independiente', 'riverplate', 'rosariocentral']);
  for (const m of previa.matches) {
    const semi = semis.get(m.previa.semi);
    assert.ok(semi, `${m.id}: semi inexistente`);
    // El partido es del mismo cruce y en la cancha del local de la semi.
    assert.deepEqual([m.homeSlug, m.awaySlug], [semi.home, semi.away], `${m.id}: local y visitante de la semi`);
    // Y lo ganó el club cuyo once se juega.
    const won = m.homeGoals > m.awayGoals ? m.homeSlug : m.awayGoals > m.homeGoals ? m.awaySlug : null;
    assert.equal(won, m.previa.club, `${m.id}: lo ganó ${won}`);
    assert.ok(m.previa.titulo);
  }
});

test('onces de 11 que se dibujan en la cancha, sin nombres repetidos', () => {
  for (const m of previa.matches) for (const side of ['home', 'away']) {
    const xi = m[side + 'XI'];
    assert.equal(xi.length, 11, `${m.id} ${side}`);
    assert.equal(xi.filter(p => core.positionRank(p.slot || p.pos) === 0).length, 1, `${m.id} ${side}: un arquero`);
    assert.notEqual(core.pitchLayout(xi).mode, 'unknown', `${m.id} ${side}: puestos`);
    const names = xi.map(p => core.normalize(p.name));
    assert.equal(new Set(names).size, 11, `${m.id} ${side}: apellidos repetidos`);
    for (const p of xi) assert.ok(core.acceptedAnswer(p.name, p) && core.acceptedAnswer(p.fullName, p), `${m.id}: ${p.name}`);
  }
});

test('2009: el once de las crónicas, no los 12 que lista ESPN', () => {
  const m = previa.matches.find(x => x.id === 'espn-276727');
  const names = side => m[side + 'XI'].map(p => p.name);
  assert.ok(!names('away').includes('Busse') && names('away').includes('Núñez'));
  assert.ok(!names('home').includes('Gallardo') && m.homeSubs.some(p => p.name === 'Gallardo'));
  assert.deepEqual(m.scorers, ['Gandín', 'Piatti', 'Silvera', 'Gallardo']);
});

test('goles: uno por gol del marcador, con autor identificable (el en contra de 2021 incluido)', () => {
  for (const m of previa.matches) {
    assert.equal(m.scorers.length, m.homeGoals + m.awayGoals, m.id);
    assert.equal(m.score, `${m.homeGoals} — ${m.awayGoals}`);
    assert.equal(core.actualScorers(m).length, m.scorers.length, m.id);
    assert.equal(core.eligible([m], 'all', 'scorers').length, 1, `${m.id}: ronda de goleadores`);
  }
  const central = previa.matches.find(x => x.id === 'espn-610130');
  // El en contra de Torrent: el autor queda en su equipo (Central, entró en el 86'), no del lado de Boca,
  // así la ronda de goleadores no lo delata. Igual que en las campañas de la rama login.
  assert.deepEqual(central.scorers, ['Ávila', 'Vázquez', 'Torrent']);
  assert.deepEqual(central.scorerTeams, ['Rosario Central', 'Boca Juniors', 'Rosario Central']);
  assert.ok(central.goalEvents[2].ownGoal);
  assert.equal(core.actualScorers(central)[2], 'Rosario Central|Torrent');
  const torrent = core.scorerCandidates(central).find(p => p.id === 'Rosario Central|Torrent');
  assert.ok(torrent && torrent.substitute && !torrent.rosterUnknown, 'Torrent, entre los que ingresaron de Central');
  for (const m of previa.matches) assert.ok(!core.scorerCandidates(m).some(p => p.rosterUnknown), `${m.id}: sin "otros de la ficha"`);
});

test('cada equipo con la ropa de ese partido (o de esa temporada) y su fuente', () => {
  const camp = kits.campanas['previa-semis-2026'];
  assert.ok(camp, 'falta la campaña en kits.json');
  for (const m of previa.matches) for (const side of ['home', 'away']) {
    const slug = m[side + 'Slug'], over = camp.partidos?.[m.id]?.[slug];
    const id = over?.kit || camp.porDefecto[slug];
    assert.ok(kits.kits[id], `${m.id} ${slug}: kit ${id}`);
    assert.ok(over?.fuente || kits.kits[id].fuente, `${m.id} ${slug}: sin fuente`);
  }
  assert.equal(camp.partidos['espn-276727'].riverplate.kit, 'river-0910-titular');
  assert.equal(camp.partidos['espn-610130'].bocajuniors.kit, 'boca-2122-suplente', 'Boca de alternativa en Rosario 2021');
});

test('las semis: link a la landing de cada partido y horario con zona', () => {
  for (const s of previa.previa.semis) {
    assert.match(s.armar, /^[a-z]+-[a-z]+$/);
    assert.ok(!Number.isNaN(Date.parse(s.kickoff)) && /Z$/.test(s.kickoff), s.id);
  }
});
