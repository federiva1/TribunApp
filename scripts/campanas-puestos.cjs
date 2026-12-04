// Ubica a cada jugador en su puesto cuando la fuente (ESPN) solo dice arquero, defensor, volante o
// delantero. Respeta la línea de la fuente y elige, dentro de cada línea, el dibujo y el lugar de cada
// uno según su puesto habitual (scripts/campanas-puestos.json) o, si no está, su número de camiseta.
// Escribe `slot` (un código de la cancha de js/campanas-core.js); `pos` queda como lo dio la fuente.
// `lineas` (en el mismo JSON) corrige la línea de un jugador en un partido puntual, cuando la fuente no la da
// ("-") o la da mal (siete volantes y dos defensores); el resto del once sigue la línea de la fuente.
const fs = require('node:fs'), path = require('node:path');
const { roles: ROLES, lineas: LINEAS = {} } = require('./campanas-puestos.json');

const GENERIC = { G: 0, GK: 0, D: 1, DF: 1, M: 2, MF: 2, F: 3, FW: 3 };
// Mismo sistema de coordenadas que POS_XY de js/campanas-core.js: x = 0 la banda izquierda del equipo, y = 0 el arco rival.
const XY = {
  RB: [87, 72], 'CD-R': [68, 76], CD: [50, 76], 'CD-L': [32, 76], LB: [13, 72], RWB: [89, 60], LWB: [11, 60],
  DM: [50, 59], 'DM-L': [40, 58], 'DM-R': [60, 58], CM: [50, 50], 'CM-R': [67, 51], 'CM-L': [33, 51], RM: [87, 46], LM: [13, 46],
  AM: [50, 35], 'AM-R': [69, 35], 'AM-L': [31, 35],
  RW: [85, 23], LW: [15, 23], RF: [73, 19], LF: [27, 19], CF: [50, 16], 'CF-R': [63, 17], 'CF-L': [37, 17]
};
// Dónde juega cada rol (en las mismas coordenadas).
const ROLE_XY = {
  'lateral-der': [88, 70], 'lateral-izq': [12, 70], 'defensor-der': [76, 74], 'defensor-izq': [24, 74],
  central: [50, 76], 'central-der': [62, 76], 'central-izq': [38, 76],
  'volante-central': [50, 59], interno: [50, 51], 'interno-der': [66, 51], 'interno-izq': [34, 51],
  'volante-der': [86, 47], 'volante-izq': [14, 47], enganche: [50, 36],
  'extremo-der': [85, 24], 'extremo-izq': [15, 24], delantero: [50, 16], 'delantero-der': [64, 17], 'delantero-izq': [36, 17],
  'segundo-delantero': [50, 26]
};
// Dibujos posibles por cantidad de jugadores en la línea; el número es una preferencia leve (desempata).
const SHAPES = {
  1: { 2: [[['DM'], 0], [['CM'], 1], [['AM'], 2]], 1: [[['CD'], 0]], 3: [[['CF'], 0]] },
  2: { 1: [[['CD-R', 'CD-L'], 0]], 2: [[['CM-R', 'CM-L'], 0], [['DM-R', 'DM-L'], 0.5], [['DM', 'AM'], 2]], 3: [[['CF-R', 'CF-L'], 0]] },
  3: {
    1: [[['CD-R', 'CD', 'CD-L'], 0]],
    2: [[['CM-R', 'DM', 'CM-L'], 0], [['RM', 'CM', 'LM'], 2], [['DM-R', 'DM-L', 'AM'], 2], [['RM', 'DM', 'LM'], 3]],
    3: [[['RW', 'CF', 'LW'], 0], [['RF', 'CF', 'LF'], 1]]
  },
  4: {
    1: [[['RB', 'CD-R', 'CD-L', 'LB'], 0]],
    2: [[['RM', 'CM-R', 'CM-L', 'LM'], 0], [['RM', 'DM-R', 'DM-L', 'LM'], 0.5], [['DM', 'CM-R', 'CM-L', 'AM'], 3], [['RM', 'DM', 'LM', 'AM'], 3], [['DM-R', 'DM-L', 'AM-R', 'AM-L'], 4]],
    3: [[['RW', 'CF-R', 'CF-L', 'LW'], 0]]
  },
  5: {
    1: [[['RB', 'CD-R', 'CD', 'CD-L', 'LB'], 0], [['RWB', 'CD-R', 'CD', 'CD-L', 'LWB'], 1]],
    2: [[['RM', 'CM-R', 'DM', 'CM-L', 'LM'], 0], [['RM', 'DM-R', 'DM-L', 'LM', 'AM'], 1], [['RM', 'CM-R', 'CM-L', 'LM', 'AM'], 2], [['DM-R', 'DM-L', 'AM-R', 'AM', 'AM-L'], 3]]
  },
  6: { 2: [[['RM', 'DM-R', 'DM-L', 'LM', 'AM-R', 'AM-L'], 0], [['RM', 'CM-R', 'DM', 'CM-L', 'LM', 'AM'], 1]] },
  // Siete volantes (y dos defensores): la fuente cuenta a los carrileros como volantes.
  7: { 2: [[['RWB', 'DM-R', 'DM-L', 'LWB', 'AM-R', 'AM', 'AM-L'], 0]] }
};
// Sin puesto conocido: el número de camiseta, con la numeración clásica (la brasileña es otra).
const BRAZIL = new Set(['Grêmio', 'Cruzeiro', 'Goiás', 'Ponte Preta', 'Brasil']);
const BY_NUMBER = {
  ar: { 1: { 4: 'lateral-der', 3: 'lateral-izq', 2: 'central-der', 6: 'central-izq' },
        2: { 5: 'volante-central', 8: 'interno-der', 7: 'volante-der', 11: 'volante-izq', 10: 'enganche' },
        3: { 9: 'delantero', 7: 'delantero-der', 11: 'delantero-izq', 10: 'segundo-delantero' } },
  br: { 1: { 2: 'lateral-der', 6: 'lateral-izq', 3: 'central-der', 4: 'central-izq' },
        2: { 5: 'volante-central', 8: 'interno-der', 7: 'volante-der', 11: 'volante-izq', 10: 'enganche' },
        3: { 9: 'delantero', 7: 'delantero-der', 11: 'delantero-izq', 10: 'segundo-delantero' } }
};
const KNOWN = 1, BY_SHIRT = 0.45;

function preference(player, line, collectionId, team) {
  const role = ROLES[collectionId]?.[player.name];
  if (role) { if (!ROLE_XY[role]) throw new Error('Rol desconocido: ' + role + ' (' + player.name + ')'); return { xy: ROLE_XY[role], w: KNOWN }; }
  const guess = BY_NUMBER[BRAZIL.has(team) ? 'br' : 'ar'][line]?.[player.n];
  return guess ? { xy: ROLE_XY[guess], w: BY_SHIRT } : null;
}
const cost = (pref, code) => pref ? pref.w * (Math.abs(pref.xy[0] - XY[code][0]) + Math.abs(pref.xy[1] - XY[code][1])) : 0;
function permutations(n) {
  if (n === 1) return [[0]];
  const out = [];
  for (const rest of permutations(n - 1)) for (let i = 0; i <= rest.length; i++) out.push([...rest.slice(0, i), n - 1, ...rest.slice(i)]);
  return out.sort((a, b) => { for (let i = 0; i < n; i++) if (a[i] !== b[i]) return a[i] - b[i]; return 0; });
}
// Una línea: el dibujo y la asignación que menos se alejan del puesto de cada uno.
// `taken`: bandas que ya ocupa la línea de atrás (un carrilero): ahí no va también un volante abierto.
const WIDE_MID = { RM: 'R', LM: 'L' }, WING_BACK = { RWB: 'R', LWB: 'L' }, CROWDED = 20;
function placeLine(players, line, collectionId, team, taken = new Set()) {
  const shapes = SHAPES[players.length]?.[line];
  if (!shapes) return null;
  const prefs = players.map(p => preference(p, line, collectionId, team));
  let best = null;
  for (const [codes, prior] of shapes) for (const perm of permutations(players.length)) {
    const crowded = codes.filter(code => taken.has(WIDE_MID[code])).length * CROWDED;
    const total = prior + crowded + perm.reduce((sum, slot, i) => sum + cost(prefs[i], codes[slot]), 0);
    if (!best || total < best.total - 1e-9) best = { total, codes: perm.map(slot => codes[slot]) };
  }
  return best.codes;
}
function assignSlots(match, collectionId) {
  for (const side of ['home', 'away']) {
    const xi = match[side + 'XI'] || [];
    const fix = LINEAS[collectionId]?.[match.id] || {};
    const lines = xi.map(p => GENERIC[String(fix[p.name] ?? p.pos ?? '').toUpperCase()]);
    // Solo los onces que la fuente da por líneas: si alguno trae el puesto exacto (o ninguno), no se toca.
    if (xi.length !== 11 || lines.some(l => l === undefined) || lines.filter(l => l === 0).length !== 1) { xi.forEach(p => delete p.slot); continue; }
    const slots = new Array(11);
    for (const line of [0, 1, 2, 3]) {
      const idx = lines.map((l, i) => l === line ? i : -1).filter(i => i >= 0);
      if (!idx.length) continue;
      if (line === 0) { slots[idx[0]] = 'G'; continue; }
      const taken = new Set(slots.filter(Boolean).map(code => WING_BACK[code]).filter(Boolean));
      const codes = placeLine(idx.map(i => xi[i]), line, collectionId, match[side], taken);
      if (!codes) { slots.fill(undefined); break; }
      idx.forEach((i, k) => { slots[i] = codes[k]; });
    }
    if (slots.some(s => !s)) { xi.forEach(p => delete p.slot); continue; }
    xi.forEach((p, i) => { p.slot = slots[i]; });
  }
  return match;
}
if (require.main === module) {
  const dir = path.join(__dirname, '..', 'data', 'campanas');
  for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.json') && f !== 'catalog.json')) {
    const full = path.join(dir, file), collection = JSON.parse(fs.readFileSync(full, 'utf8'));
    if (!Array.isArray(collection.matches)) continue;
    const before = JSON.stringify(collection);
    collection.matches.forEach(match => assignSlots(match, collection.id));
    const after = JSON.stringify(collection);
    if (after !== before) { fs.writeFileSync(full, after + '\n'); console.log('Puestos: ' + collection.id); }
  }
}
module.exports = assignSlots;
