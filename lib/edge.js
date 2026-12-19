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
    // Las redirecciones se siguen solo dentro del mismo sitio (FotMob mandó /teams/{id}/fixtures a
    // /teams/{id}/fixtures/{nombre} con un 308 y el bloqueo total dejó sin formaciones la ficha en vivo,
    // 19/12). Fuera del origen pedido se corta, igual que antes.
    const origin = new URL(url).origin;
    let actual = url;
    for (let saltos = 0; saltos <= 3; saltos++) {
      const response = await fetch(actual, { headers, signal: controller.signal, redirect: 'manual' });
      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get('location');
        if (!location) throw new Error('Proveedor no disponible');
        const siguiente = new URL(location, actual);
        if (siguiente.origin !== origin) throw new Error('Redirección no permitida');
        actual = siguiente.href;
        continue;
      }
      if (response.type === 'opaqueredirect' || response.status === 0) {
        // Runtime que no deja leer la redirección: se sigue y se valida el destino final.
        const final = await fetch(actual, { headers, signal: controller.signal, redirect: 'follow' });
        if (new URL(final.url || actual).origin !== origin) throw new Error('Redirección no permitida');
        if (!final.ok) throw new Error('Proveedor no disponible');
        return await final.text();
      }
      if (!response.ok) throw new Error('Proveedor no disponible');
      return await response.text();
    }
    throw new Error('Demasiadas redirecciones');
  } finally {
    clearTimeout(timer);
  }
}
