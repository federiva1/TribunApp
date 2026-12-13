// Sólo para funciones de Vercel. No registrar IP, parámetros ni respuestas del proveedor.
export function problem(status, message, headers = {}) {
  return Response.json({ error: message }, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}

// Límite por instancia para amortiguar ráfagas. La cuota global corresponde al firewall.
const hits = new Map();
let minute = 0;
export function checkRequest(req) {
  if (req.method !== 'GET') return problem(405, 'Método no permitido', { Allow: 'GET' });
  if (req.url.length > 512) return problem(414, 'Consulta demasiado larga');
  const target = new URL(req.url);
  const source = req.headers.get('origin') || req.headers.get('referer');
  const site = req.headers.get('sec-fetch-site');
  if (site && site !== 'same-origin' && site !== 'none') return problem(403, 'Origen no permitido');
  if (source) {
    try {
      if (new URL(source).origin !== target.origin) return problem(403, 'Origen no permitido');
    } catch { return problem(403, 'Origen no permitido'); }
  }
  const ip = req.headers.get('x-vercel-forwarded-for');
  if (ip) {
    const now = Math.floor(Date.now() / 60000);
    if (minute !== now) { hits.clear(); minute = now; }
    const n = hits.get(ip) || 0;
    if (n >= 120) return problem(429, 'Reintentá en un minuto', { 'Retry-After': '60' });
    if (n || hits.size < 4096) hits.set(ip, n + 1);
  }
}

export function matches(params, spec) {
  return Array.from(params.keys()).length === Object.keys(spec).length &&
    Object.entries(spec).every(([k, re]) => params.has(k) && re.test(params.get(k)));
}

// Compatible con Edge aunque falte AbortSignal.timeout. El plazo incluye descargar el cuerpo.
export async function providerText(url, headers, ms) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const response = await fetch(url, { headers, signal: controller.signal, redirect: 'error' });
    if (!response.ok) throw new Error('Proveedor no disponible');
    return await response.text();
  } finally {
    clearTimeout(timer);
  }
}
