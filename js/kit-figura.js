// Figura de camiseta + pantalón + medias (estilo de los kits de Wikipedia), en SVG.
// La usa Futbolero (campanas.html) para dibujar a cada jugador en la cancha con la
// ropa de ESE partido. Los colores salen de data/campanas/kits.json.
//
// kit = {
//   camiseta: "#hex",                 color base del torso
//   dibujo:   { tipo, ... },          opcional (ver abajo)
//   mangas:   "#hex",                 default = camiseta
//   puños:    "#hex",                 opcional, ribete de la manga
//   cuello:   "#hex",                 default = mangas
//   short:    "#hex",
//   medias:   "#hex",
//   mediasDetalle: "#hex",            opcional, franja arriba de la media
//   numero:   "#hex"                  default = blanco o negro según el fondo
// }
// dibujo.tipo:
//   franja   { color, desde?, hasta? }      franja horizontal en el pecho (Boca)
//   aros     { colores:[...], n? }          bandas horizontales (Flamengo)
//   bastones { colores:[...], n? } o { franjas:[[color, peso], ...], repetir? }
//   banda    { color }                      banda diagonal ↘ (arriba-izq → abajo-der)
//   bandaR   { color }                      banda diagonal ↙ (River)
//   mitades  { color }                      mitad derecha (vista de frente) en `color`
//   franjaV  { color }                      franja vertical central
//   v        { color }                      V en el pecho (Vélez)
(function (root) {
  'use strict';
  var uid = 0;
  var TORSO = { x1: 13, x2: 47, y1: 3, y2: 46 };
  var SHIRT = 'M20,3 L9,7 L1,19 L8,25 L13,20 L13,46 L47,46 L47,20 L52,25 L59,19 L51,7 L40,3 Q30,10 20,3 Z';
  var SLEEVE_L = 'M20,3 L9,7 L1,19 L8,25 L13,20 L13,9 Z';
  var SLEEVE_R = 'M40,3 L51,7 L59,19 L52,25 L47,20 L47,9 Z';

  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function color(v, fallback) { return /^#[0-9a-fA-F]{3,8}$/.test(v || '') ? v : fallback; }
  function luz(hex) {
    var h = String(hex || '').replace('#', '');
    if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join('');
    var n = parseInt(h.slice(0, 6), 16);
    if (!isFinite(n)) return 0;
    var r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  }

  function dibujo(d, base) {
    if (!d || !d.tipo) return '';
    var t = TORSO, w = t.x2 - t.x1, h = t.y2 - t.y1, out = '', i;
    if (d.tipo === 'franja') {
      var y1 = d.desde != null ? d.desde : 15, y2 = d.hasta != null ? d.hasta : 25;
      // La franja cruza también las mangas, como en la camiseta de Boca.
      return '<rect x="0" y="' + y1 + '" width="60" height="' + (y2 - y1) + '" fill="' + color(d.color, base) + '"/>';
    }
    if (d.tipo === 'aros') {
      var cs = d.colores || [base, d.color], n = d.n || 8, hh = (h + 2) / n;
      for (i = 0; i < n; i++) out += '<rect x="0" y="' + (t.y1 - 1 + i * hh).toFixed(2) + '" width="60" height="' + (hh + 0.3).toFixed(2) + '" fill="' + color(cs[i % cs.length], base) + '"/>';
      return out;
    }
    if (d.tipo === 'bastones') {
      var fr = d.franjas || (function () {
        var c = d.colores || [base, d.color], k = d.n || 7, arr = [];
        for (var j = 0; j < k; j++) arr.push([c[j % c.length], 1]);
        return arr;
      })();
      var rep = d.franjas ? (d.repetir || 2) : 1, seq = [];
      for (i = 0; i < rep; i++) seq = seq.concat(fr);
      if (d.franjas) seq.push(fr[0]);
      var total = seq.reduce(function (s, f) { return s + (f[1] || 1); }, 0), x = t.x1;
      seq.forEach(function (f) {
        var ww = w * (f[1] || 1) / total;
        out += '<rect x="' + x.toFixed(2) + '" y="0" width="' + (ww + 0.25).toFixed(2) + '" height="50" fill="' + color(f[0], base) + '"/>';
        x += ww;
      });
      return out;
    }
    if (d.tipo === 'banda') return '<polygon points="8,0 22,0 54,50 40,50" fill="' + color(d.color, base) + '"/>';
    if (d.tipo === 'bandaR') return '<polygon points="38,0 52,0 20,50 6,50" fill="' + color(d.color, base) + '"/>';
    if (d.tipo === 'mitades') return '<rect x="30" y="0" width="30" height="50" fill="' + color(d.color, base) + '"/>';
    if (d.tipo === 'franjaV') return '<rect x="24" y="0" width="12" height="50" fill="' + color(d.color, base) + '"/>';
    if (d.tipo === 'v') return '<polygon points="13,7 21,4 30,20 39,4 47,7 30,30" fill="' + color(d.color, base) + '"/>';
    return '';
  }

  // Devuelve el <svg> de la figura. opts: { numero, ancho, titulo, apagado }
  function kitFiguraSVG(kit, opts) {
    kit = kit || {};
    opts = opts || {};
    var id = 'kf' + (++uid);
    var base = color(kit.camiseta, '#8a93a6');
    var mangas = color(kit.mangas, base);
    var cuello = color(kit.cuello, mangas);
    var shortC = color(kit.short, '#20242e');
    var medias = color(kit.medias, shortC);
    var numC = color(kit.numero, luz(base) > 0.62 ? '#111111' : '#ffffff');
    var borde = 'rgba(0,0,0,.55)';
    var num = opts.numero == null || opts.numero === '' ? '' : String(opts.numero);
    var fs = num.length > 2 ? 10 : 14;
    var ancho = opts.ancho || 44;
    var svg = '<svg class="kit-figura" viewBox="0 0 60 82" width="' + ancho + '" height="' + Math.round(ancho * 82 / 60) + '" role="img" aria-hidden="' + (opts.titulo ? 'false' : 'true') + '"' + (opts.titulo ? ' aria-label="' + esc(opts.titulo) + '"' : '') + '>' +
      '<defs><clipPath id="' + id + '"><path d="' + SHIRT + '"/></clipPath></defs>' +
      // medias
      '<rect x="15" y="62" width="10" height="18" rx="2" fill="' + medias + '" stroke="' + borde + '" stroke-width="1"/>' +
      '<rect x="35" y="62" width="10" height="18" rx="2" fill="' + medias + '" stroke="' + borde + '" stroke-width="1"/>' +
      (kit.mediasDetalle ? '<rect x="15.5" y="63" width="9" height="3" fill="' + color(kit.mediasDetalle, medias) + '"/><rect x="35.5" y="63" width="9" height="3" fill="' + color(kit.mediasDetalle, medias) + '"/>' : '') +
      // pantalón
      '<path d="M13,46 L47,46 L49,61 L32,61 L30,55 L28,61 L11,61 Z" fill="' + shortC + '" stroke="' + borde + '" stroke-width="1" stroke-linejoin="round"/>' +
      // camiseta
      '<g clip-path="url(#' + id + ')"><rect x="0" y="0" width="60" height="50" fill="' + base + '"/>' +
      dibujo(kit.dibujo, base) +
      // Mangas de otro color (Santa Fe): van encima del dibujo del torso.
      (mangas !== base ? '<path d="' + SLEEVE_L + '" fill="' + mangas + '"/><path d="' + SLEEVE_R + '" fill="' + mangas + '"/>' : '') +
      (kit['puños'] ? '<polygon points="0,18 9,26 10,23 1,15" fill="' + color(kit['puños'], mangas) + '"/><polygon points="60,18 51,26 50,23 59,15" fill="' + color(kit['puños'], mangas) + '"/>' : '') +
      '</g>' +
      '<path d="M20,3 Q30,10 40,3" fill="none" stroke="' + cuello + '" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="' + SHIRT + '" fill="none" stroke="' + borde + '" stroke-width="1.2" stroke-linejoin="round"/>' +
      (num ? '<text x="30" y="' + (fs > 12 ? 39 : 38) + '" text-anchor="middle" font-family="Barlow Condensed, Arial Narrow, sans-serif" font-weight="700" font-size="' + fs + '" fill="' + numC + '" stroke="' + (luz(numC) > 0.5 ? 'rgba(0,0,0,.65)' : 'rgba(255,255,255,.55)') + '" stroke-width="1.4" paint-order="stroke">' + esc(num) + '</text>' : '') +
      '</svg>';
    return svg;
  }

  var api = { kitFiguraSVG: kitFiguraSVG };
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.kitFiguraSVG = kitFiguraSVG;
})(typeof window !== 'undefined' ? window : null);
