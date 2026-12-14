import { checkRequest } from '../lib/edge.js';

export const config = { runtime: 'edge' };
const headers = {
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, noarchive, nosnippet',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  Vary: 'Accept',
};
const linea = dato => typeof dato === 'string' && !!dato.trim() && !/[\u0000-\u001f\u007f]/.test(dato);
const aviso = (texto, status) => new Response(texto, { status, headers });

// El aviso es público una vez aprobado. Nunca incrustar datos reales en el código o el preview.
export default function contacto(req) {
  const rechazo = checkRequest(req);
  if (rechazo) return rechazo;
  const url = new URL(req.url);
  const titular = url.search === '?responsable=1';
  if (process.env.VERCEL_ENV !== 'production' || url.origin !== 'https://www.tribunapp.com.ar') {
    return aviso('Datos de contacto omitidos en la vista previa.', 404);
  }
  if (url.search && !titular) return aviso('Consulta no válida.', 400);

  let datos;
  try { datos = JSON.parse(process.env.TRIBUNAPP_CONTACTO); } catch { datos = null; }
  const { nombre, domicilio, correo } = datos || {};
  if (![nombre, domicilio, correo].every(linea) || !/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(correo)) {
    return aviso('Contacto temporalmente no disponible.', 503);
  }
  if (req.headers.get('accept') === 'application/json') {
    return Response.json(titular ? { nombre, domicilio, correo } : { correo }, { headers });
  }
  // Acceso directo desde el enlace de la página, también sin JavaScript.
  const texto = titular
    ? ['TribunApp', 'Responsable del tratamiento de datos personales', nombre, 'Domicilio', domicilio, 'Contacto', correo]
    : ['Contacto de TribunApp', correo];
  return new Response(texto.join('\n'), { headers: { ...headers, 'Content-Type': 'text/plain; charset=utf-8' } });
}
