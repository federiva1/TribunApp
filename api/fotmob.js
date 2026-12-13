export const config = { runtime: 'edge' };

// Fallback de alineaciones EN VIVO: cuando api-sports no publica los lineups de un
// partido (pasa con algunos partidos de LPF — devolvió response:[] con el partido en
// juego), el frontend pide acá y este endpoint las saca de FotMob. FotMob hace SSR:
// el lineup viene embebido en <script id="__NEXT_DATA__"> del HTML del partido, y el
// navegador no puede pedirlo directo por CORS — por eso el passthrough.
// GET /api/fotmob?home={slug}&away={slug}&date=YYYY-MM-DD
// → { lineup: { [slug]: { formacion, titulares: [{nombre, num, portero, pos:{x,y}}] } } }
// pos = % sobre la cancha apaisada con el arquero a la izquierda (misma convención
// que data/partidos — horizontalLayout de FotMob × 100, sin transformar).

// slug → fotmob team id. Fuente de verdad: scripts/clubes_map.py (mantener a mano).
const FOTMOB_IDS = {
  __proto__: null,
  argentinosjuniors: 10086, velezsarsfield: 10079, estudiantes: 10094,
  bocajuniors: 10077, defensayjusticia: 161730, union: 10096, lanus: 10082,
  talleres: 10101, independiente: 10078, sanlorenzo: 10083,
  clubatleticoplatense: 10089, gimnasiamendoza: 568727,
  centralcordobadesantiago: 213596, instituto: 10090, deportivoriestra: 298629,
  newellsoldboys: 10201, independienterivadavia: 161729, riverplate: 10076,
  belgrano: 10092, racingclub: 10080, rosariocentral: 10084, tigre: 89396,
  barracascentral: 213534, sarmiento: 202757, huracan: 10081, gimnasialp: 10103,
  banfield: 10087, atleticotucuman: 161727, aldosivi: 161728,
  estudiantesderiocuarto: 213591,
};

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
  '(KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

import { checkRequest, matches, problem } from '../lib/edge.js';

function json(body, status, cache) {
  return new Response(JSON.stringify(body), {
    status: status || 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': cache || 'public, max-age=60' },
  });
}

async function nextData(url) {
  if (new URL(url).origin !== 'https://www.fotmob.com') return null;
  const res = await fetch(url, {
    redirect: 'error', signal: AbortSignal.timeout(6000),
    headers: { 'User-Agent': UA, 'Accept': 'text/html,application/xhtml+xml', 'Accept-Language': 'es-AR,es;q=0.9,en;q=0.8' },
  });
  if (!res.ok) throw new Error('FotMob');
  const html = await res.text();
  const i = html.indexOf('id="__NEXT_DATA__"');
  if (i < 0) return null;
  const j = html.indexOf('>', i), k = html.indexOf('</script>', j);
  if (j < 0 || k < 0) return null;
  try { return JSON.parse(html.slice(j + 1, k)); } catch (e) { return null; }
}

// Página de fixtures del equipo → pageUrl del partido de esa fecha (UTC).
async function resolveMatchUrl(fotmobId, date) {
  const d = await nextData('https://www.fotmob.com/teams/' + fotmobId + '/fixtures');
  if (!d) return null;
  let fx;
  try { fx = d.props.pageProps.fallback['team-' + fotmobId].fixtures; } catch (e) { return null; }
  const fixtures = (fx && !Array.isArray(fx)) ? ((fx.allFixtures || {}).fixtures || fx) : fx;
  if (!Array.isArray(fixtures)) return null;
  for (const m of fixtures) {
    const utc = String(((m.status || {}).utcTime) || m.utcTime || '');
    if (utc.indexOf(date) >= 0 && m.pageUrl) return 'https://www.fotmob.com' + m.pageUrl;
  }
  return null;
}

// Réplica JS de team_stats_from_nd (scripts/scrape_fotmob_mundial.py): top_stats
// del schema data/partidos desde las stats de equipo del partido (Periods → All).
const FOTMOB_TOP_STATS = [
  ['BallPossesion', 'Posesion', 'posesion'],
  ['expected_goals', 'xG', 'numero'],
  ['total_shots', 'Tiros totales', 'numero'],
  ['ShotsOnTarget', 'Tiros al arco', 'numero'],
  ['touches_opp_box', 'Toques en area rival', 'numero'],
  ['corners', 'Corners', 'numero'],
  ['fouls', 'Faltas', 'numero'],
  ['yellow_cards', 'Tarjetas amarillas', 'numero'],
  ['red_cards', 'Tarjetas rojas', 'numero'],
];

function topStatsDe(content, homeEsLocal) {
  const per = (((content.stats || {}).Periods || {}).All) || {};
  const flat = {};
  for (const grupo of per.stats || []) {
    for (const s of grupo.stats || []) {
      if (s.key && !(s.key in flat) && Array.isArray(s.stats) && s.stats.length === 2) flat[s.key] = s.stats;
    }
  }
  if (!Object.keys(flat).length) return null;
  const iLoc = homeEsLocal ? 0 : 1, iVis = homeEsLocal ? 1 : 0;
  const num = (x) => {
    if (x == null || x === '') return null;
    const f = parseFloat(String(x));
    return isNaN(f) ? null : (String(x).indexOf('.') >= 0 ? Math.round(f * 100) / 100 : f);
  };
  const out = [];
  for (const [key, label, tipo] of FOTMOB_TOP_STATS) {
    if (!(key in flat)) continue;
    const l = num(flat[key][iLoc]), v = num(flat[key][iVis]);
    if (l == null && v == null) continue;
    out.push({ label, local: l, visitante: v, tipo, local_val: l, visitante_val: v });
  }
  const ap = flat.accurate_passes;   // formato "229 (71%)"
  if (ap) {
    const parse = (s) => { const m = /^\s*(\d+)\s*\((\d+)%\)/.exec(String(s)); return m ? [+m[1], +m[2]] : [null, null]; };
    const [ln, lp] = parse(ap[iLoc]), [vn, vp] = parse(ap[iVis]);
    if (ln != null && vn != null) {
      out.push({ label: 'Pases precisos', local: ln + ' (' + lp + '%)', visitante: vn + ' (' + vp + '%)',
                 tipo: 'texto', local_val: lp, visitante_val: vp });
    }
  }
  return out.length ? out : null;
}

function equipoDe(team) {
  const starters = team.starters || [];
  if (starters.length < 7) return null;
  const titulares = [];
  let minX = null;
  for (const p of starters) {
    const h = p.horizontalLayout || {};
    const pos = (h.x != null && h.y != null)
      ? { x: Math.round(h.x * 1000) / 10, y: Math.round(h.y * 1000) / 10 } : null;
    if (pos && (minX === null || pos.x < minX)) minX = pos.x;
    titulares.push({
      nombre: p.name || '', num: String(p.shirtNumber || ''), pos: pos, portero: false,
    });
  }
  // El arquero es el de menor x (cancha apaisada, arquero a la izquierda).
  for (const t of titulares) if (t.pos && t.pos.x === minX) { t.portero = true; break; }
  return { formacion: team.formation || '', titulares: titulares };
}

export default async function handler(req) {
  const denied = checkRequest(req);
  if (denied) return denied;
  try { return await fixture(req); }
  catch { return problem(502, 'No se pudo consultar el partido'); }
}

async function fixture(req) {
  const url = new URL(req.url);
  const home = (url.searchParams.get('home') || '').toLowerCase();
  const away = (url.searchParams.get('away') || '').toLowerCase();
  const date = url.searchParams.get('date') || '';
  const slug = /^[a-z0-9_-]{0,64}$/i;
  if (!matches(url.searchParams, { home: slug, away: slug, date: /^2026-\d{2}-\d{2}$/ }) ||
      home === away || !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0,10) !== date) {
    return problem(400, 'Consulta no permitida');
  }
  if (!FOTMOB_IDS[home] && !FOTMOB_IDS[away]) return json({ error: 'club desconocido' }, 400, 'no-store');

  // Se resuelve por el fixture de cualquiera de los dos clubes que esté en el mapa
  // (en copa el rival extranjero no está).
  const baseId = FOTMOB_IDS[home] || FOTMOB_IDS[away];
  const matchUrl = await resolveMatchUrl(baseId, date);
  if (!matchUrl) return json({ lineup: null, motivo: 'partido no encontrado' }, 200, 'public, max-age=60');

  const nd = await nextData(matchUrl);
  let content;
  try { content = nd.props.pageProps.content || {}; } catch (e) { content = {}; }
  const lu = content.lineup;

  // Stats de equipo, orientadas para que `local` = el slug del param `home`.
  let generalHomeId = null;
  try { generalHomeId = nd.props.pageProps.general.homeTeam.id; } catch (e) {}
  const homeEsLocal = FOTMOB_IDS[home]
    ? generalHomeId === FOTMOB_IDS[home]
    : generalHomeId !== FOTMOB_IDS[away];
  let topStats = null;
  try { topStats = topStatsDe(content, homeEsLocal); } catch (e) {}

  if (!lu) return json({ lineup: null, top_stats: topStats, motivo: 'sin lineup todavía' }, 200, 'public, max-age=60');

  // Lado FotMob → slug nuestro, matcheando por team id (sin confiar en que el
  // "home" de FotMob coincida con el de api-sports).
  const out = Object.create(null);
  for (const side of ['homeTeam', 'awayTeam']) {
    const t = lu[side] || {};
    let slug = null;
    if (FOTMOB_IDS[home] === t.id) slug = home;
    else if (FOTMOB_IDS[away] === t.id) slug = away;
    else slug = (FOTMOB_IDS[home] ? away : home);   // el que no está en el mapa
    const eq = t.starters ? equipoDe(t) : null;
    if (slug && eq) out[slug] = eq;
  }
  if (!Object.keys(out).length) return json({ lineup: null, top_stats: topStats, motivo: 'sin titulares' }, 200, 'public, max-age=60');
  // Las stats cambian durante el partido → cache corta aunque el lineup ya esté.
  return json({ lineup: out, top_stats: topStats }, 200, 'public, max-age=60');
}
