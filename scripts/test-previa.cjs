// Datos de las previas de previa.html (semis y final): node --test scripts/test-previa.cjs
const assert = require('node:assert/strict');
const test = require('node:test');
const core = require('../js/campanas-core.js');
const previa = require('../data/campanas/previa-semis-2026.json');
const kits = require('../data/campanas/kits.json');
const final = require('../data/campanas/previa-final-2026.json');
const trofeo = require('../data/campanas/previa-trofeo-2026.json');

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

// ---------- Previa de la final (River vs Rosario Central): cada partido una vez por club ----------
const ESPN_FINAL = ['espn-223346', 'espn-261137', 'espn-468782', 'espn-635615', 'espn-690686'];
test('final: los cinco River–Central, una vez con el 11 de River y otra con el de Central', () => {
  assert.deepEqual(final.previa.clubes.map(c => c.slug), ['riverplate', 'rosariocentral']);
  assert.equal(final.previa.cruces.length, 1);
  const cruce = final.previa.cruces[0];
  assert.equal(cruce.fase, 'Final');
  assert.ok(!Number.isNaN(Date.parse(cruce.kickoff)) && /Z$/.test(cruce.kickoff));
  assert.match(cruce.armar, /^[a-z]+-[a-z]+$/);
  assert.equal(final.matches.length, 10);
  assert.equal(new Set(final.matches.map(m => m.id)).size, 10, 'ids únicos');
  for (const club of ['riverplate', 'rosariocentral']) {
    const mios = final.matches.filter(m => m.previa.club === club);
    assert.deepEqual(mios.map(m => m.previa.partido), ESPN_FINAL, `${club}: los cinco, en orden cronológico`);
    const fechas = mios.map(m => Date.parse(m.dateISO));
    assert.deepEqual(fechas, [...fechas].sort((a, b) => a - b));
  }
  for (const m of final.matches) {
    assert.deepEqual([m.homeSlug, m.awaySlug].sort(), ['riverplate', 'rosariocentral'], m.id);
    assert.equal(m.previa.cruce, cruce.id);
    assert.ok(m.previa.historia, `${m.id}: sin la frase del partido`);
    assert.equal(m.id, `${m.previa.partido}-${m.previa.club === 'riverplate' ? 'river' : 'central'}`);
  }
});

test('final: resultados y goleadores de la tabla de Fede', () => {
  const de = id => final.matches.find(m => m.id === id + '-river');
  const res = id => { const m = de(id); return `${m.homeSlug} ${m.homeGoals}-${m.awayGoals} ${m.awaySlug}`; };
  assert.equal(res('espn-223346'), 'riverplate 3-3 rosariocentral');
  assert.equal(res('espn-261137'), 'rosariocentral 1-2 riverplate');
  assert.equal(res('espn-468782'), 'riverplate 4-3 rosariocentral');
  assert.equal(res('espn-635615'), 'riverplate 1-2 rosariocentral');
  assert.equal(res('espn-690686'), 'riverplate 0-0 rosariocentral');
  assert.deepEqual(de('espn-690686').penalties, { home: 0, away: 2 });
  assert.equal(de('espn-223346').scorers.at(-1), 'Falcao', 'el empate agónico');
  assert.ok(de('espn-261137').scorers.includes('Fabbiani'));
  assert.equal(de('espn-468782').scorers.filter(n => n === 'Alario').length, 3, 'triplete de Alario');
  for (const m of final.matches) {
    assert.equal(m.scorers.length, m.homeGoals + m.awayGoals, m.id);
    assert.equal(core.actualScorers(m).length, m.scorers.length, m.id);
    assert.equal(core.eligible([m], 'all', 'scorers').length, m.scorers.length ? 1 : 0, `${m.id}: ronda de goleadores`);
    assert.ok(!core.scorerCandidates(m).some(p => p.rosterUnknown), `${m.id}: sin "otros de la ficha"`);
  }
});

test('final: onces de 11 que se dibujan, sin apellidos repetidos (y las correcciones a ESPN)', () => {
  for (const m of final.matches) for (const side of ['home', 'away']) {
    const xi = m[side + 'XI'];
    assert.equal(xi.length, 11, `${m.id} ${side}`);
    assert.equal(xi.filter(p => core.positionRank(p.slot || p.pos) === 0).length, 1, `${m.id} ${side}: un arquero`);
    assert.notEqual(core.pitchLayout(xi).mode, 'unknown', `${m.id} ${side}: puestos`);
    assert.equal(new Set(xi.map(p => core.normalize(p.name))).size, 11, `${m.id} ${side}: apellidos repetidos`);
    for (const p of xi) assert.ok(core.acceptedAnswer(p.name, p) && core.acceptedAnswer(p.fullName, p), `${m.id}: ${p.name}`);
  }
  const once = (id, side) => final.matches.find(m => m.id === id + '-river')[side + 'XI'].map(p => p.name);
  const m09 = final.matches.find(m => m.id === 'espn-261137-river');
  assert.ok(!once('espn-261137', 'away').includes('Barrado') && m09.awaySubs.some(p => p.name === 'Barrado'), '2009: Barrado entró');
  assert.ok(!once('espn-468782', 'away').includes('Villagra') && once('espn-468782', 'away').includes('Aguirre'), '2016: lateral Aguirre');
  // Paulo y Enzo Díaz (River 2023): con nombre y apellido; "Díaz" solo pide el nombre.
  const r23 = final.matches.find(m => m.id === 'espn-690686-river').homeXI;
  assert.ok(once('espn-690686', 'home').includes('Paulo Díaz') && once('espn-690686', 'home').includes('Enzo Díaz'));
  const cand = r23.map((player, i) => ({ key: i, player }));
  assert.equal(core.matchGuess('Díaz', cand).status, 'ambiguous');
  assert.equal(core.matchGuess('Enzo Díaz', cand).status, 'ok');
  // 2007 y 2009: ESPN da solo G/D/M/F; van puestos aproximados en todos.
  for (const id of ['espn-223346', 'espn-261137']) {
    const m = final.matches.find(x => x.id === id + '-central');
    assert.ok([...m.homeXI, ...m.awayXI].every(p => p.slot), `${id}: slots`);
    assert.equal(core.pitchLayout(m.homeXI).mode, 'approx');
  }
});

test('final: la ropa de cada partido va por el id común y lleva su fuente', () => {
  const camp = kits.campanas['previa-final-2026'];
  assert.ok(camp, 'falta la campaña en kits.json');
  for (const m of final.matches) for (const side of ['home', 'away']) {
    const slug = m[side + 'Slug'], over = camp.partidos?.[m.previa.partido]?.[slug];
    assert.ok(over, `${m.id} ${slug}: sin camiseta del partido`);
    assert.ok(kits.kits[over.kit], `${m.id} ${slug}: kit ${over.kit}`);
    assert.ok(over.fuente && ['confirmado', 'aproximado'].includes(over.estado), `${m.id} ${slug}: fuente y estado`);
  }
  assert.equal(camp.partidos['espn-468782'].riverplate.estado, 'confirmado', 'la final de 2016, de en.wikipedia');
  assert.equal(camp.partidos['espn-468782'].riverplate.kit, 'river-1617-titular');
});

// ---------- Previa del Trofeo de Campeones (River vs Belgrano): cada partido una vez por club ----------
const TROFEO = ['promocion-2011-vuelta', 'espn-361040', 'espn-493216', 'espn-690425', 'espn-401873392'];
test('trofeo: los cinco River–Belgrano que eligió Fede, una vez con cada 11', () => {
  assert.deepEqual(trofeo.previa.clubes.map(c => c.slug), ['riverplate', 'belgrano']);
  assert.equal(trofeo.previa.cruces.length, 1);
  const cruce = trofeo.previa.cruces[0];
  assert.equal(cruce.fase, 'Trofeo de Campeones');
  assert.equal(cruce.kickoff, '2026-12-19T22:00:00Z');
  assert.equal(trofeo.matches.length, 10);
  assert.equal(new Set(trofeo.matches.map(m => m.id)).size, 10, 'ids únicos');
  for (const club of ['riverplate', 'belgrano']) {
    const mios = trofeo.matches.filter(m => m.previa.club === club);
    assert.deepEqual(mios.map(m => m.previa.partido), TROFEO, `${club}: los cinco, en orden cronológico`);
    const fechas = mios.map(m => Date.parse(m.dateISO));
    assert.deepEqual(fechas, [...fechas].sort((a, b) => a - b));
  }
  for (const m of trofeo.matches) {
    assert.deepEqual([m.homeSlug, m.awaySlug].sort(), ['belgrano', 'riverplate'], m.id);
    assert.deepEqual([m.home, m.away].sort(), ['Belgrano', 'River Plate'], `${m.id}: nombres para mostrar`);
    assert.equal(m.previa.cruce, cruce.id);
    assert.ok(m.previa.historia, `${m.id}: sin la frase del partido`);
    assert.equal(m.id, `${m.previa.partido}-${m.previa.club === 'riverplate' ? 'river' : 'belgrano'}`);
  }
});

test('trofeo: resultados y goleadores', () => {
  const de = id => trofeo.matches.find(m => m.id === id + '-river');
  const res = id => { const m = de(id); return `${m.homeSlug} ${m.homeGoals}-${m.awayGoals} ${m.awaySlug}`; };
  assert.equal(res('promocion-2011-vuelta'), 'riverplate 1-1 belgrano');
  const vuelta = de('promocion-2011-vuelta');
  assert.deepEqual(core.actualScorers(vuelta), ['River Plate|Pavone', 'Belgrano|Farré']);
  assert.deepEqual(vuelta.homeXI.map(p=>p.name), ['Carrizo','Maidana','Ferrero','Díaz','Affranchino','Acevedo','Arano','Pereyra','Lamela','Pavone','Caruso']);
  assert.deepEqual(vuelta.awayXI.map(p=>p.name), ['Olave','Turus','Pérez','Lollo','Tavio','Mansanelli','Farré','Rodríguez','Maldonado','Vázquez','Pereyra']);
  assert.equal(res('espn-361040'), 'belgrano 1-2 riverplate');
  assert.equal(res('espn-493216'), 'riverplate 3-1 belgrano');
  assert.equal(res('espn-690425'), 'riverplate 2-1 belgrano');
  assert.equal(res('espn-401873392'), 'riverplate 2-3 belgrano');
  assert.equal(de('espn-493216').scorers.filter(n => n === 'Scocco').length, 2, 'doblete de Scocco');
  assert.equal(de('espn-690425').scorers.at(-1), 'Colidio', 'el gol del final');
  assert.equal(de('espn-401873392').scorers.filter(n => n === 'Fernández').length, 2, 'doblete de Nico Fernández');
  for (const m of trofeo.matches) {
    assert.equal(m.scorers.length, m.homeGoals + m.awayGoals, m.id);
    assert.ok(m.scorerTeams.every(t => t === m.home || t === m.away), `${m.id}: equipo de cada gol`);
    assert.equal(core.actualScorers(m).length, m.scorers.length, m.id);
    assert.equal(core.eligible([m], 'all', 'scorers').length, 1, `${m.id}: ronda de goleadores`);
    assert.ok(!core.scorerCandidates(m).some(p => p.rosterUnknown), `${m.id}: sin "otros de la ficha"`);
  }
});

test('trofeo: onces de 11 que se dibujan, sin apellidos repetidos', () => {
  for (const m of trofeo.matches) for (const side of ['home', 'away']) {
    const xi = m[side + 'XI'];
    assert.equal(xi.length, 11, `${m.id} ${side}`);
    assert.equal(xi.filter(p => core.positionRank(p.slot || p.pos) === 0).length, 1, `${m.id} ${side}: un arquero`);
    assert.notEqual(core.pitchLayout(xi).mode, 'unknown', `${m.id} ${side}: puestos`);
    assert.equal(new Set(xi.map(p => core.normalize(p.name))).size, 11, `${m.id} ${side}: apellidos repetidos`);
    for (const p of xi) assert.ok(core.acceptedAnswer(p.name, p) && core.acceptedAnswer(p.fullName, p), `${m.id}: ${p.name}`);
  }
  // 2011 (cargado a mano, de la crónica) y 2013 (ESPN da solo G/D/M/F): puestos aproximados en todos.
  for (const id of ['promocion-2011-vuelta', 'espn-361040']) {
    const m = trofeo.matches.find(x => x.id === id + '-belgrano');
    assert.ok([...m.homeXI, ...m.awayXI].every(p => p.slot), `${id}: slots`);
    assert.equal(core.pitchLayout(m.homeXI).mode, 'approx');
  }
  // Paulo y Enzo Díaz (River 2023): con nombre y apellido.
  const r23 = trofeo.matches.find(m => m.id === 'espn-690425-river').homeXI.map(p => p.name);
  assert.ok(r23.includes('Paulo Díaz') && r23.includes('Enzo Díaz'));
});

test('trofeo: la ropa de cada partido va por el id común y lleva su fuente', () => {
  const camp = kits.campanas['previa-trofeo-2026'];
  assert.ok(camp, 'falta la campaña en kits.json');
  for (const slug of ['riverplate', 'belgrano']) assert.ok(kits.kits[camp.porDefecto[slug]], `porDefecto ${slug}`);
  for (const m of trofeo.matches) for (const side of ['home', 'away']) {
    const slug = m[side + 'Slug'], over = camp.partidos?.[m.previa.partido]?.[slug];
    assert.ok(over, `${m.id} ${slug}: sin camiseta del partido`);
    assert.ok(kits.kits[over.kit], `${m.id} ${slug}: kit ${over.kit}`);
    assert.ok(over.fuente && ['confirmado', 'aproximado'].includes(over.estado), `${m.id} ${slug}: fuente y estado`);
  }
  assert.equal(camp.partidos['promocion-2011-vuelta'].belgrano.kit, 'belgrano-1011-titular');
  assert.equal(camp.partidos['promocion-2011-vuelta'].riverplate.kit, 'river-1011-pantalon-blanco', '2011: pantalón blanco');
});
