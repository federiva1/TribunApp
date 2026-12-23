// TribunApp — Configuración de todos los clubes de la Liga Profesional Argentina 2026
// squad: [] — se completa con el scraper; cada jugador tendrá {num, name, fid}

const CLUBES_CONFIG = {
  velezsarsfield: {
    id: 438, nombre: 'Vélez Sarsfield', nombreCorto: 'Vélez',
    color: '#003087', colorSecundario: '#fff',
    colores: ['#fff', '#003087'],
    rivalActual: 'San Lorenzo',
    squad: []
  },
  estudiantes: {
    id: 450, nombre: 'Estudiantes de La Plata', nombreCorto: 'Estudiantes',
    color: '#e53935', colorSecundario: '#fff',
    colores: ['#e53935', '#fff'],
    rivalLibertadores: 'U. Catolica',
    rivalActual: 'Talleres',
    squad: []
  },
  bocajuniors: {
    id: 451, nombre: 'Boca Juniors', nombreCorto: 'Boca',
    color: '#003087', colorSecundario: '#f5c518',
    colores: ['#003087', '#f5c518'],
    rivalLibertadores: 'Cruzeiro',
    rivalSudamericana: 'Atl. Mineiro',
    rivalActual: 'Def. Justicia',
    squad: []
  },
  defensayjusticia: {
    id: 442, nombre: 'Defensa y Justicia', nombreCorto: 'Def. Justicia',
    color: '#f5c518', colorSecundario: '#003087',
    colores: ['#2e7d32', '#f5c518'],
    rivalActual: 'Boca',
    squad: []
  },
  union: {
    id: 441, nombre: 'Unión de Santa Fe', nombreCorto: 'Unión SF',
    color: '#e53935', colorSecundario: '#fff',
    colores: ['#e53935', '#fff'],
    rivalActual: 'Vélez',
    squad: []
  },
  lanus: {
    id: 446, nombre: 'Lanús', nombreCorto: 'Lanús',
    color: '#006847', colorSecundario: '#fff',
    colores: ['#7b1c1c'],
    rivalLibertadores: 'LDU de Quito',
    rivalActual: 'Gimnasia M',
    squad: []
  },
  talleres: {
    id: 456, nombre: 'Talleres de Córdoba', nombreCorto: 'Talleres',
    color: '#003087', colorSecundario: '#fff',
    colores: ['#1a237e', '#fff'],
    rivalActual: 'Riestra',
    squad: []
  },
  independiente: {
    id: 453, nombre: 'Independiente', nombreCorto: 'Independiente',
    color: '#e53935', colorSecundario: '#fff',
    colores: ['#e53935'],
    rivalActual: 'Riestra',
    squad: []
  },
  sanlorenzo: {
    id: 460, nombre: 'San Lorenzo', nombreCorto: 'San Lorenzo',
    color: '#003087', colorSecundario: '#e53935',
    colores: ['#003087', '#e53935'],
    rivalSudamericana: 'Santos',
    rivalActual: 'Vélez',
    squad: []
  },
  clubatleticoplatense: {
    id: 1064, nombre: 'Platense', nombreCorto: 'Platense',
    color: '#003087', colorSecundario: '#f5c518',
    colores: ['#6d4c41', '#fff'],
    // Etiqueta del nombre en la cancha (formación/placas): blanca con letra negra.
    // El azul de `color` es un placeholder y sobre el kit marrón no quedaba (pedido de Fede).
    colorEtiqueta: '#ffffff',
    rivalLibertadores: 'Coquimbo Unido',
    rivalActual: 'Cen. Córdoba',
    squad: []
  },
  gimnasiamendoza: {
    id: 1066, nombre: 'Gimnasia y Esgrima de Mendoza', nombreCorto: 'Gimnasia M',
    color: '#2e7d32', colorSecundario: '#fff',
    colores: ['#1a1a1a', '#fff'],
    rivalActual: 'Lanús',
    squad: []
  },
  centralcordobadesantiago: {
    id: 1065, nombre: 'Central Córdoba de Santiago', nombreCorto: 'Cen. Córdoba',
    color: '#1a1a1a', colorSecundario: '#e53935',
    colores: ['#1a1a1a', '#e53935'],
    rivalActual: 'Platense',
    squad: []
  },
  instituto: {
    id: 478, nombre: 'Instituto de Córdoba', nombreCorto: 'Instituto',
    color: '#003087', colorSecundario: '#e53935',
    colores: ['#e53935', '#fff'],
    rivalActual: 'Newell\'s',
    squad: []
  },
  deportivoriestra: {
    id: 476, nombre: 'Deportivo Riestra', nombreCorto: 'Riestra',
    color: '#e53935', colorSecundario: '#fff',
    colores: ['#fff', '#1a1a1a'],
    rivalSudamericana: 'Atletico Torque',
    rivalActual: 'Talleres',
    squad: []
  },
  newellsoldboys: {
    id: 457, nombre: "Newell's Old Boys", nombreCorto: "Newell's",
    color: '#e53935', colorSecundario: '#000',
    colores: ['#e53935', '#1a1a1a'],
    rivalActual: 'Instituto',
    squad: []
  },
  independienterivadavia: {
    id: 473, nombre: 'Independiente Rivadavia', nombreCorto: 'Ind. Rivadavia',
    color: '#003087', colorSecundario: '#fff',
    colores: ['#1a237e', '#fff'],
    rivalLibertadores: 'Fluminense',
    rivalActual: 'Banfield',
    squad: []
  },
  riverplate: {
    id: 435, nombre: 'River Plate', nombreCorto: 'River',
    color: '#e53935', colorSecundario: '#fff',
    colores: ['#e53935', '#fff'],
    rivalSudamericana: 'Santa Fe',
    rivalActual: 'Aldosivi',
    squad: []
  },
  argentinosjuniors: {
    id: 458, nombre: 'Argentinos Juniors', nombreCorto: 'Argentinos',
    color: '#e53935', colorSecundario: '#fff',
    colores: ['#e53935', '#fff'],
    rivalActual: 'Huracán',
    squad: []
  },
  belgrano: {
    id: 440, nombre: 'Belgrano', nombreCorto: 'Belgrano',
    color: '#003087', colorSecundario: '#fff',
    colores: ['#29b6f6'],
    rivalActual: 'Barracas C',
    squad: []
  },
  racingclub: {
    // Di Césare (3): lesión grave, afuera por el resto del torneo → bloqueado en formación
    injured: ['3'],
    id: 436, nombre: 'Racing Club', nombreCorto: 'Racing',
    color: '#1a1a1a', colorSecundario: '#e53935',
    colores: ['#29b6f6', '#fff'],
    rivalSudamericana: 'Caracas FC',
    rivalActual: 'Barracas C',
    squad: []
  },
  rosariocentral: {
    id: 437, nombre: 'Rosario Central', nombreCorto: 'Rosario C',
    color: '#f5c518', colorSecundario: '#1a1a1a',
    colores: ['#003087', '#f5c518'],
    rivalLibertadores: 'Corinthians',
    rivalActual: 'Sarmiento',
    squad: []
  },
  tigre: {
    id: 452, nombre: 'Tigre', nombreCorto: 'Tigre',
    color: '#e53935', colorSecundario: '#f5c518',
    colores: ['#e53935', '#003087'],
    rivalSudamericana: 'Atletico Torque',
    rivalActual: 'Huracán',
    squad: []
  },
  barracascentral: {
    id: 2432, nombre: 'Barracas Central', nombreCorto: 'Barracas C',
    color: '#e53935', colorSecundario: '#fff',
    colores: ['#e53935', '#fff'],
    rivalSudamericana: 'A. Italiano',
    rivalActual: 'Belgrano',
    squad: []
  },
  sarmiento: {
    id: 474, nombre: 'Sarmiento de Junín', nombreCorto: 'Sarmiento',
    color: '#2e7d32', colorSecundario: '#fff',
    colores: ['#2e7d32'],
    rivalActual: 'Rosario C',
    squad: []
  },
  huracan: {
    id: 445, nombre: 'Huracán', nombreCorto: 'Huracán',
    color: '#e53935', colorSecundario: '#fff',
    colores: ['#fff', '#e53935'],
    rivalActual: 'Tigre',
    squad: []
  },
  gimnasialp: {
    id: 434, nombre: 'Gimnasia y Esgrima LP', nombreCorto: 'Gimnasia LP',
    color: '#003087', colorSecundario: '#fff',
    colores: ['#003087', '#fff'],
    rivalActual: 'Belgrano',
    squad: []
  },
  banfield: {
    id: 449, nombre: 'Banfield', nombreCorto: 'Banfield',
    color: '#2e7d32', colorSecundario: '#fff',
    colores: ['#2e7d32', '#fff'],
    rivalActual: 'Ind. Rivadavia',
    squad: []
  },
  atleticotucuman: {
    id: 455, nombre: 'Atlético Tucumán', nombreCorto: 'Atl. Tucumán',
    color: '#003087', colorSecundario: '#fff',
    colores: ['#29b6f6', '#fff'],
    rivalActual: 'Banfield',
    squad: []
  },
  aldosivi: {
    id: 463, nombre: 'Aldosivi', nombreCorto: 'Aldosivi',
    color: '#006847', colorSecundario: '#f5c518',
    colores: ['#2e7d32', '#f5c518'],
    rivalActual: 'River',
    squad: []
  },
  estudiantesderiocuarto: {
    id: 2424, nombre: 'Estudiantes de Río Cuarto', nombreCorto: 'Est. Río Cuarto',
    color: '#e53935', colorSecundario: '#000',
    colores: ['#29b6f6', '#fff'],
    rivalActual: 'Rosario C',
    squad: []
  }
};

// Mapeo API-Sports ID → slug
const ESCUDO_MAP = {
  438:'velezsarsfield', 450:'estudiantes', 451:'bocajuniors', 442:'defensayjusticia',
  441:'union', 446:'lanus', 456:'talleres', 453:'independiente', 460:'sanlorenzo',
  1064:'clubatleticoplatense', 1066:'gimnasiamendoza', 1065:'centralcordobadesantiago',
  478:'instituto', 476:'deportivoriestra', 457:'newellsoldboys', 473:'independienterivadavia',
  435:'riverplate', 458:'argentinosjuniors', 440:'belgrano', 436:'racingclub',
  437:'rosariocentral', 452:'tigre', 2432:'barracascentral', 474:'sarmiento',
  445:'huracan', 434:'gimnasialp', 449:'banfield', 455:'atleticotucuman',
  463:'aldosivi', 2424:'estudiantesderiocuarto'
};

const NOMBRE_CORTO_T = {
  438:'Vélez', 450:'Estudiantes', 451:'Boca', 442:'Def. Justicia', 441:'Unión SF',
  446:'Lanús', 456:'Talleres', 453:'Independiente', 460:'San Lorenzo', 1064:'Platense',
  1066:'Gimnasia M', 1065:'Cen. Córdoba', 478:'Instituto', 476:'Riestra', 457:"Newell's",
  473:'Ind. Rivadavia', 435:'River', 458:'Argentinos', 440:'Belgrano', 436:'Racing',
  437:'Rosario C', 452:'Tigre', 2432:'Barracas C', 474:'Sarmiento', 445:'Huracán',
  434:'Gimnasia LP', 449:'Banfield', 455:'Atl. Tucumán', 463:'Aldosivi', 2424:'Est. Río Cuarto'
};

// URL amigable → slug (espejo de los rewrites de vercel.json). Lo usan club.html
// (/river, /boca/sudamericana) y puntuar.html (/puntuar/newells-velez).
var URL_ALIAS = {
  river: 'riverplate', boca: 'bocajuniors', racing: 'racingclub',
  independiente: 'independiente', sanlorenzo: 'sanlorenzo', huracan: 'huracan',
  velez: 'velezsarsfield', argentinos: 'argentinosjuniors',
  platense: 'clubatleticoplatense', tigre: 'tigre', lanus: 'lanus',
  banfield: 'banfield', union: 'union', sarmiento: 'sarmiento',
  belgrano: 'belgrano', instituto: 'instituto', talleres: 'talleres',
  newells: 'newellsoldboys', central: 'rosariocentral',
  centralcordoba: 'centralcordobadesantiago', estudiantes: 'estudiantes',
  gimnasia: 'gimnasialp', gimnasiamendoza: 'gimnasiamendoza',
  riestra: 'deportivoriestra', barracas: 'barracascentral',
  aldosivi: 'aldosivi', atleticotucuman: 'atleticotucuman',
  defensa: 'defensayjusticia', indrivadavia: 'independienterivadavia',
  erc: 'estudiantesderiocuarto',
};
// slug → alias (para armar URLs amigables desde el código)
var SLUG_ALIAS = Object.fromEntries(Object.entries(URL_ALIAS).map(([a, s]) => [s, a]));

// Ventana de puntajes: horas desde el kickoff durante las que se puede puntuar.
// Vive acá porque es el único archivo que cargan las tres páginas que la aplican:
// club.html (applyGating), fixture.html (puntuarAccion) y puntuar.html. Antes el
// número estaba escrito a mano en los tres y podían quedar desfasados.
// Extensión puntual de un partido: data/puntajes_abiertos.json.
var PUNTAJES_VENTANA_H = 48;
// Cierre anticipado: partidos (id de la ficha, "{local}-{visitante}" como en data/partidos) cuyos
// puntajes se cierran antes de que venza la ventana. Lo respetan club.html (applyGating y el menú
// del club), fixture.html, puntuar.html y el banner del inicio. Se puede sacar cuando la ventana
// ya venció. Caso: la final del Clausura 2026, cerrada el 14/12 a pedido de Fede.
var PUNTAJES_CERRADOS = ['rosariocentral-riverplate'];
function puntajesCerrados(id) { return !!id && PUNTAJES_CERRADOS.indexOf(id) >= 0; }

// Playoffs del torneo local. En liga.json las instancias siguen la numeración de las
// fechas (la fase regular tiene 16): 17 = octavos, 18 = cuartos, 19 = semis, 20 = final,
// y traen `fase` con el nombre (scripts/fetch_liga_fixtures.py). Así todo lo que ordena
// o agrupa por número de fecha sigue andando, y los textos salen de etiquetaFecha().
var FASES_PLAYOFF = { 17: 'Octavos de final', 18: 'Cuartos de final', 19: 'Semifinal', 20: 'Final' };
var FASES_PLAYOFF_CORTAS = { 17: 'Octavos', 18: 'Cuartos', 19: 'Semis', 20: 'Final' };
function etiquetaFecha(n, corta) {
  if (n == null || n === '') return '';
  if (FASES_PLAYOFF[n]) return corta ? FASES_PLAYOFF_CORTAS[n] : FASES_PLAYOFF[n];
  return corta ? 'F' + n : 'Fecha ' + n;
}

// Copas que sigue la app: clave de copas.json / ?copa= / sufijo de los fixtures por club.
// `re` reconoce la copa en el campo `competicion` de data/partidos ("Copa Argentina 2026").
// La Copa Argentina se sumó para la final 2026 (Boca-Platense, 2/12): los dos son argentinos.
// El Trofeo de Campeones (River-Belgrano, 19/12/2026, partido único) se sumó igual; en api-sports
// es la league 517 con season 2027 (`season`), y `art` es el artículo para los textos ("el Trofeo").
var COPAS_INFO = {
  libertadores:  { nombre: 'Copa Libertadores', corto: 'Libertadores',   league: 13,  cls: 'lib', re: /libertadores/i,   art: 'la' },
  sudamericana:  { nombre: 'Copa Sudamericana', corto: 'Sudamericana',   league: 11,  cls: 'sud', re: /sudamericana/i,   art: 'la' },
  copaargentina: { nombre: 'Copa Argentina',    corto: 'Copa Argentina', league: 130, cls: 'arg', re: /copa argentina/i, art: 'la' },
  trofeo:        { nombre: 'Trofeo de Campeones', corto: 'Trofeo de Campeones', league: 517, season: 2027, cls: 'tro', re: /trofeo de campeones/i, art: 'el' },
};
var COPAS_KEYS = Object.keys(COPAS_INFO);
// ¿La competición de una ficha (data/partidos) es una copa? (si no, es la liga)
function esCompCopa(comp) { return /libertadores|sudamericana|copa argentina|trofeo de campeones/i.test(comp || ''); }

// Copa terminada: la ronda de copas.json es la Final y todos sus partidos ya tienen
// ganador. Devuelve { final, campeon, subcampeon, gc, gs, pen } (campeon/subcampeon =
// {slug, name, logo} de copas.json; gc/gs = goles del campeón y del subcampeón) o null.
// La usan index.html (tarjeta de campeón en COPAS) y club.html (cierra formación y
// puntajes de esa copa). Con una final de ida y vuelta el ganador sale de la vuelta.
// Nombres de api-sports de rivales extranjeros que conviene mostrar en castellano.
var NOMBRES_COPA = { 'Atletico-MG': 'Atlético Mineiro', 'Sao Paulo': 'San Pablo', 'Atletico Nacional': 'Atlético Nacional' };
function nombreCopa(name) { return NOMBRES_COPA[name] || name || ''; }
function copaCampeon(copaObj) {
  if (!copaObj || !/^final$/i.test(copaObj.ronda || '')) return null;
  var finales = (copaObj.partidos || []).filter(function (p) { return /^final$/i.test(p.ronda || copaObj.ronda); })
    .sort(function (a, b) { return (a.utcTime || '').localeCompare(b.utcTime || ''); });
  if (!finales.length) return null;
  var f = finales[finales.length - 1];
  if (f.winner !== 'home' && f.winner !== 'away') return null;
  var c = f.winner === 'home' ? f.home : f.away, s = f.winner === 'home' ? f.away : f.home;
  var gc = f.winner === 'home' ? f.home_score : f.away_score, gs = f.winner === 'home' ? f.away_score : f.home_score;
  var pc = f.winner === 'home' ? f.home_pen : f.away_pen, ps = f.winner === 'home' ? f.away_pen : f.home_pen;
  return { final: f, campeon: c, subcampeon: s, gc: gc, gs: gs, pen: (pc != null && ps != null) ? [pc, ps] : null };
}

// Apellido para mostrar en chips, canchas y listas ("Matías Giménez Rojas" → "Giménez Rojas",
// "Juan Manuel Elordi" → "Elordi", "Ángel Di María" → "Di María"). Con tres palabras o más:
// las partículas (di, de, del, van…) van con el apellido; si la anteúltima es un nombre de
// pila conocido, el apellido es la última; si no, se toma como apellido compuesto. Revisado
// el 2026-12-11 contra los 30 planteles: los 50 nombres de 3+ palabras salen bien. Si aparece
// un nombre de pila nuevo que se confunde con apellido, se suma a APELLIDO_PILA.
var APELLIDO_PILA = new Set(('agustin alan alejandro alexis andres angel antonio ariel augusto bautista '
  + 'benjamin braian brian bruno carlos cesar cristian daniel dario david diego eduardo emanuel '
  + 'emiliano emilio enzo ezequiel fabian facundo federico felipe fernando francisco franco gabriel '
  + 'geronimo gonzalo gaston guillermo gustavo hernan horacio hugo ignacio ivan javier jeremias '
  + 'joaquin jorge jose juan julian julio kevin lautaro leandro leonardo lucas luciano luis manuel '
  + 'marcelo marcos mariano mario martin mateo matias mauricio mauro maximiliano miguel nahuel '
  + 'nazareno nicolas octavio omar oscar pablo patricio pedro rafael ramiro raul ricardo roberto '
  + 'rodrigo rodolfo ruben salvador santiago sebastian sergio silvio simon thiago tobias tomas '
  + 'valentin victor walter maria jesus cruz').split(' '));
var APELLIDO_PART = new Set(['di', 'de', 'del', 'da', 'dal', 'la', 'le', 'los', 'san', 'santa',
                       'van', 'von', 'der', 'den', 'ter', 'mac', 'mc', 'do', 'dos']);
function _apSinTilde(x) { return String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }

function apellidoDe(name) {
  var t = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (t.length <= 1) return t[0] || '';
  if (t.length === 2) return t[1];
  // Las partículas se arrastran hacia atrás ("Thiago De Martini" → De Martini).
  var i = t.length - 1;
  while (i > 1 && APELLIDO_PART.has(_apSinTilde(t[i - 1]))) i--;
  if (i < t.length - 1) return t.slice(i).join(' ');
  return APELLIDO_PILA.has(_apSinTilde(t[t.length - 2])) ? t[t.length - 1] : t.slice(-2).join(' ');
}

// El torneo 2026 y sus resultados siguen usando CLUBES_CONFIG.
const ASCENDIDOS_2027 = {
  godoycruz: { nombre: 'Godoy Cruz', nombreCorto: 'Godoy Cruz', id: 439, color: '#154ba6', colorSecundario: '#fff', colores: ['#154ba6', '#fff'], rivalActual: 'Por definir', squad: [] },
  deportivomadryn: { nombre: 'Deportivo Madryn', nombreCorto: 'Dep. Madryn', id: 1929, color: '#e4aa16', colorSecundario: '#171717', colores: ['#171717', '#e4aa16'], rivalActual: 'Por definir', squad: [] }
};
const CLUBES_2027 = { ...CLUBES_CONFIG, ...ASCENDIDOS_2027 };
delete CLUBES_2027.aldosivi;
delete CLUBES_2027.estudiantesderiocuarto;
