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
//            sobre el otro), `ribetesEn` (0 = borde de adentro, 1 = de afuera), `grosor`, `interior`, `tapeta`, `botones` y, en las
//            solapas, `abierto` (cuánto quedan separadas del medio: Huracán 2001)
//   tirantes: { color, ancho?, x?, marcas? }  franjas desde los hombros (Belgrano 2001) · flecha: { color, borde, y? } · costuraAncho: grosor de `costura`
//   escudo:   { fondo, borde, banda?, estrellas?, lugar?: "centro"|"izquierda", y? }  escudo genérico (forma y colores); `y` lo baja
//            (Racing 2001: debajo de las letras «RACING»)  o  { img: "escudos/x.png", ancho?, lugar?, x?, y?, gris?, oro?, tono? }  el escudo del club; `gris` lo
//            pasa a grises con ese brillo (los bordados plateados de Vélez y Gimnasia 2014), `oro: true` además lo dora y
//            `tono` le corre el color esos grados
//   tajos:    "#hex",              cuña corta a cada costado, a la altura de la cintura (Racing 2014)
//   marca:    { tipo: "nike"|"adidas"|"kappa"|"lotto"|"lotto-etiqueta"|"puma"|"fila"|"topper"|"topper-2001"|"kdy"|"texto", color, texto?, x?, y?, fondo?, mangas?, colorMangas?,
//            mangasFondo?, tipoMangas?, pecho?, tam? }
//            el logo del fabricante en el pecho derecho del jugador (enfrente del escudo); `mangas` lo repite en los
//            hombros, con `colorMangas` si ahí va de otro color; `fondo` le pone un recuadro (camisetas a rayas finas);
//            `tipoMangas` = otro dibujo para la manga (el símbolo solo: "topper-simbolo"); `mangasFondo` = el logo de la manga va más abajo y en un cuadrado (Lotto 2014); `pecho: false` = solo en las mangas;
//            `mangasEn: [x, y, escala]` = dónde va el logo de la manga izquierda de la imagen (la otra se espeja) y qué tan grande; varios = una lista de esas;
//            `tam` = escala del logo del pecho (default 1); `d` = clave de window.KIT_LETRAS, igual que en `textos`; `contorno` = filete del puma o de la palabra
//   piezas:   [{ d, color?, borde?, grosor?, trama?, espejo? }]  paneles libres copiados de una foto: `d` es un path en
//            las coordenadas del dibujo (viewBox 0 0 64 84), recortado por la camiseta; sin `color` es solo un vivo
//            (`borde`); `trama` le pone puntitos (malla); `espejo` lo repite del otro lado (Racing 2001)
//            [{ calco, color, x, y, ancho, borde?, grosor? }]  un dibujo de window.KIT_LETRAS centrado en (x, y), debajo del
//            cuello, el escudo y las letras (el dragón del arquero de Racing 2014)
//   insignia: { color, borde?, lados?: "ambas", forma?: "buho"|"flecha" }  parche en la manga izquierda del jugador (o en
//            las dos): un cuadrado o, con `forma`, los del Banco Hipotecario de Racing 2014 (el búho y el rojo con la flecha)
//   textos:   [{ t, color, y, tam?, x?, ancho?, fondo?, borde?, forma?: "ovalo"|"rect", estilo?: "italic",
//             gordo?, espaciado?, giro?, contorno? }]  `gordo` = letra bien pesada, `espaciado` separa las letras en vez de
//             estirarlas, `giro` en grados (logos en los hombros), `contorno` = color del filete de las letras (con `d`, `contornoAncho` lo afina; default 0.9), `letra: "serif"` = con remates (Quilmes 2014)  letras sobre el pecho (Racing 2001:
//            «RACING» y el óvalo del auspiciante). `y` en unidades del dibujo (cuello ≈ 6, ruedo ≈ 49).
//             `d` = clave de la palabra en contornos (window.KIT_LETRAS, js/kit-letras-racing.js): se dibuja como trazo y no
//             depende de la tipografía del teléfono. Sin ese archivo o sin la clave, sale como texto. `huecos: true` = dibujo
//             calcado de una foto, con agujeros (la estampa de Belgrano 2001).
//   confeccion: true añade costuras, dobleces y sombra suave en tela, pantalón y medias.
//   shortEscudo: [x,y,ancho] repite el escudo de la camiseta en la pierna indicada.
//   shortMarca: como marca, sin mangas. shortPiezas y shortTextos: igual que piezas y textos, dentro del pantalón.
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
  var SHORT = 'M14.5,47.5 Q32,50 49.5,47.5 L52,60.5 Q42,62 33.6,60.5 L32,55 L30.4,60.5 Q22,62 12,60.5 Z';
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
          // Las repeticiones que caen fuera de las dos mangas no necesitan nodos.
          if (x + ww + 0.25 > 0 && x < W)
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
      var calco = q && letraDibujada(q.calco);
      if (calco) {
        var esc500 = (Number(q.ancho) || 20) / 500;
        return '<path transform="translate(' + (Number(q.x) || 0) + ',' + (Number(q.y) || 0) + ') scale(' + esc500 + ')" d="' + esc(calco) + '" fill="' + color(q.color, base) + '" fill-rule="evenodd"' +
          (q.borde ? ' stroke="' + color(q.borde, base) + '" stroke-width="' + ((Number(q.grosor) || 0.6) / esc500).toFixed(1) + '" stroke-linejoin="round" paint-order="stroke"' : '') + '/>';
      }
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
    // `abierto`: las solapas no se juntan en el medio (quedan a esa distancia) y se ve la tela de adentro (Huracán 2001).
    if (conSolapa && cu.abierto) {
      var ab = Number(cu.abierto) || 3, dentro = (W / 2 - ab).toFixed(2), punta = hondo.toFixed(2);
      var hoja = '<path d="M25.6,4.4 L22.2,5.9 L22.7,' + (hondo + 0.5).toFixed(2) + ' L' + dentro + ',' + punta + ' Q26.2,8.4 25.6,4.4 Z" fill="' + c + '" stroke="' + linea + '" stroke-width="0.45" stroke-linejoin="round"/>' +
        (cu.ribetes && cu.ribetes[0] ? '<path d="M23.1,6 L23.5,' + (hondo + 0.2).toFixed(2) + '" stroke="' + color(cu.ribetes[0], c) + '" stroke-width="' + (cu.grosor || 0.6) + '"/>' : '');
      return '<path d="M25.6,4.4 Q26.2,8.4 ' + dentro + ',' + punta + ' Q32,' + (hondo - 0.7).toFixed(2) + ' ' + (W / 2 + ab).toFixed(2) + ',' + punta + ' Q37.8,8.4 38.4,4.4 Q32,7.1 25.6,4.4 Z" fill="' + color(cu.interior, sombra(base, -0.28)) + '" stroke="' + linea + '" stroke-width="0.3"/>' +
        '<path d="' + atras + ' L37.9,6.4 Q32,8.9 26.1,6.4 Z" fill="' + sombra(c, -0.12) + '"/><path d="' + atras + '" fill="none" stroke="' + linea + '" stroke-width="0.45"/>' +
        hoja + '<g transform="translate(' + W + ',0) scale(-1,1)">' + hoja + '</g>';
    }
    if (conSolapa) {
      var solapa = '<path d="M25.6,4.4 L22.5,6 L25.2,12.7 L32,' + (hondo + 0.2) + ' Q27.4,' + (hondo - 2) + ' 25.6,4.4 Z" fill="' + c + '" stroke="' + linea + '" stroke-width="0.45" stroke-linejoin="round"/>' +
        (cu.ribetes && cu.ribetes[0] ? '<path d="M23.3,6.3 L25.7,11.9 L31,' + (hondo - 0.1) + '" fill="none" stroke="' + color(cu.ribetes[0], c) + '" stroke-width="' + (cu.grosor || 0.6) + '" stroke-linejoin="round"/>' : '');
      return out + solapa + '<g transform="translate(' + W + ',0) scale(-1,1)">' + solapa + '</g>';
    }
    out += '<path d="M' + curva(0, true) + ' L' + curva(1, false) + ' Z" fill="' + c + '" stroke="' + linea + '" stroke-width="0.4" stroke-linejoin="round"/>';
    // `hombros`: la parte de arriba del cuello en V va de otro color y solo queda el de adelante (Independiente 2014).
    if (cu.hombros && enV) {
      var hs = 0.38, ox = 25.7 - an * 0.95, oy = 4.75 + an * 0.24, of = hondo + an * (cu.suave ? 1.12 : 1.3);
      var tramo = '<path d="M25.7,4.75 L' + (25.7 + (32 - 25.7) * hs).toFixed(2) + ',' + (4.75 + (hondo - 4.75) * hs).toFixed(2) + ' L' + (ox + (32 - ox) * hs).toFixed(2) + ',' + (oy + (of - oy) * hs).toFixed(2) + ' L' + ox.toFixed(2) + ',' + oy.toFixed(2) + ' Z" fill="' + color(cu.hombros, c) + '" stroke="' + linea + '" stroke-width="0.4" stroke-linejoin="round"/>';
      out += tramo + '<g transform="translate(' + W + ',0) scale(-1,1)">' + tramo + '</g>';
    }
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
      return '<image href="' + e.img + '" x="' + (ex - an / 2).toFixed(2) + '" y="' + (ey - an / 2).toFixed(2) + '" width="' + an + '" height="' + an + '" preserveAspectRatio="xMidYMid meet"' +
        (e.gris ? ' style="filter:grayscale(1) brightness(' + (Number(e.gris) || 1) + ')' + (e.oro ? ' sepia(1) saturate(3.4)' : '') + '"' : e.tono ? ' style="filter:hue-rotate(' + (Number(e.tono) || 0) + 'deg)"' : '') + '/>';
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

  // Palabras ya pasadas a contorno (js/kit-letras-racing.js: 500 unidades de ancho, centradas): salen iguales en todos
  // los teléfonos. Si la página no carga ese archivo, la palabra se escribe con <text>.
  function letraDibujada(clave) {
    var lista = root && root.KIT_LETRAS;
    return clave && lista && Object.prototype.hasOwnProperty.call(lista, clave) ? lista[clave] : '';
  }

  function letras(x, y, tam, c, t, ancho) {
    return '<text x="' + x + '" y="' + y + '"' + (ancho ? ' textLength="' + ancho + '" lengthAdjust="spacingAndGlyphs"' : '') + ' text-anchor="middle" font-family="Arial Narrow, Arial, sans-serif" font-weight="700" font-style="italic" font-size="' + tam + '" fill="' + c + '">' + esc(t) + '</text>';
  }

  // Contornos de marcas en una grilla de 24 × 24 (puma, nike, adidas, fila, samsung y sky: Simple Icons, CC0;
  // kappa, lotto y topper, dibujados sobre fotos de las prendas).
  var TRAZOS = {
    puma: 'M23.845 3.008c-.417-.533-1.146-.106-1.467.08-2.284 1.346-2.621 3.716-3.417 5.077-.626 1.09-1.652 1.89-2.58 1.952-.686.049-1.43-.084-2.168-.405-1.807-.781-2.78-1.792-3.017-1.97-.487-.37-4.23-4.015-7.28-4.164 0 0-.372-.75-.465-.763-.222-.025-.45.451-.616.501-.15.053-.413-.512-.565-.487-.153.02-.302.586-.6.877-.22.213-.486.2-.637.463-.052.096-.034.265-.093.42-.127.32-.551.354-.555.697 0 .381.357.454.669.72.248.212.265.362.554.461.258.088.632-.187.964-.088.277.081.543.14.602.423.054.256 0 .658-.34.613-.112-.015-.598-.174-1.198-.11-.725.077-1.553.309-1.634 1.11-.041.447.514.97 1.055.866.371-.071.196-.506.399-.716.267-.27 1.772.944 3.172.944.593 0 1.031-.15 1.467-.605.04-.029.093-.102.155-.11a.632.632 0 01.195.088c1.131.897 1.984 2.7 6.13 2.721.582.007 1.25.279 1.796.777.48.433.764 1.125 1.037 1.825.418 1.053 1.161 2.069 2.292 3.203.06.068.99.78 1.06.833.012.01.084.167.053.255-.02.69-.123 2.67 1.365 2.753.366.02.275-.231.275-.41-.005-.341-.065-.685.113-1.04.253-.478-.526-.709-.509-1.756.019-.784-.645-.651-.984-1.25-.19-.343-.368-.532-.35-.946.073-2.38-.517-3.948-.805-4.327-.227-.294-.423-.403-.207-.54 1.24-.815 1.525-1.574 1.525-1.574.66-1.541 1.256-2.945 2.075-3.57.166-.12.589-.44.852-.56.763-.362 1.173-.578 1.388-.788.356-.337.635-1.053.294-1.48z',
    nike: 'M24 7.8L6.442 15.276c-1.456.616-2.679.925-3.668.925-1.12 0-1.933-.392-2.437-1.177-.317-.504-.41-1.143-.28-1.918.13-.775.476-1.6 1.036-2.478.467-.71 1.232-1.643 2.297-2.8a6.122 6.122 0 00-.784 1.848c-.28 1.195-.028 2.072.756 2.632.373.261.886.392 1.54.392.522 0 1.11-.084 1.764-.252L24 7.8z',
    adidas: 'm24 19.535-8.697-15.07-4.659 2.687 7.145 12.383Zm-8.287 0L9.969 9.59 5.31 12.277l4.192 7.258ZM4.658 14.723l2.776 4.812H1.223L0 17.41Z',
    fila: 'M8.814 8.027c-.614 0-1.113.498-1.113 1.113v5.72a1.113 1.113 0 0 0 2.226 0V9.14c0-.614-.498-1.113-1.113-1.113m-2.849.078H1.113a1.113 1.113 0 0 0 0 2.226h4.852a1.113 1.113 0 0 0 0-2.226m17.411 4.417L21.03 8.705c-.275-.444-.65-.658-1.125-.658-.488 0-.904.229-1.162.658l-2.715 4.5c-.186.308-.4.436-.753.436h-2.019a.275.275 0 0 1-.285-.284V9.102c0-.613-.497-1.075-1.11-1.075-.614 0-1.11.463-1.11 1.076v5.215c0 .784.774 1.544 1.544 1.544h4.064c.576 0 .963-.42 1.292-.996l2.114-3.627c.018-.04.053-.091.093-.091.043 0 .07.051.091.088l1.384 2.22c.058.094.069.141.032.225-.033.077-.108.093-.23.093h-1.943a1.044 1.044 0 1 0 0 2.088h3.17c.77 0 1.638-.734 1.638-1.693 0-.608-.117-.822-.624-1.647M5.431 10.954H1.113c-.615 0-1.113.498-1.113 1.113v2.715a1.113 1.113 0 1 0 2.226 0v-1.268c0-.185.15-.334.334-.334h2.87a1.113 1.113 0 0 0 0-2.226',
    samsung: 'M19.8166 10.2808l.0459 2.6934h-.023l-.7793-2.6934h-1.2837v3.3925h.8481l-.0458-2.785h.023l.8366 2.785h1.2264v-3.3925zm-16.149 0l-.6418 3.427h.9284l.4699-3.1175h.0229l.4585 3.1174h.9169l-.6304-3.4269zm5.1805 0l-.424 2.6132h-.023l-.424-2.6132H6.5788l-.0688 3.427h.8596l.023-3.0832h.0114l.573 3.0831h.8711l.5731-3.083h.023l.0228 3.083h.8596l-.0802-3.4269zm-7.2664 2.4527c.0343.0802.0229.1949.0114.2522-.0229.1146-.1031.2292-.3324.2292-.2177 0-.3438-.126-.3438-.3095v-.3323H0v.2636c0 .7679.6074.9971 1.2493.9971.6189 0 1.1346-.2178 1.2149-.7794.0458-.298.0114-.4928 0-.5616-.1605-.722-1.467-.9283-1.5588-1.3295-.0114-.0688-.0114-.1375 0-.1834.023-.1146.1032-.2292.3095-.2292.2063 0 .321.126.321.3095v.2063h.8595v-.2407c0-.745-.6762-.8596-1.1576-.8596-.6074 0-1.1117.2063-1.2034.7564-.023.149-.0344.2866.0114.4585.1376.7106 1.364.9169 1.5358 1.3524m11.152 0c.0343.0803.0228.1834.0114.2522-.023.1146-.1032.2292-.3324.2292-.2178 0-.3438-.126-.3438-.3095v-.3323h-.917v.2636c0 .7564.596.9857 1.2379.9857.6189 0 1.1232-.2063 1.2034-.7794.0459-.298.0115-.4814 0-.5616-.1375-.7106-1.4327-.9284-1.5243-1.318-.0115-.0688-.0115-.1376 0-.1835.0229-.1146.1031-.2292.3094-.2292.1948 0 .321.126.321.3095v.2063h.848v-.2407c0-.745-.6647-.8596-1.146-.8596-.6075 0-1.1004.1948-1.192.7564-.023.149-.023.2866.0114.4585.1376.7106 1.341.9054 1.513 1.3524m2.8882.4585c.2407 0 .3094-.1605.3323-.2522.0115-.0343.0115-.0917.0115-.126v-2.533h.871v2.4642c0 .0688 0 .1948-.0114.2292-.0573.6419-.5616.8482-1.192.8482-.6303 0-1.1346-.2063-1.192-.8482 0-.0344-.0114-.1604-.0114-.2292v-2.4642h.871v2.533c0 .0458 0 .0916.0115.126 0 .0917.0688.2522.3095.2522m7.1518-.0344c.2522 0 .3324-.1605.3553-.2522.0115-.0343.0115-.0917.0115-.126v-.4929h-.3553v-.5043H24v.917c0 .0687 0 .1145-.0115.2292-.0573.6303-.596.8481-1.2034.8481-.6075 0-1.1461-.2178-1.2034-.8481-.0115-.1147-.0115-.1605-.0115-.2293v-1.444c0-.0574.0115-.172.0115-.2293.0802-.6419.596-.8482 1.2034-.8482s1.1347.2063 1.2034.8482c.0115.1031.0115.2292.0115.2292v.1146h-.8596v-.1948s0-.0803-.0115-.1261c-.0114-.0802-.0802-.2521-.3438-.2521-.2521 0-.321.1604-.3438.2521-.0115.0458-.0115.1032-.0115.1605v1.5702c0 .0458 0 .0916.0115.126 0 .0917.0917.2522.3323.2522',
    sky: 'M7.387 13.656c0 1.423-.933 2.454-2.823 2.675-1.35.147-3.337-.025-4.294-.148-.025-.147-.074-.343-.074-.49 0-1.252.663-1.522 1.3-1.522.664 0 1.694.123 2.455.123.834 0 1.104-.295 1.104-.565 0-.368-.343-.515-1.006-.638l-1.767-.343C.785 12.453 0 11.423 0 10.343c0-1.325.933-2.454 2.798-2.65 1.398-.148 3.116.024 4.049.122.024.172.049.32.049.491 0 1.252-.663 1.522-1.276 1.522-.491 0-1.227-.099-2.086-.099-.884 0-1.227.246-1.227.54 0 .32.343.442.883.54l1.718.32c1.742.294 2.479 1.3 2.479 2.527m3.092 1.521c0 .761-.295 1.203-1.792 1.203-.196 0-.368-.025-.54-.05V6.22c0-.76.27-1.57 1.767-1.57.196 0 .393.024.565.049zm6.085 3.927c.197.098.59.22 1.105.245.859.025 1.325-.319 1.693-1.08L24 7.913a2.5 2.5 0 0 0-.957-.22c-.589 0-1.399.122-1.914 1.325l-1.497 3.534-2.945-4.81c-.196-.05-.662-.148-1.006-.148-1.03 0-1.62.393-2.233 1.031l-2.871 3.141 2.306 3.632c.418.663.982 1.006 1.89 1.006.589 0 1.104-.147 1.325-.245l-2.773-4.196 1.963-2.086 3.24 5.08Z',
    lotto: 'M1.6,9 L15.9,3.2 L24,11 L19.6,12.8 L22.4,15 L8.1,20.8 L0,13 L4.4,11.2 Z M8.4,12.5 L11.2,14.2 L15.6,11.5 L12.8,9.8 Z',
    topper: 'M2.4,14.4 C9,11.7 15.6,9 22.4,4.6 C18.4,9.8 16.4,14 15.6,20.6 C14,17.2 11.4,15 2.4,14.4 Z M4.8,8.6 C8.8,8.2 13,7.4 17,5.8 C14.8,8 12.4,9.4 9.6,10.4 C8.4,9.6 6.8,9 4.8,8.6 Z'
  };
  var OMINI = 'M10.3,6.2 C11.5,7 11.9,8.8 11.9,11 V20.8 H8.4 C7.4,18.6 6.6,16.8 5.7,15 C4.7,16.9 3.7,18.9 3,20.8 H-0.6 C0.8,17.2 2.5,13.7 4.2,11 C4.8,10.1 5.8,10 6.5,10.9 C7.3,12.1 8,13.3 8.7,14.5 C8.8,12.8 8.7,11.4 8.5,10.2 L6.7,11 L6.1,9.9 L8,8.4 C8,7.2 9,6 10.3,6.2 Z M7.1,4 C7.1,2.6 8.2,1.7 9.5,1.8 C10.9,1.9 11.7,3 11.5,4.3 C11.3,5.6 10.2,6.4 9,6.2 C7.8,6 7.1,5.2 7.1,4 Z';

  // Un contorno centrado en (0,0) con el ancho pedido.
  function trazo(n, ancho, c, cont) {
    return '<path transform="scale(' + (ancho / 24) + ') translate(-12,-12)" fill-rule="evenodd" d="' + TRAZOS[n] + '" fill="' + c + '"' +
      (cont ? ' stroke="' + cont + '" stroke-width="' + (24 / ancho).toFixed(2) + '" stroke-linejoin="round" paint-order="stroke"' : '') + '/>';
  }

  // Los logos de los fabricantes, centrados en (0,0): entran en unas 7 × 5 unidades.
  function logo(tipo, c, texto, d, cont) {
    if (letraDibujada(d)) return '<path transform="scale(0.0152)" d="' + esc(letraDibujada(d)) + '" fill="' + c + '"' + (cont ? ' stroke="' + cont + '" stroke-width="50" stroke-linejoin="round" paint-order="stroke"' : '') + '/>';
    if (tipo === 'puma') return trazo('puma', 7.6, c, cont);
    if (tipo === 'nike') return trazo('nike', 8, c);
    if (tipo === 'adidas') return trazo('adidas', 5.8, c);
    if (tipo === 'fila') return trazo('fila', 8, c);
    if (tipo === 'lotto') return trazo('lotto', 5.8, c);
    // La etiqueta de Lotto 2014: el rombo en su cuadrado rojo y la palabra al lado, todo en un rectángulo con filete.
    if (tipo === 'lotto-etiqueta') {
      return '<rect x="-4.4" y="-1.35" width="8.8" height="2.7" rx="0.35" fill="' + c + '" stroke="#ffffff" stroke-width="0.35"/><rect x="-4.05" y="-1" width="2" height="2" fill="#d0142c"/>' +
        '<g transform="translate(-3.05,0)">' + trazo('lotto', 1.6, '#ffffff') + '</g><path transform="translate(1.1,0.15) scale(0.0104)" d="' + esc(letraDibujada('lotto')) + '" fill="#ffffff"/>';
    }
    if (tipo === 'kappa') {
      var figura = '<path d="' + OMINI + '" fill="' + c + '"/>';
      return '<g transform="scale(0.27) translate(-12,-11.5)">' + figura + '<g transform="translate(24,0) scale(-1,1)">' + figura + '</g></g>';
    }
    // Topper cambió el orden: en 2001 la palabra iba arriba del símbolo y en 2014, abajo.
    if (tipo === 'topper') return '<g transform="translate(0,-1.3)">' + trazo('topper', 5, c) + '</g>' + letras(0, 2.9, 2.2, c, 'TOPPER', 6.6);
    if (tipo === 'topper-2001') return letras(0, -0.5, 2.3, c, 'TOPPER', 7) + '<g transform="translate(0,1.5)">' + trazo('topper', 5.4, c) + '</g>';
    if (tipo === 'topper-simbolo') return trazo('topper', 8, c);
    if (tipo === 'kdy') return '<g fill="none" stroke="' + c + '" stroke-width="0.85" stroke-linecap="round"><path d="M-1.5,-2.4 L-0.7,-1.7 M-0.5,-1.5 C-0.9,-0.6 -1.4,0.1 -2.1,0.8 M2,-2.7 C1.2,-1.9 0.5,-1.4 0,-0.8 C0.7,-0.4 1.2,0.1 1.5,0.8"/></g>' + letras(0, 3, 2.2, c, 'KDY', 5.4);
    return texto ? letras(0, 1.1, 3.1, c, texto) : '';
  }

  function marca(m) {
    if (!m) return '';
    var c = color(m.color, '#ffffff'), x = m.x != null ? m.x : 22.4, y = m.y != null ? m.y : 17.6;
    var out = m.pecho === false ? '' : '<g transform="translate(' + x + ',' + y + ')' + (m.tam ? ' scale(' + (Number(m.tam) || 1) + ')' : '') + '">' +
      (m.fondo ? '<rect x="-4.6" y="-2.1" width="9.2" height="4.4" rx="0.8" fill="' + color(m.fondo, '#ffffff') + '"/>' : '') +
      logo(m.tipo, c, m.texto, m.d, color(m.contorno, '')) + '</g>';
    var cm = color(m.colorMangas, c), dm = m.tipoMangas ? null : m.d, tm = m.tipoMangas || (m.tipo === 'lotto-etiqueta' ? 'lotto' : m.tipo);
    if (m.mangas && m.mangasFondo) {
      var pf = m.mangasEn || [8, 17, 0.62];
      var cuadro = '<rect x="-3.7" y="-3.5" width="7.4" height="7" rx="0.6" fill="' + color(m.mangasFondo, c) + '"/>' + logo(tm, cm, m.texto, dm) + '</g>';
      out += '<g transform="translate(' + pf[0] + ',' + pf[1] + ') rotate(-43) scale(' + pf[2] + ')">' + cuadro + '<g transform="translate(' + (W - pf[0]) + ',' + pf[1] + ') rotate(43) scale(' + pf[2] + ')">' + cuadro;
    } else if (m.mangas) {
      (m.mangasEn && m.mangasEn[0] && m.mangasEn[0].length ? m.mangasEn : [m.mangasEn || []]).forEach(function (en) {
        var mx = Number(en[0]) || 10.6, my = Number(en[1]) || 13.8, mk = Number(en[2]) || 0.62;
        out += '<g transform="translate(' + mx + ',' + my + ') rotate(-40) scale(' + mk + ')">' + logo(tm, cm, m.texto, dm) + '</g>' +
          '<g transform="translate(' + (W - mx) + ',' + my + ') rotate(40) scale(' + mk + ')">' + logo(tm, cm, m.texto, dm) + '</g>';
      });
    }
    return out;
  }

  function insignia(p) {
    if (!p) return '';
    if (p.forma === 'buho' || p.forma === 'flecha') {
      var pf = color(p.color, '#20243a'), pb = color(p.borde, '#ffffff'), dib;
      if (p.forma === 'buho') {
        // El búho del Banco Hipotecario: alto, con los ojos como soles y las plumas en serrucho abajo.
        var rayos = '', sol;
        for (var i = 0; i < 16; i++) {
          var a = i * Math.PI / 8, c1 = Math.cos(a), s1 = Math.sin(a);
          rayos += 'M' + (0.62 * c1).toFixed(2) + ',' + (0.62 * s1).toFixed(2) + ' L' + (1.35 * c1).toFixed(2) + ',' + (1.35 * s1).toFixed(2) + ' ';
        }
        sol = '<path d="' + rayos + '" stroke="' + pb + '" stroke-width="0.26"/><circle r="0.52" fill="none" stroke="' + pb + '" stroke-width="0.24"/><circle r="0.2" fill="' + pb + '"/>';
        dib = '<path d="M-3,-4.2 L-1.6,-3.5 H1.6 L3,-4.2 V2.6 L2.4,3.6 L1.8,2.9 L1.2,3.9 L0.6,3.2 L0,4.1 L-0.6,3.2 L-1.2,3.9 L-1.8,2.9 L-2.4,3.6 L-3,2.6 Z" fill="' + pf + '"/>' +
          '<g transform="translate(-1.5,-1.7)">' + sol + '</g><g transform="translate(1.5,-1.7)">' + sol + '</g>' +
          '<path d="M-0.4,-0.5 H0.4 L0,0.5 Z" fill="' + pb + '"/><path d="M-2.3,0.7 L-1.9,2.4 M-1.4,1 L-1.2,2.8 M-0.5,1.1 L-0.4,2.9 M0.5,1.1 L0.4,2.9 M1.4,1 L1.2,2.8 M2.3,0.7 L1.9,2.4" stroke="' + pb + '" stroke-width="0.32"/>';
      } else {
        dib = '<rect x="-2" y="-2.8" width="4" height="5.6" rx="0.3" fill="' + pf + '"/><path d="M-2,1.5 L0,0.1 L2,1.5 V2.8 L0,1.4 L-2,2.8 Z" fill="' + pb + '"/>';
      }
      return '<g transform="translate(55.4,17.4) rotate(-46)">' + dib + '</g>' + (p.lados === 'ambas' ? '<g transform="translate(8.6,17.4) rotate(46)">' + dib + '</g>' : '');
    }
    var parche = '<rect x="-1.9" y="-1.9" width="3.8" height="3.8" rx="0.6" fill="' + color(p.color, '#20243a') + '" stroke="' + color(p.borde, '#e6e8ee') + '" stroke-width="0.45"/>';
    return '<g transform="translate(55.2,18.8) rotate(42)">' + parche + '</g>' +
      (p.lados === 'ambas' ? '<g transform="translate(8.8,18.8) rotate(-42)">' + parche + '</g>' : '');
  }

  function textos(lista, confeccion, id) {
    if (!lista || !lista.length) return '';
    // En las dos mangas suele repetirse el mismo contorno de cientos de puntos.
    // Reutilizar su geometría sin compartir posición, tamaño ni color.
    var vistas = new Set(), repetidas = new Map();
    lista.forEach(function (t) {
      if (!t.d) return;
      if (vistas.has(t.d)) repetidas.set(t.d, '');
      vistas.add(t.d);
    });
    return lista.map(function (t, index) {
      var x = t.x != null ? t.x : 32, y = t.y || 24, tam = t.tam || 5.4, c = color(t.color, '#ffffff'), ancho = t.ancho || 0, out = '';
      if (t.fondo) {
        var w = ancho ? ancho + 3 : 15, h = tam + 2.4, f = color(t.fondo, '#101014');
        out += t.forma === 'rect' ? '<rect x="' + (x - w / 2) + '" y="' + (y - tam + 0.2).toFixed(2) + '" width="' + w + '" height="' + h.toFixed(2) + '" rx="0.8" fill="' + f + '"' + (t.borde ? ' stroke="' + color(t.borde, f) + '" stroke-width="0.6"' : '') + '/>'
          : '<ellipse cx="' + x + '" cy="' + (y - tam * 0.36).toFixed(2) + '" rx="' + (w / 2) + '" ry="' + (h / 2 + 0.4).toFixed(2) + '" fill="' + f + '"' + (t.borde ? ' stroke="' + color(t.borde, f) + '" stroke-width="0.6"' : '') + '/>';
      }
      var trazoT = letraDibujada(t.d);
      // En un recuadro, la palabra va centrada en él.
      var yT = (t.fondo && t.forma === 'rect' ? y - tam / 2 + 1.4 : y - tam * 0.36).toFixed(2);
      if (TRAZOS[t.d]) {
        out += '<g transform="translate(' + x + ',' + (y - tam * 0.36).toFixed(2) + ')">' + trazo(t.d, ancho || 20, c) + '</g>';
      } else if (trazoT) {
        var k = (ancho || 20) / 500;
        var forma;
        if (repetidas.has(t.d)) {
          var clave = repetidas.get(t.d);
          if (!clave) {
            clave = id + 'letra' + index;
            repetidas.set(t.d, clave);
            out += '<defs><path id="' + clave + '" d="' + esc(trazoT) + '"/></defs>';
          }
          forma = '<use href="#' + clave + '"';
        } else forma = '<path d="' + esc(trazoT) + '"';
        out += forma + ' transform="translate(' + x + ',' + yT + ') scale(' + k + ')" fill="' + c + '"' + (t.huecos ? ' fill-rule="evenodd"' : '') +
          (t.contorno ? ' stroke="' + color(t.contorno, c) + '" stroke-width="' + ((t.contornoAncho || 0.9) / k).toFixed(1) + '" stroke-linejoin="round" paint-order="stroke"' : '') + '/>';
      } else out += '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="' + (t.letra === 'serif' ? 'Rockwell, Georgia, Times New Roman, serif" font-weight="900"' : t.gordo ? 'Arial Black, Arial, sans-serif" font-weight="900"' : 'Arial Narrow, Arial, sans-serif" font-weight="700"') + (t.estilo === 'italic' ? ' font-style="italic"' : '') + ' font-size="' + tam + '" fill="' + c + '"' +
        (t.contorno ? ' stroke="' + color(t.contorno, c) + '" stroke-width="' + ((confeccion && Number(t.contornoAncho)) || 0.9) + '" stroke-linejoin="round" paint-order="stroke"' : '') +
        (ancho ? ' textLength="' + ancho + '" lengthAdjust="' + (t.espaciado ? 'spacing' : 'spacingAndGlyphs') + '"' : '') + '>' + esc(t.t) + '</text>';
      var giro = Number(t.giro) || 0;
      return giro ? '<g transform="rotate(' + giro + ' ' + x + ' ' + (y - tam * 0.36).toFixed(2) + ')">' + out + '</g>' : out;
    }).join('');
  }

  // A la escala de la cancha se leen los paños de color. Los pespuntes y pliegues se
  // distinguen al ampliar. Un único dibujo sirve para todos los jugadores del equipo.
  function relieveCamiseta(id) {
    // El paño del hombro queda liso. Los pliegues nacen en la axila y el ruedo.
    var lado = '<path fill="#101729" opacity=".10" d="M14,19 Q18,22 16.2,29 C15.6,34 15,44 20,49 H12 L14,21 L6,26 L0,18 L8,23 Q11,21 14,19Z"/>' +
      '<path fill="#fff" opacity=".075" d="M14,21 Q20,27 18.6,43 Q18.5,31 14,26Z M16,43 Q22,45 25,46 Q19,45.6 16,43Z"/>' +
      '<path fill="#101729" opacity=".09" d="M14,20 Q18,21 20,23 Q16,21.7 14,22Z M14,38 Q17,42 24,43 Q17,42 14,40Z M14,45 Q17,44 22,46 Q16,45 14,46Z"/>' +
      '<path fill="none" stroke="#fff" stroke-opacity=".28" stroke-width=".19" d="M2.6,17.4 L9.1,24.5 M14.5,47 Q24,48.1 32,48.1"/>' +
      '<path fill="none" stroke="#111827" stroke-opacity=".19" stroke-width=".21" d="M2.9,17.1 L9.4,24.2 M14,46.7 Q24,47.8 32,47.8"/>';
    return '<defs><linearGradient id="' + id + 't" x2="0" y2="1">' +
      '<stop stop-color="#fff" stop-opacity=".14"/><stop offset=".25" stop-color="#fff" stop-opacity="0"/>' +
      '<stop offset=".66" stop-color="#0b1429" stop-opacity="0"/><stop offset="1" stop-color="#0b1429" stop-opacity=".10"/></linearGradient></defs>' +
      '<rect width="64" height="50" fill="url(#' + id + 't)"/>' +
      '<g id="' + id + 'lado">' + lado + '</g><use href="#' + id + 'lado" transform="translate(64 0) scale(-1 1)"/>';
  }

  function detalleShort(kit, id, colorShort) {
    var tela = kit.confeccion ?
      '<path fill="#0c1524" opacity=".16" d="M12,47 H52 V50 Q37,53 12,50Z M32,51 L38,61 H26Z M16,50 L17,62 H11Z M48,50 L47,62 H53Z"/>' +
      '<path fill="#fff" opacity=".09" d="M17,60 L20,50 L23,61Z M47,60 L44,50 L41,61Z"/>' +
      '<path stroke="#12192b" stroke-opacity=".24" fill="none" stroke-width=".25" d="M12,59.5 Q22,61 30,59.5 M34,59.5 Q42,61 52,59.5"/>' : '';
    var e = kit.shortEscudo, logo = '';
    if (e && kit.escudo && kit.escudo.img) {
      logo = escudo({img: kit.escudo.img, x: e[0], y: e[1], ancho: e[2]}, colorShort);
    }
    if (!tela && !logo && !kit.shortMarca && !kit.shortPiezas && !kit.shortTextos) return '';
    return '<g clip-path="url(#' + id + 's)">' + tela + piezas(kit.shortPiezas, colorShort, id + 's') + logo + marca(kit.shortMarca) + textos(kit.shortTextos, kit.confeccion, id + 's') + '</g>';
  }

  function pantalonYMedias(kit, id, borde) {
    var shortC = color(kit.short, '#20242e');
    var medias = color(kit.medias, shortC);
    var socks = kit.confeccion ? '<defs><linearGradient id="' + id + 'medias">' +
      '<stop stop-color="#0e182c" stop-opacity=".20"/><stop offset=".42" stop-color="#fff" stop-opacity=".11"/>' +
      '<stop offset="1" stop-color="#0e182c" stop-opacity=".17"/></linearGradient></defs>' : '';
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
      if (kit.confeccion) socks += '<rect x="' + (s[0] + 0.42) + '" y="62.4" rx="1" width="9.16" height="17.6" fill="url(#' + id + 'medias)"/>' +
        '<path d="M' + (s[0] + 0.4) + ',63.4 h9.2" stroke="#101828" stroke-opacity=".17" stroke-width=".32"/>';
    });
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
    var detalles = detalleShort(kit, id, shortC);
    var recorte = detalles || kit.shortTiras > 1 || kit.shortRuedo
      ? '<defs><clipPath id="' + id + 's"><path d="' + SHORT + '"/></clipPath></defs>' : '';
    return recorte + socks + shorts + detalles;
  }

  // opts: { ancho, titulo, grupo (id de dibujo), referencia (id a reutilizar),
  //   solo (sin pantalón ni medias), bloqueada (silueta de la colección) }
  function kitFiguraSVG(kit, opts) {
    kit = kit || {};
    opts = opts || {};
    var ancho = Number(opts.ancho) || 44, solo = opts.solo || opts.bloqueada, alto = solo ? 52 : 84;
    var svg = '<svg class="kit-figura" viewBox="0 0 64 ' + alto + '" width="' + ancho + '" height="' + Math.round(ancho * alto / W) + '" role="img" aria-hidden="' + (opts.titulo ? 'false' : 'true') + '"' + (opts.titulo ? ' aria-label="' + esc(opts.titulo) + '"' : '') + (solo && !opts.bloqueada ? ' text-rendering="geometricPrecision"' : '') + '>';
    // La silueta no necesita leer el modelo ni descargar el escudo de la camiseta pendiente.
    if (opts.bloqueada) return svg + '<path d="' + SHIRT + '" fill="currentColor" stroke="#fff" stroke-opacity=".25" stroke-linejoin="round" stroke-width=".85"/></svg>';
    // Un dibujo por uniforme en cada cancha. El resto comparte el grupo, incluidos los escudos y degradados.
    var grupo = opts.grupo ? esc(opts.grupo) : '';
    if (opts.referencia) return svg + '<use href="#' + esc(opts.referencia) + '"/></svg>';
    var id = 'kf' + (++uid);
    var base = color(kit.camiseta, '#8a93a6');
    var m = color(kit.mangas, base);
    var borde = 'rgba(0,0,0,.6)';
    // Las campañas de 2001 y de la Transición ya usan el cuello recortado. El
    // relieve se aplica por debajo de sus escudos y palabras, igual que en Copa.
    var prolijo = kit.cuello && kit.cuello.prolijo;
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
      (kit.confeccion || prolijo ? relieveCamiseta(id) : '') +
      '</g>' + cuello(kit, base, m) + marca(kit.marca) + insignia(kit.insignia) + escudo(kit.escudo, base) + flecha(kit.flecha) + textos(kit.textos, kit.confeccion, id) +
      '<path d="' + (prolijo ? sinEscote(kit.cuello) : SHIRT) + '" fill="none" stroke="' + borde + '" stroke-width="' + (solo ? '.68' : '1') + '" stroke-linejoin="round"/>' +
      '<path d="M14,20.5 L14,29 M50,20.5 L50,29" stroke="rgba(0,0,0,.25)" stroke-width="0.6"/>';
    var figura = solo ? shirt : pantalonYMedias(kit, id, borde) + shirt;
    return svg +
      '<defs><clipPath id="' + id + '"><path d="' + SHIRT + '"/></clipPath>' +
      '<linearGradient id="' + id + 'v" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".17"/><stop offset=".3" stop-color="#000" stop-opacity=".06"/><stop offset=".5" stop-color="#fff" stop-opacity=".07"/><stop offset=".7" stop-color="#000" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".17"/></linearGradient></defs>' +
      (grupo ? '<g id="' + grupo + '">' + figura + '</g>' : figura) + '</svg>';
  }

  var api = { kitFiguraSVG: kitFiguraSVG };
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.kitFiguraSVG = kitFiguraSVG;
})(typeof window !== 'undefined' ? window : null);
