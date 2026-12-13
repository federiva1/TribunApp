export const config = { runtime: 'edge' };

// La API key vive solo en la env var API_SPORTS_KEY de Vercel — nunca en el repo.

import { checkRequest, matches, problem } from '../lib/edge.js';

const UPSTREAM = 'https://v3.football.api-sports.io';
const id = /^[1-9]\d{0,8}$/;
const season = /^2026$/;

function allowed(path, params) {
  switch (path) {
    case '/fixtures':
      return matches(params, { live: /^all$/ }) || matches(params, { id }) ||
        matches(params, { team: id, season, league: /^(128|13|11|130)$/ });
    case '/fixtures/lineups':
    case '/fixtures/events':
    case '/fixtures/players':
    case '/fixtures/statistics':
      return matches(params, { fixture: id });
    case '/standings':
      return matches(params, { league: /^128$/, season });
    default: return false;
  }
}

export default async function handler(req) {
  const denied = checkRequest(req);
  if (denied) return denied;
  const url = new URL(req.url);
  // Vercel puede conservar la ruta original y agregar la captura del rewrite
  // como parámetro path. Esa captura no forma parte de los filtros de API-Sports.
  const route = url.pathname.slice('/api/apisports'.length).replace(/^\/+/, '');
  const captured = url.searchParams.getAll('path').join('/').replace(/^\/+/, '');
  url.searchParams.delete('path');
  if (route && captured && route !== captured) return problem(400, 'Ruta inconsistente');
  const normPath = '/' + (route || captured);
  if (!allowed(normPath, url.searchParams)) return problem(400, 'Consulta no permitida');
  const key = process.env.API_SPORTS_KEY;
  if (!key) return problem(503, 'Servicio no disponible');
  const seg = normPath.split('/')[1];

  // Datos en vivo (marcador/estado de un partido en curso): nunca cachear, o el CDN
  // sirve una respuesta vieja (ej. live=all de hace rato, sin el partido de hoy).
  // El resto (standings, teams, players, listados de fixtures) sí puede cachear 60s.
  // Detalle de UN partido (lineups/events/statistics?fixture=): cambia poco en
  // 30 s y lo piden todos los que miran la ficha en vivo (cada 60 s por usuario),
  // así que se comparte 30 s en el CDN y no en el navegador (max-age=0).
  const isFixtureDetail = seg === 'fixtures' && url.searchParams.has('fixture');
  const isLive = seg === 'fixtures' &&
    (url.searchParams.has('live') || url.searchParams.has('id'));
  const cacheControl = isLive ? 'no-store'
    : isFixtureDetail ? 'public, max-age=0, s-maxage=30'
    : 'public, max-age=60';

  const qs = url.searchParams.toString();
  const upstream = UPSTREAM + normPath + (qs ? '?' + qs : '');

  try {
    const res = await fetch(upstream, {
      headers: { 'x-apisports-key': key }, signal: AbortSignal.timeout(8000), redirect: 'error'
    });
    if (!res.ok) return problem(502, 'Proveedor no disponible');
    return Response.json(await res.json(), { headers: { 'Cache-Control': cacheControl } });
  } catch {
    return problem(502, 'No se pudo consultar el partido');
  }
}
