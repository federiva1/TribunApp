// Vercel prerenderiza la portada y las fichas a partir de las mismas plantillas del navegador.
// En local, pasar un directorio de salida separado para conservar index.html.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { seoClub, SLUG_ALIAS } = require('./clubes.js');
const { fuentePublica } = require('./mercado.js');
const equipos = require('../data/equipos.json');
const tecnicos = require('../data/dt_actuales.json');
const { rewrites } = require('../vercel.json');
const root = path.resolve(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(root, 'public'));
assert.notEqual(out, root, 'La salida debe estar separada de las fuentes');
const leer = file => fs.readFileSync(path.join(root, file), 'utf8');
const escribir = (file, html) => fs.writeFileSync(path.join(out, file), html);
const esc = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const base = 'https://www.tribunapp.com.ar/';
const urls = [base, base + 'fixture.html', base + 'tablas.html'];
const plantilla = leer('club.html');
const links = [];
fs.mkdirSync(path.join(out, 'clubes'), {recursive: true});

// Vercel espera public/ al ejecutar un build. Las funciones de api/ se sirven por separado.
const recursos = new Set(['css', 'data', 'escudos', 'fonts', 'fotos', 'img', 'js', 'robots.txt', 'dorsales_reales.json']);
for (const file of fs.readdirSync(root)) {
  if (!recursos.has(file) && !/\.(html|ico|png|webmanifest)$/.test(file)) continue;
  if (file === 'index.html') continue;
  fs.cpSync(path.join(root, file), path.join(out, file), {
    recursive: true,
    filter: src => src !== __filename && src !== path.join(__dirname, 'generar-mercado.cjs') && src !== path.join(root, 'data', 'social', 'preview')
  });
}

// El respaldo editorial queda en el repositorio, fuera de la descarga pública.
const mercadoPublico = JSON.parse(leer('data/mercado.json'));
for (const m of mercadoPublico.movimientos) {
  const fuente = fuentePublica(m);
  if (fuente) m.fuente = { medio: fuente.medio, url: fuente.url };
  else delete m.fuente;
  delete m.ocultarFuente;
  delete m.fuentes;
}
escribir('data/mercado.json', JSON.stringify(mercadoPublico));

function cambiar(html, patron, valor) {
  const nuevo = html.replace(patron, () => valor);
  assert.ok(nuevo !== html, 'Revisar la plantilla para ' + patron);
  return nuevo;
}

// La ficha pública sigue el mercado sin cambiar IDs de votos ni planteles guardados.
const puestos = {Arquero:'keepers', Defensor:'defenders', Lateral:'defenders', Volante:'midfielders', Delantero:'attackers'};
const clave = n => n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
const pases = mercadoPublico.movimientos.filter(m => m.estado === 'confirmado' || m.salidaConfirmada)
  // Una baja puede ser oficial antes de que firme con su próximo club.
  .map(m => m.estado === 'confirmado' ? m : {...m, destino:null})
  .sort((a,b) => a.fecha.localeCompare(b.fecha) || (a.horaRevision || '').localeCompare(b.horaRevision || ''));
const bases = new Map(equipos.map(({slug}) => [slug, JSON.parse(leer('data/planteles/' + slug + '.json'))]));
function plantelClub(slug) {
  // Un mismo fid puede venir con nombre y apodo. Conservar una sola ficha.
  const lista = bases.get(slug).filter((p,i,a) => !p.fid || a.findIndex(j => j.fid === p.fid) === i)
    .map(p => ({...p}));
  for (const m of pases) {
    // El dueño del pase puede ceder al jugador desde otro club de la Liga.
    const anterior = m.origen && m.destino && m.clubDeportivo !== m.destino ? m.clubDeportivo : null;
    const baja = m.origen === slug || anterior === slug || (m.club === slug && m.etiqueta === 'Retiro');
    if (!baja && m.destino !== slug) continue;
    const {nombre, rol} = mercadoPublico.personas[m.persona];
    const puesto = m.rol || rol;
    if (puesto === 'DT') continue;
    const coincide = j => clave(j.name) === clave(nombre);
    const existentes = lista.filter(coincide);
    assert.ok(existentes.length < 2, 'Revisar homónimos en ' + slug + ' para ' + nombre);
    if (baja && existentes.length) lista.splice(lista.indexOf(existentes[0]), 1);
    if (m.destino === slug && !baja) {
      const mercadoId = 'mercado-' + m.persona;
      if (existentes.length) {
        existentes[0].mercadoId = mercadoId;
        continue;
      }
      assert.ok(puestos[puesto], 'Revisar puesto de ' + nombre);
      // Si cambia de club en la Liga, conservar su identidad pero no su dorsal.
      const origen = [anterior, m.origen].map(c => bases.get(c)?.filter(coincide)).find(js => js?.length) || [];
      const fid = origen.length === 1 ? origen[0].fid : undefined;
      lista.push({name:nombre, position:puestos[puesto], num:'', fid, mercadoId});
    }
  }
  return lista;
}
fs.mkdirSync(path.join(out, 'data/planteles-club'), {recursive:true});

for (const { slug } of equipos) {
  const alias = SLUG_ALIAS[slug];
  const ruta = 'clubes/' + slug + '.html';
  assert.ok(alias && rewrites.some(r => r.source.startsWith('/:alias(' + alias + '|') &&
    r.destination === '/' + ruta + '?c=' + slug), 'Falta la ruta de ' + slug);
  const seo = seoClub(slug);
  const titulo = esc(seo.titulo);
  const descripcion = esc(seo.descripcion);
  const nombre = esc(seo.nombre);
  const jugadores = plantelClub(slug);
  escribir('data/planteles-club/' + slug + '.json', JSON.stringify(jugadores));
  const resumen = '<noscript><p>DT · ' + esc(tecnicos[slug]) + '</p><h2>Plantel 2027</h2><ul>' +
    jugadores.map(j => '<li>' + esc(j.name) + '</li>').join('') +
    '</ul><a href="/fixture.html">Fixture</a> · <a href="/">Todos los clubes</a></noscript>';
  let html = cambiar(plantilla, '<html lang="es">', '<html lang="es" data-club="' + slug + '">');
  html = cambiar(html, /<title>TribunApp<\/title>[\s\S]*?<meta property="og:description"[^>]*>/,
    '<title>' + titulo + '</title>\n' +
    '<meta name="description" content="' + descripcion + '">\n' +
    '<link rel="canonical" href="' + seo.url + '">\n' +
    '<meta property="og:url" content="' + seo.url + '">\n' +
    '<meta property="og:title" content="' + titulo + '">\n' +
    '<meta property="og:description" content="' + descripcion + '">');
  html = cambiar(html, 'id="club-nombre-header">Cargando...', 'id="club-nombre-header">' + nombre);
  html = cambiar(html, 'id="club-escudo-header" src=""', 'id="club-escudo-header" src="/escudos/' + slug + '.png"');
  html = cambiar(html, '<div class="club-grid" hidden>', resumen + '\n  <div class="club-grid" hidden>');
  escribir(ruta, html);
  urls.push(seo.url);
  links.push('<a href="/' + alias + '">' + nombre + '</a>');
}
assert.equal(new Set(urls).size, 33);
const inicio = cambiar(leer('index.html'), '<div id="loading-state" hidden>', '<noscript><nav aria-label="Clubes">' +
  links.join(' · ') + '</nav></noscript>\n  <div id="loading-state" hidden>');
fs.mkdirSync(path.join(out, 'mercado-de-pases'), {recursive:true});
fs.mkdirSync(path.join(out, 'noticias'), {recursive:true});
const portada = require('./generar-mercado.cjs')({ inicio, equipos, urls, escribir, esc, cambiar });
escribir('index.html', portada);
escribir('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map(url => '  <url><loc>' + esc(url) + '</loc></url>').join('\n') + '\n</urlset>\n');
console.log(equipos.length + ' fichas generadas, ' + urls.length + ' URLs en el sitemap');
