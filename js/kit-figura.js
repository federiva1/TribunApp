// Figura de un jugador de frente (camiseta + pantalón + medias) en SVG, para Futbolero
// (campanas.html). Dibuja la ropa de ESE partido con los datos de data/campanas/kits.json.
// El número NO va en la camiseta: la UI lo muestra debajo, junto al nombre.
//
// kit = {
//   camiseta: "#hex",              color base del torso
//   corte:    "raglan" | "normal", costura de la manga (default normal)
//   dibujo:   { tipo, ... },       opcional (ver abajo)
//   laterales:"#hex",              paneles a los costados del torso, debajo de la axila
//   costados: ["#hex", ...],       líneas finas a los costados del torso, de la axila al ruedo (Adidas)
//   costura:  "#hex",              vivo sobre la costura de la manga (con corte raglan, del cuello a la axila: Belgrano 2013)
//   ruedo:    "#hex",              borde de abajo de la camiseta (Belgrano 2013)
//   mangas:   "#hex",              default = camiseta
//   mangasLisas: true,             mangas lisas (del color de `mangas`) aunque sean del color de la camiseta: el dibujo
//                                  queda solo en el torso (Central 2007, bastones adelante y mangas azules)
//   tiras:    { color, n?: 3, grosor?: 0.8, hasta?: "manga"|"hombro"|"cuello" }  tiras de Adidas por el borde de arriba
//            de la manga, del puño al hombro; con "hombro" siguen por el hombro hasta el cuello (Argentina
//            2022) y con "cuello" además bajan por el cuello en V (Argentina suplente 1990). Con tiras la
//            manga va lisa, del color de `mangas`. Con n: 1 y más `grosor`, una franja a lo largo de la manga, del
//            hombro al puño (Central 2023: mangas amarillas con una franja azul).
//   parche:   { color, desde?, hasta? }  bloque arriba de la manga, cerca del puño (0..1 desde el hombro)
//   puños:    "#hex" | { color, ribetes:["#hex", ...], paso?, grosor? }  ribetes paralelos al borde de la
//            manga (paso y grosor en fracción del largo de la manga; default 0.05 y 0.025)
//   cuello:   "#hex" | { tipo: "redondo"|"v"|"cruzado"|"polo"|"solapa"|"boton"|"mao", color, ribetes:["#hex", ...], ancho?,
//            triangulo?: "#hex", frente?: "#hex" }  "solapa" = en V con solapas y sin botones (River 2022-23); `triangulo` =
//            triangulito en el fondo de la V (Central 2022 amarillo, 2023 blanco); `frente` = con "redondo", el cuello más
//            hondo y una pieza de ese color adentro (Belgrano 2013: blanca debajo del cuello negro);
//            `prolijo: true` = cuello recortado, con el lado de atrás a la vista y sin contorno encima (campañas de Racing).
//            Con él valen también `hondo` (hasta dónde baja), `suave` (V de lados curvos), `cruce` (un lado de la V monta
//            sobre el otro), `ribetesEn` (0 = borde de adentro, 1 = de afuera), `grosor`, `interior`, `tapeta` y `botones`
//   tirantes: { color, ancho?, x?, marcas? }  franjas desde los hombros (Belgrano 2001) · flecha: { color, borde, y? } · costuraAncho: grosor de `costura`
//   escudo:   { fondo, borde, banda?, estrellas?, lugar?: "centro"|"izquierda", y? }  escudo genérico (forma y colores); `y` lo baja
//            (Racing 2001: debajo de las letras «RACING»)  o  { img: "escudos/x.png", ancho?, lugar?, x?, y? }  el escudo del club
//   tajos:    "#hex",              cuña corta a cada costado, a la altura de la cintura (Racing 2014)
//   marca:    { tipo: "nike"|"adidas"|"kappa"|"lotto"|"puma"|"topper"|"texto", color, texto?, x?, y?, fondo?, mangas?, colorMangas?,
//            mangasFondo?, pecho?, tam? }
//            el logo del fabricante en el pecho derecho del jugador (enfrente del escudo); `mangas` lo repite en los
//            hombros, con `colorMangas` si ahí va de otro color; `fondo` le pone un recuadro (camisetas a rayas finas);
//            `mangasFondo` = el logo de la manga va más abajo y en un cuadrado (Lotto 2014); `pecho: false` = solo en las mangas;
//            `tam` = escala del logo del pecho (default 1)
//   piezas:   [{ d, color?, borde?, grosor?, trama?, espejo? }]  paneles libres copiados de una foto: `d` es un path en
//            las coordenadas del dibujo (viewBox 0 0 64 84), recortado por la camiseta; sin `color` es solo un vivo
//            (`borde`); `trama` le pone puntitos (malla); `espejo` lo repite del otro lado (Racing 2001)
//   insignia: { color, borde?, lados?: "ambas", forma?: "buho"|"flecha" }  parche en la manga izquierda del jugador (o en
//            las dos): un cuadrado o, con `forma`, los del Banco Hipotecario de Racing 2014 (el búho y el rojo con la flecha)
//   textos:   [{ t, color, y, tam?, x?, ancho?, fondo?, borde?, forma?: "ovalo"|"rect", estilo?: "italic",
//             gordo?, espaciado?, giro?, contorno? }]  `gordo` = letra bien pesada, `espaciado` separa las letras en vez de
//             estirarlas, `giro` en grados (logos en los hombros), `contorno` = color del filete de las letras, `letra: "serif"` = con remates (Quilmes 2014)  letras sobre el pecho (Racing 2001:
//            «RACING» y el óvalo del auspiciante). `y` en unidades del dibujo (cuello ≈ 6, ruedo ≈ 49).
//   short:    "#hex",  shortRibete: "#hex"  (franja al costado),  shortTiras: n  (n tiras finas en vez de
//            la franja),  shortRuedo: "#hex"  (borde de abajo)
//   medias:   "#hex",  mediasDetalle: "#hex" (banda arriba)  o  mediasFranjas: { color | colores, n?, desde?, alto?, paso? },
//            mediasAbajo: "#hex" | { color, desde? }  la parte de abajo de la media de otro color (River 2016: blancas
//            con el pie rojo); `desde` en unidades desde el borde de arriba de la media (alto total 18.4, default 10.5)
//   mediasPanel: "#hex"             paño de otro color en el frente de la media (Boca 2014-15 ante Racing: blancas con el panel azul)
// }
// dibujo.tipo (las alturas, en % del torso: 0 = cuello, 100 = ruedo):
//   franja   { color, desde?, hasta?, ribete?, cruzaMangas? }  franja horizontal en el pecho (Boca)
//   aros     { colores:[...], n? }          bandas horizontales (Flamengo)
//   bastones { colores:[...], n? } o { franjas:[[color, peso], ...], repetir? }
//   banda    { color, ancho?, pendiente?, centro? }  banda diagonal ↘ (vista de frente)
//   bandaR   { color, ancho?, pendiente?, centro? }  banda diagonal ↙ (River: del hombro izquierdo
//            del jugador a la cadera derecha, así en las plantillas de Wikipedia)
//   mitades  { color }                      mitad derecha (vista de frente) en `color`
//   franjaV  { color }                      franja vertical central
//   v        { color }                      V en el pecho (Vélez)
//   zigzag   { color, paso?, desde? }       filas de zigzag finas, en tono (River suplente 2017-18)
//   diagonales { color, paso?, grosor? }    rayas finas en diagonal (Tigre 2014)
//   degrade  { color, desde?, hasta? }      de `color` arriba al de la camiseta abajo (Racing suplente 2014)
//   llamas   { colores:[...], desde? }      llamas que suben desde el ruedo hasta `desde` (Argentina suplente 2022)
(function (root) {
  'use strict';
  var uid = 0;
  var W = 64, TOP = 5, HEM = 49, TX1 = 14, TX2 = 50;
  var SHIRT = 'M25,5 L12.5,8 L1.5,18.5 L8,25.5 L14,20.5 L14,48 Q32,50.5 50,48 L50,20.5 L56,25.5 L62.5,18.5 L51.5,8 L39,5 Q32,11.5 25,5 Z';
  // El mismo contorno sin el escote, para el cuello `prolijo` (que lleva su propio borde): arranca donde termina la banda.
  function sinEscote(cu) {
    var x = cu.tipo === 'solapa' || cu.tipo === 'polo' ? 22.6 : 25.75 - (cu.ancho || 1.9) * 0.95, y = 5 + (25 - x) * 0.24;
    return 'M' + x.toFixed(2) + ',' + y.toFixed(2) + ' L12.5,8 L1.5,18.5 L8,25.5 L14,20.5 L14,48 Q32,50.5 50,48 L50,20.5 L56,25.5 L62.5,18.5 L51.5,8 L' + (W - x).toFixed(2) + ',' + y.toFixed(2);
  }
  // Bordes de la manga izquierda (vista de frente): arriba S→C, abajo A→D.
  var S = [12.5, 8], C = [1.5, 18.5], A = [14, 20.5], D = [8, 25.5];
  var SLEEVE = { normal: 'M12.5,8 L1.5,18.5 L8,25.5 L14,20.5 Z', raglan: 'M25,5 L12.5,8 L1.5,18.5 L8,25.5 L14,20.5 Q18,12 26.5,6.2 Z' };
  var COSTURA = { normal: 'M12.5,8 L14,20.5', raglan: 'M14,20.5 Q18,12 26.5,6.2' };

  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function color(v, fallback) { return /^#[0-9a-fA-F]{3,8}$/.test(v || '') ? v : fallback; }
  function hex6(h) { h = String(h || '').replace('#', ''); if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join(''); return h.slice(0, 6); }
  function luz(hex) {
    var n = parseInt(hex6(hex), 16);
    if (!isFinite(n)) return 0;
    return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  }
  function sombra(hex, k) { // oscurece (k<0) o aclara (k>0) un color
    var n = parseInt(hex6(hex), 16); if (!isFinite(n)) return hex;
    var f = function (c) { return Math.max(0, Math.min(255, Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k))); };
    return '#' + [16, 8, 0].map(function (s) { return ('0' + f((n >> s) & 255).toString(16)).slice(-2); }).join('');
  }
  function p(pt) { return pt[0].toFixed(2) + ',' + pt[1].toFixed(2); }
  function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
  function espejo(pts) { return pts.map(function (q) { return [W - q[0], q[1]]; }); }
  function poly(pts, fill) { return '<polygon points="' + pts.map(p).join(' ') + '" fill="' + fill + '"/>'; }
  function ambas(pts, fill) { return poly(pts, fill) + poly(espejo(pts), fill); }
  function yTorso(pct) { return TOP + (HEM - TOP) * pct / 100; }

  function dibujo(d, base, kit, id) {
    if (!d || !d.tipo) return '';
    var out = '', i, h = HEM - TOP, w = TX2 - TX1;
    if (d.tipo === 'franja') {
      var y1 = yTorso(d.desde != null ? d.desde : 30), y2 = yTorso(d.hasta != null ? d.hasta : 52);
      var lat = kit.laterales && !d.cruzaMangas, x1 = d.cruzaMangas ? 0 : lat ? TX1 + 3.8 : TX1, x2 = d.cruzaMangas ? W : lat ? TX2 - 3.8 : TX2;
      var c = color(d.color, base);
      out = '<rect x="' + x1 + '" y="' + y1.toFixed(2) + '" width="' + (x2 - x1) + '" height="' + (y2 - y1).toFixed(2) + '" fill="' + c + '"/>';
      if (d.ribete) out += '<rect x="' + x1 + '" y="' + (y1 - 0.5).toFixed(2) + '" width="' + (x2 - x1) + '" height="0.6" fill="' + color(d.ribete, c) + '"/><rect x="' + x1 + '" y="' + (y2 - 0.1).toFixed(2) + '" width="' + (x2 - x1) + '" height="0.6" fill="' + color(d.ribete, c) + '"/>';
      return out;
    }
    if (d.tipo === 'aros') {
      var cs = d.colores || [base, d.color], n = d.n || 8, hh = (h + 2) / n;
      for (i = 0; i < n; i++) out += '<rect x="0" y="' + (TOP - 1 + i * hh).toFixed(2) + '" width="' + W + '" height="' + (hh + 0.3).toFixed(2) + '" fill="' + color(cs[i % cs.length], base) + '"/>';
      return out;
    }
    if (d.tipo === 'diagonales') {
      var paso = d.paso || 7, gr = d.grosor || 1.6, cd = color(d.color, base);
      for (i = -8; i < 16; i++) out += poly([[i * paso, 0], [i * paso + gr, 0], [i * paso + gr + 56, 56], [i * paso + 56, 56]], cd);
      return out;
    }
    if (d.tipo === 'bastones') {
      var fr = d.franjas || (function () {
        var cc = d.colores || [base, d.color], k = d.n || 7, arr = [];
        for (var j = 0; j < k; j++) arr.push([cc[j % cc.length], 1]);
        return arr;
      })();
      var rep = d.franjas ? (d.repetir || 2) : 1, seq = [];
      for (i = 0; i < rep; i++) seq = seq.concat(fr);
      if (d.franjas) seq.push(fr[0]);
      var total = seq.reduce(function (s, f) { return s + (f[1] || 1); }, 0), unit = w / total;
      // Se repite hacia los costados para que las mangas sigan el mismo dibujo.
      var x = TX1 - Math.ceil(TX1 / w) * w;
      while (x < W) {
        seq.forEach(function (f) {
          var ww = unit * (f[1] || 1);
          out += '<rect x="' + x.toFixed(2) + '" y="0" width="' + (ww + 0.25).toFixed(2) + '" height="56" fill="' + color(f[0], base) + '"/>';
          x += ww;
        });
      }
      // `desde`: los bastones quedan solo de esa altura del torso para abajo (las mangas siguen).
      if (d.desde != null) out += '<rect x="' + TX1 + '" y="0" width="' + (TX2 - TX1) + '" height="' + yTorso(d.desde).toFixed(2) + '" fill="' + base + '"/>';
      return out;
    }
    if (d.tipo === 'banda' || d.tipo === 'bandaR') {
      // Banda diagonal: `ancho` = ancho horizontal, `pendiente` = cuánto corre por unidad que baja,
      // `centro` = x del medio de la banda a la altura del pecho (y = 27).
      var bw = (d.ancho || 9) * 1.25, k = d.pendiente || 0.76, cx = d.centro != null ? d.centro : 32;
      var sg = d.tipo === 'bandaR' ? -1 : 1, at = function (y, dx) { return [cx + sg * k * (y - 27) + dx, y]; };
      return poly([at(-2, -bw / 2), at(-2, bw / 2), at(58, bw / 2), at(58, -bw / 2)], color(d.color, base));
    }
    if (d.tipo === 'mitades') return '<rect x="32" y="0" width="32" height="56" fill="' + color(d.color, base) + '"/>';
    if (d.tipo === 'franjaV') return '<rect x="26.5" y="0" width="11" height="56" fill="' + color(d.color, base) + '"/>';
    if (d.tipo === 'v') return '<polygon points="14,8 23,5.5 32,21 41,5.5 50,8 32,30" fill="' + color(d.color, base) + '"/>';
    if (d.tipo === 'degrade') {
      return '<linearGradient id="' + id + 'g" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="' + yTorso(d.desde != null ? d.desde : 0).toFixed(2) + '" y2="' + yTorso(d.hasta != null ? d.hasta : 60).toFixed(2) + '"><stop offset="0" stop-color="' + color(d.color, base) + '"/><stop offset="1" stop-color="' + base + '"/></linearGradient>' +
        '<rect x="0" y="0" width="' + W + '" height="56" fill="url(#' + id + 'g)"/>';
    }
    if (d.tipo === 'zigzag') {
      // Filas de picos (^) apenas más oscuros que la camiseta; las mangas lisas se dibujan encima.
      var zc = color(d.color, sombra(base, -0.15)), paso = d.paso || 4.2, per = 5.2, amp = 1.4;
      for (var zy = yTorso(d.desde != null ? d.desde : 14); zy < 56; zy += paso) {
        var zp = [];
        for (var zk = 0, zx = -per; zx <= W + per; zk++, zx += per / 2) zp.push(zx.toFixed(2) + ',' + (zy + (zk % 2 ? -amp : 0)).toFixed(2));
        out += '<polyline points="' + zp.join(' ') + '" fill="none" stroke="' + zc + '" stroke-width="1" stroke-linejoin="miter"/>';
      }
      return out;
    }
    if (d.tipo === 'llamas') {
      // Llamas finas que suben desde el ruedo, de alturas distintas (siempre las mismas: no es azar).
      var lc = d.colores && d.colores.length ? d.colores : [sombra(base, 0.3)], tope = yTorso(d.desde != null ? d.desde : 40);
      var ALTO = [0.55, 0.9, 0.35, 1, 0.6, 0.8, 0.45, 0.95, 0.5, 0.75, 0.4, 0.85, 0.6];
      for (i = 0; i < ALTO.length; i++) {
        var lx = TX1 - 1 + i * 3.1, ly = 56 - (56 - tope) * ALTO[i];
        out += '<polygon points="' + [[lx, 56], [lx + 0.7, ly + 3], [lx + 1.4, ly], [lx + 2, ly + 2.5], [lx + 3.1, 56]].map(p).join(' ') + '" fill="' + color(lc[i % lc.length], base) + '"/>';
      }
      return out;
    }
    return '';
  }

  function mangas(kit, base, id) {
    var out = '', corte = kit.corte === 'raglan' ? 'raglan' : 'normal';
    var m = color(kit.mangas, base);
    if (m !== base || kit.tiras || kit.mangasLisas) out += '<path d="' + SLEEVE[corte] + '" fill="' + m + '"/><path d="' + SLEEVE[corte] + '" transform="translate(' + W + ',0) scale(-1,1)" fill="' + m + '"/>';
    if (kit.parche) {
      var t1 = kit.parche.desde != null ? kit.parche.desde : 0.55, t2 = kit.parche.hasta != null ? kit.parche.hasta : 0.86, prof = kit.parche.profundo || 0.55;
      var a = lerp(S, C, t1), b = lerp(S, C, t2), b2 = lerp(b, lerp(A, D, t2), prof), a2 = lerp(a, lerp(A, D, t1), prof);
      out += ambas([a, b, b2, a2], color(kit.parche.color, m));
    }
    var pu = kit['puños'];
    if (pu) {
      var pc = typeof pu === 'string' ? pu : pu.color, rib = (typeof pu === 'object' && pu.ribetes) || [];
      // Puño: franja paralela al borde de la manga (C→D), hacia el hombro.
      var band = function (t0, t1, c) { return ambas([lerp(C, S, t0), lerp(D, A, t0 * 1.6), lerp(D, A, t1 * 1.6), lerp(C, S, t1)], c); };
      out += band(0, 0.16, color(pc, m));
      var paso = (typeof pu === 'object' && pu.paso) || 0.05, grosor = (typeof pu === 'object' && pu.grosor) || 0.025;
      rib.forEach(function (c, i) { out += band(0.03 + i * paso, 0.03 + grosor + i * paso, color(c, m)); });
    }
    return out + tiras(kit.tiras, m, id, corte);
  }

  // Línea paralela a un recorrido, a `o` hacia su derecha (hacia adentro de la camiseta), con las
  // esquinas a inglete; `ext0`/`ext1` la estiran antes del primer punto y después del último.
  function paralela(pts, o, ext0, ext1) {
    var segs = [], i, out = [];
    for (i = 0; i < pts.length - 1; i++) {
      var dx = pts[i + 1][0] - pts[i][0], dy = pts[i + 1][1] - pts[i][1], L = Math.sqrt(dx * dx + dy * dy);
      segs.push({ d: [dx / L, dy / L], n: [-dy / L, dx / L] });
    }
    var f = segs[0], l = segs[segs.length - 1], z = pts[pts.length - 1];
    out.push([pts[0][0] + o * f.n[0] - ext0 * f.d[0], pts[0][1] + o * f.n[1] - ext0 * f.d[1]]);
    for (i = 1; i < pts.length - 1; i++) {
      var a = segs[i - 1].n, b = segs[i].n, k = o / (1 + a[0] * b[0] + a[1] * b[1]);
      out.push([pts[i][0] + (a[0] + b[0]) * k, pts[i][1] + (a[1] + b[1]) * k]);
    }
    out.push([z[0] + o * l.n[0] + ext1 * l.d[0], z[1] + o * l.n[1] + ext1 * l.d[1]]);
    return out;
  }

  // Tiras de Adidas: del puño (C) por el borde de arriba de la manga hasta el hombro (S); con
  // hasta "cuello" siguen por el hombro hasta el cuello y bajan por la V hasta juntarse en el medio.
  function tiras(t, m, id, corte) {
    if (!t) return '';
    var n = t.n || 3, sw = t.grosor || 0.8, gap = 0.6, alV = t.hasta === 'cuello', alHombro = alV || t.hasta === 'hombro';
    var pts = alV ? [C, S, [25, 5], [32, 12.8]] : [C, S, [25, 5]], c = color(t.color, '#ffffff'), lines = '';
    for (var i = 0; i < n; i++) {
      var o = 0.5 + sw / 2 + i * (sw + gap);
      // En la V se estira hasta x = 32 para que se junte con la del otro lado.
      lines += '<polyline points="' + paralela(pts, o, 1.5, alV ? o * 7.8 / 7 : 0).map(p).join(' ') + '" fill="none" stroke="' + c + '" stroke-width="' + sw + '"/>';
    }
    var both = lines + '<g transform="translate(' + W + ',0) scale(-1,1)">' + lines + '</g>';
    if (alHombro) return both;
    // Solo en la manga: se recorta con la costura.
    return '<clipPath id="' + id + 'm"><path d="' + SLEEVE[corte] + '"/><path d="' + SLEEVE[corte] + '" transform="translate(' + W + ',0) scale(-1,1)"/></clipPath>' +
      '<g clip-path="url(#' + id + 'm)">' + both + '</g>';
  }

  // `piezas`: paneles que no salen de las opciones de arriba, con sus coordenadas.
  function piezas(lista, base, id) {
    return (lista || []).map(function (q, i) {
      if (!q || !/^[MLHVCSQAZmlhvcsqaz0-9 ,.\-]+$/.test(q.d || '')) return '';
      var trazo = q.borde ? ' stroke="' + color(q.borde, base) + '" stroke-width="' + (Number(q.grosor) || 0.6) + '" stroke-linejoin="round" stroke-linecap="round"' : '';
      var forma = function (fill, extra) {
        var a = 'd="' + q.d + '" fill="' + fill + '"' + extra;
        return '<path ' + a + '/>' + (q.espejo ? '<path transform="translate(' + W + ',0) scale(-1,1)" ' + a + '/>' : '');
      };
      var out = forma(q.color ? color(q.color, base) : 'none', trazo);
      if (q.trama) {
        out += '<pattern id="' + id + 'p' + i + '" width="1.1" height="1.1" patternUnits="userSpaceOnUse"><circle cx="0.4" cy="0.4" r="0.3" fill="' + color(q.trama, base) + '"/></pattern>' +
          forma('url(#' + id + 'p' + i + ')', '');
      }
      return out;
    }).join('');
  }

  // Cuello recortado (`prolijo`): la banda es una pieza con su borde, se ve el lado de atrás y nada la cruza por encima.
  function cuelloProlijo(cu, base, m) {
    var tipo = cu.tipo || 'redondo', c = color(cu.color, m), conSolapa = tipo === 'solapa' || tipo === 'polo';
    var enV = tipo === 'v' || conSolapa, an = cu.ancho || 1.9, hondo = cu.hondo || (enV ? 10.9 : 8.5);
    var linea = 'rgba(0,0,0,.42)';
    // Curva del escote: t = 0 el borde de adentro, t = 1 el de afuera. `ida` en falso la devuelve de derecha a izquierda.
    function curva(t, ida) {
      var x = 25.7 - t * an * 0.95, y = 4.75 + t * an * 0.24, f = hondo + t * an * (enV ? (cu.suave ? 1.12 : 1.3) : 1), n = function (v) { return v.toFixed(2); };
      var a = [n(x), n(y)], b = [n(W - x), n(y)], medio;
      if (!enV) { var q = n((f - y * 0.25) / 0.75); medio = ' C' + n(ida ? x + 0.9 : W - x - 0.9) + ',' + q + ' ' + n(ida ? W - x - 0.9 : x + 0.9) + ',' + q + ' '; }
      else if (cu.suave) {
        var cy = n(y + (f - y) * 0.7), izq = n(x + 1.7), der = n(W - x - 1.7);
        medio = ' Q' + (ida ? izq : der) + ',' + cy + ' 32,' + n(f) + ' Q' + (ida ? der : izq) + ',' + cy + ' ';
      } else medio = ' L32,' + n(f) + ' L';
      return (ida ? a : b).join(',') + medio + (ida ? b : a).join(',');
    }
    var atras = 'M25.7,4.75 Q32,7.1 38.3,4.75';
    var out = '<path d="M' + (conSolapa ? '25.6,4.4 Q27.4,' + (hondo - 2) + ' 32,' + (hondo + 0.4) + ' Q36.6,' + (hondo - 2) + ' 38.4,4.4' : curva(0, true)) + ' Q32,7.1 25.7,4.75 Z" fill="' + color(cu.interior, sombra(base, -0.28)) + '"/>' +
      '<path d="' + atras + ' Q32,' + (7.1 + Math.min(an, 1.7) * 1.35).toFixed(2) + ' 25.7,4.75 Z" fill="' + sombra(c, -0.16) + '"/>' +
      '<path d="' + atras + '" fill="none" stroke="' + linea + '" stroke-width="0.45"/>';
    if (cu.triangulo) out += '<path d="M29.2,' + (hondo - 2.6) + ' H34.8 L32,' + (hondo + 0.4) + ' Z" fill="' + color(cu.triangulo, c) + '"/>';
    if (cu.frente) out += '<path d="M' + curva(0, true) + ' Q32,' + (2 * hondo - 9) + ' 25.7,4.75 Z" fill="' + color(cu.frente, '#ffffff') + '"/>';
    if (tipo === 'polo' || tipo === 'boton') {
      var by = conSolapa ? hondo - 0.6 : hondo + an - 0.4, tc = color(cu.tapeta, c);
      out += '<rect x="31" y="' + by.toFixed(2) + '" width="2" height="5" rx="0.3" fill="' + tc + '" stroke="' + linea + '" stroke-width="0.3"/>' +
        [1.6, 3.5].map(function (d) { return '<circle cx="32" cy="' + (by + d).toFixed(2) + '" r="0.36" fill="' + color(cu.botones, sombra(tc, -0.5)) + '"/>'; }).join('');
    }
    if (conSolapa) {
      var solapa = '<path d="M25.6,4.4 L22.5,6 L25.2,12.7 L32,' + (hondo + 0.2) + ' Q27.4,' + (hondo - 2) + ' 25.6,4.4 Z" fill="' + c + '" stroke="' + linea + '" stroke-width="0.45" stroke-linejoin="round"/>' +
        (cu.ribetes && cu.ribetes[0] ? '<path d="M23.3,6.3 L25.7,11.9 L31,' + (hondo - 0.1) + '" fill="none" stroke="' + color(cu.ribetes[0], c) + '" stroke-width="' + (cu.grosor || 0.6) + '" stroke-linejoin="round"/>' : '');
      return out + solapa + '<g transform="translate(' + W + ',0) scale(-1,1)">' + solapa + '</g>';
    }
    out += '<path d="M' + curva(0, true) + ' L' + curva(1, false) + ' Z" fill="' + c + '" stroke="' + linea + '" stroke-width="0.4" stroke-linejoin="round"/>';
    var rib = cu.ribetes || [], en = cu.ribetesEn || (rib.length === 1 ? [0.35] : rib.map(function (_, i) { return (i + 0.6) / (rib.length + 0.2); }));
    rib.forEach(function (rc, i) { out += '<path d="M' + curva(en[i] != null ? en[i] : 0.5, true) + '" fill="none" stroke="' + color(rc, c) + '" stroke-width="' + (cu.grosor || 0.55) + '" stroke-linejoin="round"/>'; });
    // Un lado de la V monta sobre el otro.
    if (cu.cruce) out += '<path d="M32,' + hondo + ' L' + (32 + an * 0.55).toFixed(2) + ',' + (hondo + an * 0.72).toFixed(2) + '" stroke="' + linea + '" stroke-width="0.4" stroke-linecap="round"/>';
    return out;
  }

  function cuello(kit, base, m) {
    if (kit.cuello && kit.cuello.prolijo) return cuelloProlijo(kit.cuello, base, m);
    var cu = kit.cuello, tipo = (cu && cu.tipo) || 'redondo', c = color(typeof cu === 'string' ? cu : cu && cu.color, m);
    var rib = (cu && cu.ribetes) || [];
    var interior = '<path d="M25,5 Q32,11.5 39,5 Q32,7.6 25,5 Z" fill="' + sombra(base, -0.45) + '"/>';
    var enV = tipo === 'v' || tipo === 'solapa';
    // `frente`: pieza de otro color adentro de un cuello redondo más hondo (Belgrano 2013: blanca debajo del cuello negro).
    var hondo = tipo === 'redondo' && cu && cu.frente;
    var linea = enV ? 'M25,5 L32,12.8 L39,5' : tipo === 'cruzado' ? 'M25,5 Q27.5,10 32,11.8 Q36.5,10 39,5' : hondo ? 'M25,5 C25.6,13.2 38.4,13.2 39,5' : 'M25,5 Q32,11.5 39,5';
    if (enV || tipo === 'cruzado' || hondo) interior = '<path d="' + linea + ' Q32,7.6 25,5 Z" fill="' + sombra(base, -0.45) + '"/>';
    if (hondo) interior += '<path d="' + linea + ' C38.2,9 25.8,9 25,5 Z" fill="' + color(cu.frente, '#ffffff') + '"/>';
    // Triangulito en el fondo de la V: los costados quedan debajo del trazo del cuello.
    if (cu && cu.triangulo) interior += '<polygon points="29.4,8.4 34.6,8.4 32,12.2" fill="' + color(cu.triangulo, c) + '"/>';
    var out = interior + '<path d="' + linea + '" fill="none" stroke="' + c + '" stroke-width="' + ((cu && cu.ancho) || 2.6) + '" stroke-linejoin="round" stroke-linecap="round"/>';
    rib.forEach(function (rc, i) {
      out += '<path d="' + linea + '" fill="none" stroke="' + color(rc, c) + '" stroke-width="' + (0.55) + '" stroke-linejoin="round" transform="translate(0,' + (-0.75 + i * 0.95).toFixed(2) + ')"/>';
    });
    if (tipo === 'cruzado') out += '<path d="M30.6,11.2 L32,13.2 L33.4,11.2" fill="none" stroke="' + c + '" stroke-width="1.3" stroke-linejoin="round"/>';
    if (tipo === 'polo') out += '<path d="M25,5 L22.5,10.5 L29,9.5 Z M39,5 L41.5,10.5 L35,9.5 Z" fill="' + c + '"/><rect x="31.2" y="10" width="1.6" height="6" fill="' + sombra(c, -0.15) + '"/><circle cx="32" cy="12" r="0.45" fill="' + sombra(base, -0.5) + '"/><circle cx="32" cy="14.3" r="0.45" fill="' + sombra(base, -0.5) + '"/>';
    // Solapas sobre la V, con un borde apenas más oscuro para que se vean aunque sean del color de la camiseta.
    if (tipo === 'solapa') out += '<path d="M25,4.6 L22.2,10.7 L30.4,11.3 Z M39,4.6 L41.8,10.7 L33.6,11.3 Z" fill="' + c + '" stroke="' + sombra(c, -0.3) + '" stroke-width="0.45" stroke-linejoin="round"/>';
    if (tipo === 'boton') out += '<path d="M32,11.1 L32,16.4" stroke="' + sombra(c, -0.18) + '" stroke-width="1.5"/><circle cx="32" cy="13.6" r="0.42" fill="' + sombra(c, -0.45) + '"/>';
    if (tipo === 'mao') out += '<path d="M25,5 Q32,9.5 39,5 L39,3.4 Q32,7.8 25,3.4 Z" fill="' + c + '"/>';
    return out;
  }

  function escudo(e, base) {
    if (!e) return '';
    // Con `img` va el escudo del club (el PNG de escudos/), en el pecho izquierdo del jugador o al centro.
    if (e.img) {
      if (!/^escudos\/[a-z0-9-]+\.png$/.test(e.img)) return '';
      var an = e.ancho || 9, ex = e.x != null ? Number(e.x) || 32 : e.lugar === 'izquierda' ? 41.6 : 32, ey = e.y != null ? e.y : 17.8;
      return '<image href="' + e.img + '" x="' + (ex - an / 2).toFixed(2) + '" y="' + (ey - an / 2).toFixed(2) + '" width="' + an + '" height="' + an + '" preserveAspectRatio="xMidYMid meet"/>';
    }
    // Escudo genérico (forma y colores del club, sin el dibujo real), chico y entre el cuello y la franja.
    var x = e.lugar === 'izquierda' ? 40 : 32, y = e.y != null ? e.y : e.lugar === 'izquierda' ? 15.2 : 16.6, k = e.tamano || 0.62;
    var f = color(e.fondo, sombra(base, -0.3)), b = color(e.borde, '#d9b75c');
    var out = '<g transform="translate(' + x + ',' + y + ') scale(' + k + ')">' +
      '<path d="M-3,-3.4 h6 v3.1 q0,3.4 -3,4.6 q-3,-1.2 -3,-4.6 z" fill="' + f + '" stroke="' + b + '" stroke-width="1" stroke-linejoin="round"/>';
    if (e.banda) out += '<rect x="-2.6" y="-0.6" width="5.2" height="1.7" fill="' + color(e.banda, b) + '"/>';
    var n = e.estrellas || 0;
    for (var i = 0; i < n; i++) out += '<circle cx="' + ((i - (n - 1) / 2) * 1.9).toFixed(2) + '" cy="-5" r="0.7" fill="' + b + '"/>';
    return out + '</g>';
  }

  // `tirantes`: dos franjas que bajan desde los hombros por el pecho; `marcas` = letras chicas repetidas.
  function tirantes(t, base) {
    if (!t) return '';
    var an = t.ancho || 3, x = t.x != null ? t.x : 19.6, c = color(t.color, '#141414'), out = '';
    [x, W - x - an].forEach(function (xx) {
      out += '<rect x="' + xx.toFixed(2) + '" y="0" width="' + an + '" height="56" fill="' + c + '"/>';
      for (var y = 14; t.marcas && y < 46; y += 7) out += '<rect x="' + (xx + an * 0.3).toFixed(2) + '" y="' + y + '" width="' + (an * 0.4).toFixed(2) + '" height="1.6" fill="' + color(t.marcas, '#ffffff') + '" opacity=".6"/>';
    });
    return out;
  }

  // `flecha`: punta de flecha gruesa en el pecho (el auspiciante de Unión 2001).
  function flecha(f) {
    if (!f) return '';
    var y = f.y != null ? f.y : 29;
    return '<path d="M24.5,' + (y - 6) + ' h6.5 L41,' + y + ' L31,' + (y + 6) + ' h-6.5 L33,' + y + ' Z" fill="' + color(f.color, '#d0142c') + '" stroke="' + color(f.borde, '#141414') + '" stroke-width="1.2" stroke-linejoin="round"/>';
  }

  function letras(x, y, tam, c, t) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="Arial Narrow, Arial, sans-serif" font-weight="700" font-style="italic" font-size="' + tam + '" fill="' + c + '">' + esc(t) + '</text>';
  }

  // Los logos de los fabricantes, simplificados y centrados en (0,0): entran en unas 7 × 4 unidades.
  function logo(tipo, c, texto) {
    var path = function (d) { return '<path d="' + d + '" fill="' + c + '"/>'; };
    if (tipo === 'nike') return path('M-3.4,0.4 C-3,1.9 -1.5,2 0.2,1.3 L3.8,-1.6 L-0.5,0.1 C-1.7,0.55 -2.7,0.3 -2.3,-1.1 C-3,-0.7 -3.5,-0.2 -3.4,0.4 Z');
    if (tipo === 'adidas') return [0, 1, 2].map(function (i) {
      var x0 = -1.7 + i * 1.75, h = 1.5 + i * 1.05, k = h * 0.55;
      return poly([[x0, 1.8], [x0 + 1.25, 1.8], [x0 + 1.25 - k, 1.8 - h], [x0 - k, 1.8 - h]], c);
    }).join('');
    if (tipo === 'kappa') {
      var mitad = '<circle cx="-1" cy="-1.3" r="0.75" fill="' + c + '"/>' + path('M-0.2,-0.4 C-1.7,-0.2 -2.6,0.7 -3.1,1.9 L-1.9,1.9 C-1.6,1.1 -1,0.8 -0.2,0.9 Z');
      return mitad + '<g transform="scale(-1,1)">' + mitad + '</g>';
    }
    if (tipo === 'lotto') return '<path fill-rule="evenodd" d="M0,-2.2 L3.4,0 L0,2.2 L-3.4,0 Z M0,-0.85 L-1.35,0 L0,0.85 L1.35,0 Z" fill="' + c + '"/>';
    if (tipo === 'puma') return path('M-3.8,1.7 C-2.8,0.7 -2.2,-0.8 -0.4,-1 C0.7,-1.2 1.6,-0.8 2.4,-1.6 C3,-2.4 4,-2.1 3.6,-1.2 C3,-0.6 2.6,-0.5 2.3,0.1 L3.6,1.2 L2.7,1.5 L1.2,0.4 C0.3,0.3 -0.4,0.6 -1.1,1.2 L-0.5,2 L-1.5,2 L-2,1 C-2.5,1.3 -3,1.6 -3.8,1.7 Z');
    if (tipo === 'topper') return letras(0, -0.3, 2.7, c, 'TOPPER') + path('M-3.6,0.5 L3.9,0 L-1.7,2.9 L-0.5,1.1 Z');
    return texto ? letras(0, 1.1, 3.1, c, texto) : '';
  }

  function marca(m) {
    if (!m) return '';
    var c = color(m.color, '#ffffff'), x = m.x != null ? m.x : 22.4, y = m.y != null ? m.y : 17.6;
    var out = m.pecho === false ? '' : '<g transform="translate(' + x + ',' + y + ')' + (m.tam ? ' scale(' + (Number(m.tam) || 1) + ')' : '') + '">' +
      (m.fondo ? '<rect x="-4.6" y="-2.1" width="9.2" height="4.4" rx="0.8" fill="' + color(m.fondo, '#ffffff') + '"/>' : '') +
      logo(m.tipo, c, m.texto) + '</g>';
    var cm = color(m.colorMangas, c);
    if (m.mangas && m.mangasFondo) {
      var cuadro = '<rect x="-3.7" y="-3.5" width="7.4" height="7" rx="0.6" fill="' + color(m.mangasFondo, c) + '"/>' + logo(m.tipo, cm, m.texto) + '</g>';
      out += '<g transform="translate(8,17) rotate(-43) scale(0.62)">' + cuadro + '<g transform="translate(56,17) rotate(43) scale(0.62)">' + cuadro;
    } else if (m.mangas) out += '<g transform="translate(10.6,13.8) rotate(-40) scale(0.62)">' + logo(m.tipo, cm, m.texto) + '</g>' +
      '<g transform="translate(53.4,13.8) rotate(40) scale(0.62)">' + logo(m.tipo, cm, m.texto) + '</g>';
    return out;
  }

  function insignia(p) {
    if (!p) return '';
    if (p.forma === 'buho' || p.forma === 'flecha') {
      var pf = color(p.color, '#20243a'), pb = color(p.borde, '#ffffff'), dib;
      if (p.forma === 'buho') {
        var ojo = '<circle cx="-1.15" cy="-0.9" r="1.05" fill="' + pb + '"/><circle cx="-1" cy="-0.9" r="0.42" fill="' + pf + '"/>';
        dib = '<path d="M-2.6,-3 L-1,-2.1 H1 L2.6,-3 V0.9 Q2.6,3 0,3 Q-2.6,3 -2.6,0.9 Z" fill="' + pf + '" stroke="' + pb + '" stroke-width="0.4" stroke-linejoin="round"/>' +
          ojo + '<g transform="scale(-1,1)">' + ojo + '</g><path d="M-1.5,1.2 H1.5 M-1,2.1 H1" stroke="' + pb + '" stroke-width="0.45" stroke-dasharray="0.6 0.35"/>';
      } else {
        dib = '<rect x="-2" y="-2.8" width="4" height="5.6" rx="0.3" fill="' + pf + '"/><path d="M-2,1.5 L0,0.1 L2,1.5 V2.8 L0,1.4 L-2,2.8 Z" fill="' + pb + '"/>';
      }
      return '<g transform="translate(55.4,17.4) rotate(-46)">' + dib + '</g>' + (p.lados === 'ambas' ? '<g transform="translate(8.6,17.4) rotate(46)">' + dib + '</g>' : '');
    }
    var parche = '<rect x="-1.9" y="-1.9" width="3.8" height="3.8" rx="0.6" fill="' + color(p.color, '#20243a') + '" stroke="' + color(p.borde, '#e6e8ee') + '" stroke-width="0.45"/>';
    return '<g transform="translate(55.2,18.8) rotate(42)">' + parche + '</g>' +
      (p.lados === 'ambas' ? '<g transform="translate(8.8,18.8) rotate(-42)">' + parche + '</g>' : '');
  }

  function textos(lista) {
    return (lista || []).map(function (t) {
      var x = t.x != null ? t.x : 32, y = t.y || 24, tam = t.tam || 5.4, c = color(t.color, '#ffffff'), ancho = t.ancho || 0, out = '';
      if (t.fondo) {
        var w = ancho ? ancho + 3 : 15, h = tam + 2.4, f = color(t.fondo, '#101014');
        out += t.forma === 'rect' ? '<rect x="' + (x - w / 2) + '" y="' + (y - tam + 0.2).toFixed(2) + '" width="' + w + '" height="' + h.toFixed(2) + '" rx="0.8" fill="' + f + '"' + (t.borde ? ' stroke="' + color(t.borde, f) + '" stroke-width="0.6"' : '') + '/>'
          : '<ellipse cx="' + x + '" cy="' + (y - tam * 0.36).toFixed(2) + '" rx="' + (w / 2) + '" ry="' + (h / 2 + 0.4).toFixed(2) + '" fill="' + f + '"' + (t.borde ? ' stroke="' + color(t.borde, f) + '" stroke-width="0.6"' : '') + '/>';
      }
      out += '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="' + (t.letra === 'serif' ? 'Rockwell, Georgia, Times New Roman, serif" font-weight="900"' : t.gordo ? 'Arial Black, Arial, sans-serif" font-weight="900"' : 'Arial Narrow, Arial, sans-serif" font-weight="700"') + (t.estilo === 'italic' ? ' font-style="italic"' : '') + ' font-size="' + tam + '" fill="' + c + '"' +
        (t.contorno ? ' stroke="' + color(t.contorno, c) + '" stroke-width="0.9" stroke-linejoin="round" paint-order="stroke"' : '') +
        (ancho ? ' textLength="' + ancho + '" lengthAdjust="' + (t.espaciado ? 'spacing' : 'spacingAndGlyphs') + '"' : '') + '>' + esc(t.t) + '</text>';
      var giro = Number(t.giro) || 0;
      return giro ? '<g transform="rotate(' + giro + ' ' + x + ' ' + (y - tam * 0.36).toFixed(2) + ')">' + out + '</g>' : out;
    }).join('');
  }

  // Devuelve el <svg> de la figura. opts: { ancho, titulo }
  function kitFiguraSVG(kit, opts) {
    kit = kit || {};
    opts = opts || {};
    var id = 'kf' + (++uid);
    var base = color(kit.camiseta, '#8a93a6');
    var m = color(kit.mangas, base);
    var shortC = color(kit.short, '#20242e');
    var medias = color(kit.medias, shortC);
    var borde = 'rgba(0,0,0,.6)';
    var ancho = opts.ancho || 44;
    var socks = '';
    [[17.5, 62], [36.5, 62]].forEach(function (s) {
      socks += '<path d="M' + s[0] + ',' + s[1] + ' h10 v16 q0,2.4 -2.4,2.4 h-5.2 q-2.4,0 -2.4,-2.4 Z" fill="' + medias + '" stroke="' + borde + '" stroke-width="0.9"/>';
      var ma = kit.mediasAbajo;
      if (ma) {
        var my = s[1] + (typeof ma === 'object' && ma.desde != null ? ma.desde : 10.5);
        socks += '<path d="M' + (s[0] + 0.45) + ',' + my.toFixed(2) + ' h9.1 V' + (s[1] + 16) + ' q0,1.95 -1.95,1.95 h-5.2 q-1.95,0 -1.95,-1.95 Z" fill="' + color(typeof ma === 'string' ? ma : ma.color, medias) + '"/>';
      }
      if (kit.mediasDetalle) socks += '<rect x="' + (s[0] + 0.45) + '" y="' + (s[1] + 0.9) + '" width="9.1" height="3" fill="' + color(kit.mediasDetalle, medias) + '"/>';
      var mf = kit.mediasFranjas, alto = mf && mf.alto || 1.15;
      if (mf) for (var i = 0; i < (mf.n || 2); i++) socks += '<rect x="' + (s[0] + 0.45) + '" y="' + (s[1] + (mf.desde != null ? mf.desde : 1) + i * (alto + (mf.paso || 0.95))).toFixed(2) + '" width="9.1" height="' + alto + '" fill="' + color(mf.colores ? mf.colores[i % mf.colores.length] : mf.color, medias) + '"/>';
      if (kit.mediasPanel) socks += '<path d="M' + (s[0] + 2.1) + ',' + (s[1] + 2.6) + ' h5.8 q-0.2,6 -1.6,9.6 h-2.6 q-1.4,-3.6 -1.6,-9.6 Z" fill="' + color(kit.mediasPanel, medias) + '"/>';
    });
    var SHORT = 'M14.5,47.5 Q32,50 49.5,47.5 L52,60.5 Q42,62 33.6,60.5 L32,55 L30.4,60.5 Q22,62 12,60.5 Z';
    var rib = color(kit.shortRibete, shortC), shorts;
    if (kit.shortTiras > 1 || kit.shortRuedo) {
      // Tiras finas al costado y/o borde de abajo, recortados con el pantalón y debajo del contorno.
      var det = '';
      for (var t = 0; kit.shortRibete && t < (kit.shortTiras || 1); t++) {
        var a = 0.45 + t * 1.05, tira = [[14.6 + a, 47.6], [12.4 + a, 61], [13 + a, 61], [15.2 + a, 47.6]];
        det += poly(tira, rib) + poly(espejo(tira), rib);
      }
      if (kit.shortRuedo) det += '<path d="M11,60.2 Q22,61.7 31,60.2 M33,60.2 Q42,61.7 53,60.2" fill="none" stroke="' + color(kit.shortRuedo, shortC) + '" stroke-width="1.5"/>';
      shorts = '<g clip-path="url(#' + id + 's)"><path d="' + SHORT + '" fill="' + shortC + '"/>' + det + '</g>' +
        '<path d="' + SHORT + '" fill="none" stroke="' + borde + '" stroke-width="0.9" stroke-linejoin="round"/>';
    } else {
      shorts = '<path d="' + SHORT + '" fill="' + shortC + '" stroke="' + borde + '" stroke-width="0.9" stroke-linejoin="round"/>' +
        (kit.shortRibete ? '<path d="M14.6,48.6 L12.6,59.9 L14.3,60.2 L16.1,48.9 Z M49.4,48.6 L51.4,59.9 L49.7,60.2 L47.9,48.9 Z" fill="' + rib + '"/>' : '');
    }
    var shirt = '<g clip-path="url(#' + id + ')"><rect x="0" y="0" width="' + W + '" height="56" fill="' + base + '"/>' +
      (kit.laterales ? '<rect x="' + TX1 + '" y="20" width="3.8" height="36" fill="' + color(kit.laterales, base) + '"/><rect x="' + (TX2 - 3.8) + '" y="20" width="3.8" height="36" fill="' + color(kit.laterales, base) + '"/>' : '') +
      dibujo(kit.dibujo, base, kit, id) +
      tirantes(kit.tirantes, base) +
      (kit.costados || []).map(function (c, i) {
        var cx = TX1 + 0.6 + i * 1.05;
        return '<rect x="' + cx.toFixed(2) + '" y="20.5" width="0.75" height="36" fill="' + color(c, base) + '"/><rect x="' + (W - cx - 0.75).toFixed(2) + '" y="20.5" width="0.75" height="36" fill="' + color(c, base) + '"/>';
      }).join('') +
      mangas(kit, base, id) +
      piezas(kit.piezas, base, id) +
      (kit.tajos ? poly([[TX1, 33], [TX1 + 2.6, 36], [TX1, 43]], color(kit.tajos, base)) + poly([[TX2, 33], [TX2 - 2.6, 36], [TX2, 43]], color(kit.tajos, base)) : '') +
      (kit.costura ? '<path d="' + COSTURA[kit.corte === 'raglan' ? 'raglan' : 'normal'] + '" fill="none" stroke="' + color(kit.costura, base) + '" stroke-width="' + (kit.costuraAncho || 0.7) + '"/>' +
        '<path d="' + COSTURA[kit.corte === 'raglan' ? 'raglan' : 'normal'] + '" transform="translate(' + W + ',0) scale(-1,1)" fill="none" stroke="' + color(kit.costura, base) + '" stroke-width="' + (kit.costuraAncho || 0.7) + '"/>' : '') +
      (kit.ruedo ? '<path d="M13,47.7 Q32,50.2 51,47.7" fill="none" stroke="' + color(kit.ruedo, base) + '" stroke-width="2"/>' : '') +
      // Volumen: costados y mangas algo más oscuros, centro del pecho más claro.
      '<rect x="0" y="0" width="' + W + '" height="56" fill="url(#' + id + 'v)"/>' +
      '</g>' + cuello(kit, base, m) + marca(kit.marca) + insignia(kit.insignia) + escudo(kit.escudo, base) + flecha(kit.flecha) + textos(kit.textos) +
      '<path d="' + (kit.cuello && kit.cuello.prolijo ? sinEscote(kit.cuello) : SHIRT) + '" fill="none" stroke="' + borde + '" stroke-width="1" stroke-linejoin="round"/>' +
      '<path d="M14,20.5 L14,29 M50,20.5 L50,29" stroke="rgba(0,0,0,.25)" stroke-width="0.6"/>';
    return '<svg class="kit-figura" viewBox="0 0 64 84" width="' + ancho + '" height="' + Math.round(ancho * 84 / 64) + '" role="img" aria-hidden="' + (opts.titulo ? 'false' : 'true') + '"' + (opts.titulo ? ' aria-label="' + esc(opts.titulo) + '"' : '') + '>' +
      '<defs><clipPath id="' + id + '"><path d="' + SHIRT + '"/></clipPath><clipPath id="' + id + 's"><path d="' + SHORT + '"/></clipPath>' +
      '<linearGradient id="' + id + 'v" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".17"/><stop offset=".3" stop-color="#000" stop-opacity=".06"/><stop offset=".5" stop-color="#fff" stop-opacity=".07"/><stop offset=".7" stop-color="#000" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".17"/></linearGradient></defs>' +
      socks + shorts + shirt + '</svg>';
  }

  var api = { kitFiguraSVG: kitFiguraSVG };
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.kitFiguraSVG = kitFiguraSVG;
})(typeof window !== 'undefined' ? window : null);
