// Genera el SQL de ensayo con las 760 fichas. No abre conexiones ni pisa archivos.
// Desde la raíz: node scripts/campanas-ranking.cjs ruta/fuera/del/repo.sql
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const C = require('../js/campanas-core.js');

function fichas() {
  const rows = [];
  const especiales = require('../data/campanas/previa-racing.json').matches;
  for (const torneo of ['apertura-2001', 'transicion-2014']) {
    const { previa, matches } = require('../data/campanas/' + torneo + '.json');
    const anio = torneo.slice(-4);
    assert.equal(previa.clubes.length, 20);
    for (const { slug } of previa.clubes) {
      const campana = anio + '-' + slug;
      // El orden es el de juego. La F7 de Racing 2014 se jugó después de la F8.
      const lista = matches.filter(m => [m.homeSlug, m.awaySlug].includes(slug));
      assert.equal(lista.length, 19, campana);
      const once = m => m[m.homeSlug === slug ? 'homeXI' : 'awayXI'].map(p => String(p.playerId));
      const goles = m => C.actualScorers(m).map(id => {
        const club = id.startsWith(m.home + '|') ? m.homeSlug : m.awaySlug;
        return club + id.slice(id.indexOf('|'));
      });
      lista.forEach((m, i) => {
        const partido = campana + '-' + m.fecha;
        assert.ok(Number.isInteger(m.fecha) && m.fecha >= 1 && m.fecha <= 19, partido);
        assert.equal(new Set(once(m)).size, 11, partido);
        assert.equal(goles(m).length, m.homeGoals + m.awayGoals, partido);
        if (slug === 'racingclub') {
          const r = especiales.find(x => x.previa.grupo === anio && x.previa.corta === 'F' + m.fecha);
          assert.deepEqual([once(r), goles(r), r.score], [once(m), goles(m), m.score], partido);
        }
        const anteriores = [0, 9, 18].includes(i) ? [] : once(lista[i - 1]);
        rows.push({
          partido, campana, titulares: once(m).filter(id => !anteriores.includes(id)),
          local_goles: m.homeGoals, visita_goles: m.awayGoals, goles: goles(m)
        });
      });
    }
  }
  assert.equal(new Set(rows.map(f => f.partido)).size, 760);
  return rows;
}

function generar() {
  const plantilla = fs.readFileSync(path.join(__dirname, '../db/005_campanas.sql'), 'utf8');
  const payload = JSON.stringify(fichas());
  assert.ok(!payload.includes('$fichas$') && plantilla.includes('$fichas$[]$fichas$'));
  return plantilla.replace('$fichas$[]$fichas$', () => '$fichas$' + payload + '$fichas$');
}

module.exports = { generar, fichas };
if (require.main === module) {
  if (process.argv.length !== 3) throw Error('Indicá un archivo SQL nuevo fuera de la web.');
  fs.writeFileSync(process.argv[2], generar(), { flag: 'wx' });
  console.log('Listo para revisar. Son 760 fichas, no se ejecutó SQL.');
}
