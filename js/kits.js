// Kits de los clubes — fuente ÚNICA (la usan club.html y estadisticas.html).
// Colores tomados del escudo (ver js/club-colors.js). Se renderiza como fondo de los
// "kit chips" (formación, puntajes, avatares de jugadores) vía kitBackground().
//
// type:  solid | stripesV | stripesH | halves | band | bandV | sash | sashR
//   - stripesV/H : bastones (verticales/horizontales). `div` opcional = divisor del
//                  ancho de bastón (más alto = bastones más finos; default 6).
//   - band  : franja horizontal del 2º color sobre base del 1º.
//   - bandV : franja vertical del 2º color sobre base del 1º (centrada, ancha).
//   - sash  : banda diagonal del 2º color ↘ (arriba-izq → abajo-der).
//   - sashR : banda diagonal del 2º color ↙ (arriba-der → abajo-izq).
var KITS = {
  godoycruz:                { type: 'stripesV', colors: ['#154ba6','#fff'], div: 7 },
  deportivomadryn:          { type: 'stripesV', colors: ['#171717','#f4bf23'] },
  // Colores de referencia para Campañas cuando todavía no hay camiseta histórica.
  nuevachicago:              { type: 'stripesV', colors: ['#108049','#111111'], div: 7 },
  quilmes:                   { type: 'solid', colors: ['#ffffff'] },
  caracas:                   { type: 'solid', colors: ['#c91a25'] },
  santoslaguna:              { type: 'stripesH', colors: ['#ffffff','#008251'], div: 7 },
  atleticoparanaense:        { type: 'stripesV', colors: ['#c72033','#121212'], div: 7 },
  anzoategui:                { type: 'solid', colors: ['#f7c729'] },
  thestrongest:              { type: 'stripesV', colors: ['#f7c22b','#151515'], div: 7 },
  unionespanola:             { type: 'solid', colors: ['#ce182a'] },
  nacionalpy:                { type: 'solid', colors: ['#ffffff'] },
  cruzeiro:                  { type: 'solid', colors: ['#1347ac'] },
  bolivar:                   { type: 'solid', colors: ['#87cff2'] },
  // Clubes externos del mercado de pases
  cerroporteno:             { type: 'stripesV', colors: ['#112f75','#d71920'], div: 6 },
  deportivoarmenio:         { type: 'solid', colors: ['#b4142d','#172d62'] },
  houstondynamo:            { type: 'solid', colors: ['#ff6b00','#101820'] },
  alqadsiah:                { type: 'solid', colors: ['#c60000','#ffd700'] },
  botafogo:                 { type: 'stripesV', colors: ['#111','#fff'], div: 7 },
  atlanta:                  { type: 'stripesV', colors: ['#073b8f','#ffce00'], div: 7 },
  flamengo:                 { type: 'stripesH', colors: ['#bd1025','#101010'], div: 5 },
  vascodagama:              { type: 'sashR', colors: ['#141414','#fff'] },
  deportivomaipu:           { type: 'sashR', colors: ['#da1024','#fff'] },
  arsenalsarandi:           { type: 'sashR', colors: ['#45bce7','#ec1e2a'] },
  sportivobelgrano:         { type: 'solid', colors: ['#008449'] },
  losandes:                 { type: 'stripesV', colors: ['#e5232c','#fff'], div: 7 },
  udeconcepcion:            { type: 'solid', colors: ['#ffdc00'] },
  remo:                     { type: 'solid', colors: ['#101a38'] },
  internacional:            { type: 'solid', colors: ['#d71920'] },
  newyorkcity:              { type: 'solid', colors: ['#6cace4'] },
  sportivoluqueno:          { type: 'stripesV', colors: ['#16439a','#ffcf00'], div: 7 },
  tigresuanl:               { type: 'band', colors: ['#ffca05','#0057a5'] },
  ajax:                     { type: 'bandV', colors: ['#fff','#d2122e'] },
  mitresde:                 { type: 'stripesV', colors: ['#ffce00','#151515'], div: 7 },
  atlas:                    { type: 'halves', colors: ['#c8192e','#141414'] },
  copenhague:               { type: 'solid', colors: ['#ffffff'] },
  melgar:                   { type: 'halves', colors: ['#141414','#d71920'] },
  ohiggins:                 { type: 'solid', colors: ['#7acdee'] },
  deportivogarcilaso:       { type: 'solid', colors: ['#89d3f4'] },
  cerrouy:                  { type: 'stripesV', colors: ['#61bde7','#fff'], div: 7 },
  ferro:                    { type: 'solid', colors: ['#14643d'] },
  deportivocali:            { type: 'solid', colors: ['#008753'] },
  queretaro:                { type: 'stripesV', colors: ['#141414','#1460b8'], div: 5 },
  ucatolicachile:           { type: 'band', colors: ['#ffffff','#1255ae'] },
  penarol:                  { type: 'stripesV', colors: ['#ffcb05','#101010'], div: 7 },
  fortaleza:                { type: 'stripesH', colors: ['#135ca0','#e51c2b'], div: 5 },
  alianzalima:              { type: 'stripesV', colors: ['#101e42','#fff'], div: 5 },
  intermilan:               { type: 'stripesV', colors: ['#161616','#103abc'], div: 5 },
  barcelonasc:              { type: 'solid', colors: ['#ffdc00'] },
  chelsea:                  { type: 'solid', colors: ['#034694'] },
  villarreal:               { type: 'solid', colors: ['#ffec00'] },
  levante:                  { type: 'stripesV', colors: ['#103c78','#a41c39'], div: 5 },
  osasuna:                  { type: 'solid', colors: ['#d5122b'] },
  ucatolicaecuador:         { type: 'solid', colors: ['#70c7ed'] },
  estrasburgo:              { type: 'band', colors: ['#1357b5','#082c71'] },
  laferrere:                { type: 'bandV', colors: ['#fff','#008744'] },
  independientedelvalle:    { type: 'stripesV', colors: ['#14141a','#185199'], div: 5 },
  pumas:                    { type: 'solid', colors: ['#f8f7ef'] },
  eldense:                  { type: 'stripesV', colors: ['#093483','#ba001a'], div: 5 },
  juarez:                   { type: 'svg', colors: ['#74be20'], svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><path fill="#151719" d="M0 0L5 9V31L0 40ZM40 0L35 9V31L40 40Z"/></svg>' },
  leon:                     { type: 'solid', colors: ['#00854a'] },
  colegiales:               { type: 'svg', colors: ['#df1529'], svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><path fill="#142770" stroke="#ffda16" stroke-width="2" d="M4 -2H13V42H4ZM27 -2H36V42H27Z"/></svg>' },
  universidaddechile:       { type: 'solid', colors: ['#033ba6'] },
  independientemedellin:    { type: 'solid', colors: ['#db1728'] },
  colon:                    { type: 'halves', colors: ['#e2181f','#141414'] },
  sanmartindesanjuan:       { type: 'stripesV', colors: ['#008949','#101010'], div: 5 },
  gimnasiajujuy:            { type: 'stripesV', colors: ['#75c6e8','#fff'], div: 5 },
  arissalonica:             { type: 'stripesV', colors: ['#ffcd00','#111'], div: 5 },
  universitario:            { type: 'solid', colors: ['#fff1ce'] },
  corinthians:              { type: 'solid', colors: ['#ffffff'] },
  brujas:                   { type: 'stripesV', colors: ['#009ddb','#101010'], div: 5 },
  cruzazul:                 { type: 'solid', colors: ['#0051bc'] },
  monterrey:                { type: 'stripesV', colors: ['#102344','#fff'], div: 5 },
  bucaramanga:              { type: 'solid', colors: ['#f8da00'] },
  olimpia:                  { type: 'band', colors: ['#fff','#181818'] },
  guarani:                  { type: 'stripesV', colors: ['#ffce00','#121212'], div: 5 },
  nacionaluy:               { type: 'solid', colors: ['#fff'] },
  gremio:                   { type: 'svg', colors: ['#fff'], svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><path fill="#1398d7" d="M0 0H8V40H0ZM20 0H28V40H20Z"/><path fill="#121212" d="M10 0H18V40H10ZM30 0H38V40H30Z"/></svg>' },
  vitoria:                  { type: 'stripesH', colors: ['#db1d26','#151515'], div: 7 },
  necaxa:                   { type: 'stripesV', colors: ['#e60025','#fff'], div: 7 },
  leonesdelnorte:           { type: 'stripesV', colors: ['#d71e21','#191919'], div: 5 },
  juventuddelaspiedras:     { type: 'stripesV', colors: ['#175291','#fff'], div: 5 },
  juventudantoniana:        { type: 'stripesV', colors: ['#312880','#fff'], div: 7 },
  deportivomoron:           { type: 'band', colors: ['#fff','#ea1526'] },
  atleticonacional:         { type: 'stripesV', colors: ['#008344','#fff'], div: 7 },
  libertad:                 { type: 'stripesV', colors: ['#171717','#fff'], div: 7 },
  estudiantesderiocuarto:   { type: 'solid', colors: ['#009dde'] },
  racingcordoba:            { type: 'stripesV', colors: ['#009fda','#fff'], div: 5 },
  sanmartindetucuman:       { type: 'stripesV', colors: ['#e01b17','#fff'], div: 5 },
  estudiantesba:            { type: 'stripesV', colors: ['#171517','#fff'], div: 5 },
  fcsb:                     { type: 'stripesV', colors: ['#e32a35','#1245ae'], div: 5 },
  lille:                    { type: 'svg', colors: ['#ed1633'], svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><path d="M0 7L20 21L40 7" fill="none" stroke="#17214c" stroke-width="6"/></svg>' },
  colocolo:                 { type: 'svg', colors: ['#fff'], svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><path d="M0 40V0H40V40M13 0L20 9L27 0" fill="none" stroke="#161619" stroke-width="5"/></svg>' },
  // Ya definidos
  sarmiento:                { type: 'solid',    colors: ['#1b8a3e'] },
  argentinosjuniors:        { type: 'sash',     colors: ['#e12026', '#ffffff'] },
  atleticotucuman:          { type: 'stripesV', colors: ['#53b7e8', '#ffffff'] },
  independiente:            { type: 'solid', colors: ['#ed1c24'] },
  lanus:                    { type: 'solid', colors: ['#9f2b54'] },
  independienterivadavia:   { type: 'solid',    colors: ['#291670'] },

  // Fecha 1 (definidos con el usuario)
  belgrano:                 { type: 'solid',    colors: ['#1fbcea'] },
  rosariocentral:           { type: 'stripesV', colors: ['#063f7c', '#f9e800'] },
  defensayjusticia:         { type: 'sashR',    colors: ['#016b2c', '#fde100'] },
  aldosivi:                 { type: 'stripesV', colors: ['#2f9e5c', '#f2d91f'] },
  gimnasiamendoza:          { type: 'stripesV', colors: ['#171717', '#ffffff'], div: 11 },
  centralcordobadesantiago: { type: 'stripesV', colors: ['#171717', '#ffffff'], div: 7 },
  racingclub:               { type: 'stripesV', colors: ['#3f9fd6', '#ffffff'] },
  gimnasialp:               { type: 'band',     colors: ['#ffffff', '#24246b'] },
  instituto:                { type: 'stripesV', colors: ['#e2181f', '#ffffff'] },
  banfield:                 { type: 'stripesV', colors: ['#2e8b40', '#ffffff'] },
  huracan:                  { type: 'bandV',    colors: ['#ffffff', '#e2231a'] },
  clubatleticoplatense:     { type: 'solid',    colors: ['#6a4423'] },
  union:                    { type: 'stripesV', colors: ['#e11b22', '#ffffff'], div: 11 },

  // Fecha 2 / correcciones
  barracascentral:          { type: 'stripesV', colors: ['#d4232a', '#ffffff'] },
  bocajuniors:              { type: 'band',     colors: ['#03448b', '#f4c300'] },
  estudiantes:              { type: 'stripesV', colors: ['#e2181f', '#ffffff'] },
  newellsoldboys:           { type: 'halves',   colors: ['#e2181f', '#141414'] },   // izq rojo, der negro
  deportivoriestra:         { type: 'band',     colors: ['#ffffff', '#171717'] },   // franja horizontal negra
  riverplate:               { type: 'sashR',    colors: ['#ffffff', '#e0142b'] },   // banda roja diagonal ↙
  sanlorenzo:               { type: 'stripesV', colors: ['#1f3d6b', '#d4232a'] },   // azulgrana
  talleres:                 { type: 'stripesV', colors: ['#2a3566', '#ffffff'] },
  tigre:                    { type: 'bandV',    colors: ['#182a8a', '#d4232a'] },   // azul | rojo | azul
  velezsarsfield:           { type: 'svg', colors: ['#ffffff'], svg: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><path d='M4 3 L50 78 L96 3 L70 3 L50 52 L30 3 Z' fill='%230c4f9e'/></svg>" },

  // Rivales de copa (slug derivado del nombre api-sports, no están en CLUBES_CONFIG)
  santafe:                  { type: 'svg', colors: ['#ffffff'], svg: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' fill='white'/><rect width='100' height='28' fill='%23d7182a'/><circle cx='70' cy='66' r='10' fill='%23d7182a'/></svg>" },   // Ind. Santa Fe: rojo arriba + puntito
  fluminense:               { type: 'svg', colors: ['#ffffff'], svg: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' fill='white'/><rect x='0' width='20' height='100' fill='%23861638'/><rect x='40' width='20' height='100' fill='%23107a42'/><rect x='80' width='20' height='100' fill='%23861638'/></svg>" },   // tricolor: graná | blanco | verde
  saopaulo:                 { type: 'svg', colors: ['#ffffff'], svg: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' fill='white'/><rect y='32' width='100' height='17' fill='%23e2231a'/><rect y='49' width='100' height='17' fill='%23141414'/></svg>" },   // blanco con franjas roja y negra
  corinthians:              { type: 'solid',    colors: ['#ffffff'] },   // titular blanca lisa
  atleticomg:               { type: 'stripesV', colors: ['#141414', '#ffffff'] },   // Atlético Mineiro: bastones negros y blancos
  palmeiras:                { type: 'solid',    colors: ['#006437'] },   // verde liso (final Libertadores 2026)
};

// Kit del club; si no tiene uno definido, sólido con su color de escudo (club-colors.js).
function clubKit(slug) {
  if (typeof KITS !== 'undefined' && KITS[slug]) return KITS[slug];
  var cc = (typeof CLUB_COLORS !== 'undefined' && CLUB_COLORS[slug]) || {};
  var cfg = (typeof CLUBES_CONFIG !== 'undefined' && CLUBES_CONFIG[slug]) || {};
  return { type: 'solid', colors: [cc.primary || cfg.color || '#444'] };
}

// `background` CSS del kit, con anchos proporcionales al tamaño del chip.
// SVG → data: URI apto para un url() sin comillas. Se normaliza el '%23' que traen
// los kits (el '#' de los colores ya viene escapado) antes de encodear, para no
// terminar con un doble escape '%2523'. encodeURIComponent deja pasar ' ( ),
// que en un url() sin comillas también rompen, así que se encodean aparte.
function _svgUri(svg) {
  return encodeURIComponent(String(svg || '').replace(/%23/g, '#'))
    .replace(/[()']/g, function (c) { return '%' + c.charCodeAt(0).toString(16).toUpperCase(); });
}

function kitBackground(kit, size) {
  var a = kit.colors[0], b = kit.colors[1] || '#ffffff';
  var w = Math.max(3, Math.round(size / (kit.div || 6)));
  switch (kit.type) {
    case 'stripesV': return 'repeating-linear-gradient(90deg, ' + a + ' 0 ' + w + 'px, ' + b + ' ' + w + 'px ' + (2 * w) + 'px)';
    case 'stripesH': return 'repeating-linear-gradient(0deg, ' + a + ' 0 ' + w + 'px, ' + b + ' ' + w + 'px ' + (2 * w) + 'px)';
    case 'halves':   return 'linear-gradient(90deg, ' + a + ' 0 50%, ' + b + ' 50% 100%)';
    case 'band':     return 'linear-gradient(0deg, ' + a + ' 0 36%, ' + b + ' 36% 64%, ' + a + ' 64% 100%)';
    case 'bandV':    return 'linear-gradient(90deg, ' + a + ' 0 33%, ' + b + ' 33% 67%, ' + a + ' 67% 100%)';
    case 'sash':     return 'linear-gradient(45deg, ' + a + ' 0 42%, ' + b + ' 42% 58%, ' + a + ' 58% 100%)';
    case 'sashR':    return 'linear-gradient(-45deg, ' + a + ' 0 42%, ' + b + ' 42% 58%, ' + a + ' 58% 100%)';
    // OJO: el valor que devuelve esta función también se interpola en atributos
    // style="..." armados con innerHTML (tribunapp-equipo.html, estadisticas.html),
    // así que NO puede contener comillas: una comilla doble cerraba el atributo y
    // el resto del CSS se volcaba como texto en la página. Por eso el data: URI va
    // sin comillas y percent-encodeado — url() sin comillas tampoco admite espacios,
    // comillas simples ni paréntesis. Cualquier tipo nuevo debe respetar lo mismo.
    case 'svg':      return (a || '#ffffff') + ' url(data:image/svg+xml,' + _svgUri(kit.svg) + ') center/100% no-repeat';
    default:         return a;
  }
}

// Números siempre en blanco con contorno oscuro (legibles sobre cualquier patrón).
var NUM_OUTLINE = '-1px -1px 0 rgba(0,0,0,0.55),1px -1px 0 rgba(0,0,0,0.55),'
  + '-1px 1px 0 rgba(0,0,0,0.55),1px 1px 0 rgba(0,0,0,0.55),0 2px 3px rgba(0,0,0,0.5)';
