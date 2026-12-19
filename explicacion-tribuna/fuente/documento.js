// Genera explicacion-tribuna/TribunApp-como-funciona.docx
//   node explicacion-tribuna/fuente/documento.js   (antes: python explicacion-tribuna/fuente/diagramas.py)
const fs = require('fs');
const path = require('path');
const { Document, Packer, Paragraph, TextRun, HeadingLevel, ImageRun, Table, TableRow, TableCell,
  WidthType, ShadingType, AlignmentType, LevelFormat, PageBreak, BorderStyle, Footer, PageNumber } = require('docx');

const BASE = path.resolve(__dirname, '..');
const DIAG = path.join(BASE, 'diagramas');
const ANCHO = 9026;            // A4 con márgenes de 1": ancho útil en DXA
const AZUL = '2563B8';

// ---------- helpers ----------
const runs = (txt) => {
  // **negrita** dentro del texto
  const out = [];
  txt.split(/(\*\*[^*]+\*\*)/).forEach(s => {
    if (!s) return;
    if (s.startsWith('**')) out.push(new TextRun({ text: s.slice(2, -2), bold: true }));
    else out.push(new TextRun(s));
  });
  return out;
};
const P = (txt, opts = {}) => new Paragraph({ children: runs(txt), spacing: { after: 120 }, ...opts });
const H1 = (t, salto = false) => new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: salto, children: [new TextRun(t)] });
const H2 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)] });
const B = (txt, nivel = 0) => new Paragraph({ numbering: { reference: 'vinetas', level: nivel }, children: runs(txt), spacing: { after: 60 } });
const N = (txt, ref = 'pasos') => new Paragraph({ numbering: { reference: ref, level: 0 }, children: runs(txt), spacing: { after: 60 } });
const SALTO = () => new Paragraph({ children: [new PageBreak()] });
const NOTA = (txt) => new Paragraph({
  children: runs(txt), spacing: { before: 120, after: 160 },
  shading: { type: ShadingType.CLEAR, fill: 'EAF1FB', color: 'auto' },
  border: { left: { style: BorderStyle.SINGLE, size: 18, color: AZUL, space: 8 } },
  indent: { left: 200, right: 200 },
});

function IMG(archivo, pie) {
  const buf = fs.readFileSync(path.join(DIAG, archivo));
  const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20);
  const ancho = 600;
  return [
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120, after: 60 },
      children: [new ImageRun({ type: 'png', data: buf, transformation: { width: ancho, height: Math.round(ancho * h / w) },
        altText: { title: pie, description: pie, name: archivo } })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 },
      children: [new TextRun({ text: pie, italics: true, size: 18, color: '555555' })] }),
  ];
}

const borde = { style: BorderStyle.SINGLE, size: 4, color: 'C9D2DE' };
const bordes = { top: borde, bottom: borde, left: borde, right: borde };
function TABLA(cols, filas, anchos) {
  const total = anchos.reduce((a, b) => a + b, 0);
  const celda = (txt, i, head) => new TableCell({
    borders: bordes, width: { size: anchos[i], type: WidthType.DXA },
    shading: head ? { fill: '1F3A5F', type: ShadingType.CLEAR, color: 'auto' } : undefined,
    margins: { top: 70, bottom: 70, left: 110, right: 110 },
    children: [new Paragraph({ children: head ? [new TextRun({ text: txt, bold: true, color: 'FFFFFF', size: 19 })] : runs(txt) })],
  });
  return new Table({
    width: { size: total, type: WidthType.DXA }, columnWidths: anchos,
    rows: [new TableRow({ tableHeader: true, children: cols.map((c, i) => celda(c, i, true)) }),
      ...filas.map(f => new TableRow({ children: f.map((c, i) => celda(c, i, false)) }))],
  });
}
const ESP = () => new Paragraph({ children: [], spacing: { after: 120 } });

// ---------- contenido ----------
const c = [];

// Portada
c.push(new Paragraph({ spacing: { before: 2400, after: 200 }, alignment: AlignmentType.CENTER,
  children: [new TextRun({ text: 'TribunApp', bold: true, size: 72, color: AZUL })] }));
c.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 400 },
  children: [new TextRun({ text: 'Cómo funciona la página', size: 40 })] }));
c.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 },
  children: [new TextRun({ text: 'Esquema, flujo de la información y procesos, explicados con diagramas y en palabras', size: 24, color: '555555' })] }));
c.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 },
  children: [new TextRun({ text: 'www.tribunapp.com.ar · Estado al 29 de noviembre de 2026 (playoffs del Clausura)', size: 22, color: '555555' })] }));
c.push(SALTO());

// Índice
c.push(H1('Índice'));
['1. Qué es TribunApp', '2. Esquema general', '3. De dónde sale la información', '4. Mapa del sitio',
  '5. Cómo funciona cada sección para el hincha', '6. Los votos de la gente', '7. El ciclo de un partido',
  '8. Procesos paso a paso (cerrar un partido, fixtures, planteles, placas, publicar, correcciones)',
  '9. Las skills: cómo se le piden las cosas a Claude', '10. Ramas, entornos y previews',
  '11. Reglas de seguridad', '12. Problemas conocidos y cómo reconocerlos', '13. Glosario']
  .forEach(t => c.push(P(t, { spacing: { after: 60 } })));


// 1
c.push(H1('1. Qué es TribunApp', true));
c.push(P('TribunApp es una web para los hinchas de los **30 clubes de la Liga Profesional Argentina** (y de los clubes argentinos en la Libertadores y la Sudamericana). La idea es que el hincha tenga algo para hacer **antes, durante y después** de cada partido de su club:'));
c.push(TABLA(['Antes del partido', 'Durante', 'Después'], [
  ['Armar su formación para el próximo partido y votarla en la encuesta del club', 'Seguir el partido en vivo: marcador, formaciones en cancha y estadísticas', 'Puntuar a los jugadores que jugaron (durante 48 horas)'],
  ['Ver qué equipos armó la gente', 'Ver la ficha del partido', 'Ver los promedios de la gente y el ranking acumulado'],
  ['Descargar o compartir la placa de su formación', '', 'Ver estadísticas del partido y del torneo, y las tablas'],
], [3008, 3009, 3009]));
c.push(ESP());
c.push(H2('Objetivos'));
c.push(B('**Participación**: algo para hacer antes (formación) y después (puntajes), y ver lo que votó el resto.'));
c.push(B('**Contenido para compartir**: placas descargables, links cortos (/boca, /armar/boca-river, /puntuar/boca-river) y placas para redes (@tribunAppFutbol en X).'));
c.push(B('**Datos de calidad**: estadísticas individuales tipo FotMob por partido y acumuladas.'));
c.push(B('**Operación barata y simple**: sitio estático, sin servidores propios. El único costo fijo es api-sports. Se opera a mano con Claude, desde la compu o desde el celular.'));
c.push(B('**Sin fricción**: no hay que registrarse. Cada dispositivo vota como invitado.'));


// 2
c.push(H1('2. Esquema general', true));
c.push(P('La página no tiene un servidor propio que "piense": son **páginas fijas** (HTML y JavaScript) que leen **archivos de datos** (JSON) guardados en el repositorio de GitHub. Esos archivos los generan **scripts de Python** que consultan dos fuentes externas (api-sports y FotMob). Cada vez que se sube un cambio a la rama master de GitHub, **Vercel** lo publica solo en www.tribunapp.com.ar en alrededor de un minuto.'));
c.push(P('Hay dos excepciones a "todo son archivos": los **votos de la gente** van a una base de datos (Supabase), y el **partido en vivo** se consulta en el momento a través de un pequeño intermediario en Vercel (el proxy) que guarda la clave de api-sports.'));
c.push(...IMG('1-esquema-general.png', 'Diagrama 1 · Esquema general: fuentes, scripts, datos, publicación y web'));
c.push(TABLA(['Pieza', 'Qué es', 'Para qué se usa'], [
  ['**Páginas (frontend)**', 'HTML + CSS + JavaScript puro, sin framework', 'Todo lo que ve el hincha. Cada página es un archivo; el código compartido está en js/'],
  ['**GitHub (rama master)**', 'El repositorio federiva1/TribunApp', 'La fuente de verdad: todo el código y todos los datos. Cada cambio queda en el historial y se puede revertir'],
  ['**Vercel**', 'El hosting', 'Publica cada commit de master. Además corre dos funciones: el proxy de api-sports (con la clave) y el puente a FotMob'],
  ['**api-sports**', 'API de fútbol (plan pago)', 'Fixtures, horarios, estados, resultados, formaciones y eventos en vivo, tablas'],
  ['**FotMob**', 'Sitio de estadísticas', 'Estadísticas por jugador, posiciones reales en cancha, mapas de calor y planteles'],
  ['**Supabase**', 'Base de datos (plan gratis)', 'Guarda las formaciones y los puntajes que envía la gente'],
  ['**Scripts Python**', 'Carpeta scripts/', 'Generan y actualizan todos los archivos de data/. Los corre Claude con las skills'],
], [2100, 2800, 4126]));


// 3
c.push(H1('3. De dónde sale la información'));
c.push(P('Cada dato de la página tiene una fuente y un camino. La regla es **una sola fuente por momento**: mientras el partido se juega manda api-sports; cuando termina, la ficha queda guardada con los datos de FotMob, que son más completos. Así los números no cambian de una pantalla a otra.'));
c.push(TABLA(['Dato', 'Fuente', 'Cómo llega a la web', 'Cuándo se actualiza'], [
  ['Fixture, horarios y resultados', 'api-sports', 'data/fixtures/liga.json y copas.json (scripts)', 'A mano: al cerrar cada partido y cuando hay cambios de horario'],
  ['Partido en vivo (marcador, goles, cambios)', 'api-sports; si falta algo, FotMob', 'En el momento, por el proxy de Vercel', 'Cada 60 segundos, solo'],
  ['Ficha del partido (formaciones, estadísticas por jugador)', 'api-sports + FotMob', 'data/partidos/{id}.json', 'Al cerrar el partido'],
  ['Mapas de calor', 'FotMob', 'data/mapas/{id}.json', 'Al cerrar el partido (salen solos)'],
  ['Tabla de posiciones', 'api-sports', 'En el momento, corregida con los partidos que la API todavía no contó', 'Sola; si la API falla, se usa un respaldo guardado'],
  ['Planteles (dorsal, nombre, posición)', 'FotMob + api-sports para dorsales', 'data/planteles/{club}.json', 'A mano, cada 1-3 fechas o ante altas y bajas'],
  ['Ajustes a mano', 'Nosotros', 'data/planteles_overrides.json, dt_overrides.json, puntajes_abiertos.json, horarios_overrides.json, playoffs.json', 'Cuando hace falta corregir algo'],
  ['Formaciones y puntajes de la gente', 'Los hinchas', 'Supabase', 'En el momento en que votan'],
], [2200, 1800, 2700, 2326]));
c.push(ESP());
c.push(NOTA('**Por qué dos fuentes externas**: api-sports marca el final del partido al instante y tiene el vivo; FotMob tiene estadísticas por jugador mucho más ricas y las posiciones reales en la cancha. Si api-sports se atrasa o trae datos incompletos, los scripts lo tapan con FotMob automáticamente.'));
c.push(...IMG('7-en-vivo.png', 'Diagrama 2 · En vivo: el navegador pregunta al proxy y, si hace falta, a FotMob'));


// 4
c.push(H1('4. Mapa del sitio', true));
c.push(...IMG('2-mapa-del-sitio.png', 'Diagrama 3 · Páginas y cómo se navega entre ellas'));
c.push(TABLA(['Página', 'Dirección', 'Qué muestra'], [
  ['**Inicio**', '/', 'Tira EN JUEGO con los partidos en vivo, posiciones por zona, cuadro de playoffs (con los resultados reales y simulable) y copas (cruces o campeón)'],
  ['**Club**', '/boca, /river… · copa: /boca/sudamericana', 'La app de cada club: próximo partido, últimos 5 (solo si sigue en competencia), tiles Formación, Puntajes (solo si el club sigue jugando), Estadísticas, Est. TribunApp, Armá tu plantel (en la liga) y el plantel por puesto'],
  ['**Armá tu plantel**', 'plantel.html?c={club}', 'El plantel que el hincha quiere para 2027: descartar, sumar refuerzos de cualquier club, crear jugadores, cambiar números, elegir su 11 y bajar las imágenes'],
  ['**Landing del partido**', '/armar/boca-river · /puntuar/boca-river', 'Link para compartir. Lo que muestra depende del estado del partido: antes, "¿qué equipo armás?"; en vivo, link a la ficha; después, "¿a quién puntuás?" y lo que votó la gente'],
  ['**Fixture**', 'fixture.html', 'Por fecha (liga) y por ronda (copas). En cada partido: ⓪ Armá tu formación, ① Ficha, ② Estadísticas, ③ Puntuar jugadores'],
  ['**Ficha del partido**', 'estadisticas.html?p={id}', 'Estadísticas de equipo, Formaciones (tocando un jugador sale su mapa de calor y sus números) y Tabla de jugadores'],
  ['**Estadísticas**', 'estadisticas-torneo.html', 'Goleadores y asistidores del torneo y los 30 clubes'],
  ['**Stats del club**', 'equipo.html?c={club}', 'Tabla tipo FotMob que suma los partidos elegidos, con filtros y exportación a Excel. Con un solo partido elegido muestra su ficha'],
  ['**TribunApp (votos)**', 'estadisticas-tribunapp.html → tribunapp-equipo.html', 'Lo que votó la gente de cada club, agrupado por partido real y acumulado'],
  ['**Tablas**', 'tablas.html', 'Torneo actual (zonas A y B), Anual y Promedios'],
], [2000, 2600, 4426]));


// 5
c.push(H1('5. Cómo funciona cada sección para el hincha', true));
c.push(H2('Armá tu formación'));
c.push(B('El banco muestra el plantel del club en cajas por puesto (arqueros, defensores, mediocampistas y delanteros). Se arma tocando o arrastrando jugadores a la cancha.'));
c.push(B('Con 11 jugadores se habilitan descargar y compartir la placa, y **Enviar a encuesta** (un voto por dispositivo y por partido).'));
c.push(B('Siempre se vota para el **próximo partido** del club. Si el club no tiene próximo partido (eliminado o terminó el torneo), la cancha se puede usar igual, pero no se puede enviar.'));
c.push(B('"+ Crear" agrega un jugador inventado: sirve para la placa, pero con un inventado en cancha no se puede enviar a la encuesta.'));
c.push(B('Al enviar se ven las barras con el porcentaje de elección de cada jugador y los equipos de la gente.'));
c.push(H2('Poné tu puntaje'));
c.push(B('Se abre cuando la ficha del partido ya está cargada (es decir, cuando se **cerró el partido**) y se cierra sola **48 horas después del inicio**. Ese número se cambia en un único lugar del código.'));
c.push(B('Se puntúa del 1 al 10 a los que **jugaron** (titulares, suplentes que entraron y DT). A un suplente se le puede poner S/P (sin puntaje), que no cuenta para ningún promedio.'));
c.push(B('Para reabrir un partido fuera de las 48 horas existe un archivo de extensión manual (data/puntajes_abiertos.json).'));
c.push(B('El acumulado ordena con un promedio ajustado (como el de IMDb), así un partido aislado muy bueno no supera a un rendimiento sostenido.'));
c.push(H2('Armá tu plantel'));
c.push(B('Se entra desde el menú de cada club, en la liga. Arranca con el plantel de hoy, cada jugador en su puesto (lateral, central, volante central, extremo…). El puesto sale de FotMob, acomodado a nuestra línea, y se corrige a mano en data/planteles_puestos_overrides.json.'));
c.push(B('Se puede descartar, sumar refuerzos de cualquier club de la liga, crear jugadores que no están, mover a cualquiera de puesto y cambiar los números (si el número está ocupado, se intercambian).'));
c.push(B('En la pestaña **Tu 11** se elige el equipo titular con ese plantel. Se bajan imágenes del plantel (cancha o lista) y del 11. No hace falta cuenta: queda guardado en el navegador.'));
c.push(B('En los clubes que ya no juegan, el botón va segundo y "Poné tu puntaje" sale del menú. En los que todavía juegan (próximo partido o puntajes abiertos) quedan los puntajes y el plantel va al final. Se acomoda solo: con el torneo siguiente los puntajes vuelven en todos.'));
c.push(H2('En vivo'));
c.push(B('La web pregunta cada 60 segundos qué partidos se están jugando y muestra solo los nuestros (liga y copas).'));
c.push(B('La ficha en vivo muestra la cancha con las formaciones, goles, tarjetas y cambios, y las estadísticas. Si api-sports no trae algo, lo completa FotMob.'));
c.push(H2('Estadísticas'));
c.push(B('**Del partido**: estadísticas de los dos equipos, la cancha con las posiciones reales y la tabla de jugadores. Tocando un jugador se ve su mapa de calor y sus números.'));
c.push(B('**Del club**: tabla que suma los partidos elegidos, con filtros de jugadores y columnas y exportación a Excel.'));
c.push(B('**Est. TribunApp**: lo que votó la gente, agrupado por partido real.'));
c.push(H2('Tablas y playoffs'));
c.push(B('La tabla sale de api-sports y se **corrige** con los partidos terminados que la API todavía no contó (la API suele atrasarse horas).'));
c.push(B('El cuadro de playoffs del inicio toma los resultados reales de liga.json: una llave jugada muestra el resultado (con penales) y el ganador pasa solo a la ronda siguiente. Lo que falta jugar se puede simular tocando equipos; al recargar vuelve a la tabla real.'));
c.push(H2('Copas'));
c.push(B('Con ?copa= (o /boca/sudamericana) el club muestra la formación y los puntajes de la copa.'));
c.push(B('Cuando una copa termina, el inicio muestra la tarjeta del campeón, la formación de esa copa se cierra y los puntajes de la final quedan abiertos sus 48 horas. Casos de 2026: Boca campeón de la Sudamericana y Palmeiras de la Libertadores.'));


// 6
c.push(H1('6. Los votos de la gente'));
c.push(P('Es la única parte que no vive en el repositorio. No hay login: cada dispositivo tiene un identificador propio que se guarda en el navegador. Los votos van a **Supabase** y las páginas los leen directo de ahí.'));
c.push(...IMG('5-votos-de-la-gente.png', 'Diagrama 4 · Cómo se guardan y se muestran los votos'));
c.push(TABLA(['Tabla', 'Qué guarda', 'Detalles'], [
  ['**formaciones**', 'club, rival, día del partido, los 11 elegidos, likes', 'Un voto por dispositivo y partido: si se intenta de nuevo, la base lo rechaza ("ya votaste")'],
  ['**puntajes**', 'club, rival, día del partido, la nota de cada jugador', 'S/P se guarda vacío y no cuenta para los promedios'],
], [1800, 3300, 3926]));
c.push(ESP());
c.push(NOTA('**El día del partido** (match_date) es la clave que une un voto con su partido: siempre el día en hora argentina del inicio. Supabase (plan gratis) se pausa solo si pasa una semana sin tráfico; si al votar aparece un error de conexión, hay que reactivarlo desde su panel.'));


// 7
c.push(H1('7. El ciclo de un partido', true));
c.push(P('Así se ve un partido de punta a punta, del lado del hincha y del nuestro. Casi todo lo del hincha pasa solo; lo nuestro se hace a mano pidiéndoselo a Claude.'));
c.push(...IMG('3-ciclo-de-un-partido.png', 'Diagrama 5 · Ciclo de un partido'));
c.push(TABLA(['Momento', 'Qué hacemos', 'Cómo se pide'], [
  ['Días antes', 'Refrescar fixtures (postergaciones, horarios)', '"refrescá el fixture" → skill /actualizar-fecha'],
  ['Día del partido', 'Placa "partidos de hoy"', '"dame la placa de hoy" → skill /placas'],
  ['~30 min antes', 'Placa de formaciones confirmadas (los 22 en una cancha)', '"las formaciones" o capturas de los 11 → /placas'],
  ['En juego', 'Nada: el vivo es automático', '—'],
  ['Al terminar', '**Cerrar el partido** (abre los puntajes) + placa del final o de clasificado', '"cerrá Boca vs River" → /actualizar-fecha'],
  ['48 h después', 'Nada: los puntajes se cierran solos', '—'],
  ['Cada 1-3 fechas', 'Planteles (altas, bajas, dorsales)', '"actualizá los planteles" → /actualizar-planteles'],
], [1800, 3900, 3326]));


// 8
c.push(H1('8. Procesos paso a paso', true));
c.push(H2('8.1 Cerrar un partido'));
c.push(P('Es el proceso más importante: hasta que no se cierra, el partido no tiene ficha y **los puntajes no se abren**. Se pide con "cerrá X" y lo hace la skill /actualizar-fecha.'));
c.push(...IMG('4-cerrar-un-partido.png', 'Diagrama 6 · Pasos para cerrar un partido y casos especiales'));
c.push(N('**¿Hay partidos para cerrar?** cierre_rapido.py --check mira liga.json y copas.json y busca partidos nuestros que arrancaron hace entre 100 y 210 minutos y no figuran terminados. No gasta consultas a la API.'));
c.push(N('**Preguntar el estado a api-sports.** cierre_rapido.py consulta ese partido por su número de id, que marca el final al instante (las consultas generales tardan). Si todavía se juega (alargue o penales), se espera y se vuelve a probar.'));
c.push(N('**Marcar el resultado en liga.json**: estado final, goles, penales y ganador. Con esto el cuadro de playoffs, el fixture y la tabla se actualizan solos.'));
c.push(N('**Armar la ficha del partido.** fetch_liga_partidos.py baja la base de api-sports (formaciones, goles, cambios, tarjetas) y la enriquece con FotMob (estadísticas por jugador, posiciones reales, estadísticas de equipo). Resultado: data/partidos/{local}-{visitante}.json y su entrada en index.json.'));
c.push(N('**Mapas de calor y tabla xG.** En el mismo paso se genera data/mapas/{id}.json y se recalcula la tabla xG.'));
c.push(N('**Red de seguridad.** check_datos.py compara con lo publicado y frena si se pierde algún partido terminado, si se borra una ficha o si un archivo quedó roto. Si falla, no se publica.'));
c.push(N('**Publicar.** Commit "data: cierre …" a master. Desde la compu es un push directo; desde la nube o el celular, un PR que se mergea enseguida. Vercel lo publica en alrededor de un minuto.'));
c.push(N('**Verificar y compartir.** Se comprueba en la web que la ficha y el resultado ya están, y se comparte el link para puntuar (tribunapp.com.ar/puntuar/boca-river).'));
c.push(H2('Casos especiales del cierre'));
c.push(TABLA(['Situación', 'Qué se hace'], [
  ['Pasaron más de 3,5 h del inicio', 'cierre_rapido ya no lo toma: fetch_liga_partidos.py --date AAAA-MM-DD y después fetch_liga_fixtures.py'],
  ['api-sports caído', 'cerrar_partido_fotmob.py --api-id <id>: arma todo desde FotMob'],
  ['Partido de copa', 'Lo toma el mismo cierre; después fetch_copas_fixtures.py para actualizar la ronda o el campeón'],
  ['Definición por penales', 'Se espera a que termine la tanda; liga.json guarda los penales y el ganador, que es lo que usa el cuadro'],
  ['Cruce de playoffs repetido', 'Si el mismo local y visitante ya jugaron en la fase regular, la ficha va con sufijo (velezsarsfield-independiente-cuartos) para no pisar ni saltear la vieja'],
  ['FotMob todavía sin estadísticas', 'La ficha sale con la base de api-sports y se completa reprocesando más tarde'],
  ['api-sports con estadísticas congeladas', 'El script lo detecta y usa las estadísticas de equipo de FotMob'],
], [3000, 6026]));
c.push(ESP());
c.push(H2('8.2 Refrescar fixtures'));
c.push(P('Se hace días antes de cada fecha o cuando hay cambios de horario: fetch_liga_fixtures.py (liga.json), fetch_copas_fixtures.py (copas.json) y fetch_fixtures.py (el fixture de cada club). Si la Liga confirmó un horario que la API todavía no tiene, se carga en data/horarios_overrides.json y se aplica mientras la API siga con el horario de relleno. Para los playoffs que la API todavía no publicó, data/playoffs.json carga el calendario y los cruces a mano.'));
c.push(H2('8.3 Actualizar planteles'));
c.push(P('fetch_planteles_liga.py baja los planteles de los 30 clubes desde FotMob y completa los dorsales que faltan con api-sports. Las correcciones a mano (altas, bajas, dorsales y nombres, como "Battaglia") van en data/planteles_overrides.json, que se aplica después de cada refresco para que no se pierdan.'));
c.push(H2('8.4 Placas para redes'));
c.push(P('Se generan a pedido y quedan en data/social/preview/ (no se publican en la web). Tipos: partidos de hoy (social_fecha.py), formaciones confirmadas con los 22 en una cancha (social_xi_cruce.py), final del partido (social_resultado.py), placa de un club (social_club.py) y placas especiales como "clasificado a semifinales". Se publican a mano en X.'));
c.push(H2('8.5 Publicar'));
c.push(P('Publicar es que el cambio llegue a la rama master de GitHub: Vercel hace el resto.'));
c.push(...IMG('6-publicar.png', 'Diagrama 7 · Cómo llega un cambio a la web'));
c.push(B('**Desde la compu**: check_datos.py (si son datos) o probar en local (si es código) → commit → git push origin master.'));
c.push(B('**Desde la nube o el celular**: la sesión solo puede subir a su propia rama, así que va por PR a master + merge (en los cambios chicos, enseguida).'));
c.push(B('**Cambios muy grandes**: rama aparte, se mira el preview de Vercel y se mergea con el OK de Fede.'));
c.push(B('**Volver atrás**: git revert + push, o "Instant Rollback" en el panel de Vercel.'));
c.push(H2('8.6 Correcciones manuales frecuentes'));
c.push(TABLA(['Problema', 'Solución'], [
  ['Nombre mal escrito por FotMob en una ficha', 'Corregir a mano en las fichas (un reproceso lo vuelve a traer mal)'],
  ['Nombre largo o mal en un plantel', 'data/planteles/{club}.json y "nombres" en planteles_overrides.json'],
  ['Alta, baja o dorsal de un jugador', 'data/planteles/{club}.json y planteles_overrides.json'],
  ['Puesto detallado mal en Armá tu plantel', 'data/planteles_puestos_overrides.json'],
  ['DT viejo en api-sports', 'data/dt_overrides.json'],
  ['Reabrir puntajes fuera de las 48 h', 'data/puntajes_abiertos.json (borrar la entrada cuando vence)'],
  ['Partido que figura sin terminar', 'Lo repara solo el script con la ficha del partido; si no, se cierra a mano'],
], [3800, 5226]));


// 9
c.push(H1('9. Las skills: cómo se le piden las cosas a Claude', true));
c.push(P('Las skills son instrucciones guardadas en el repositorio (.claude/skills/) que le dicen a Claude cómo hacer cada tarea. Se activan con /nombre o pidiéndolo en palabras.'));
c.push(TABLA(['Skill', 'Cuándo se usa', 'Qué hace'], [
  ['**/actualizar-fecha**', '"cerrá X", "terminó el partido", "publicá", "refrescá el fixture"', 'Cierre de partidos, refresco de fixtures, check_datos, publicación y verificación'],
  ['**/placas**', '"dame la placa", "la previa", "las formaciones"', 'Placas de previa, formaciones y final en data/social/preview/'],
  ['**/actualizar-planteles**', '"actualizá los planteles", altas y bajas', 'Planteles de los 30 clubes desde FotMob + dorsales de api-sports, respetando los ajustes a mano'],
  ['**/exportar-datos**', '"exportá los datos", "pasame los CSV"', 'CSV de partidos, equipos y jugadores con su explicación'],
], [2300, 3300, 3426]));
c.push(ESP());

// 10
c.push(H1('10. Ramas, entornos y previews'));
c.push(TABLA(['Rama', 'Para qué', 'Estado'], [
  ['**master**', 'Producción (www.tribunapp.com.ar)', 'Fuente de verdad'],
  ['**pizarra**', 'Pizarra táctica y "Armá tu plantel" 2027 (en prueba con Argentinos)', 'En pruebas, no está en producción. Se actualiza trayéndole master'],
  ['**login**, **eurotribunapp**', 'Pruebas de login con cuenta y del formato Euro', 'En pruebas'],
  ['**video**', 'Demo para un video promocional', 'Nunca mergear'],
], [2000, 4300, 2726]));
c.push(ESP());
c.push(B('**Compu de Fede**: el repositorio local, la clave de api-sports en un archivo que no se sube (scripts/.apikey) y GitHub CLI.'));
c.push(B('**Sesiones en la nube** (claude.ai/code, app del celular): red con acceso a api-sports, FotMob y la web, y la clave cargada como credencial del entorno. Publican por PR.'));
c.push(B('**Previews de Vercel**: cada rama tiene su dirección fija tribunapp-git-{rama}-formaaajcions-projects.vercel.app (pide login). Vercel borra los deploys viejos por su política de retención: si un preview da "410 GONE", se regenera con un push nuevo a esa rama. Esto **no** toca producción ni el código: solo borra copias viejas publicadas.'));


// 11
c.push(H1('11. Reglas de seguridad'));
c.push(B('**La clave de api-sports nunca va a un commit** ni a la web: el repositorio es público. Vive en un archivo local ignorado, en la variable de entorno de Vercel (para el proxy) y como credencial en la nube.'));
c.push(B('**.vercelignore** deja fuera de la web los archivos internos (documentos, scripts, esta carpeta).'));
c.push(B('El proxy solo permite consultas de fixtures, tablas, equipos y jugadores, y controla desde dónde se lo llama.'));
c.push(B('**GitHub Actions está apagado** a propósito: en 2026 la cuenta fue suspendida unos días, probablemente por el volumen de tareas automáticas (~600 corridas por día). Por eso todo se opera a mano, y cualquier automatización nueva tiene que ser de baja frecuencia y decidida por Fede.'));
c.push(B('Nunca forzar (--force) la rama master. Antes de publicar datos, siempre check_datos.py.'));
c.push(B('Lo que Fede pide (datos, cambios chicos o medianos) se publica directo; los cambios muy grandes, tocar la configuración de Vercel o de Actions y borrar ramas o datos necesitan su OK explícito.'));
c.push(ESP());

// 12
c.push(H1('12. Problemas conocidos y cómo reconocerlos'));
c.push(TABLA(['Síntoma', 'Causa', 'Qué hacer'], [
  ['Error de conexión al votar', 'Supabase pausado por una semana sin tráfico', 'Reactivarlo desde el panel de Supabase (1-3 min)'],
  ['Partido terminado que sigue "en juego"', 'api-sports tarda en marcar el final en sus consultas generales', 'Cerrar el partido; el script lo corrige con la ficha'],
  ['"Formaciones aún no confirmadas" en pleno partido', 'api-sports sin formaciones', 'Las completa FotMob solo'],
  ['Ficha sin estadísticas por jugador', 'FotMob todavía no las publicó', 'Reprocesar más tarde'],
  ['Tabla con puntos de menos', 'api-sports atrasado', 'Se corrige sola con liga.json'],
  ['Preview de una rama da 410', 'Vercel borró ese deploy viejo', 'Hacer un push nuevo a esa rama'],
  ['Preview pide login', 'Protección de Vercel', 'Entrar con la cuenta de Vercel'],
], [2900, 3100, 3026]));
c.push(ESP());

// 13
c.push(H1('13. Glosario'));
c.push(TABLA(['Término', 'Significado'], [
  ['**Ficha**', 'Archivo data/partidos/{id}.json de un partido, o su página en la web'],
  ['**Cerrar un partido**', 'Marcar el final, generar la ficha y los mapas, recalcular y publicar: abre los puntajes'],
  ['**Slug**', 'Nombre interno de cada club (bocajuniors); se usa en direcciones, archivos y en la base'],
  ['**Alias**', 'Nombre corto para las direcciones (/boca)'],
  ['**Placa**', 'Imagen para compartir (formación, puntajes, previa, final, clasificado)'],
  ['**Kit chip**', 'Circulito con el diseño de la camiseta del club y el dorsal'],
  ['**Gate**', 'Regla que abre o cierra la formación o los puntajes'],
  ['**S/P**', 'Sin puntaje: suplente que casi no jugó; no cuenta para los promedios'],
  ['**FT**', 'Full time: partido terminado'],
  ['**Proxy**', 'Función en Vercel que consulta api-sports con la clave, sin exponerla'],
  ['**Preview**', 'Copia publicada de una rama que no es master (pide login)'],
  ['**PR (pull request)**', 'Pedido para pasar los cambios de una rama a otra; al mergearlo se aplican'],
  ['**Override**', 'Ajuste a mano que se aplica después de bajar los datos, para que no se pierda'],
], [2500, 6526]));

// ---------- documento ----------
const doc = new Document({
  creator: 'TribunApp', title: 'TribunApp — Cómo funciona la página',
  styles: {
    default: { document: { run: { font: 'Arial', size: 22 } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { font: 'Arial', size: 34, bold: true, color: '1F3A5F' }, paragraph: { spacing: { before: 280, after: 160 }, keepNext: true, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { font: 'Arial', size: 27, bold: true, color: AZUL }, paragraph: { spacing: { before: 220, after: 100 }, keepNext: true, outlineLevel: 1 } },
    ],
  },
  numbering: { config: [
    { reference: 'vinetas', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 270 } } } },
                                      { level: 1, format: LevelFormat.BULLET, text: '–', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 1080, hanging: 270 } } } }] },
    { reference: 'pasos', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 360 } } } }] },
  ] },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: 'TribunApp · Cómo funciona la página · ', size: 16, color: '888888' }), new TextRun({ children: [PageNumber.CURRENT], size: 16, color: '888888' })] })] }) },
    children: c,
  }],
});

Packer.toBuffer(doc).then(buf => {
  const out = path.join(BASE, 'TribunApp-como-funciona.docx');
  fs.writeFileSync(out, buf);
  console.log(out);
});
