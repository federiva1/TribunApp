# CLAUDE.md

La ficha pública de cada club combina el plantel base con altas, bajas y retiros confirmados en orden cronológico. Las compras de jugadores ya presentes conservan el dorsal. La ficha del club, los planteles nuevos de «Armar plantel», los reinicios confirmados y el buscador de refuerzos usan la misma lista de data/planteles-club/. Abrir sin editar no crea un borrador. Un plantel ya guardado en el navegador o la cuenta conserva sus jugadores, descartes, números y once. No cambian los votos ni los partidos históricos.

## Mapa de pases

En `pintarLista`, cada club muestra primero las noticias con línea en `porMovimiento` y luego las demás. Ambos bloques conservan el orden del filtro activo y comparten el desplazamiento de la lista.

Con selección, el panel y sus filtros usan `toca(m,c)` de `js/mercado.js` sobre las noticias sin descartar, incluidos `club` y `relacionados`. Sin selección usan `noticiasMapa`. En `js/mapa-pases.js`, `porMovimiento` agrupa todas las líneas de cada noticia. `lineasDe(m,club)` limita el bloque «En el mapa» y su resaltado a las líneas de ese club. La actividad, los contadores y las listas cuentan la noticia una sola vez.

`vinculosMapa` prioriza el par origen y destino. En seguimientos y negociaciones sin un par definido conecta el club de referencia con cada club activo de `relacionados` que esté en Primera. Los interesados no se conectan entre sí. Reservar `relacionados` para vínculos vigentes. Un antecedente en `clubAnterior`, `clubDeportivo` o `propietario` no genera una línea por sí solo. Cuando haya opción de repesca documentada, usar `opcionRepesca: true` y sumar al propietario en `relacionados`. La repesca se muestra como seguimiento sin imputar un alta ni una baja.

Hasta 760 px, `ordenarMovil` prueba intercambios de posición dentro de cada anillo para reducir cruces. El orden se calcula una vez por vista con todas las conexiones y se conserva al filtrar o redimensionar. En el SVG, una elipse transparente amplía el área táctil del escudo y `pan-y` deja pasar el desplazamiento de la página. El arrastre táctil se inicia en horizontal y se revierte si el navegador cancela el gesto. La prueba del mapa incluye ambos gestos. Revisar el brillo de las líneas en WebKit, donde el desenfoque puede verse como un trazo sólido.

Los préstamos conservan el azul al seleccionar el origen, el destino o ambos. Las clases de dirección `mp-sale` y `mp-llega` solo cambian el color de pases definitivos confirmados. La prueba del mapa comprueba el trazo y su brillo en el navegador.

La selección en `js/mapa-pases.js` reúne en un Set los clubes elegidos. Las conexiones y los contadores se calculan sobre la unión de sus noticias. Si un pase une dos clubes elegidos se muestra en ambos desplegables con la dirección de cada club y una sola vez en el mapa. Los filtros, las vistas y la apertura de una noticia conservan la selección y los desplegables abiertos mientras se sigue en el mapa.

La vista inicial `#mapa` ordena los clubes por cantidad de movimientos entre equipos de la Liga, sin descartados. Cada noticia cuenta en ambos extremos, incluso cuando se repite el par de clubes. Los cinco más activos van al centro, los nueve siguientes al segundo anillo y el resto al exterior. En `#mapa-circular` hay un solo anillo. Ambas vistas escalan el tamaño según el total sin filtrar. Al cambiar de temporada revisar `ordenAngular` y `ronda` en `js/mapa-pases.js`. Para marcar cesiones y extensiones en azul, usar las etiquetas Préstamo o Extensión de préstamo. Las compras y los regresos tras una cesión no se pintan de azul. Probar con `node scripts/test-mapa-pases.cjs` y servidor en 3031.

En `/mercado-de-pases#mapa`, `js/mercado.js` carga a demanda `js/mapa-pases.js` y le pasa el padrón, los movimientos y el render de tarjetas. Solo conecta clubes distintos de la Liga, sin descartados. Cada noticia conserva sus líneas, incluso si se repite el par de clubes. Los seguimientos se dibujan sin flecha. Al cambiar de vista se cancelan la animación y el observador de tamaño. Revisar las posiciones iniciales al cambiar los equipos de la Liga. No se guardan posiciones, filtros ni selecciones.

## SEO de la Liga 2027

Vercel ejecuta `node js/generar-seo.cjs` antes de servir el sitio estático. Copia los recursos públicos a public/ y genera allí sitemap.xml, enlaces sin JavaScript y una copia de club.html por equipo con datos de js/clubes.js, data/equipos.json, data/dt_actuales.json y data/planteles/. Editar las fuentes, no las copias. Para ensayar en local pasar como argumento una carpeta temporal vacía fuera del repo. Los enlaces cortos de liga usan /madryn y /godoycruz. Mantener sincronizados URL_ALIAS, scripts/clubes_map.py y los rewrites. Los enlaces con ?c= y las copas conservan club.html. No incluir filtros con #, cuentas, pantallas sin contenido ni alias duplicados en el sitemap.

El DT visible en club.html se toma de data/dt_actuales.json por slug. Actualizarlo al cambiar el cuerpo técnico. dt_overrides.json sigue reservado para correcciones de partidos. En acomodarMenuClub, poner pretemporada en false para recuperar estadísticas y la habilitación por horario de formación y puntajes.

## Mercado de pases 2027

- En un pase confirmado con origen y destino, si el jugador estaba cedido a un tercer club, indicar el equipo donde jugaba en `clubDeportivo`. El generador lo quita también de ese plantel y conserva su identidad en el destino. El mapa une al propietario con el nuevo club.

- Si la baja es oficial y el pase sigue pendiente, conservar el ID con `origen`, `destino`, `salidaConfirmada: true` y el estado de la negociación. En la vista de origen se cuenta una baja. En el destino y el mapa sigue pendiente. `js/generar-seo.cjs` aplica solo la baja al plantel. Cuando se confirme el pase, actualizar la misma ficha a `confirmado` y quitar `salidaConfirmada`. Si se cae, conservar la salida oficial con el destino que corresponda o sin destino. Cubierto por `scripts/test-mercado-browser.cjs`.

- El encabezado de las 13 páginas con #site-header usa css/header.css. Inicio usa css/inicio.css y colorTarjeta() sobre la grilla única de 2027. No recuperar zonas ni playoffs de la rama noticias.
- js/generar-mercado.cjs usa index.html para generar /mercado-de-pases, /mercado-de-pases/{alias} y /noticias/{ruta}. Conservar los enlaces antiguos #clubes, #mercado, #mercado/{alias o slug}, #mercado/n/{id} y #noticias. club.html no solicita noticias. Las páginas sin movimientos se sirven con noindex y quedan fuera del sitemap hasta el siguiente despliegue con novedades.
- Una confirmación vinculada a la Liga con detalle y fuentes genera una página. Usar tituloSEO para personalizar el titular, rutaSEO para mantener una dirección ya publicada si cambia el título o el destino, y sinPagina para excluir una ficha breve. No cambiar los IDs. Las negociaciones y seguimientos se muestran en el mercado. Si se reabre el destino de una baja publicada, mantener salidaConfirmada, origen, rutaSEO y tituloSEO actualizado, sin destino. Así se conserva la página de la salida con la aclaración de que el destino sigue abierto. Verificar con node scripts/test-seo-mercado.cjs <directorio de salida> y, opcionalmente, BASE apuntando a un servidor local que resuelva las rutas de Vercel.
- Editar data/mercado.json. Omitir medios y periodistas en los textos. Mantener IDs estables por operación y las fuentes previas con medio y URL HTTPS. Fechas de corte y de cada movimiento en AAAA-MM-DD, sin inventar hora. Los clubes activos salen de data/equipos.json. Para un club externo añadir el nombre en externos, el escudo local y el kit en js/kits.js.
- El pie muestra la última entrada de `fuentes`, salvo que otra tenga `principal: true`. Al actualizar, revisar que la elegida respalde la situación vigente. Priorizar el post directo o el artículo. Para capturas con cuenta identificada se admite el perfil de X. Marcar el movimiento con `ocultarFuente: true` si la referencia tiene problemas y quitarlo cuando haya una alternativa válida. Se excluye Tribuna.com. `fuentePublica` en js/mercado.js se comparte entre el navegador y el generador. El despliegue entrega solo `fuente` con medio y URL, sin el historial ni las marcas editoriales.
- Confirmado, negociación y seguimiento son estados distintos. El seguimiento suma a En carpeta según toca(m, c) y queda fuera del carrusel de inicio. La destacada requiere confirmado con origen y destino. Una baja confirmada sin destino figura por definir. Usar dorsalOrigen solo en origen. Renderizar datos con textContent.
- En carpeta prioriza negociación sobre seguimiento y conserva la cronología dentro de cada grupo. Una compra confirmada tras un préstamo lleva compraTrasPrestamo, origen vendedor y destino comprador para contar el pase y animar las camisetas. Toda compra tras préstamo exige escudos y camisetas de ambos clubes antes de publicar. Si los derechos pertenecían al jugador libre, usar compraAlJugador, destino y clubAnterior solo para ilustrar la procedencia, sin generar una baja ficticia. Verificar los recursos con scripts/test-mercado-browser.cjs.
- Si no hay cambio de club (renovación o primer contrato), usar solo `club` con el slug en lugar de `origen` y `destino`. La ficha aparece en el filtro del club y solo suma a En carpeta si es negociación o seguimiento y queda fuera de la destacada. La fecha es la del reporte, no necesariamente la de la firma.
- Para un retiro y una nueva función, conservar una misma `persona` y dos noticias con IDs distintos unidos por `vinculado` en ambos sentidos. Cada una usa `club` y admite `rol` propio. Los retiros y cambios de Reserva o inferiores no suman pases de Primera. Verificar homónimos por rol y nacionalidad antes de reutilizar IDs.
- En Clubes, el carrusel muestra hasta 12 noticias con una flecha a cada lado. Ver todo aparece al recorrer seis tarjetas o llegar al final. Se quitaron el contador diario, el indicador verde, la leyenda de actualización y los botones de compartir. El balance abre tres columnas con llegadas en verde, negociaciones y seguimientos en la columna amarilla «En carpeta» con su estado en cada ficha y salidas en rojo. Hay un único botón para volver a las noticias por día.
- Hasta 760 px, pintarColumnas pone primero el grupo elegido con CSS y desplaza la pantalla hasta los controles del balance. La prueba móvil alterna salidas y llegadas de Atlético Tucumán.
- Si hay varios informes en el día, `horaRevision` opcional en HH:MM de Buenos Aires ordena las fichas de la misma fecha. Usar la hora documentada del informe, sin atribuírsela a la firma. En dos anuncios diferentes de salida y designación de un DT, vincular ambas noticias por ID. Usar solo origen para la baja y solo destino para el alta. Cada una lleva su escudo y cuenta una sola vez en su club.
- Probar con python -m http.server 3031 --bind 127.0.0.1 y node scripts/test-mercado-browser.cjs (Playwright, CHANNEL=msedge en Windows), además de los controles de datos y web.

## Temporada vigente 2027 · 22/12/2026

Esta sección reemplaza las instrucciones de temporada 2026 que se conservan como referencia histórica.

- Padrón de Liga en js/clubes.js, scripts/clubes_map.py y data/equipos.json. La lista de perfiles de data/clubes_cuentas.json continúa vinculada a db/002_cuentas.sql. No cambiar permisos en producción. Las vistas de votos aplican FILTRO_VOTOS_TEMPORADA de js/config.js sobre match_date.
- data/calendario_2027.json es el sorteo publicado por la LPF. Las referencias son días de jornada. En data/fixtures/liga.json cada partido distingue torneo, fecha (1–15), fase, referencia y status.utcTime (vacío hasta confirmar). No asignar un ID de proveedor por cuenta propia. Los playoffs siguen con 16–19 por torneo. Sin hora no se vota. La Copa Argentina está en data/fixtures/copas.json. El Trofeo marcado como 2027 por el proveedor pertenece a 2026.
- Refresco de liga con python scripts/fetch_liga_fixtures.py. Cruza por torneo, fecha, local y visitante, conservando cruces ausentes en el proveedor. python scripts/fetch_fixtures.py --liga deriva los 30 calendarios locales. Para fichas usar python scripts/fetch_liga_partidos.py --torneo all o --torneo apertura, incluso si una guía vieja dice clausura. Regenerar líderes y xG. Al cambiar de torneo ajustar TORNEO en scripts/build_lideres.py. Mantener la validación python scripts/check_datos.py y node scripts/check_web.mjs.
- En la transición, check_datos compara todos los blobs de data/ de la base con 2026/data/ en Git y verifica los 450 partidos, los 30 clubes y la Copa. Cuando la base contiene calendario_2027.json vuelve a comparar resultados e índice dentro del año. No editar el respaldo.
- index.html no muestra zonas ni playoffs. tablas.html usa solo resultados finales de fase regular de liga.json, abre en Apertura y ofrece Promedios. fixture.html conserva el Clausura y solo admite las copas con pestaña visible, incluso por URL. El acumulado anual queda solo para calcular el descenso con BASE_PROMEDIOS. js/standings-fix.js queda como referencia histórica.

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

TribunApp is a static fan engagement SPA for all 30 clubs of the Argentine Liga Profesional. No build system, no framework — pure HTML + CSS + JS. Production: **www.tribunapp.com.ar** on Vercel.

**Objetivo**: que el hincha arme su formación antes de cada partido, lo siga en vivo y puntúe a los jugadores después, con estadísticas FotMob, tablas y placas para compartir. Ingreso opcional con Google y voto de invitado por dispositivo, sitio estático, operado a mano con las skills de `.claude/skills/`.

**Documentos:**
- **`PROYECTO.md`** — la foto completa del proyecto: objetivos, arquitectura, mapa del sitio, funcionamiento para el hincha, datos, procesos (publicar, ciclo de una fecha, cambios de código, correcciones), skills, entornos (compu / nube / Vercel), ramas, seguridad, historia y decisiones, problemas conocidos, pendientes y glosario. **Leerlo para entender el proyecto; mantenerlo al día cuando cambie algo de eso.**
- **`CLAUDE.md`** (este) — guía técnica detallada: esquemas, funciones y convenciones de código.
- **`FLUJO.md`** — **histórico** (etapa con GitHub Actions automáticos). No describe el flujo actual.
- **`AGENTS.md`** — las reglas de trabajo para **otros agentes de IA** (Fede usa también ChatGPT / Codex): sincronizarse por `master`, qué hacer antes de publicar, qué no se toca sin OK y la seguridad. Remite a este archivo para lo técnico. Si cambia una de esas reglas, actualizarlo junto con este.
- **`explicacion-tribuna/`** — explicación para Fede de cómo funciona la página, en Word con diagramas (`TribunApp-como-funciona.docx` + `diagramas/*.png`). Se regenera con `python explicacion-tribuna/fuente/diagramas.py` y `node explicacion-tribuna/fuente/documento.js`; actualizarla cuando cambie el funcionamiento. No se publica (`.vercelignore`).

**Mapa rápido:** `index.html` (home + EN JUEGO) · `club.html?c={slug}` (app de cada club: formación, puntajes, stats) · `puntuar.html` (`/armar/…`, `/puntuar/…`) · `fixture.html` · `estadisticas.html?p={id}` (ficha del partido) · `equipo.html?c={slug}&s=estadisticas` (stats del club) · `estadisticas-torneo.html` · `estadisticas-tribunapp.html` + `tribunapp-equipo.html` (votos de la gente) · `tablas.html` · `plantel.html?c={slug}` (Armá tu plantel 2027 + tu 11) · `previa.html` (`/previa`: previa del Trofeo de Campeones River–Belgrano con el juego de los once acotado, ver abajo). Datos en `data/` (fixtures, `partidos/`, planteles, overrides), votos en Supabase, en vivo por `api/apisports.js` + `api/fotmob.js`.

**Ramas especiales** (no son producción): `pizarra` (pizarra táctica, en pruebas; se actualiza mergeándole `master`) y `video` (demo para un video promocional: partido simulado en vivo + puntajes que no se guardan — **nunca mergear**, borrar al terminar).

## Dónde vive el código y cómo se publica (LEER PRIMERO)

**El repo de GitHub (`federiva1/TribunApp`, rama `master`) es la fuente de verdad, y publicar = push a `master`.** Vercel está conectado al repo: cada commit en `master` sale a www.tribunapp.com.ar en ~1 min, y cada push a otra rama genera un **preview** protegido con login. Funciona igual desde la compu de Fede y desde una sesión en la nube (por eso se eligió: se puede cerrar un partido desde el celular).

Reglas:
- **Lo que se pushea, sale.** Antes de commitear datos: `python scripts/check_datos.py` (falla si un fixture achica, si `liga.json` pierde finalizados, si se borra una ficha o si un JSON quedó roto). Si falla, no se commitea.
- **Datos y código → directo a `master`** (desde la compu). **PR solo para cambios muy grandes o que requieran una aprobación más contundente** — decisión de Fede del 2026-09-18; ahí se mira el preview de Vercel antes de mergear. Antes de pushear código: `node --check` de los `<script>` inline y probarlo en el server local (o en un preview si depende del proxy o de los rewrites).
- **Desde una sesión en la nube no se puede pushear a `master`** (el proxy de GitHub solo acepta la rama `claude/…` de la sesión): ahí publicar = PR + squash-merge, como los PR #1–#135. Para cambios chicos o de datos el PR es solo el vehículo: se mergea enseguida, sin esperar OK. El entorno necesita red *Custom* (`v3.football.api-sports.io`, `www.fotmob.com`, `www.tribunapp.com.ar`) y la key como *API credential* + `API_SPORTS_VIA_PROXY=1` (o la variable `API_SPORTS_KEY`). Detalle en la skill `/actualizar-fecha`.
- **Arrancar con `git pull --rebase origin master`**; nunca `--force` a `master`.
- **Tres lugares de trabajo, sincronizados solo por GitHub** (desde el 2026-12-13): Claude en la nube, ChatGPT (reglas en `AGENTS.md`) y la compu de Fede. No comparten carpeta: lo que otro hizo llega por `master`, así que en una sesión larga **volver a traer `master` antes de cada cambio**, y si aparece un conflicto con un cambio de otro, integrarlo, no pisarlo. Lo que no llegó a `master` no existe para los demás.
- **`.vercelignore` decide qué NO se publica** (`CLAUDE.md`, `FLUJO.md`, `PROYECTO.md`, `.claude/`, `.github/`, `scripts/`…). Verificado en un deploy desde git el 2026-09-18: `/CLAUDE.md` → 404. Si se agrega un archivo interno nuevo en la raíz, sumarlo ahí.
- **La API key nunca va a un commit**: `scripts/.apikey` en la compu (gitignored); en la nube, *API credential* del entorno (la inyecta el proxy, `API_SPORTS_VIA_PROXY=1`) o variable `API_SPORTS_KEY`. Los scripts arman el header con `apikey.api_headers()`, nunca a mano.
- **Lo que Fede pide se publica sin volver a preguntar**: datos ("cerrá X", "publicá") y cambios de código chicos o medianos van directo a `master`. **Con OK explícito**: cambios muy grandes (van por PR), tocar Actions o la config de Vercel, borrar ramas o datos.

**Un solo camino a producción.** La carpeta `C:\Users\feder\OneDrive\Escritorio\tribunapp-deploy\tribunappdeploy` fue la fuente de verdad durante la suspensión de la cuenta (~31/8 → 18/9/2026), publicando con `vercel --prod`. **Quedó como respaldo congelado: no publicar más desde ahí.** Con dos caminos gana el último que corre, y un merge con datos más viejos hace retroceder la web. No borrarla (es de Fede).

**GitHub: cuenta recuperada el 2026-09-18, con Actions APAGADO a propósito.** Soporte respondió que un sistema automático de detección de abuso marcó la cuenta y que la revisión manual levantó la restricción; no dijeron qué la disparó. Lo más anómalo que tenía: cinco workflows con cron (5 y 10 min) que sumaban **~600 corridas por día** de scraping + auto-commit de JSON. Por eso:
- **Actions está deshabilitado en el repo** (*Settings → Actions*; verificar con `gh api repos/federiva1/TribunApp/actions/permissions`). Congela también GitHub Pages (es un workflow), que quedó en la versión del 31/8; producción sale de Vercel.
- Los cinco workflows tienen el **`schedule:` comentado** y solo `workflow_dispatch`. **No reactivar los crons como estaban** para "automatizar": es decisión explícita de Fede, y con intervalos largos.
- Todo lo que abajo dice "lo hace el workflow X" se hace **a mano** con las skills.
- `gh` (GitHub CLI) está instalado en `C:\Program Files\GitHub CLI\gh.exe`, logueado como `federiva1` (scopes `repo`, `workflow`).

Skills del proyecto (en `.claude/skills/`, se invocan con `/nombre`):
- **`/actualizar-fecha`** — el circuito completo: `cierre_rapido.py` (cierra un partido: FT en `liga.json` + `data/partidos/{id}.json` + tabla xG + imprime el link `/puntuar/...`), refresco de fixtures, `check_datos.py` → commit → `git push origin master` → verificación por `curl`.
- **`/placas`** — placas para redes (previa, formaciones confirmadas = `social_xi_cruce.py`, final del partido). Escriben en `data/social/preview/` (gitignored) y no publican nada.
- **`/actualizar-planteles`** — planteles de los 30 clubes desde FotMob + backfill de dorsales; respeta `data/planteles_overrides.json`.
- **`/exportar-datos`** — CSV de partidos/equipos/jugadores.

Para previsualizar en el navegador de la app: `python -m http.server` sobre la raíz del repo (config `sitio` en `.claude/launch.json`, puerto 3031). El proxy `/api/apisports` solo existe en Vercel (en local da 404, el código cae en catch). Las URLs amigables (`/river`, `/puntuar/newells-velez`) son rewrites de Vercel y **no funcionan en el server local** — probar con `club.html?c=…` / `puntuar.html?p=…`.

## No Build / No Tests

There is no build step, bundler, linter, or test suite. Development is direct file editing. To preview locally, open the HTML files directly in a browser or use any static file server (e.g. `python -m http.server 8080`).

## Python Scripts

Run from the project root:

```bash
# Actualizar los planteles de los 30 clubes de la liga desde FotMob (num/name/fid/posición).
# Flujo integrado: scrapea FotMob → completa los dorsales faltantes con api-sports (backfill) →
# escribe TODOS los jugadores; los que igual quedan sin número se conservan en blanco.
# Es la fuente recomendada — empaquetado como skill /actualizar-planteles.
python scripts/fetch_planteles_liga.py                 # todos los clubes
python scripts/fetch_planteles_liga.py --dry-run       # previsualiza sin escribir
python scripts/fetch_planteles_liga.py velezsarsfield  # slugs puntuales (del app, sin guión)

# Puesto DETALLADO (lateral, volante central, extremo…) de los 30 planteles desde FotMob → data/planteles_puestos.json
# (lo usa Armá tu plantel, plantel.html). Sin API key. Las correcciones a mano van en data/planteles_puestos_overrides.json.
python scripts/fetch_puestos.py                        # los 30
python scripts/fetch_puestos.py argentinosjuniors      # uno

# Rellenar los dorsales en blanco de los planteles cruzando con api-sports (players/squads).
# FotMob a veces no lista el número de un jugador (queda ''); api-sports sí lo tiene para el
# plantel actual. Solo completa vacíos, nunca pisa números existentes (matching por nombre).
python scripts/backfill_plantel_nums.py --dry-run      # previsualiza
python scripts/backfill_plantel_nums.py                # aplica a todos
python scripts/backfill_plantel_nums.py independiente  # slugs puntuales

# (Legacy) Scrapear planteles + fotos (escribe slugs con guión; usar fetch_planteles_liga en su lugar)
python scripts/scraper_planteles.py

# Generar js/club-colors.js — color primario + alternativo de cada club (del escudo, con PIL)
python scripts/extract_club_colors.py                  # todos (edita OVERRIDES para casos b/n)

# Update rivalActual for each club in js/clubes.js (reads next fixtures from API)
python scripts/fetch_proximos_partidos.py

# === Circuito manual de una fecha (skill /actualizar-fecha) — desde la raíz del repo ===
python scripts/check_datos.py                    # OBLIGATORIO antes de commitear datos (exit 1 = se pierde algo)
python scripts/cierre_rapido.py --check          # ¿hay partidos que arrancaron hace 100-210 min? (sin API)
python scripts/cierre_rapido.py                  # FT en liga.json + data/partidos/{id}.json + tabla xG + link /puntuar/…
python scripts/fetch_liga_partidos.py --torneo clausura --date YYYY-MM-DD   # pasadas las 3,5 h del kickoff (cierre_rapido ya no lo toma)
python scripts/fetch_liga_partidos.py --competicion copas                   # partidos de copa
python scripts/cerrar_partido_fotmob.py --api-id <api_id>                   # si api-sports está caído (solo FotMob)
python scripts/fetch_mapas.py <id> [--force]     # mapas de calor de un partido (salen solos al cerrar; esto es para reintentar)
python scripts/build_tabla_xg.py
python scripts/fetch_liga_fixtures.py            # liga.json (1 llamada)
# Horarios confirmados por la AFA que la API aún no tiene (suele pasar con la última fecha):
# cargarlos en data/horarios_overrides.json ({"local-visitante": {"hora": "2026-11-07T17:30:00-03:00",
# "api_original": "<el horario de relleno que devuelve la API>"}}); fetch_liga_fixtures.py y
# fetch_fixtures.py (scripts/horarios_overrides.py) los aplican SOLO mientras la API siga con
# `api_original` y el partido no haya terminado: si la API cambia, gana la API.
python scripts/fetch_copas_fixtures.py           # copas.json
python scripts/exportar_datos.py                 # CSV (skill /exportar-datos)

# Generate data/fixtures/{slug}.json for all 30 clubs (Liga) + copa files
python scripts/fetch_fixtures.py          # liga + copas
python scripts/fetch_fixtures.py --liga   # only liga
python scripts/fetch_fixtures.py --copas  # only copa files

# Tabla xG ("tabla moral") → data/tabla_xg.json. Resultado de cada partido = parte
# entera del xG de cada equipo (0.98 vs 0.57 = 0-0; 0.98 vs 1.02 = 0-1). Solo lee
# data/partidos (sin APIs); la corre cierre_rapido.py al cerrar cada partido (y a mano
# tras reprocesos). El tab "Tabla xG" de tablas.html se sacó de la web el 2026-10-11
# (pedido de Fede); el archivo se sigue generando por si se lo quiere volver a mostrar.
python scripts/build_tabla_xg.py

# === Stats por partido (genéricos, post-partido) ===

# Stats globales del partido (api-sports /fixtures/statistics) → data/estadisticas/{slug}[_copa].json
python scripts/fetch_match_stats.py                                          # default: AAAJ liga, 4 rivales con votos migrados
python scripts/fetch_match_stats.py --slug racingclub --copa sudamericana    # otro club + copa
python scripts/fetch_match_stats.py --slug clubatleticoplatense --date 2026-04-29 --include-pending

# Player stats de FotMob (Playwright, ambos equipos del partido)
python scripts/scrape_fotmob_partidos.py                                     # AAAJ liga (PARTIDOS_AAAJ hardcodeado)
python scripts/scrape_fotmob_partidos.py --slug racingclub --copa sudamericana --date 2026-04-29
python scripts/scrape_fotmob_partidos.py --headed                            # browser visible (debug)

# === Mundial 2026 — pipeline post-partido ===

# 1. Actualizar fixture del mundial (estados, scores) desde api-sports
python scripts/fetch_mundial_fixtures.py

# 2. Generar data/partidos/{stats_id}.json para partidos FT sin archivo aún
python scripts/fetch_mundial_match.py --auto
python scripts/fetch_mundial_match.py --fixture-id 1234567 --id germany-curacao  # manual

# 3. Enriquecer con stats individuales FotMob (HTTP/urllib; Playwright solo fallback local)
python scripts/scrape_fotmob_mundial.py --auto                          # todos los pendientes
python scripts/scrape_fotmob_mundial.py --url "https://..." --id germany-curacao  # manual
python scripts/scrape_fotmob_mundial.py --auto --headed                 # browser visible (debug, fallback)

# 4. Actualizar tabla de posiciones del mundial
python scripts/fetch_mundial_standings.py

# 5. Abrir/cerrar puntajes (ventana 24h desde FT)
python scripts/fetch_mundial_estado.py           # conserva puntajesOpen existentes
python scripts/fetch_mundial_estado.py --force   # recalcula puntajesOpen según tiempo

# === One-shots ya ejecutados — NO volver a correr con --execute ===

# Generar argentinosjuniors.json desde el Excel (deprecado a favor del scraper FotMob, mantenido)
python scripts/excel_to_json.py

# Migrar votos legacy de Formaaajcion → TribunApp (one-shot)
python scripts/migrar_votos_formaaajcion.py            # dry-run (default)
python scripts/migrar_votos_formaaajcion.py --execute  # migra de verdad
python scripts/migrar_votos_formaaajcion.py --check    # estado del destino
```

`scripts/clubes_map.py` es el módulo compartido con el mapping `slug → {apisports_id, fotmob_id, nombre}` y los helpers `lookup()`, `league_id()`, `estadisticas_path()`. Los scripts de stats lo importan. Tiene los `fotmob_id` de los 30 clubes, más `ALIAS` y `puntuar_url()` (el link `/puntuar/…` que imprime `cierre_rapido.py`).

## Architecture

### Single shared template: `club.html`
All 30 clubs use the same file, parametrized via `?c=slug`. On load it reads the slug, looks up `CLUBES_CONFIG[slug]` in `js/clubes.js`, applies `--club-color` as a CSS variable, and loads the player squad from `data/planteles/{slug}.json`.

Sections are overlay `div`s toggled via `display:none/block` (`openSection('formation'|'scores'|'fechas'|'fixture'|'stats'|'estad'|'tribunapp')`). El home tiene 4 tiles —más **Armá tu plantel** en la liga, ver `plantel.html` abajo—: **Formación**, **Puntajes**, **Estadísticas** (→ `equipo.html?c={slug}&s=estadisticas&from=club`, la tabla FotMob agregada) y **Est. TribunApp** (votos de la gente: tabs Votos / Equipos de la gente). La barra secundaria es fija (`renderSecondaryRow()` → solo VER FECHAS). Deep-link: **`?s=puntajes`** abre la sección de puntajes apenas `resolveMatchContext()` resuelve el partido (lo usa `puntuar.html`). La sección interna Est. TribunApp (`renderTribunApp`, solo se llega desde el link post-formación) también agrupa por partido: `_taMatchByDate()` mapea el día AR **y** el día UTC de cada kickoff al mismo `canon` (liga desde `liga.json`; en contexto copa desde `copas.json`, con etiqueta `Cuartos · Ida`), y `_taCanon(match_date)` es la clave de filtro. **Barra fija de cada sección** (`.ov-bar`): las pantallas del club (`formation|scores|fechas|fixture|stats|estad|tribunapp`, más "fecha anterior") llevan arriba una barra `position: sticky` con una flecha grande ("← escudo" en el celular, "← Boca" en compu; `volverClub(sección)` cierra también los resultados y vuelve al **menú del club**), el título de la sección y a la derecha el **emblema de TribunApp** (`logo-emblema.png`, recorte transparente de `logo-header.png`), que va al inicio. El **header del sitio queda visible** arriba de las secciones: el overlay arranca en `top: var(--hdr-h)`, que mide `_medirHeader()` al abrir. Las pantallas de resultados llevan `padding-top: 70px`; con una sección abierta `body.ov-abierto` oculta el aviso de idioma de `ui-help.js`. Una pantalla nueva del club tiene que llevar la misma barra.
**Rediseño del club (2026-11-28, probado antes en la rama `eurotribunapp` con el formato de las páginas Euro):**
- **Home**: sin "← Inicio" en el encabezado (se vuelve con el logo). `renderFichaClub()` agrega la tarjeta del **próximo partido con los dos equipos** (`#ch-prox`: liga desde `clubLigaMatches()`, copa desde `copas.json`; el club en dorado, el rival argentino linkea a su club), los **últimos 5** (`#ch-forma`, G/E/P de `liga.json`; en playoffs por penales decide `winner`, que en `liga.json` es el slug; solo los clubes que siguen en competencia, y desde que se jugó la final, ninguno, ni el campeón: pedido de Fede del 15/12) y debajo de los tiles el **plantel en una caja subdividida por puesto** (`#ch-caja`, `kitChip` + apellido) con el DT del último partido con ficha. Estilos `.ch-*`.
- **Armá tu formación**: arriba de la cancha la barra `.fm-bar` (contador N/11, **LIMPIAR** = saca a todos, Enviar a encuesta en dorado), debajo **⬇ DESCARGAR / COMPARTIR / 👥 EQUIPOS DE LA GENTE** (`#gente-btn` → Est. TribunApp vista equipos) y el **banco en una caja por puesto** (`renderGrid` arma `.fm-sbox` por `position` + "¿Falta alguno?" con el Crear; el chip muestra el apellido).
- **Poné tu puntaje**: barra sin título; **tarjeta del partido** (`_renderScoresMatch`: escudos + resultado visto desde el club + fecha/instancia, `#sc-match` y `#sc-match-res`) en lugar de los banners con emoji; cada jugador en una tarjeta con la escala 1-10 a todo el ancho, minutos jugados, contador `#sc-bar` y la nota elegida en dorado. **Modo demo** con `?demo=1` (`DEMO_PUNTAJES`, solo liga): abre los puntajes del último partido con ficha aunque haya vencido la ventana, el envío no va a Supabase ni a localStorage (clave `_demo`) y "Resultados globales" usa `_puntajesFicticios()` (37 hinchas inventados con nota base fija por jugador + lo del usuario), con aviso dorado `#demo-puntajes-aviso`.
- **`js/barra-club.js`** (`barraClub()`): la misma barra "← escudo CLUB | título | emblema" en `equipo.html` (s=estadisticas) y `tribunapp-equipo.html` cuando se llega desde el club (`from=club`).
- `_firmaVoto()` delega en `TA_CUENTA.firmaVoto()` y detiene el envío si la sesión no se pudo verificar.
Con URL amigable (`/river`, `/boca/sudamericana`) el `?c=` del rewrite no llega al navegador: el slug se resuelve del path con `URL_ALIAS` (en `js/clubes.js`) y un `<base href="/">` condicional (solo en el dominio/localhost) mantiene las rutas relativas; `puntuar.html` usa el mismo truco.

### Modo invitado (`device_id`)
`js/votos-locales.js` centraliza el envío de votos y likes. Las vistas previas bloquean las escrituras a la base de producción. El feed pide campos públicos y reconoce «Tu formación» con el id del comprobante que devuelve el envío (`select=id`, `return=representation`). No pedir identificadores de dispositivos de terceros. Las formaciones anteriores sin recibo siguen contando.

`lib/edge.js` valida el método y el origen, y limita ráfagas por instancia. Al cambiar de año revisar la temporada y los parámetros aceptados en `api/apisports.js` y `api/fotmob.js`. Verificar con `node scripts/check_seguridad.mjs`. El control comprueba también la sintaxis de los módulos, incluido el mapa de pases que se importa desde Mercado. La migración `db/001_votos.sql` se aplica por separado después de probar permisos y respaldar la configuración previa. Subir código a GitHub no ejecuta SQL.

Ninguna página carga `js/auth.js` / `js/auth-ui.js` hoy (quedan en `js/` sin uso). Para invitados, la identidad es `getDeviceId()` (identificador aleatorio en localStorage) que se guarda en `device_id` al enviar la formación. La combinación de club, fecha y dispositivo evita formaciones repetidas. Para mostrar «ya votaste», comprobar el código de duplicado y el índice esperado con `TA_VOTOS.duplicado`. `js/config.js` sigue definiendo `SUPABASE_URL`/`SUPABASE_KEY` (y `var currentUser = null`, que debe seguir siendo `var` por compatibilidad).

### Cuentas opcionales con Google · PR #440

- `js/cuenta.js` y `auth-retorno.html` usan Google con PKCE. La clave estable es `session.user.id`, que coincide con `perfiles.id`. El alias y el club se completan en `cuenta.html` y la publicación del perfil requiere consentimiento. El detalle de votos y planteles es privado salvo que el titular active el perfil público. El preview normal bloquea el acceso y las escrituras. Para probar, ver [el procedimiento aislado](scripts/PRUEBAS_CUENTAS.md). `scripts/preparar_pruebas.py` admite `http://127.0.0.1:54321` solo con origen `http://127.0.0.1:3031` y clave pública. La configuración de Docker y las credenciales locales quedan fuera del repositorio.
- En producción, `002_cuentas.sql` habilita `puntajes.device_id` para escritura sin lectura pública. Se acepta transitoriamente el formato anterior sin ID de invitado en puntajes. Una cuenta envía `user_id` y `device_id` nulo. Los índices separan cuenta y dispositivo por club y día argentino. Un voto sin identificador de versiones anteriores queda fuera de esa deduplicación.
- La 002 revisa las referencias de perfiles y votos a `auth.users`. Al eliminar la cuenta, el perfil y el plantel caen en cascada. El disparador privado de votos limpia también dispositivo y club de pertenencia cuando se ejecuta la acción de la clave foránea. Los cambios manuales de autoría siguen prohibidos. Ensayar con `scripts/check_permisos.mjs`.
- Google usa `prompt=select_account` y la marca verificada. Mantener solo el retorno exacto `https://www.tribunapp.com.ar/auth-retorno.html` en Supabase. El piloto privado finalizó. No incluir excepciones para pruebas en el código de producción.
- Tras verificar el formato nuevo, `scripts/calendario_votos.py` genera 003 en una sola transacción. Conserva el control de 001 para formaciones y reemplaza el de puntajes para respetar el plazo exacto, incluidas las extensiones. El calendario usa `PUNTAJES_VENTANA_H`, `data/puntajes_abiertos.json` y los participantes de la ficha, incluidos el DT y los suplentes con minutos. Un partido terminado sin participantes no admite notas.
- Generar con `--solo-calendario` y revisar al cambiar fixtures, horarios, planteles, fichas o plazos. No activa las reglas por sí solo. Si hay que restaurar la web anterior, ensayar primero `db/003_volver_a_compatibilidad.sql`. Recupera el control de puntajes de 001 y conserva datos y permisos de 002. No aplicar estas etapas a producción sin revisión.

### Central config: `js/clubes.js`
The single source of truth for all 30 clubs (frontend). Defines three globals:
- `CLUBES_CONFIG` — per-club: `id` (api-sports ID), `nombre`, `nombreCorto`, `color`, `rivalActual`, `squad` (populated at runtime from JSON)
- `ESCUDO_MAP` — api-sports ID → slug
- `NOMBRE_CORTO_T` — api-sports ID → short display name
- `apellidoDe(nombre)` — el apellido que se muestra en chips, canchas y listas (2026-12-11, antes cada página cortaba distinto y "Matías Giménez Rojas" salía "Rojas"): partículas con el apellido ("Di María"), nombre de pila conocido en el medio → la última palabra ("Juan Manuel Elordi" → Elordi), si no, apellido compuesto ("Giménez Rojas"). Lo usan `club.html` (`_shApellido`, banco, plantel del menú, chips de stats), `puntuar.html`, `tribunapp-equipo.html` y `plantel.html`. Si un nombre de pila nuevo se lee como apellido, sumarlo a `APELLIDO_PILA`.

Para los scripts Python hay un equivalente: `scripts/clubes_map.py` (slug → `{apisports, fotmob, nombre}`).

### Data flow
- **Live standings**: `https://v3.football.api-sports.io/standings?league=128&season=2026`. La API key NO va hardcodeada: los scripts la leen vía `scripts/apikey.py` (env var `API_SPORTS_KEY` o archivo local gitignored `scripts/.apikey`); el frontend nunca la toca (usa el proxy `/api/apisports`, que la lee de la env var de Vercel). Con `season=2026` devuelve los grupos de **Apertura A/B y Clausura A/B** (ya no trae Anual ni Promedios como grupos): el torneo actual se detecta por nombre de grupo, el Anual se suma y los Promedios usan `PROMEDIO_HIST` (ver tablas.html). El orden de los grupos puede cambiar — nunca asumir índices fijos.
- **Live fixture** (club.html FIXTURE section): `https://v3.football.api-sports.io/fixtures?team={id}&season=2026&league={league}` con `league` 128 (liga) / 13 (Libertadores) / 11 (Sudamericana).
- **Static fixture data** (club.html VER FECHAS section): `data/fixtures/{slug}.json` for liga, `data/fixtures/{slug}_libertadores.json` / `data/fixtures/{slug}_sudamericana.json` for copa teams. Format: array of `{ num, fecha, rival, local, goles }` where `goles` is `[argGoals, rivalGoals]` or `null` if unplayed. Generated by `scripts/fetch_fixtures.py` — excepto `argentinosjuniors.json` que se mantiene a mano (línea `if slug == 'argentinosjuniors': skipped (manual file)`).
- **Stats por partido + jugadores** (club.html ESTADÍSTICAS section): `data/estadisticas/{slug}[_copa].json` (suffixes `_libertadores`, `_sudamericana` para copa). Schema:
  ```json
  {
    "club": "argentinosjuniors", "temporada": "Apertura 2026",
    "partidos": [{
      "fecha": 13, "rival": "Banfield", "rivalId": 449, "rivalSlug": "banfield",
      "date": "2026-04-06", "condicion": "Local", "resultado": "3 - 2",
      "stats_partido": {
        "equipo": { "posesion": 67, "xG": 1.07, "tiros": 17, "tirosAlArco": 7,
                    "pasesAcertados": 485, "pasesIntentados": 552,
                    "faltas": 9, "corners": 9, "amarillas": 1, "rojas": null },
        "rival":  { ... }
      },
      "jugadores":      [ /* schema TribunApp: nombre, jugo, minutos, goles, asistencias, xG, xA, accDefensivas, disparos, toques, pasesAcertados/Intentados + set ampliado opcional: tiros, grandesOcasiones, toquesArea, regates(+regatesTotal), pasesUltimoTercio, entradas, intercepciones, recuperaciones, despejes, duelosGanados/Perdidos, faltas, faltasRecibidas */ ],
      "jugadoresRival": [ /* mismo schema, para el rival */ ]
    }],
    "acumulado": [ /* totales por jugador AAAJ del torneo */ ]
  }
  ```
  El `fecha` viene del `league.round` de api-football (parseado del string "Apertura - 14"). Cuando el partido todavía no se jugó, `stats_partido` y `resultado` no están presentes (header básico solamente). `xG` se rellena sumando el xG individual cuando api-sports no lo provee (común en LPF).
- **Player squads**: static JSON at `data/planteles/{slug}.json`. Fields: `num`, `name`, `fid`, `nationality`, `position`. **Pueden tener `num` duplicados** (ej AAAJ #10 = Lescano y Florentín) porque más de un jugador comparte número; la sección ESTADÍSTICAS desambigua cruzando con `partido.jugadores[].nombre` de FotMob. Se actualizan con `python scripts/fetch_planteles_liga.py` (skill `/actualizar-planteles`). Flujo: scrapea FotMob → **backfill** de dorsales faltantes con api-sports (`backfill_plantel_nums.fill_blanks`, integrado en la skill) → escribe TODOS; los que igual quedan sin número (juveniles/reserva que ninguna fuente tiene, ~pocos) se conservan **en blanco** (ya NO se descartan). Ojo: FotMob trae la plantilla completa (algunos clubes 40-52, incluye reserva/juveniles). **Dorsal faltante**: FotMob a veces no da el número → queda `num: ''` (antes un bug escribía el string `'None'`, corregido en `scraper_planteles.py` con `str(... or '')`). `scripts/backfill_plantel_nums.py` también corre solo para completar vacíos. Los dorsales no cambian en el torneo → se corre una vez (o ante altas/bajas). El frontend de stats descarta `''`/`'None'` y cae al número del partido.
- **Player photos**: `fotos/{slug}/{fid}.png` — legacy. La UI actual usa **kit chips** (círculo con el patrón/color del club, ver `js/kits.js`), no fotos, así que `fetch_planteles_liga.py` no las descarga.
- **Community data**: read/written to Supabase. The `club` column (slug) differentiates the 30 teams.
- **Puntajes gate**: no hay archivo de estado. Se calcula client-side en `applyGating()` (`club.html`) — ver "Puntajes gate (liga)" abajo.

### Módulos JS compartidos (frontend liga)
- **`js/kits.js`** — fuente ÚNICA de los kits (kit chips): `KITS` (patrón por club), `clubKit(slug)` (fallback = sólido con color de escudo), `kitBackground(kit, size)`, `NUM_OUTLINE`. La usan `club.html` (formación/puntajes) y `estadisticas.html` (avatares). `type`: solid | stripesV | stripesH | halves | band (franja horizontal) | bandV (franja vertical) | sash (diagonal ↘) | sashR (diagonal ↙) | svg (patrón vectorial embebido, ej. la 'V' de Vélez, con `center/100%`). `div` opcional = grosor de bastón (más alto = más finos). El número siempre blanco con contorno. **`kits-preview.html`** renderiza los 30 kits para revisarlos.
- **`js/club-colors.js`** — `window.CLUB_COLORS = {slug:{primary,alt}}` (color de identidad de cada club, del escudo). Generado por `scripts/extract_club_colors.py`. Lo usa la barra de posesión del desplegable de stats en `fixture.html` con resolución de colisión (si los dos `primary` se parecen, usa el `alt` del visitante). **NO** es `CLUBES_CONFIG.color` (que es placeholder `#003087` en casi todos).
- **`js/match-live.js`** — motor de la **ficha en vivo**: `window.buildPayloadLive(apiId)` fetchea api-sports (`fixtures?id` + `fixtures/lineups|events|statistics?fixture=`) y arma el MISMO schema que `data/partidos/{id}.json`. Slugs vía `ESCUDO_MAP[teamId]`. Regla de oro: **una sola fuente por momento** (en vivo = api-sports, al terminar = FotMob) para que los números coincidan.

### previa.html — previa del Trofeo de Campeones (antes, de la final y de las semis): juego de los once acotado, `/previa`
**Hoy (desde el 2026-12-14, por PR para que Fede la revise): previa del Trofeo de Campeones River vs Belgrano** (campeón del Clausura contra campeón del Apertura, sáb 19/12 22:00 UTC en el Kempes, api-sports 1657303). `previa.html` apunta a `data/campanas/previa-trofeo-2026.json`, generado por `scripts/previa-trofeo.py` (copia de `previa-final.py`): los cinco River–Belgrano que eligió Fede el 14/12 — la ida de la **Promoción 2011** (Belgrano 2-0; ESPN no la tiene: va a mano en el script, `PROMOCION_2011`, con el once y los dorsales de es.wikipedia "Descenso de River Plate a la Primera B Nacional", los ids de FotMob 1028656 y solo los goles como incidencias porque los minutos de los cambios no coinciden entre fuentes; los puestos de River son aproximados), el **Torneo Final 2013** fecha 1 (`espn-361040`, 1-2; ESPN da solo G/D/M/F, así que los dos onces llevan `slot` por dorsal en `CORRECCIONES`, tomados de las posiciones de FotMob 1273460; los dorsales de River son los de ESPN, que coinciden con el plantel del Torneo Final en es.wikipedia: FotMob traía los del Inicial 2012), el **3-1 del 18/3/2018** (`espn-493216`), los **cuartos de la Copa de la Liga 2023** (`espn-690425`, liga `arg.copa_lpf`) y la **final del Apertura 2026** (`espn-401873392`, 2-3). Belgrano se muestra como "Belgrano" (ESPN dice "Belgrano (Córdoba)": `NOMBRE_EQUIPO` del script lo cambia en `home`/`away`, `goalEvents` y `scorerTeams`). Mismo formato que la de la final (campañas por club con `previa.clubes`; ids `{partido}-river` / `{partido}-belgrano`); el cruce no está en `liga.json`, así que la hora sale del `kickoff` del archivo, y no lleva `armar`. Camisetas en `kits.json` → `campanas["previa-trofeo-2026"]` (`porDefecto` River `river-2526-titular`, Belgrano `belgrano-2026-titular`), de cuadros de los resúmenes de YouTube (`i.ytimg.com/vi/{id}/hq1.jpg`…; ojo con los videos que mezclan otros River–Belgrano): kits nuevos `river-1011-pantalon-blanco`, `river-1213-titular`, `river-2526-titular`, `belgrano-1011-titular`, `belgrano-1213-titular`, `belgrano-1718-titular` (cuello en V y puños blancos, del cuadro que mandó Fede), `belgrano-2023-titular` (Erreà; api-sports daba a Belgrano de negro y era el arquero) y `belgrano-2026-titular` (Umbro); 2018 y 2023 de River reusan `river-1718-titular` y `river-2324-titular` (Armani de naranja). Segunda pasada el 14/12 (pedido de Fede): la 2025-26 de River lleva las tres rayas rojas alrededor de la manga (`puños` con `ribetes`, sin `tiras`) y el cuello bordó; Belgrano 2011 (foto del equipo que mandó Fede) va celeste pálido con los hombros y el cuello negros, sin costados oscuros; Carrizo de rojo con mangas negras sale de los cuadros, y Olave lleva el mismo buzo en 2011 y 2013 (gris muy clarito, que parece blanco, con mangas grises y cuello negro; según Fede es el mismo), con medias blancas en 2011 (foto) y pantalón y medias negras en 2013, como lo vio Fede en el video. Belgrano 2013 sale de la foto de la camiseta que mandó Fede (Lotto de los 108 años): celeste con cuello negro con una pieza blanca adentro, puños y vivos negros; para ella `kit-figura.js` suma `cuello.frente` (con "redondo", el cuello más hondo y una pieza de ese color adentro), `costura` (vivo sobre la costura de la manga; con `corte: "raglan"`, del cuello a la axila) y `ruedo` (borde de abajo de la camiseta). Barovero en 2013 va con buzo gris de tiras grises y pantalón y medias negras, como lo vio Fede en el video del partido (no el de tiras verde lima de Unión–River). Sin cuadros queda Armani en 2018 (el amarillo de la 2017-18). Las frases (`historia`) son borradores para que Fede las ajuste. El 16/12 se recuperó el acceso desde el inicio para el Trofeo. La frase "Cada campaña son los mismos 5 River–Central" de `campanas-ui.js` ahora sale de `previa.clubes`. Pruebas: `test-previa.cjs` suma las del Trofeo (las de las semis y la final siguen) y `test-previa-browser.cjs` recorre la del Trofeo.

**Previa de la final River vs Rosario Central (2026-12-08 al 12/12, histórico)**. `previa.html` apuntaba a `data/campanas/previa-final-2026.json`, generado por `scripts/previa-final.py` desde las fichas de ESPN (cada partido con su liga: `arg.1`, `arg.copa`, `arg.copa_lpf`): los cinco River–Central que eligió Fede (3-3 de 2007, 1-2 de 2009 en Arroyito, 4-3 de la final de la Copa Argentina 2016, 1-2 de 2022 y el 0-0 de la semi de la Copa de la Liga 2023, con `penalties` 0-2). **Campañas por equipo** (`previa.clubes`; formato pedido por Fede el 8/12): arriba el hero de siempre ("Mientras esperás, jugá con nosotros", los escudos de River y Central con la fecha de la final debajo, `.previa-hero-when`, y las etiquetas "5 PARTIDOS" / "EL 11 · RESULTADO · GOLEADORES"; **sin la leyenda** de "¿Te acordás del once?"; debajo del título, mientras no hay campaña elegida, cómo se juega: `LEYENDA_FINAL` en `.previa-hero-legend`, que con una campaña abierta sale del hero y queda solo en la cabecera de la campaña) y debajo "Elegí una campaña" con un escudo por club (`.previa-pick-club`: "Campaña de River", con lo que lleva jugado). Tocar un escudo **despliega debajo su campaña** (`previaCampanas()`, `.previa-campana`): arriba, en un bloque destacado, **"Jugar todo"** como opción principal (`.previa-todo-btn`, `data-previa-todo`: arranca por el primero sin jugar y sigue solo; "Seguir jugando" si ya empezó, "Ver tu campaña" si está completa; debajo, "Los 5 partidos seguidos, de 2007 a 2023" o lo que falta) y, debajo de "O jugá de a uno", los cinco partidos en un **carrusel centrado** (pedido de Fede del 8/12; la cabecera, "O jugá de a uno", el carrusel y el pie van en una sola columna de 640 px, el ancho de la tarjeta, con las flechas afuera: `.previa-campana-top/-head/-foot`, `.previa-uno`: `.previa-carrusel` / `.previa-track` con scroll-snap, un partido a la vista; se pasa con las flechas `data-slide-step`, deslizando o tocando el año `data-slide-to`, que en pantallas de menos de 420 px se abrevia "’07"; `setupCarrusel()` sigue el scroll y `irSlide()` desliza). El partido a la vista (`carrusel`) vive en memoria: al elegir una campaña, el primero sin jugar; al volver de un partido, ese partido. El botón de cada tarjeta es secundario ("Jugar este partido"). Más **"← Volver al inicio"** (`previa-inicio`, arriba y al pie: los dos escudos, ninguno desplegado) y "Jugar la campaña de {el otro}"; tocar de nuevo el escudo abierto la cierra. Cada partido está **dos veces** en la colección (`espn-{id}-river` y `espn-{id}-central`, cada uno con su `previa.club` y su progreso; `previa.partido` = el id común, por el que van las camisetas en `kits.json` → `campanas["previa-final-2026"].partidos`, ver `kitFor`). La campaña elegida (`hincha`) vive **solo en memoria**: al volver de un partido la lista sigue abierta (y baja al carrusel, con ese partido a la vista) pero al entrar de nuevo arranca en los dos escudos; `previaMatches(club)`, `previaEntries(club)` y `previaStatus(club)` toman el club elegido por defecto. La pantalla final dice "Campaña de River completa" con "Jugar la campaña de Central" y "Volver al inicio". Links: `?equipo=river|central|{slug}` entra con esa campaña desplegada; `?partido=espn-468782-central` abre el partido (y deja elegido su club). Cada tarjeta dice "Partido N de 5" y, **recién con el resultado a la vista**, la frase de Fede (`previa.historia`: "Triplete de Alario y consagración de River"…, más "Rosario Central ganó 2 a 0 por penales" en la de 2023), porque antes delataría el resultado y los goleadores. El 0-0 no tiene ronda de goleadores. `previa.cruces` reemplaza a `previa.semis` (el código acepta los dos: `previaCruces()`, horario con `cruceWhen` desde `liga.json`); `previa.nombre` da el "PREVIA DE LA FINAL" del hero. Correcciones a ESPN en `CORRECCIONES` del script (puestos aproximados en 2007/2009, sin Barrado en el once de River 2009, sin Villagra en el de Central 2016); dos con el mismo apellido en un 11 (Paulo y Enzo Díaz, Damián y Luca Martínez) van con nombre y apellido (`sin_repetidos`: "Díaz" solo pide el nombre). Camisetas (repasadas el 8/12 con cuadros de los resúmenes de YouTube, `i.ytimg.com/vi/{id}/hq1.jpg`…`hq3.jpg`, porque los diarios no se abren desde la nube, y después con las fotos y correcciones de Fede, que mandan): las cinco `confirmado`, cada una con su ropa: 2007 `river-0708-titular` (todo blanco) y `rosariocentral-0708-kappa` (azul con bastones amarillos adelante, mangas lisas con `mangasLisas`, arquero verde); 2009 `river-0809-titular` (tiras negras, pantalón negro) y `rosariocentral-0809-kappa`; 2016 `river-1617-titular` (medias blancas con dos rayitas rojas y el pie rojo, `mediasAbajo`) y `rosariocentral-1516-titular` (azul marino con seis rayas amarillas finas, tres de cada lado, mangas lisas; arquero amarillo); 2022 `river-2223-titular` (cuello blanco con solapa, `cuello.tipo: "solapa"`, tiras negras) con Armani de naranja (`arquero` en el partido) y `rosariocentral-2022-titular` (nueve bastones con el del medio azul y una franjita amarilla en cada costado, cuello azul en V con triangulito amarillo, `cuello.triangulo`, mangas todas amarillas con sisa americana, `corte: "raglan"`, y los bastones hasta la costura; api-sports daba a Central de blanco y estaba mal; Broun de verde); 2023 `river-2324-titular` (cuello en V, tiras y puños rojos) y `rosariocentral-2023-pantalon-amarillo` (el bastón del medio amarillo, triangulito blanco, mangas amarillas con una franja azul del hombro al puño, `tiras` con `n: 1` y `grosor`; Broun de rosa). Opciones nuevas de `kit-figura.js` para estas camisetas: `mangasLisas` (la manga va lisa aunque sea del color de la camiseta; sin él, el dibujo sigue por las mangas, como en Argentina 1990), `mediasAbajo`, `cuello.triangulo`, el cuello `solapa` y `tiras.grosor`; lo que ya existía se dibuja igual. GA suma `previa_hincha` (al abrir una campaña: `club`, `desde` inicio/lista/cierre/link), `previa_jugar_todo` (`club`) y `previa_completa` lleva `club`. La de las semis (`previa-semis-2026.json`, `scripts/previa-semis.py`) queda en el repo como histórico (sus pruebas de datos siguen en `test-previa.cjs`). Lo que sigue describe el modo previa en general (nació con las semis):

El juego Futbolero de la rama `login` (`js/campanas-ui.js` + `campanas-core.js` + `campanas-progress.js` + `kit-figura.js` + `css/campanas.css`, archivos **iguales a los de `login`** más el modo previa) acotado a una colección: `previa.html` define `window.FUTBOLERO_PREVIA = { file }` y `campanas-ui.js` entra en **modo previa** (`PREVIA`): sin biblioteca, medallas, archivo ni cuenta; pantalla propia (`showPrevia`: los partidos agrupados por semi + las dos semis), cada partido se juega con el once de `match.previa.club` (`playPrevia` pone ese `scope`), el progreso se lee con `previaEntries()` (cada partido con su club) y al terminar los cuatro va a `showPreviaEnd()`. Las tarjetas de las semis con link a `/armar/…` (`semiCard`/`previaSemis`: en la pantalla de la previa, después de cada 11 y en la pantalla final) **se sacaron el 2026-12-06** (pedido de Fede, igual que las del inicio); queda la hora de cada cruce en su cabecera (`cruceWhen`, de `liga.json` con el `kickoff` del archivo de respaldo). En la previa (pedidos de Fede, 2026-12-05): **sin nombre del juego** (ni "Futbolero" en la página, el título ni los textos para compartir: todavía no tiene nombre), **siempre con número** (sin el botón Número ni Con/Sin número; `showNumbers` fijo), el título del hero llega de borde a borde (`fitPreviaTitle`: cada renglón con la letra que lo hace medir el ancho de la tarjeta, recalculado al cambiar el ancho y al cargar la tipografía) y se puede **volver a jugar**: "↺ Jugar de nuevo" en la tarjeta de cada partido jugado y en el panel de cierre (`replayPrevia`: borra lo jugado en ese partido con `progress.reset(collectionId, matchIds)` de `campanas-progress.js` y lo arranca de cero) y "↺ Jugar todo de nuevo" en la pantalla final (`resetPrevia`, con confirmación). En el partido (segunda ronda de pedidos, 2026-12-05): arriba solo el botón **"← Volver a la previa"** (`.previa-back`, sin el título de la colección ni el recorrido); al cerrar cada etapa una sola frase ("Sumaste 8 de 11 puntos", "¡Resultado exacto! Sumaste 4 puntos más", "Acertaste 2 de 3 goles"), sin el desglose ni el total del partido, sin repetir el último aviso ni las reglas debajo; el cierre de cada etapa (`previaCompletion`, tercera y cuarta ronda, 2026-12-05) lleva arriba lo que sumaste, después el desafío que sigue como tarjeta de juego (`.previa-reto`: "Desafío 2 de 3 · Puntos extra", "¿Te acordás del resultado?", "Sumá hasta 4 puntos más", **Jugar** y "No me acuerdo: mostrame cómo terminó"; después igual con los goleadores) y abajo, aparte, "Siguiente partido" (sin "sin bonus"); **sin Compartir** (tampoco en la pantalla final: sin login no suma) ni "Jugar de nuevo" en el cierre (queda en la tarjeta del partido) ni la línea de cómo se suma; "No me acuerdo" (`skipResult`) en la previa no arranca solo los goleadores: muestra "Así terminó" con el resultado y la tarjeta de goleadores. **"Saltar partido" pide confirmación** (`confirmSkip`, un `<dialog>` "¿Saltear este partido?" con Seguir jugando / Sí, saltear; Escape = seguir), también fuera de la previa. **Las pistas** (esto vale también fuera de la previa): se ven en la caja del jugador (`guessPop(spot, key)`: las letras, cada palabra del apellido entera, y "Todavía suma 1 punto" / "Ya no suma"; el botón pasa a "Otra pista" y "Mostrar") y el error al escribir en esa caja también va ahí; el aviso de la barra queda solo para el lector de pantalla (`quiet`), porque en el celular tapaba la parte de abajo de la cancha. Al tocar un jugador no sale ningún aviso en el panel (el "Elegiste al #8…" se sacó el 8/12, pedido de Fede: era redundante con la caja junto al jugador); el número va en la etiqueta de esa caja para el lector de pantalla ("Apellido del #8"). **Con el rival a la vista** (pedido de Fede del 8/12, vale también fuera de la previa): desde 901 px las dos canchas ocupan juntas el ancho del marcador (`.play-area.with-bar.two`, tope 1100 px) y la barra de herramientas pasa debajo de ellas, horizontal y `sticky` abajo (contador · buscador · Pista · Ocultar · Me rindo); el panel al costado queda solo con una cancha (las reglas de escritorio de `.play-bar` van con `.play-area:not(.two)`). **Nombres en la cancha** (mismo pedido, "Kily González", "Buonanotte"): nunca se cortan; `figName()` / `figWords()` arman cada palabra en un `.fw` sin corte y `.fig-label { min-width: min-content }` hace que la caja crezca hasta la palabra más larga, así un compuesto pasa al renglón de abajo y uno largo ensancha su caja; las partículas ("Moreno y Fabianesi") quedan pegadas a la palabra siguiente y la pista se parte solo entre palabras. `?partido={id}` abre un partido directo. **Gol en contra**: como en las campañas de `login`, el autor va en `scorers`/`scorerTeams` con **su** equipo y sin "(e/c)" (el evento lleva `ownGoal: true`); así en la ronda de goleadores aparece entre los suyos (Torrent, ingresado de Central en 2021) y no delata nada. La UI lo marca al revelar ("⚽ e/c" en el chip, "Torrent (e/c)" en el resumen, `goalNames`). Datos: `data/campanas/previa-semis-2026.json` (`previa.semis` + `match.previa = {club, semi, titulo}`), generado por `scripts/previa-semis.py` desde la ficha de ESPN (summary API; el once de 2009 sale de las crónicas porque ESPN lista 12 titulares); camisetas en `data/campanas/kits.json` → `campanas["previa-semis-2026"]`. **Fecha del partido** (pedido de Fede del 5/12, "no se ve mucho la fecha"): `fechaPartido(match)` saca el día de la semana y la fecha larga en AR desde `match.dateISO`, y `match.zone` como torneo; `fechaBloque(match)` arma `.fecha-partido`. Se ve en la tarjeta de cada partido (`previaMatchCard`) y, solo en PREVIA, arriba del marcador (`renderRound`, `.match-board`; la liga normal no lo muestra). La cabecera de cada cruce (`showPrevia`) muestra la hora con `cruceWhen(cruce)` en `.previa-semi-when`. **Google Analytics** (2026-12-06, para saber cuánta gente la juega: el progreso vive solo en localStorage): `track(name, params)` en `campanas-ui.js` manda `gtag('event', …)` **solo en PREVIA** (sin tag no hace nada): `previa_jugar` (`playPrevia`: `partido`, `club`), `previa_etapa` (`complete()`: `partido`, `etapa` once/resultado/goleadores, `puntos`, `salteado`), `previa_completa` (en `complete()`, la primera vez que `previaStatus().complete` pasa a true, o sea al cerrar el 11 del último partido del hincha: `puntos` de ese momento y `club`), `previa_hincha` (al abrir una campaña: `club`, `desde`), `previa_jugar_todo` (`club`) (`previa_semi_click` existió hasta el 2026-12-06, con las tarjetas de las semis). El index vuelve a enviar `previa_banner_click` con `desde=inicio` desde el 16/12 (`semis_inicio_click` existió hasta el 2026-12-06, cuando se sacaron las tarjetas de las semis). La prueba del navegador los lee de `window.dataLayer` (el gtag inline los deja ahí aunque el tag esté bloqueado). Cómo verlos en GA: `PROYECTO.md` §4 "Previa". Pruebas: `node --test scripts/test-previa.cjs` (datos de las tres previas) y, con el server local, `node scripts/test-previa-browser.cjs` (`BASE=http://127.0.0.1:PUERTO`; recorre la que carga `previa.html`, hoy la del Trofeo: al cambiar de previa hay que adaptarla). Para otra previa: nueva colección con `previa` (`nombre`, `cruces`, y `clubes` si cada hincha juega con el 11 de su club) y cambiar el `file` de `previa.html` y, si se quiere el banner en el inicio, recuperarlo del historial de `index.html` (se sacó el 2026-12-12) y apuntarlo a la colección nueva. Al mergear `master` en `login`, quedarse con la versión de `master` de esos archivos (es la de `login` más el modo previa y `reset` en el progreso).

### fixture.html — ficha + stats inline por partido
Cada card de partido que arrancó tiene **dos pestañas en la misma línea** que despliegan INLINE (comparten un `.ficha-panel`): **① "Ficha del partido"** (jugadores: titulares + "Ingresaron" con `▲min`, salidas `▼min`, goles arriba) y **② "Ver estadísticas del partido"** (stats globales: posesión con barra por color de club + xG/tiros/córners/pases). Estado en `_secOpen[fid]`, payload cacheado en `_fichaCache[fid]`, y `render()` reabre la sección activa con `_restoreSections()` (el poll en vivo de 60s no la cierra). **Con el partido EN CURSO, cada poll descarta `_fichaCache[fid]` del panel abierto y lo vuelve a pedir** (antes quedaba congelado en la primera carga; el index ya hacía esto). Colores de la barra de posesión: `_matchColors` en `js/ficha-cancha.js` (CLUB_COLORS + `_COPA_COLORS` a mano para rivales extranjeros: San Pablo blanco, Corinthians blanco, Fluminense guinda); número blanco con contorno negro sobre fondo oscuro (`.fc-st-light`), oscuro sin contorno sobre fondo claro. **⓪ "Armá tu formación"** (`armarAccion`, ANTES del partido) — link a `puntuar.html?p={slugs}&modo=armar` (la landing `/armar/…`), solo si el partido es el próximo de los dos clubes argentinos (`_esProximoDe`); al kickoff desaparece y la card pasa a Ficha/Stats. **③ "Puntuar jugadores"** (`puntuarAccion`) — link a **`puntuar.html?p={stats_id}`**, la landing compartible del partido (ver abajo). Se muestra con la MISMA regla que el gate de `club.html` (JSON del partido procesado + menos de `PUNTAJES_VENTANA_H` h desde el kickoff) y se retira sola al vencer aunque la página quede abierta (timer propio, `_puntuarVence`). En mobile (≤480px) el label de estadísticas es "Estadísticas" (`.txt-l`/`.txt-s`). Override de prueba: `?testpuntuar=1`. `estadisticas.html` es la página completa (global + individual); `loadMatchData()` decide fuente (en curso/sin JSON → api-sports; terminado con JSON → FotMob). **Bug fix**: `actualizarEnVivo` cierra los partidos que figuran EN_CURSO pero ya salieron de `live=all` (traen su estado final por `fixtures?id=`), así no quedan "jugándose" para siempre.

### puntuar.html — landing compartible por partido (`/armar/…` y `/puntuar/…`)
Una sola página con dos entradas: **`/armar/{alias}-{alias}`** (antes del partido: "¿Qué equipo armás?" → `club.html?c={slug}[&copa=…]&s=formacion`) y **`/puntuar/{alias}-{alias}`** (después: "¿A quién puntuás?" → `…&s=puntajes`). Rewrites en `vercel.json` → `puntuar.html?p=…&modo=armar|puntuar`; acepta alias o slugs; reescribe la barra a la URL amigable. **El contenido lo decide el ESTADO del partido, no el modo de la URL** (`estadoDe`: `pre` = antes del kickoff; `vivo` = en curso o <2 h 15 sin FT; `post` = terminado): el link `/armar/` tuiteado a la mañana muestra a la noche los puntajes. Estado `pre`: el botón de un club solo lleva a `s=formacion` si ese partido es su **próximo** en esa competición (`esProximo`; club.html arma la formación para el próximo rival), si no dice "Ver club". Debajo de los clubes, un título único **"Equipos de la gente"** y una columna por club (`cargarGente`): las formaciones ya enviadas de Supabase (`club` + `match_date` = día AR del kickoff, igual que guarda club.html), todas las formaciones en mini canchas con el kit del club, una debajo de otra (se scrollea; tope 200 por club). Desde 700 px la sección sale del ancho de la columna (`#gente-wrap`, hasta 860 px) y las fichas y nombres se agrandan (`CHIP_PX` = 32, el kit se dibuja a ese tamaño), pedido de Fede del 11/12; vale también para los puntajes de la gente; sin votos en ningún club no se muestra la sección. En `pre` y `post` no van los botones "Ver el fixture" / "Ver estadísticas del partido" / "Compartir este link" (solo en `vivo`, donde está el link a la ficha en vivo). En `post` el orden es el mismo que en `pre` (estado → tarjetas de club con "Puntuar →" → sección de la gente; sin botones abajo); con ficha, `post` lleva el texto de ayuda pero **ningún aviso de abierto/cerrado** (pedido de Fede; sin ficha sí: "Puntajes en preparación"), con el resultado como línea de texto arriba (`.marcador`: nombres + goles, sin escudos, para no repetirlos) y, con ficha, **"Puntajes de la gente"** en vez de "Equipos de la gente"; en `vivo` el marcador sí lleva escudos (`.score`) porque no hay tarjetas (`cargarPuntajesGente`): una columna por club con **una cancha por hincha** ("Hincha 1…", más nuevo primero, se scrollea; **sin cancha de promedio**, pedido de Fede), cada una con la nota que ese hincha le puso a cada titular en su posición real (`pos` de la ficha, girada igual que la placa de club.html; sin `pos` cae a líneas por formación) y debajo "Suplentes y DT" con su nota. El S/P no cuenta; leído de `puntajes` por `club` + `match_date` y cruzado por `id` con `data/partidos/{id}.json`; arriba de los botones. `post`: puntajes abiertos `PUNTAJES_VENTANA_H` h desde el kickoff (igual que `applyGating`), sin ficha en `index.json` → "Puntajes en preparación". `vivo`: link a la ficha en vivo. Partido relevante del cruce (`elegir`): el último jugado si fue hace <30 h, si no el próximo. Datos: `liga.json` + `copas.json` (kickoff/estado) + `data/partidos/index.json` (ficha). Rival extranjero: un solo botón, escudo del `logo` de `copas.json`. Override de prueba: `?testestado=pre|vivo|post`. `URL_ALIAS`/`SLUG_ALIAS` viven en `js/clubes.js`; en Python, `clubes_map.ALIAS` + `puntuar_url()` (`cierre_rapido.py` imprime el link al cerrar cada partido — pasárselo al usuario junto con el resultado). Deep-links en `club.html`: `?s=formacion` y `?s=puntajes` (se abren tras `resolveMatchContext()`).

### plantel.html — Armá tu plantel (temporada 2027)
Los invitados guardan en `localStorage` (`plantel_v2_{slug}`). Con sesión se usa `planteles_usuario`, salvo los clubes marcados SOLO_LOCAL. Nunca mezclar una versión guardada con los pases nuevos. Si falla la lectura de la cuenta se mantiene el modo temporal sin sincronizar.
- El generador conserva el fid de origen cuando hay coincidencia única. Hasta tener fid, el editor usa `mercadoId` como identificador estable. El buscador comprueba ambos para evitar duplicados.
- **Entrada** en el menú de `club.html`, solo para Liga. Antes de pedir el fixture, `acomodarMenuClub(false)` pone **Armá tu plantel** primero y retira Formación y Puntajes. En escritorio ocupa las dos columnas de `.club-grid.sin-formacion` y abajo quedan las dos estadísticas. En celular se apilan las tres tarjetas. Una fecha de referencia sin `status.utcTime` no activa la formación. Tras `applyGating()` solo se recuperan ambos accesos si se habilitó la formación o sigue abierta la ventana de puntajes (incluso si falta la ficha). En ese caso el plantel queda al final. Se conservan los enlaces directos `?s=puntajes` y `?s=formacion`. `plantel.html` sin `?c=` (o con un club que no existe) muestra los 30 escudos para elegir; "←" vuelve a `club.html?c={slug}`.
- **Pestaña 1 · Tu plantel**: arranca con `data/planteles-club/{slug}.json`, cada jugador en su **zona** (ARQ, LD/CEN/LI, VC/INT/ENG/VED/VEI, EXD/DC/EXI). `zonaDe()`: primero `data/planteles_puestos_overrides.json` (`{slug: {nombre: zona}}`, a mano, gana siempre), después el puesto de FotMob (`data/planteles_puestos.json`, `scripts/fetch_puestos.py`) **acomodado a la línea del plantel** (`ACOMODAR`: si FotMob lo da en otra línea va a la zona más parecida de la del plantel, así siguen las correcciones de `posiciones` en `data/planteles_overrides.json`) y, sin puesto, la línea. Buscador sobre los 30 planteles (por nombre o club; al sumar por nombre se borra la búsqueda), ficha de refuerzo sin nombre, **crear** jugador (nombre tal cual se escribió, en dos renglones si no entra), ✕ = descartados, tocar una ficha = número (si está ocupado se **intercambia**), `# Números` para todos, ↺ vuelve al plantel actual.
- **Pestaña 2 · Tu 11** (`#mi11`): 11 en una cancha y el resto en el banco; tocar uno del banco lo lleva al lugar de su puesto (`XI_LUGAR`), arrastrar fija su lugar, ✕ o soltarlo en el banco lo saca. Quien sale del plantel sale del 11.
- **Descargas**: imágenes dibujadas a mano en `<canvas>` (cancha o lista del plantel, y el 11), 1080 de ancho. Las letras son las de **Google Fonts**: la CSP de `vercel.json` solo permite fuentes de `fonts.gstatic.com` (las `fonts/*.woff2` locales quedaban bloqueadas); `prepararImagen()` espera `document.fonts.load()` antes de dibujar.
- Un plantel guardado en el navegador se acomoda solo en los jugadores que seguían en su zona automática (migración `v4`).

### Formación en club.html — convenciones
- **Banco**: `renderGrid()` desde `squad` (`data/planteles/{slug}.json`, lesionados/suspendidos al final); tap-to-place (`placeFromBench`, zona por `position` + espiral anti-solapamiento) o drag; `onPitch` es el estado de la cancha; `updateCounter()` habilita ⬇/𝕏 con 11 y "Enviar a encuesta" con 11 **del plantel real**.
- **"+ Crear" jugador inventado** (último chip del banco → modal `#crear-modal`): entra a `onPitch` con `custom: true` y `fid` negativo (identidad propia en `_pKey` aunque repita dorsal). Se ve y se arrastra igual que los demás y sale en la placa; **descargar/compartir sí, "Enviar a encuesta" no** (`canSubmit = 11 && !hasCustom`, aviso `#custom-hint`; el handler de envío también lo rechaza). Al sacarlo desaparece. Nunca llega a Supabase ni a localStorage (que solo se escribe al enviar).
- **Resultados post-envío** (`showResults`): barras de % de elección + **equipos de la gente inline** (`_renderResultsFeed`, mismas cards `buildFeedCard` que Est. TribunApp: la propia primero, resto por likes, 10 visibles + "Ver más", link a Est. TribunApp con `_ta.view = 'equipos'`). Una sola consulta a `formaciones` alimenta las dos cosas. Ya no existe la pantalla `feed-screen`.
- **Playoffs del torneo local**: api-sports los publica como `Round of 16` / `Quarter-finals` / `Semi-finals` / `Final` **sin el nombre del torneo** (los del Apertura venían como `Apertura - Round of 16`); `clubes_map.ronda_liga()` les antepone `Clausura - ` y lo usan `fetch_liga_fixtures.py`, el filtro `--torneo` de `fetch_liga_partidos.py` y `competicion_de()` (si no, los cierres de playoffs se saltean). La API los publicó con un horario de relleno igual para todos (22/11 21:00 UTC): los oficiales van en `data/horarios_overrides.json`. `fetch_liga_fixtures.fecha_y_fase()` los mete en `liga.json` con `fecha` 17/18/19/20 (siguen la numeración, así todo lo que ordena o agrupa por fecha anda igual) y `fase` con el nombre. Los textos salen de **`etiquetaFecha(n, corta)`** (`js/clubes.js`: "Fecha 7" / "Octavos de final"), `sfCorregirConLiga` saltea los partidos con `fase` (no suman en la tabla) y en las fichas van con `fecha_num: null` + `ronda` ("Octavos"…), que `build_tabla_xg.py` excluye. Si el cruce de playoffs repite local y visitante de la fase regular, la ficha va con sufijo de instancia (`velezsarsfield-independiente-cuartos`, `_oid_partido()` en `fetch_liga_partidos.py`); antes se salteaba por la ficha vieja. La web busca la ficha por local + visitante + día en `index.json`, así que no hay que tocar nada más. Con el partido en `liga.json`, el club tiene próximo partido y la formación se abre sola; los eliminados quedan en "Sin próximo partido". Mientras la API no los publique, **`data/playoffs.json`** (a mano: calendario + cruces de octavos en orden de cuadro) alimenta el fixture: `playoffsProvisorios()` en `fixture.html` agrega partidos provisorios sin horario ("Instituto o Huracán" en cuartos, "Ganador cuartos 1" en semis) solo para las **llaves** que `liga.json` no tenga (la API publica una instancia de a poco: los cuartos entraron 3 de 4, sin Boca–Gimnasia); con el partido real, esa llave sale de `liga.json` sola. Esos provisorios no abren formación (no tienen `utcTime`). Cada instancia puede llevar sus `partidos` a mano (lo hicimos con los cuartos: el local es el **mejor ubicado** en la tabla, que el orden del cuadro no respeta — salía "Independiente vs Vélez"); una llave todavía sin definir va con `local: null` + `local_desc` ("Boca o Ind. Rivadavia") y **hay que completarla a mano** al cerrar ese partido, con el local según la tabla. Si la Liga ya confirmó el horario y la API todavía no publica ese cruce, el partido lleva `hora` (ISO con zona) y **`fetch_liga_fixtures.agregar_manuales()` lo mete en `liga.json`** sin `api_id` (`manual: true`), así el club tiene próximo partido y la formación se abre; cuando la API lo publica, gana la API (caso real: Boca–Gimnasia LP en cuartos). `cierre_rapido.py` saltea los partidos sin `api_id` y avisa que hay que refrescar `liga.json`. Para chequear horarios, FotMob (página de fixtures de cada club) tiene el calendario oficial antes que api-sports.
- **Sin próximo partido** (terminó la fase regular, rival de playoffs sin definir, eliminado de copa): `resolveMatchContext()` deja `RIVAL = 'Por definir'` y `FECHA_ACTUAL = ''` en vez de quedarse con el `rivalActual` viejo de clubes.js, así `FORMACION_OPEN` es false. La cancha sigue usable (armar, descargar y compartir, pedido de Fede) pero `updateCounter()` y el envío exigen `FORMACION_OPEN && FECHA_ACTUAL`: el botón dice "Sin próximo partido" y se ve `#nopartido-hint`: antes se podía votar contra un rival viejo, sin `match_date` y sin límite por dispositivo (la clave de localStorage depende de la fecha).
- **Compartir en X desde el celular**: solo el menú nativo (`navigator.share` con el archivo) adjunta la foto, y exige estar dentro del gesto del toque. Si la imagen no estaba pregenerada (`_shCache[key]`), `_shFlujo` ya no la genera y comparte en el mismo toque (se perdía el gesto y caía a abrir X sin foto, caso de Fede del 2026-12-07): la genera, la guarda en el caché, cambia el botón a "📤 Listo: tocá para compartir" y el segundo toque comparte con la imagen. En compu sigue la descarga + el intent de X, que no acepta imágenes. **Navegador interno de una app** (`_esInApp()`: X, Instagram, Facebook, TikTok, Line; no tienen menú de compartir con archivos y la descarga no anda): `_shPanelInApp` muestra la imagen en pantalla para guardarla manteniéndola apretada, explica cómo abrir la página en Safari/el navegador (ahí sí sale con la foto) y solo un botón Cerrar (el "Tuitear sin foto" se sacó el mismo día: pedido de Fede). Texto del tuit de puntajes (mis puntajes y los de la gente, pedido de Fede del 2026-12-07): "Estos son mis puntajes para {club} vs {rival}", sin "(N votos)", con `_nomTexto()` (nombre corto salvo que venga abreviado: "Rosario C" → "Rosario Central").
- La placa se **pregenera** con 11 en la cancha (`_shAgendarFormacion`, debounce 700 ms → `_shPregenerar` → `_shCache['formacion']`) para que el botón solo comparta; cualquier movimiento la invalida.

### Fallback FotMob EN VIVO (`api/fotmob.js` + `js/match-live.js`)

Regla de oro extendida: api-sports es la fuente primaria en vivo, pero cuando **no trae nada**
lo tapa FotMob (caso real: IndRiv-Racing F7, `fixtures/lineups` y `fixtures/statistics`
devolvían `response: []` con el partido en pleno 2T, y la ficha del index quedaba en
"Formaciones aún no confirmadas").

- **Redirecciones del proveedor** (`providerText` de `lib/edge.js`): se siguen solo dentro del mismo origen (hasta 3; fuera del origen se corta). Desde el 19/12: FotMob empezó a mandar `/teams/{id}/fixtures` a `/teams/{id}/fixtures/{nombre}` con un 308 y el `redirect: 'error'` anterior dejaba la ficha en vivo sin formaciones (502 en `/api/fotmob`). Lo prueba `scripts/check_seguridad.mjs`.
- **`api/fotmob.js`** (edge, mismo control de origen que el proxy de api-sports) —
  `GET /api/fotmob?home={slug}&away={slug}&date=YYYY-MM-DD` saca del `__NEXT_DATA__` de la
  página del partido en FotMob el `lineup` (formación + titulares con dorsal y `pos`, el
  `horizontalLayout` × 100) y las `top_stats` (réplica JS de `team_stats_from_nd`, orientadas
  con `general.homeTeam.id`). Hace falta el passthrough porque el navegador no llega a FotMob
  por CORS. `FOTMOB_IDS` es copia del mapa de `scripts/clubes_map.py` (mantener a mano).
- **`js/match-live.js`** — tras `transformLive`, si a algún equipo le faltan titulares (o ≥7
  sin `grid`) o si `top_stats` quedó vacío, pide `/api/fotmob` y completa: arma el XI, o solo
  rellena las `pos`, y toma las stats. Goles, asistencias, tarjetas y ▼min se cruzan **por
  nombre** contra `goles_detalle`/`fixtures/events` (el XI de FotMob no tiene ids api-sports).
  Si FotMob falla, la ficha queda como antes.

### Mapas de calor (Formaciones → tocar un jugador)

En `estadisticas.html`, el tab **Formaciones** usa el ancho de `#app.wide` (860 px, igual
que la Tabla; antes la cancha apaisada quedaba apretada en 480) con kit chips de 30 px en
desktop (`fcCanchaHTML(..., { kitPx })`: el kit se regenera a ese tamaño, no se escala).
Si el partido tiene `data/mapas/{id}.json`, cada chip (titulares y "Ingresaron") se toca y
abre un panel con el **mapa de calor** del jugador — modal en desktop, hoja desde abajo en
el celular. Sin archivo de mapas la cancha queda como siempre.

- **Datos — `scripts/fetch_mapas.py`**: un solo pedido por partido al endpoint de heatmaps
  de FotMob (`/api/data/heatmap/match/{matchId}/heatmaps`, GET común, sin navegador) trae
  a todos los jugadores, indexados por **optaId**. Guardamos solo las **coordenadas** de
  cada acción (`heat: [[x, y], ...]`, metros sobre 105×68) y los tiros, por equipo y
  dorsal. **No** se guarda el dibujo de FotMob; `data/mapas/template.svg` (su plantilla) queda
  como referencia de los números que replica `js/mapa-calor.js`.
  `python scripts/fetch_mapas.py <id> [--force]`; sin ids procesa los partidos que faltan.
- **Orientación**: FotMob normaliza a los dos equipos atacando hacia x=105 (los arqueros
  promedian x≈9); y=0 es la banda izquierda del equipo, igual que `j.pos`. El panel espeja
  al visitante para que el mapa coincida con el lado de la cancha donde está su chip, y
  debajo de la cancha una **flecha "ATAQUE" a todo el ancho** marca hacia dónde ataca.
- **Dibujo — `js/mapa-calor.js`** (`mcCanvas(puntos, {espejado, ancho})`, devuelve un
  `div`): **la imagen de FotMob con nuestro césped** (decisión de Fede, 2026-10-10:
  "descargá la imagen y modificá el césped"). FotMob la arma con dos capas y acá están las
  dos copiadas de su página: la **cancha** (SVG 105×68, `CANCHA`) con los colores cambiados
  — césped `#FAFAFA` → `#132036` (azul noche), líneas `#DDDDDD`/`#B9B9B9` →
  `#3b4a66`/`#56658a` — y encima el **calor**, un `<img>` con su plantilla SVG
  (`PLANTILLA`, igual a `data/mapas/template.svg`) y un `<circle r="7.5">` por acción con
  nuestras coordenadas; el navegador lo desenfoca y lo colorea con sus filtros (menta →
  verde → amarillo → rojo, intensidad absoluta: un toque aislado es una mancha verde chica).
  El visitante rota solo la capa de calor. Historia: antes hubo un dibujo propio en canvas
  (kernel normalizado por jugador, amarillo/naranja/rojo) y una réplica de los colores de
  FotMob sobre esa cancha; a Fede no lo convencieron. Como el dibujo es del navegador,
  cualquier ajuste rige para todos los partidos sin regenerar datos. Sin leyenda.
- La barra "← Volver" de arriba (`#subbar`) acompaña el ancho del contenido: 480 px en
  Estadísticas, 860 px en Formaciones y Tabla.
- **Estadísticas del jugador** debajo del mapa (`mcStatsHTML`): las de la ficha
  (`top/ataque/defensa/duelos` + `portero_stats`), con **las mismas etiquetas y el mismo
  orden que la Tabla** (`MT_COLS` / `MT_GROUP_ORDER`), solo las que tienen valor (goles y
  asistencias, solo si hubo). Los duelos van en un grupo **Duelos** propio, como FotMob
  (`_mcDuelos`): ganados/perdidos en total y por tipo (terrestres, aéreos). En la ficha,
  `duelos.terrestres`/`aereos` son los **ganados** y `terrestres_tot`/`aereos_tot` los
  disputados (los guarda el enrich desde 2026-10-10; las fichas anteriores se completaron
  con `scripts/backfill_duelos.py`, que solo agrega esos dos campos). Arriba cuatro destacados (`MC_DESTACADOS`: toques, pases
  precisos, duelos ganados, recuperaciones; arquero: paradas, goles evitados, pases, toques)
  (que también se repiten en su grupo, como en FotMob) y abajo los grupos en dos columnas que se balancean solas (una en el celular). Un chip es
  tocable si tiene mapa **o** estadísticas: en los partidos sin mapa de FotMob el panel abre
  solo con las estadísticas y el aviso dice "Tocá un jugador para ver sus estadísticas".
  El jugador de la ficha se busca por el nombre del chip (`mcJugador`), no por dorsal.
- **Se genera solo en cada cierre**: `fetch_liga_partidos.py` (el que usan
  `cierre_rapido.py` y el camino largo `--date`) llama a `fetch_mapas.generar()` después de
  escribir la ficha, **reusando el `__NEXT_DATA__` ya bajado** (un pedido más por partido);
  `cerrar_partido_fotmob.py` hace lo mismo. `generar()` nunca levanta excepción: si FotMob
  no tiene heatmaps, el cierre sigue y el partido queda sin chips tocables. Si la guarda de
  fecha de `fetch_liga_partidos` detecta que FotMob devolvió OTRO partido, no se le pasa la
  página y `fetch_mapas` resuelve el partido por el día exacto. `data/mapas/{id}.json` se
  commitea con la ficha. Backfill de todos los jugados: 2026-10-10.

### Posiciones con lag (`js/standings-fix.js`)

`/standings` se actualiza tarde (tras IndRiv 3-1 Racing seguía dando 6 PJ / 8 pts horas
después). `sfCorregirConLiga(groups)` completa cada fila con los partidos FT que la API aún
no contabilizó — los toma de `liga.json` por diferencia de PJ, reordena y recomputa rank y
forma. Lo usan `tablas.html` (zonas, anual y promedios salen del mismo standings) e
`index.html` (grilla de posiciones). Cuando la API se pone al día no hay diferencia de PJ y
no toca nada, así que es idempotente y no hace falta desactivarlo.

**Respaldo de la tabla**: si `/standings` no devuelve nada (caída o plan sin acceso a la temporada — pasó el 2026-11-09 cuando venció la suscripción de api-sports), `index.html` y `tablas.html` usan `data/fixtures/standings.json` (`sfStandingsRespaldo()`, copia de la respuesta con la fase regular del Clausura terminada) y le aplican igual `sfCorregirConLiga`. Al arrancar otro torneo hay que regenerarla.

### `debug-apisports.yml`

Workflow `workflow_dispatch` para consultar api-sports en vivo desde Actions (donde vive la
key): inputs `path` (ej. `fixtures/lineups?fixture=1493101`) y `jq` (ej.
`.response[0].fixture.status`). La respuesta queda en el log del job — **usar siempre el
filtro jq**, los JSON completos no entran en el log legible.

### Proxy api-sports — cache (`api/apisports.js`)
El proxy pone `Cache-Control: no-store` a las queries de **fixtures en vivo** (`live` o `id` en la query) para que el CDN de Vercel no sirva datos viejos; el **detalle por partido** (`lineups`/`events`/`statistics?fixture=`) se comparte **30 s en el CDN** (`public, max-age=0, s-maxage=30`: lo piden todos los que miran una ficha en vivo, cada 60 s por usuario, y 30 s de atraso no se notan); el resto (standings/teams/players/listados) cachea 60s. Verificar con `curl -D -`: live = `no-store` + `X-Vercel-Cache: MISS`. **Lag de api-sports**: al terminar un partido el endpoint por-`id` marca FT al toque, pero los agregados (`league=`/`team=`) tardan — se los vio devolviendo `"1H 0-0"` más de 10 min después del final, en cuatro fechas seguidas. Como `liga.json` sale del agregado, el gate de puntajes no abría. **Ya está resuelto**: `fetch_liga_fixtures.reparar_estados()` completa esos partidos con lo que haya en `data/partidos/{id}.json` (que viene del endpoint por-`id`). Solo corrige hacia "terminado", nunca pisa un partido que la API ya da por finalizado, y valida que los slugs de local y visitante coincidan antes de aplicar. Ya no hace falta parchear `liga.json` a mano.

### Supabase tables
- `formaciones(id, club, rival, match_date, jugadores, likes, dislikes, device_id, user_id, equipo_hincha)` — `jugadores` is a JSON array of player objects placed on pitch. Logged-in users populate `user_id` + `equipo_hincha`; guests use `device_id` (localStorage UUID).
- `puntajes(id, club, rival, match_date, puntajes, user_id, equipo_hincha)` — `puntajes` maps participation IDs to scores 1–10 or `null` (S/P). The optional account draft adds `device_id` in migration 002.
- `perfiles(id, equipo_hincha)` — one row per Supabase user, `id` matches `auth.users.id`.

`match_date` (type `date`) was added via:
```sql
ALTER TABLE formaciones ADD COLUMN IF NOT EXISTS match_date date;
ALTER TABLE puntajes    ADD COLUMN IF NOT EXISTS match_date date;
```
Es el campo canónico para identificar el partido. La sección ESTADÍSTICAS matchea filas Supabase ↔ partido del JSON usando `match_date === partido.date` (no por `rival` string, porque api-sports y Supabase usan grafías distintas: "Independ. Rivadavia" vs "Independiente Rivadavia", "Atletico Tucuman" vs "Atlético Tucumán"). El insert de votos resuelve `match_date` a runtime desde `data/fixtures/{slug}.json` — la primera entrada con `rival === RIVAL && goles === null` da el `FECHA_ACTUAL`.

### Contexto copa en club.html

When `COPA` URL param is set (`'libertadores'`, `'sudamericana'` or `'copaargentina'`):

**Copa Argentina** (se sumó el 2026-11-30 para la final única Boca–Platense del 2/12, league 130): las copas que sigue la app están en **`COPAS_INFO`** de `js/clubes.js` (`nombre`, `corto`, `league`, `cls` lib/sud/arg, `re` para reconocerla en `competicion` de `data/partidos`) y **`esCompCopa()`** separa liga de copa; club.html, fixture.html, puntuar.html e index.html leen de ahí. En los scripts: `COPAS` de `fetch_copas_fixtures.py` (clave `copaargentina` en `copas.json`), `fetch_fixtures.py` (`{slug}_copaargentina.json` de Boca y Platense), `COMPS` de `fetch_liga_partidos.py` (label "Copa Argentina 2026", entra en `--competicion copas`; la ficha usa el sufijo de choque igual que los playoffs) y `cierre_rapido.py`. Diferencia con las otras copas: **los dos lados son argentinos** (los dos tienen slug y tarjeta en el index). En el index va arriba, a todo el ancho y en celeste; en fixture.html el tab Copas abre en la primera copa con partidos por jugar. No tiene rewrite en `vercel.json` (`/boca/copaargentina`): club.html no reescribe la barra en esa copa y queda `club.html?c=…&copa=copaargentina`.

**Trofeo de Campeones** (se sumó el 2026-12-17 para River–Belgrano del 19/12 en el Kempes): misma receta que la Copa Argentina. `COPAS_INFO.trofeo` (league **517**, `season: 2027` —api-sports lo publica en la temporada siguiente—, `cls: 'tro'` dorado, `art: 'el'`: los textos de club.html dicen "El Trofeo de Campeones ya terminó" con `COPA_ART`); clave `trofeo` en `copas.json`, `{slug}_trofeo.json` de River y Belgrano, `COMPS['trofeo']` en `fetch_liga_partidos.py` (label "Trofeo de Campeones 2026", sin sufijo: ficha `riverplate-belgrano`), `cierre_rapido.py` y `clubes_map.LEAGUE_BY_COPA`. Los scripts de copas llevan la temporada por copa (`fetch_copas_fixtures.COPAS` = `(clave, league, season)`; `fetch_fixtures.COPAS[517]['season']`). `fetch_copas_fixtures.py` aplica `data/horarios_overrides.json` a los cruces entre argentinos (el Trofeo pasó a las 19:30 y la API seguía con las 20:00). Sin rewrite: `club.html?c=riverplate&copa=trofeo`. El proxy no se tocó (el en vivo usa `live=all`/`id`; la consulta por equipo y temporada solo la usa la sección FIXTURE de club.html, que hoy no se abre desde la interfaz). En el inicio, debajo de `#previa-banner`, el cuadro **`#armar-banner`** ("Armá tu formación" → `puntuar.html?p=riverplate-belgrano&modo=armar`, mismas clases `.previa-banner` con `.pb-armar` en verde y el mismo alto; día y hora de `copas.json`, `data-ko` con el horario para ocultarlo al kickoff sin parpadeo; GA `armar_banner_click`), y el banner de puntajes (`#puntuar-banner`) suma el partido del Trofeo terminado con ficha ("Puntuá el Trofeo de Campeones"). En `fixture.html`, si el torneo local no tiene nada por jugar, la página abre en Copas.

- FIXTURE usa `league=13` / `league=11` en vez de `128`
- VER FECHAS carga `data/fixtures/{slug}_{copa}.json`
- ESTADÍSTICAS carga `data/estadisticas/{slug}_{copa}.json`. Si el archivo no existe, muestra "próximamente".
- **Formación**: el rival y el `match_date` salen del **primer partido sin resultado** del fixture por-club (el archivo se regenera cada 2 h, así que al avanzar de ronda el rival entra solo; `rivalLibertadores`/`rivalSudamericana` de clubes.js quedan como fallback inicial). El string de rival es el nombre api-sports — el mismo que va a la columna `rival` de Supabase.
- **Puntajes (mismo gate de ventana que la liga)**: `resolveCopaScoresContext()` toma el último partido con kickoff pasado de `data/fixtures/copas.json` (trae `utcTime`) y busca el archivo en `data/partidos` por club + competición + día (tolerancia 1 día; el rival extranjero no tiene slug). **`match_date` del voto = día local AR del kickoff** (igual que la formación y que la liga); antes se pisaba con el día UTC del archivo y los votos del mismo partido quedaban en dos fechas. El gate NO mira el `short`/`finished` de copas.json a propósito (sale del agregado de api-sports, que se atrasa): kickoff pasado + archivo del partido presente = abierto. Los tiles del home en copa los arma `updateCopaTiles()` (`fillTiles` hace early-return con `COPA`, si no mostraría los partidos de liga).

- **Copa terminada** (`copaCampeon(copaObj)` en `js/clubes.js`: la `ronda` de `copas.json` es la Final y el último partido de la final tiene `winner`): en `club.html` con `?copa=` se guarda `COPA_FIN` (`resolveCopaFin`), `applyGating` cierra la formación de esa copa; los **puntajes de la final siguen la ventana normal** (`PUNTAJES_VENTANA_H` desde el kickoff, así el finalista puede puntuar la final) y después se cierran. Lo cerrado queda gris con 🔒 y "Torneo terminado" y `openSection` muestra un toast en vez de abrir (también por deep-link `?s=`); mientras la final se puede puntuar, el banner dice "Formación cerrada · Puntajes de la final abiertos", y arriba de los tiles va un banner con el campeón ("🏆 Campeón de la Sudamericana 2026" en el club campeón, "La Sudamericana 2026 terminó · Campeón: …" en los demás). `?testpuntajes=1` / `?testformacion=1` siguen abriendo todo. En el home (`index.html`, vista COPAS) la columna de esa copa cambia los cruces por una tarjeta de **campeón** (escudo, "CAMPEÓN", resultado de la final, sin link) y el título de la sección dice "Campeón". Casos: Boca, Sudamericana 2026 (2-0 a Atlético Mineiro, 21/11); Palmeiras, Libertadores 2026 (1-0 a Estudiantes, 28/11; escudo con la estrella roja en `escudos/copa/121.png`). Los nombres de api-sports de rivales extranjeros se pasan por `nombreCopa()` (`NOMBRES_COPA`: Atletico-MG → Atlético Mineiro…).

#### FIXTURE — toggle Apertura/Clausura
Para liga, una sola llamada a api-sports trae todos los partidos del año. El toggle filtra por `league.round` (busca "apertura"/"clausura" case-insensitive) con fallback al mes (≤6 = Apertura, ≥7 = Clausura). Default = torneo en curso según el mes de hoy. El toggle no aparece en contexto de copa.

#### ESTADÍSTICAS (`renderStats()` en club.html)
Sin gate por club — intenta cargar el JSON correspondiente; si no existe, muestra "próximamente" (no es un error). Dos tabs:
- **Equipo** (default — datos reales del partido) — scoreboard con escudos + rival + resultado, bloque "Top estadísticas" estilo planilla (posesión / xG / tiros / disparos / pases con % / faltas / córners / tarjetas, con pill destacando al equipo con mayor valor), y **tabla ancha scrolleable tipo FotMob con 3 filtros**:
  - **Fechas (multi-select que suma)** — toggles `stats-fecha-tog` + botón "Todas". Se activan varias fechas y los jugadores que jugaron en más de una muestran stats **sumadas** (`_statsAggregate` agrupa por nombre normalizado, suma `STATS_SUM_KEYS`, agrega columna `PJ`). Con **una sola** fecha activa se muestran también scoreboard + Top estadísticas; con varias, solo la tabla.
  - **Jugadores** — chips `stats-pchip` (Todos/Ninguno) que ocultan filas (`eq.hiddenPlayers`).
  - **Columnas** — chips `stats-col-chip` que prenden/apagan cada stat (`eq.hiddenCols`).
  - La tabla es **data-driven**: `STATS_COLS` es el catálogo maestro (set actual + set ampliado FotMob); solo se renderiza una columna si algún jugador del scope tiene valor no-nulo. Así AAAJ (~10 stats) e Independiente (~22 stats) usan el mismo render sin ramas. Columna Jugador sticky a la izquierda (`.stats-wide td.name-col`), ordenable por header.
- **Página** (votos de Supabase) — vista por fecha: tier list de formaciones (5 tiers por % de votos: 81-100, 61-80, 41-60, 21-40, 0-20) + podio de puntajes 1/2/4/4 con medallas. Vista acumulada: suma global de votos sobre todas las fechas con datos. Mantiene su propio selector de fecha single-select (`_statsRenderWebFechaBar`).

Estado del módulo: global `_stats = { data, formaciones, puntajes, tab, fechaSel, sortKey, sortAsc, eq: { fechas:Set, hiddenPlayers:Set, hiddenCols:Set, sortKey, sortAsc } }`. `fechaSel` es solo del tab Página; `eq` es el sub-estado del tab Equipo. Las tres fuentes (JSON, formaciones, puntajes) se cargan secuencialmente (JSON primero — si no existe, fallback a "próximamente") y quedan cacheadas en memoria.

**Filtros importantes del podio de puntajes** (`_statsRenderPodio`):
1. **Solo jugadores que jugaron** — usa `partido.jugadores[].jugo === true` para excluir votos a no-convocados. Si alguien le puso puntaje a un jugador que no jugó, ese voto se descarta.
2. **Lookup por nombre, no por num** — los planteles tienen `num` duplicados; la función `_statsMatchSquad(j.nombre, squad)` busca el squad entry por nombre normalizado (tildes/case-insensitive), con fallback por primer+último apellido o solo apellido. Así el name+fid del podio sale del jugador real, no del primer match por num.
3. **Cutoff acumulado** — un jugador aparece en el podio acumulado solo si fue puntuado en al menos `Math.ceil(N/2)` de los partidos del scope (50%+). Para 4 fechas → mín. 2. Una fecha con solo votos S/P no cuenta como puntuada.
4. **Orden por promedio ajustado (estilo IMDb)** — el podio se ORDENA por `(avg·nFechas + C·M)/(nFechas + C)` con `C=2` y `M` = promedio general del scope (fallback 5.5): con pocas fechas puntuadas el jugador gravita hacia M, así una gran fecha aislada no supera a un rendimiento sostenido. El promedio que se MUESTRA es el real, junto con la cantidad de fechas. `tribunapp-equipo.html` (`calcPuntajes`) aplica el mismo cutoff + orden en su acumulado.
5. **S/P (unificado en toda la app)** — los suplentes pueden recibir "sin puntaje" (`null` en el JSON de `puntajes`). El S/P NO cuenta para el promedio: ni suma ni entra al denominador, ni como voto ni como fecha puntuada. Rige igual en la liga (`club.html`), en Est. TribunApp (`tribunapp-equipo.html`) y en el Mundial (`equipo.html`, donde antes el S/P valía 0 o 2 según el % — regla eliminada). Todos los cálculos descartan `null`/`''` explícitamente (ojo: `Number(null) === 0`, no NaN). Filas legacy sin `match_date` cuentan como una pseudo-fecha (`'__sinfecha'`) para no desaparecer del acumulado por el cutoff.

`_renderStatsTabWeb` usa la global `squad` cargada por `initSquad()` (no `CLUB.squad`, que nunca se completa). El tier list de formaciones prioriza `j.name` y `j.fid` del snapshot del vote sobre la lookup en squad por la misma razón de duplicados.

### Puntajes gate (liga) — client-side, sin archivo de estado

No hay `data/estado.json`: se borró junto con `update_estado.py`, `close_puntajes.py` y los
workflows `match-monitor.yml` / `close-puntajes.yml` (tenían el cron comentado desde junio 2026
y el frontend ya no los leía). El gate se calcula solo, en `applyGating()` de `club.html`:

```js
PUNTAJES_OPEN = override || (hasData && (dentroVentana || extendido));
```
- `hasData` — existe `data/partidos/{id}.json` con jugadores del club (lo generan `cierre_rapido.py` / `fetch_liga_partidos.py`).
- `extendido` — extensión manual por partido en `data/puntajes_abiertos.json` (`{"{local}-{visitante}": "ISO hasta"}`); la leen también `puntuar.html` y `fixture.html`. Borrar la entrada cuando vence.
- `dentroVentana` — pasaron menos de `PUNTAJES_VENTANA_H` h desde el **kickoff** del último partido de `liga.json`.
- `override` — `?testpuntajes=1` en la URL, para probar fuera de la ventana.

El contexto (rival, `match_date`, plantel que jugó) lo arma `resolveMatchContext()` /
`resolveScoresContext()` leyendo `liga.json` + `data/partidos/index.json`. En equipo.html los puntajes del Mundial quedaron cerrados. Ya no se solicita el archivo histórico de estado.

Workflows que quedan en `.github/workflows/` — **hoy NO corren**: Actions está deshabilitado en el repo y sus `schedule:` están comentados (ver "GitHub: cuenta recuperada" arriba). Cada uno tiene su equivalente manual en `/actualizar-fecha` y `/placas`. Los intervalos que figuran abajo son los **históricos**, los que tenían antes de la suspensión:
- **`update-fixtures.yml`** — corre `fetch_fixtures.py` para mantener los JSON de fixtures al día.
- **`liga-match-stats.yml`** — cada 3 h, genera `data/partidos/{id}.json` de los FT de la liga.
- **`cierre-rapido.yml`** — cada 10 min con guard barato (`cierre_rapido.py --check`): si un
  partido nuestro arrancó hace 100-210 min y sigue sin `finished`, pregunta al endpoint
  **por-id** (marca FT al toque), parchea `liga.json` (resultado + FT, orientación validada
  por id de equipo), genera `data/partidos/{id}.json` vía `fetch_liga_partidos --date` y
  recalcula la tabla xG. El gate de puntajes abre ~10-20 min después del final, sin esperar
  los crons de 2-3 h. Si el agregado todavía no lista el partido, la corrida siguiente lo
  reintenta.
- **`update-mundial-fixtures.yml`** / **`mundial-match-stats.yml`** — el pipeline del Mundial.
- **`lineups-social.yml`** — cada 5 min con guard barato (`social_lineups.py --check`, solo lee
  `data/fixtures`): si hay un partido nuestro (liga o copa) que arranca dentro de los próximos
  32 min y no se posteó (≈6 intentos: 30/25/20/15/10/5 min antes; **nunca después del kickoff**,
  el primero que lo logra marca el partido y los demás lo saltean),
  pide `fixtures/lineups` a api-sports y, con los dos XI confirmados, genera una imagen
  por equipo (cancha vertical estilo placa: kit chips de `js/kits.js`, nombres del plantel por
  dorsal, escudo + formación) y tuitea desde @tribunAppFutbol. Sin los secrets
  `X_API_KEY`/`X_API_SECRET`/`X_ACCESS_TOKEN`/`X_ACCESS_TOKEN_SECRET` corre en **modo ensayo**:
  commitea las imágenes en `data/social/preview/` sin tuitear. Estado anti-duplicados en
  `data/social/lineups_posted.json`. Test manual:
  `python scripts/social_lineups.py --test-fixture {api_id} --test-lineups stub.json`.
- **`resultado-social.yml`** — cada 10 min, mismo esquema (`social_resultado.py --check`): si un
  partido nuestro arrancó hace entre 100 y 300 min y no se posteó, pregunta el estado al endpoint
  **por-id** de api-sports (marca FT al toque, a diferencia de los agregados) y, si terminó, genera
  la placa "FINAL DEL PARTIDO" (logo, escudos + marcador, goleadores con minuto y escudo, estadio)
  y tuitea invitando a puntuar. Estado en `data/social/resultados_posted.json`. Test manual sin API:
  `python scripts/social_resultado.py --test-partido sanlorenzo-union` (lee `data/partidos/{id}.json`).

Usan `stefanzweifel/git-auto-commit-action@v5` con `[skip ci]` en el mensaje para evitar loops, y
requieren el secret `API_SPORTS_KEY` en GitHub → Settings → Secrets.

### Placas a demanda (no las corre ningún workflow)

Además de las automáticas, hay tres generadores que se corren a mano. Todos comparten la
identidad de `social_lineups` (escudos con estrellas de `esc_placa`, kit chips, fuentes
embebidas) y escriben en `data/social/preview/`, que está en `.gitignore` (no se commitea ni
se publica; no hace falta limpiarlo).

- **`social_fecha.py`** — PRÓXIMO PARTIDO / PARTIDOS DE HOY. Con un solo partido usa el
  layout de escudos grandes (`_html_uno`); con varios, la lista de tarjetas, que se
  **agrandan con 2-3 partidos** (el layout base está calibrado para 4-6). Fondo de tribuna. `--escala 4` = ultra HD (3040×3800, archivo con sufijo `-x4`); default 2 = 1520×1900. Los escudos son de 150-192 px, así que más escala afila texto y vectores pero no los escudos. `--fecha-num N` = placa apaisada 16:9 con **todos los partidos de la fecha N, una columna por día** (`_html_columnas`; default `--escala 3` = 3840×2160 4K exacto, archivo `fecha-N-columnas-x3.png`).
- **`social_club.py`** — placa individual de un club: escudo grande, nombre y la URL corta
  (`tribunapp.com.ar/boca`), que sale de los rewrites de `vercel.json` para no duplicar el
  mapeo de alias. `python scripts/social_club.py boca river` (slug o alias) o `--all`.
- **`social_xi_cruce.py`** — **formato preferido para las formaciones**: los 22 en una sola
  cancha apaisada. No dibuja su propia cancha: arma el payload del schema `data/partidos` y
  llama a **`fcCanchaHTML` de `js/ficha-cancha.js`**, el mismo módulo que la ficha del index,
  así la placa y la web se ven igual y hay un solo dibujo que mantener. El HTML se abre con
  `file://` desde la raíz del repo para que resuelvan `js/` y `escudos/`.
  `python scripts/social_xi_cruce.py --lineups partido.json --sub "Fecha 7 · 19:00"`, donde
  el JSON es `[{slug, nombre, formacion, startXI}, ...]` (local, visitante) con `startXI` en
  formato api-sports (`grid` "fila:col").
  Detalles que NO hay que romper: los kit chips se **regeneran** a `KIT_PX` (46) con
  `kitBackground` — agrandar los de 24px por CSS deforma bastones y franjas; la profundidad
  de cada equipo se comprime hacia su arco (`8 + dist*0.85`) para que las líneas adelantadas
  no se toquen en el círculo central; sin pie de página (la marca ya está en el logo) y el
  alto (706) está atado al contenido para no dejar banda muerta abajo.

**Convención de las listas de formación** (vale para las tres): las listas de texto se leen
**de derecha a izquierda** (el primero listado va a la columna más alta), mientras que los
diagramas de cancha se copian tal cual. Mejor aún: si FotMob ya publicó las alineaciones,
sacar de ahí las posiciones (`horizontalLayout`, `y` bajo = izquierda del equipo) en vez de
deducir carriles — evita espejar laterales.

### index.html — home del fútbol argentino
Title "TribunApp — Fútbol Argentino". Header con pills Fixture / Tablas / Estadísticas / TribunApp (el mismo header, con el logo a 72px, se repite a mano en todas las páginas; el logo es **`logo-header.png`**, la marca de `Logo.png` con fondo transparente y sin margen —la caja oscura de `Logo.png` se veía pegada sobre el degradado del header—, generada con el mismo recorte por diferencia que `_logo_datauri()` de `social_resultado.py`; `Logo.png` queda para `og:image`, favicon y placas). **Pantallas angostas (< 360 px)**: `js/header-menu.js` (lo cargan las 10 páginas con `#site-header`, `defer` al final del body) agrupa los botones del header en uno solo ☰ que despliega la lista con sus nombres, y deja achicar el logo; los estilos los inyecta el propio script para no tocar el CSS repetido de cada página. Antes, debajo de ~345 px el header ensanchaba la página y la grilla de equipos del index quedaba cortada en vez de pasar a menos columnas (también se achicaron ahí la botonera TORNEO LOCAL/COPAS y el cuadro de playoffs del celular, `.pl-m-grid` con `minmax(0, 1fr)`). Probado de 205 a 390 px. Arriba de todo, el **banner "Puntuá las semifinales"** (`#puntuar-banner`, script "PUNTUAR", pedido de Fede del 2026-12-07): toma de `liga.json` los partidos de playoffs (`fase`) terminados, con ficha en `index.json` y los puntajes abiertos (`PUNTAJES_VENTANA_H` desde el kickoff o la extensión de `data/puntajes_abiertos.json`), y muestra los de la instancia más avanzada (título según la `fase`: "Puntuá la final", "Puntuá las semifinales"…), una tarjeta por partido con escudos, resultado y link a `puntuar.html?p={local}-{visitante}&modo=puntuar`; sin ninguno no ocupa lugar, así que sirve solo para la final. Evento GA `puntuar_banner_click` (`partido`, `fase`). El 16/12 volvió el enlace estático `#previa-banner` a `previa.html` antes de las pestañas. El único enlace del juego al inicio es el logo del header. El selector reutiliza *.previa-pick-club* y los fondos por club se limitan a *.ranking-tabs*. En la edición anterior iban el **banner de la previa** (`#previa-banner` → `previa.html`, con los escudos del cruce que anunciaba) y la **tarjeta de la final** River–Central con "Armá tu formación" (`#cruces-grid` → `/armar/river-central`, "Seguilo en vivo" con el partido en juego), los dos armados por un mismo script desde `previa.cruces` de `data/campanas/previa-final-2026.json` + `liga.json`: **se sacaron el 2026-12-12**, el día de la final (pedido de Fede), con su HTML, su script y sus estilos (`.previa-banner`, `.pb-*`, `.cruce-card`). Para una próxima previa o un próximo cruce, recuperarlos del historial de `index.html` (la última versión con los dos es la de `ddf7069`). Mandaban los eventos GA `previa_banner_click` y `final_inicio_click`. Antes, las tarjetas de las semis (`#semis-strip`, `semis_inicio_click`) se habían sacado el 2026-12-06. Cuerpo: **tira en vivo** (`#live-strip` / `#live-cards` / `#live-ficha`: partidos nuestros en curso vía `js/match-live.js`, ficha con `js/ficha-cancha.js`; con **un solo** partido en juego la ficha se abre sola la primera vez —pedido de Fede del 19/12, Trofeo de Campeones— y si el hincha la cierra no se vuelve a abrir; `js/partido-card.js` ya no lo carga ninguna página), toggle **LOCAL / COPAS** (`#vista-local` = grilla de posiciones corregida con `js/standings-fix.js`; `#vista-copas`: desde el 2026-12-14, pedido de Fede, si existe **`data/copas_clasificados.json`** (a mano: `temporada` + `libertadores`/`sudamericana` = `[{slug, motivo}]`) muestra solo Libertadores y Sudamericana con los clasificados de esa temporada (`renderClasificados`: escudo, nombre, motivo, badge con el año, "Clasificados"), cada uno con link a `club.html?c={slug}` de la liga, sin `?copa=` ni formación/puntajes de copa; sin el archivo vuelve a la ronda y los cruces de `data/fixtures/copas.json`, con la Copa Argentina arriba y las tarjetas de campeón). Las tarjetas del torneo local también van a `club.html?c={slug}`. El bracket del Mundial ya no está acá. **Cuadro de playoffs editable** (`#playoffs`): debajo de las zonas, arma octavos→final con los 8 primeros de cada zona (`plActualizar(_tzZonas)`); formato `PL_OCTAVOS`/`PL_HIJOS` = el del Apertura 2026 reconstruido de api-sports (octavos 1A-8B, 4B-5A, 2B-7A, 3A-6B | 1B-8A, 4A-5B, 2A-7B, 3B-6A; pares adyacentes en cuartos, cada mitad en semis). Tocar un equipo lo hace avanzar; ✎ abre `#pl-modal` para poner cualquiera de los 30 (si ya está en el cuadro, intercambian). **Resultados reales**: el cuadro lee los partidos con `fase` de `liga.json` (`_plReales`, por par de slugs): una llave jugada muestra el marcador con los penales entre paréntesis, su ganador (`winner`, que el cierre rápido guarda también en definiciones por penales) pasa solo a la ronda siguiente y la llave queda fija (sin ✎ ni picks); lo que falta jugar sigue simulable. La simulación (`_plSt`: `ov` por seed + `picks` por partido, como cambios sobre la tabla) vive **solo en memoria**: al recargar, el cuadro vuelve a la tabla actual (pedido de Fede; antes se guardaba en localStorage y la simulación no se desarmaba nunca). Si la tabla se mueve con la página abierta, los picks que ya no aplican se caen solos. Escritorio = dos mitades que convergen en la final; celular = una ronda debajo de otra. Sin texto explicativo; arriba de la final dice "Campeón" y, cuando el hincha elige el ganador de la final, aparece ahí su escudo; abajo, la silueta del trofeo real de la LPF (`_plTrofeo`: pelota con gajos, cuello con aros, cuerpo de jarrón, dos asas largas unidas al cuerpo por brazos cortos y base cúbica; plana en gris claro como en Planeta Bicho) que se enciende con campeón.

### tablas.html
Tabs **Torneo actual** (zonas A/B), **Anual** y **Promedios**. La **Tabla xG** se sacó de la web el 2026-10-11 (pedido de Fede): `data/tabla_xg.json` se sigue generando en cada cierre, pero ninguna página lo lee; para volver a mostrarla, recuperar el tab desde el historial de `tablas.html`. Las tres tablas salen de un solo `standings` corregido por `sfCorregirConLiga`. El promedio usa `PROMEDIO_HIST` **hardcodeado** (puntos/PJ de temporadas anteriores) — recalcular en 2027.

## Mundial 2026 Module (terminado — módulo conservado)

El Mundial ya se jugó. Las páginas quedaron en el repo y varias se **reutilizan para la liga** (`equipo.html`, `estadisticas.html`, `estadisticas-torneo.html` son club-aware; el schema `data/partidos/{id}.json` es el mismo para liga y copas). Lo que sigue documenta ese módulo y su pipeline; no hace falta tocarlo salvo para esas páginas compartidas.

### Páginas

- **`index.html`** — (histórico) fue el home del Mundial con el bracket; hoy es el home del fútbol argentino (ver "index.html — home del fútbol argentino" más arriba).
- **`fixture.html`** — Fixture del Mundial. Muestra amistosos + todas las fases (Fase de Grupos, **Dieciseisavos** (round `1/32`), Octavos, Cuartos, Semis, Final). Los tabs de fase se muestran solos cuando esa ronda tiene partidos en `mundial.json`, y abre en la más avanzada disponible (`FASES` con `visible` recalculado al cargar). Partidos definidos por penales muestran "Pen X-Y" bajo el marcador y marcan al ganador vía `p.winner`. Datos en `data/fixtures/mundial.json`. La pill "Estadísticas" del header apunta a `estadisticas-torneo.html`.
- **`estadisticas-torneo.html`** — Landing de estadísticas. **Repurposada a clubes de Liga** (ya no selecciones): la grilla inferior lista los 30 clubes leídos de **`data/equipos.json`** (`[{slug, nombre}]`); los que tienen partido en `data/partidos/index.json` muestran "Ver stats" y linkan a `equipo.html?c={slug}&s=estadisticas`. El nombre a mostrar sale de `equipos.json` (helper `nomEquipo`/`nomBySlug`, no del map de selecciones `nbSlug`). Sección superior: goleadores/asistidores globales computados leyendo todos los `data/partidos/*.json`.
- **`equipo.html`** — Perfil de equipo. **Ahora club-aware**: incluye `js/clubes.js` y `init()` soporta tanto el plantel de club (array `[{num,name,fid,position}]`) como el del Mundial (`{equipo,grupo,jugadores:[{numero,nombre,...}]}`); color/nombre salen de `CLUBES_CONFIG` (fallback a `COLORES_EQUIPO`/`NAMES_ES`). La sección "estadísticas" (`loadPartidosStats` → `renderEqStats`) es una **tabla FotMob ancha agregada con filtros**: selector de partidos multi-toggle que **suma** (`aggregateEq`, agrupa por jugador vía `matchPlantel` para unificar grafías entre partidos como "Rodrigo Rey"/"R. Rey", columna PJ), chips de jugador (`hiddenPlayers`) y de columna (`hiddenCols`), catálogo `EQ_COLS` del schema rico (`top/ataque/defensa/duelos` aplanados), columna Jugador sticky, ordenable. Data-driven: solo se muestran columnas con algún valor. Deep-link `?s=estadisticas` abre la sección directo. (El viejo card-list + overlay Acumulado quedaron sin uso.) **Subsección de un partido**: cuando queda **un solo** partido tildado, tras `EQ_UNICO_MS` (1 s, con aviso y barrita de progreso — `_eqUnicoAgendar`; la espera evita que la pantalla salte mientras se va destildando) la tabla sumada se reemplaza por la ficha de ese partido (`renderEqUnico`): marcador + goles y las mismas tres pestañas que `estadisticas.html` — **Estadísticas** (`fcStatsHTML`), **Formaciones** (`fcCanchaHTML` apaisada; la pestaña no aparece si no hay XI) y **Tabla** (los dos equipos con la MISMA maquinaria `buildEqTable`: `_eqUnicoRows` = club vía `aggregateEq` + rival tal cual la ficha, `r.club` decide el kit de la fila, chips de equipo, sin columna PJ). Al tildar un segundo partido se desarma al instante. Estado: `_eqSt.unico` (id armado) y `_eqSt.sub` (pestaña, se recuerda). El Excel exporta lo que se ve (con un partido: los dos equipos + columna Equipo). Nombres: `_eqUnicoNom` (corto para los 30 clubes, nombre api-sports para extranjeros).
- **`estadisticas.html`** — Vista de un partido específico. URL: `?p={partido-id}` + `?c={slug-equipo}` (opcional, para auto-seleccionar el tab del equipo visitante si se entra desde su perfil). Tabs **Estadísticas** (stats globales), **Formaciones** (cancha apaisada con los dos XI, `fcCanchaHTML`; solo si hay XI) y **Tabla** (jugadores de los dos equipos, estilo FotMob). El tab **Jugadores** (cards por jugador) sigue en el código pero oculto; `?tab=jugadores` cae en la Tabla.

### Bracket de eliminatorias del Mundial (histórico — ya no está en `index.html`)

Vista **ELIMINATORIA** (default) — cuadro de 32 equipos que se completa solo a medida que el pipeline procesa partidos. Vista **FASE DE GRUPOS** — grilla estática de los 12 grupos leída de `data/estado_torneo.json` (se **quitó** el fetch live a `/api/apisports/standings`; los grupos ya no dependen de la API).

- **Estructura fija**: la constante `BRACKET = { left:[...8 pares...], right:[...8 pares...] }` define el orden del cuadro (pares `[homeSlug, awaySlug]` de la Ronda de 32, de arriba a abajo). Pares **adyacentes** alimentan cada nodo de octavos. El orden **no** sale de `mundial.json` (ese array es cronológico) — se mantiene a mano según el sorteo. Si un cruce queda mal emparejado, se reordena acá (cross-check contra los octavos ya definidos en `mundial.json`).
- **Auto-avance**: `_bkNode(home, away, partidos)` busca el partido en `mundial.json` por slugs (sin importar local/visitante) y, si está `finished`, saca el ganador de `match.winner` (cubre penales; fallback a comparar marcador). `_bkNext()` propaga ganadores a la ronda siguiente. Nodos sin definir = "A definir" (`?`). Penales se muestran como `1 (4)` en el nodo y `(4 pen)` en el popover.
- **Híbrido responsive**: desktop = cuadro completo con nombre (usa `NOMBRES_CORTO` para los largos: EE.UU., P. Bajos, R.D. Congo, C. Marfil…); mobile (`≤720px`) = condensado solo-escudos, y tocar un cruce abre un popover con nombres + link a `equipo.html?c={slug}`. Los conectores son pseudo-elementos (`.has-child`/`.has-parent` + `.side-right`) sobre columnas flex con `flex:1`.
- **Ancho**: `.bracket { width:max-content; margin:0 auto }` para centrar y evitar barra horizontal; achicar columnas/gap si se pasa del contenedor.
- Tocar una bandera → `equipo.html?c={slug}` (misma metodología de formación/puntajes que en grupos).

### Data

- **`data/fixtures/mundial.json`** — Array de partidos. Campos clave: `round`, `roundName`, `api_id`, `stats_id` (ID del JSON en `data/partidos/`), `home`/`away` con `name`/`slug`/`id`, `home_score`/`away_score`, `status.finished`/`status.short`/`status.utcTime`. **Eliminatorias**: `winner` (slug del ganador — lo pone `fetch_mundial_fixtures.py` desde `teams.X.winner` de api-sports; cubre penales/prórroga aunque el marcador sea empate) y `home_pen`/`away_pen` (marcador de la tanda, `null` si no hubo). Si `stats_id` está presente y el partido está finalizado, `fixture.html` genera un link a `estadisticas.html?p={stats_id}`. El orden del array **no** es orden de bracket (es cronológico) — el cuadro usa un mapeo fijo (ver "index.html (bracket de eliminatorias)").
- **`data/partidos/index.json`** — Array de entradas de partidos con estadísticas disponibles: `{ id, local, visitante, fecha, goles_local, goles_visitante, competicion, estadio }`. El `id` es el filename base (ej. `"brazil-panama"`).
- **`data/partidos/{id}.json`** — Stats de un partido específico. Schema:
  ```json
  {
    "partido": { "local", "visitante", "goles_local", "goles_visitante", "fecha", "estadio", "competicion", "goles_detalle": { "local": [...], "visitante": [...] }, "formacion": { "{slug-local}": "4-3-3", "{slug-visitante}": "5-3-2" } },
    "top_stats": [ { "label", "local", "visitante", "tipo": "posesion|numero|texto", "local_val", "visitante_val" } ],
    "jugadores": {
      "{slug-local}": [ /* array de jugadores */ ],
      "{slug-visitante}": [ /* array de jugadores */ ]
    }
  }
  ```
  Schema de cada jugador:
  ```json
  {
    "nombre": "Carlos Harvey", "id": 1017520, "mvp": false, "portero": false,
    "min": 84, "goles": 1, "asist": 0,
    "pos": { "x": 61.0, "y": 79.0 },   // solo titulares: posición REAL en la cancha
    "top":    { "tiros_totales", "disparos_puerta", "oport_creadas", "grandes_oport", "acc_defensivas", "pases_precisos" },
    "ataque": { "toques", "toques_area", "regates", "pases_ultimo_tercio", "tiros_largos", "perdida_balon" },
    "defensa": { "acc_defensivas", "entradas", "interceptaciones", "recuperaciones", "despejes", "bloqueos", "regateado" },
    "duelos":  { "ganados", "perdidos", "terrestres", "aereos", "faltas", "faltas_recibidas" },
    "portero_stats": null  // o { "paradas", "goles_contra", "goles_evitados" } para porteros
  }
  ```
  Campos opcionales son `null` cuando FotMob no reporta el valor (se muestran como `—`). `regates` y `terrestres`/`aereos` son strings fracción (`"2/5"`). Los jugadores están ordenados por minutos desc.

  **`pos` + `partido.formacion` (formación real)** — salen del `lineup` de FotMob (`horizontalLayout`, normalizado 0..1 sobre la cancha **apaisada con el arquero a la izquierda**, que es justo la orientación de la placa → se guardan como % sin transformar). Los captura `scrape_fotmob_mundial._lineup_por_equipo()` / `_aplicar_lineup()`, así que entran solos en cada corrida del pipeline. El match FotMob ↔ api-sports es **por dorsal** (único dentro de un XI), con fallback por nombre y por token del apellido — hace falta porque api-sports abrevia ("D. Fernandez") y en los apellidos compuestos cada fuente elige una parte distinta ("Hernán López Muñoz"). Para backfillear partidos viejos: `python scripts/backfill_formaciones.py` (solo FotMob, **no** necesita la API key; idempotente, `--force` recalcula).

  Lo usa la placa de puntajes en `club.html` (`_shPosiciones()`): si al menos el 70 % de los titulares tiene `pos`, dibuja la formación real y ubica el resto con el layout por líneas; si no, cae entero a `_shPorLineas()`. Ojo: ese fallback agrupa por el puesto **genérico del plantel**, no por cómo se jugó el partido (un carrilero cae en la línea de defensores, un volante que en el plantel figura como delantero se dibuja arriba) — por eso la posición real se prefiere siempre que esté.

### Escudos de selecciones

`escudos/{slug}.png` — el slug es el nombre en minúsculas sin espacios (ej. `brazil`, `panama`, `unitedstates`). El frontend de estas páginas no usa `CLUBES_CONFIG`.

### Foto FID — convención crítica

Los archivos de foto (`fotos/{fid}.png`) usan el **fid del plantel** (`data/planteles/{slug}.json → jugadores[].fid`), NO el ID de FotMob del partido (`data/partidos/{id}.json → jugadores[slug][].id`). Estos dos IDs difieren para muchos jugadores. Siempre usar `enPlantel?.fid` para construir la URL de foto; el `j.id` del partido es solo para identificación interna.

### Puntajes — convenciones de `equipo.html`

- `checkScoresReady()` usa `sq.every(p => p.num in userScores)` (no comparación de lengths) para manejar jugadores con número duplicado (frecuente en amistosos donde dos arqueros juegan).
- Al enviar puntajes: Supabase primero, localStorage después. Si el fetch falla (`!res.ok`), se lanza error y el localStorage no se setea → el usuario puede reintentar.
- Los scores se persisten en localStorage en `lsScoresKey() + '_data'` (JSON) para restaurarlos al recargar, además del flag `lsScoresKey()` que indica "ya votó".
- Post-submit: **nunca bloquear la pantalla** con overlay. Solo toast + botón "Ya enviaste ✓" deshabilitado. Los botones de puntaje individuales quedan activos (el usuario puede ver/modificar localmente pero no reenviar).
- `tipo` field en cada jugador: `'titular'` / `'suplente'` / `'dt'`. Se lee del JSON del partido (`j.tipo`) con fallback `idx < 11 ? 'titular' : 'suplente'`. Debe estar en `data/partidos/{id}.json`.
- `device_id` NO existe en la tabla `puntajes` de Supabase (sí en `formaciones`). No incluir en el payload de puntajes.

### Formación — convenciones de `equipo.html`

- Post-submit: nunca mostrar `#formation-success` overlay. Solo toast. El pitch queda libre para editar/descargar.
- Tap-to-place: al hacer tap (< 12px movimiento) sobre un chip del banco, se llama `placeFromBench(p)` que posiciona al jugador según `POSICION_ZONE[p.posicion]` con collision avoidance en espiral.
- `POSICION_ZONE`: `GK {x:50,y:87}`, `DEF {x:50,y:71}`, `MED {x:50,y:50}`, `DEL {x:50,y:26}`.

### TribunApp Stats Module (community data — Mundial)

Pages showing community-generated data (formation votes + puntajes) for Mundial 2026:

- **`estadisticas-tribunapp.html`** — Landing page. Hoy lista los **30 clubes** (de `data/equipos.json`; nació con las 48 selecciones del Mundial). Queries Supabase `formaciones?select=club` and `puntajes?select=club` to detect which teams have data. Teams with data appear first (gold "VER STATS" badge, clickable → `tribunapp-equipo.html?c={slug}`). Teams without data are grayed and non-clickable.
- **`tribunapp-equipo.html`** — Per-team community stats (hoy la usan los **clubes**: es adonde lleva el tile "Est. TribunApp" de `club.html`). Selector de competición (Liga / Libertadores / Sudamericana) + selector de partido + Acumulado. **Agrupa los votos por PARTIDO REAL**, no por `match_date` crudo: arma `CLUB_MATCHES` con los partidos del club de `liga.json` + `copas.json` (+ `data/partidos/index.json` para rondas viejas de copa) y `matchOf(row)` ancla cada fila al partido más cercano (±2 días; el rival desempata). Hace falta porque el mismo partido tiene votos con `match_date` distintos: la formación guarda el día local AR del fixture por-club, los puntajes de copa guardaban el día UTC del archivo (kickoff 21:30 AR = día siguiente en UTC) y una reprogramación deja votos con la fecha vieja — caso real: Boca-San Pablo aparecía como "Cuartos - Sao Paulo" **tres veces**. En Liga, si un partido con horario aún no tiene `api_id`, la clave alternativa usa torneo, número de fecha, local y visitante. Las fechas de referencia sin horario siguen fuera del agrupado. Los selectores de estadísticas usan `etiquetaFechaLiga` para distinguir Apertura y Clausura. Etiquetas: liga `Apertura · F9 - Cen. Córdoba`; copa `Cuartos · Ida - Sao Paulo` / `Cuartos · Vuelta - …` (Ida/Vuelta = hay otro partido del mismo cruce en la misma ronda). Filas huérfanas caen al agrupado viejo `fecha||rival`. `r._fecha` = fecha canónica (la usa el cutoff del acumulado).

### `data/estado_mundial.json` (histórico, retirado de equipo.html)

```json
{
  "brazil": { "puntajesOpen": true, "rival": "panama", "match_date": "2026-05-31" },
  "panama": { "puntajesOpen": true, "rival": "brazil", "match_date": "2026-05-31" }
}
```

Fetched by `equipo.html` on load (with `?v=${Date.now()}` cache bust). Controls whether the puntajes section is open for a team. Also provides the `rival` and `match_date` for the active match — used to:
1. Scope localStorage keys: `${slug}_${match_date}_formacion` / `_formacion_data` / `_puntajes`
2. Filter Supabase formaciones/puntajes queries by `match_date`
3. Load match-specific players from `data/partidos/index.json` → `data/partidos/{id}.json` for the puntajes section (only players who actually played in that match)
4. Include `rival` and `match_date` in Supabase insert payloads

### Extracción de stats FotMob — vía HTTP (no browser)

`scrape_fotmob_mundial.py` baja el `__NEXT_DATA__` **por HTTP con `urllib`** (`_next_data_http`), no con Playwright. FotMob hace SSR: `props.pageProps.content.playerStats` (del match) y `...fallback[team-{id}].fixtures` (de la página del equipo) vienen embebidos en `<script id="__NEXT_DATA__">` del HTML. Esto es clave porque **el chromium de Playwright está bloqueado por el proxy del entorno cloud y por la IP de GitHub Actions** (`ERR_CONNECTION_CLOSED`), pero urllib usa el proxy y sí llega. Playwright quedó solo como **fallback** (`_next_data_browser`, para la compu local). Por eso `sync_playwright` es import opcional.

- El flujo `--auto` (`resolve_fotmob_url` → `_fetch_next_data` → `_enrich_payload_from_nd`) ya funciona derecho; **no** hace falta el viejo workaround de copiar la "URL resuelta" y correr `--url` a mano.
- Bug histórico ya corregido: `--auto` llamaba `enrich_players(nd, payload)` salteando la extracción de `playerStats` y el matching local/visitante (daba `'str' object has no attribute 'get'`). Esa lógica vive en `_enrich_payload_from_nd(nd, payload)`, compartida por `--auto` y `--url`.
- Estructura FotMob: `playerStats` es dict `{pid: {name, teamId, isGoalkeeper, stats:[{title, stats:{label:{stat:{value}}}}]}}`. `stats` por sección es **objeto** (dict), no array. Para selecciones `p.name` es string directo (no `p.name.fullName`), pero el MVP (`matchFacts.playerOfTheMatch.name`) puede venir string o dict.

## Key Conventions

- **Ícono y app instalable** (pedido de Fede, 2026-11-26): el ícono es **solo el emblema de la cancha** (sin el texto "TRIBUNAPP" y sin caja/fondo), recortado de `Logo.png` con alpha por diferencia (mismo método que `logo-header.png`). Archivos en la raíz: `favicon-16.png`, `favicon-32.png`, `favicon-48.png`, `favicon-192.png`, `favicon.ico` (pestaña: transparentes; el de 192 lo prefiere Chrome en el celular —pestañas, historial, favoritos—, que con solo el de 32 lo mostraba borroso o no lo tomaba; 48 y 192 salen de `icon-512.png` quitándole el fondo `#0d0d1a`), `apple-touch-icon.png` (180) e `icon-192.png` / `icon-512.png` / `icon-maskable-512.png` (apps instaladas: el sistema exige cuadrado, así que van sobre el azul oscuro del sitio `#0d0d1a`; el maskable deja el emblema en la zona segura del 50%), y **`manifest.webmanifest`** (`display: standalone`, `theme_color` y `background_color` `#0d0d1a`, atajos a Fixture y Tablas). **Todas las páginas** llevan el mismo bloque en el `<head>` (después del `viewport`: íconos con rutas absolutas `/…`, manifest, `theme-color` y metas de iOS); si se crea una página nueva, copiarlo. No hay service worker a propósito (los datos son en vivo y se cachearía información vieja): Chrome ya no lo exige para instalar. Para regenerar los íconos hay que repetir el recorte de `Logo.png` (el emblema ocupa x 290–575, y 247–575 aprox.).
- **Slug** is the canonical identifier: URL param, JSON filenames, escudo path, Supabase `club` column, and `CLUBES_CONFIG` key all use the same slug (e.g. `bocajuniors`, `argentinosjuniors`).
- **api-sports ID** is used only when talking to the external API and in `ESCUDO_MAP`/`NOMBRE_CORTO_T`. Always convert to slug before writing to Supabase or loading local assets.
- **FotMob ID** se mantiene en `scripts/clubes_map.py` para los scripts de scraping (no se usa en el frontend).
- `rivalActual` in `js/clubes.js` must match the rival name used in `data/fixtures/{slug}.json` exactly — this string is used as the Supabase `rival` column value.
- `var currentUser = null` in config.js is intentional — `var` hoisting makes it available to inline scripts before auth.js loads. Do not change to `let` or `const`.
- `data/fixtures/{slug}.json` exists for all 30 clubs (liga) and 12 copa files. Regenerated by `fetch_fixtures.py` (skips `argentinosjuniors.json` que es manual).
- **Nunca ordenar/elegir partidos por número de fecha — siempre por fecha REAL (`status.utcTime`).** El número de fecha (`fecha` en `liga.json`, `fecha_num` en `data/partidos`) NO es cronológico: una postergación deja p.ej. la F2 a jugarse *después* de la F3 (caso real: Estudiantes F2 vs Boca movido entre F3 y F4). Cualquier lógica de "próximo partido", "fecha actual" o listado cronológico debe sortear por `status.utcTime` (liga.json) o por el `fecha`-string de día (`data/partidos`/fixtures per-club), no por el número. Ya corregido en `fixture.html` (lista por equipo + fecha auto-abierta), `club.html` (`clubLigaMatches` próximo, selector Est.TribunApp, default de stats). Ojo: `fecha` significa cosas distintas según el archivo — en `liga.json` es el **número** de fecha (el día está en `status.utcTime`), mientras que en `data/partidos/*.json` y `data/fixtures/{slug}.json` es un **string de día** `YYYY-MM-DD` (el número está en `fecha_num`/`num`). Con Actions apagado, `liga.json` se refresca **a mano** (`python scripts/fetch_liga_fixtures.py`, parte B de `/actualizar-fecha`): una postergación entra en el próximo refresco (parche manual a `liga.json` solo si la API tarda).
- El gate de puntajes de la liga se calcula client-side (`applyGating()` en `club.html`): `PUNTAJES_VENTANA_H` h desde el kickoff + que exista `data/partidos/{id}.json`. Ya no hay `data/estado.json`. Para probar fuera de la ventana: `?testpuntajes=1`.
- **Cierre anticipado de puntajes**: `PUNTAJES_CERRADOS` (ids de ficha) + `puntajesCerrados(id)` en `js/clubes.js` cierran un partido antes de que venza la ventana; lo respetan `applyGating` de `club.html` (y con eso el menú del club: sin tile de puntajes y Armá tu plantel segundo), `puntuarAccion` de `fixture.html`, `puntuar.html` y el banner del inicio. Primer caso: la final del Clausura 2026 (`rosariocentral-riverplate`), cerrada el 14/12 a pedido de Fede.
- **`PUNTAJES_VENTANA_H` (en `js/clubes.js`, hoy `48`) es la ÚNICA definición de la ventana de puntajes.** La aplican `club.html` (`applyGating`), `fixture.html` (`puntuarAccion`) y `puntuar.html` — las tres cargan `js/clubes.js` —, y los textos que se la cuentan al hincha la interpolan. Antes estaba escrita a mano en los tres y podían quedar desfasados: si Fede pide cambiarla, se toca **solo ahí**. Era 24 h hasta el 2026-10-05. La extensión puntual por partido sigue en `data/puntajes_abiertos.json` y se aplica cuando es posterior al vencimiento de la ventana.
- `data/estadisticas/{slug}[_copa].json` se genera con `fetch_match_stats.py` + `scrape_fotmob_partidos.py` (en ese orden — el segundo recomputa el `xG` sumando individual). Para fechas viejas de AAAJ existe `excel_to_json.py` (deprecado pero mantenido).
- `fetch_match_stats.py` y `scrape_fotmob_partidos.py` aceptan `--slug --copa --date` y resuelven IDs vía `clubes_map.py`. Para clubes nuevos hay que agregar el `fotmob` ID a ese archivo.
- `match_date` es el matching canónico para Supabase ↔ JSON. Nunca matchear por `rival` string.
- Los planteles pueden tener `num` duplicados (real). El frontend de stats desambigua via lookup por nombre con FotMob.
- `scripts/migrar_votos_formaaajcion.py` es one-shot. Ya se ejecutó (107 formaciones + 114 puntajes para Banfield/IndRiv/AtlTuc; después se sumaron 14+19 de Huracán). **No volver a correr con `--execute` — duplica filas.**
- Los scripts leen la API key **solo** de `scripts/apikey.py → get_api_key()` (env var `API_SPORTS_KEY`, o archivo local gitignored `scripts/.apikey`; en la nube, *API credential* del entorno + `API_SPORTS_VIA_PROXY=1`, y el header se arma siempre con `api_headers()`). **Ya NO hay key hardcodeada** en ningún script (se sacó por seguridad); si falta, `get_api_key()` aborta con mensaje claro. El frontend nunca toca la key (usa el proxy `/api/apisports`).
- El ciclo de vida de una fecha y los procesos de operación están en `PROYECTO.md` §7 (`FLUJO.md` es histórico).
- **Nombres de jugadores en `data/partidos/*.json` vienen de FotMob tal cual** y a veces están mal escritos (caso real: "Thiago Silveor" por Silvero, Vélez #32). No hay override de nombres en los scrapers (sí para DTs, `data/dt_overrides.json`): un reproceso con `--force` reintroduce el error. Corregir a mano en las fichas afectadas.
- **Jugadores bloqueados en la formación** (`injured: ['dorsal']` por club en `js/clubes.js`, se ven grises con ✚ al final del banco): decisión de Fede (2026-11-27): **no se bloquea a nadie**, se muestran todos los que FotMob lista y "que se ocupen los hinchas de saberlo" (FotMob marca `injured` + `injury.expectedReturn` en `team.squad`, pero no lo usamos). Hoy solo queda la marca de Racing (Di Césare), un equipo ya eliminado. Tampoco hay que sacar a un lesionado por `quitar` en `data/planteles_overrides.json` (así se había "bloqueado" a Marchesín en Boca): `quitar` es solo para bajas reales.
- **Bajas/altas de plantel** se hacen en `data/planteles/{slug}.json` **y** en `data/planteles_overrides.json` (`quitar`/`agregar`/`numeros`/`nombres`/`posiciones`), si no el próximo refresco desde FotMob las deshace. **`posiciones`** (`{nombre: keepers|defenders|midfielders|attackers}`, desde el 2026-12-10) corrige el puesto cuando FotMob agrupa mal: su grupo sale del puesto principal de la ficha del jugador, que puede ser "extremo" aunque en el club juegue de volante (pedidos de Fede del 10/12: Tobías Andrada, Tomás Galván y Juan Meza en River y Alan Rodríguez en Central pasaron de delanteros a volantes; al revés, Ángel Correa y Thiago Almada en River y Di María en Central pasaron a delanteros). El jugador pasa a su grupo ordenado por dorsal (`_lugar_en_grupo`), porque el banco de la formación arma las cajas por puesto en el orden del archivo. Para revisar un plantel: el puesto real de cada titular sale de `pos.x` en `data/partidos/*.json` (≈29 defensa, ≈49 doble cinco, ≈68 línea de tres, 87 punta), y api-sports `players/squads` da una segunda opinión (también se equivoca: pone a Lucas Beltrán de volante). Los extremos y los enganches son discutibles: manda lo que diga Fede.
- Cada publicación es un commit en `master` (mensaje `data: …` para datos, `<página>: …` para código). Volver atrás: `git revert <sha>` + push, o *Instant Rollback* en Vercel.

## Mundial 2026 — Automatización Post-Partido

### Scripts del pipeline

| Script | Fuente | Output |
|--------|--------|--------|
| `fetch_mundial_fixtures.py` | api-sports league=1 | `data/fixtures/mundial.json` |
| `fetch_mundial_match.py --auto` | api-sports fixtures/{id} | `data/partidos/{stats_id}.json` |
| `scrape_fotmob_mundial.py --auto` | FotMob vía HTTP (urllib, fallback Playwright) | enriquece jugadores en el mismo JSON |
| `fetch_mundial_standings.py` | api-sports standings | `data/partidos/standings.json` |
| `fetch_mundial_estado.py --force` | lee mundial.json | `data/estado_mundial.json` |

**Partidos de Liga en `data/partidos/` — batch recomendado**: `scripts/fetch_liga_partidos.py` procesa **todos los partidos FT de la Liga** de una (base api-sports + jugadores FotMob), idempotente:
```bash
python scripts/fetch_liga_partidos.py                 # FT de Clausura no procesados
python scripts/fetch_liga_partidos.py --force         # reprocesa también los hechos
python scripts/fetch_liga_partidos.py --date 2026-07-26
python scripts/fetch_liga_partidos.py --limit 3       # probar
```
Resuelve la URL de FotMob por `fotmob_id` del club (los 30 están en `scripts/clubes_map.py`, sacados de la tabla FotMob de la liga). El id de salida es `{local_slug}-{visitante_slug}` con los slugs de `js/clubes.js` (ojo: Argentinos = `argentinosjuniors`, no `argentinos`). Automatizado por el workflow **`.github/workflows/liga-match-stats.yml`** (cada 3h; se auto-repara si FotMob todavía no tenía `playerStats`; su `workflow_dispatch` acepta `force_date=YYYY-MM-DD` para reprocesar un día con `--force`). El enrich mapea local/visitante por **fotmob_id** (robusto para clubes; evita bugs de grafía como "Newell's").

**Sin lineups de api-sports ⇒ el plantel del partido se reconstruye con FotMob.** Si la API
nunca publica `/fixtures/lineups`, el JSON queda sin XI (solo los suplentes que asoman por los
eventos de cambio) y de ahí salen el gate de puntajes, la placa y las stats individuales.
`reconstruir_jugadores_desde_fotmob()` (en `fetch_liga_partidos.py`) arma titulares —con `pos`
y formación—, suplentes que ingresaron y DT desde el `lineup` de FotMob, con minutos/goles/
asistencias de `playerStats`; corre **antes** del enrich y solo si `_faltan_titulares()`.
Ojo: los `playerStats` de FotMob a veces no acreditan un gol que su propio timeline sí
registra (Pellegrini en Riestra-Vélez F7: events 76', playerStats 0), así que
`_sincronizar_goles()` reconcilia contra `goles_detalle` cuando la suma no coincide.
`_top_stats_incompletas()` además dispara **si falta el xG** (sin él el partido no entra en la
tabla xG y FotMob siempre lo trae).

**Regla asentada — error o demora de api-sports ⇒ FotMob tapa el agujero.** api-sports puede servir `/fixtures/statistics` congelado en los primeros minutos aunque el partido esté FT, y un reproceso con `--force` no alcanza porque la API sigue devolviendo lo mismo (caso real: ERC-San Lorenzo F6 del Clausura quedó con "2 vs 7 pases precisos"; Aldosivi-Unión del mismo día vino bien). El pipeline lo maneja solo: tras el enrich, `_top_stats_incompletas()` (en `fetch_liga_partidos.py`) detecta el snapshot — pases precisos sumando **< 150**, o sin entrada de pases — y reemplaza las `top_stats` con `sfm.team_stats_from_nd()`, que las reconstruye desde las stats de equipo del mismo `__NEXT_DATA__` de FotMob ya descargado para los playerStats (orientación local/visitante validada con `fotmob_home_id()` contra el `fotmob_id` del club). api-sports sigue siendo la fuente primaria: si sus stats están completas, no se tocan. El mismo criterio vale para cualquier dato que la API demore: preferir el camino FotMob que ya tenemos (cf. `reparar_estados()` para los estados de `liga.json`) antes que parches manuales o esperar el cron siguiente.

Para casos puntuales/manuales siguen sirviendo `fetch_mundial_match.py --fixture-id ... --local ... --visitante ...` + `scrape_fotmob_mundial.py --url ... --id ...`. Partidos viejos de FotMob pueden no traer `playerStats` (el enrich queda con `top/ataque/... = null`, pero el lineup api-sports con min/goles/asist igual sirve para la tabla agregada).

**Ventana de puntajes**: 24h desde el FT (no 48h como en liga). Configurado en `fetch_mundial_estado.py`.

**Deduplicación jugadores**: `fetch_mundial_match.py` deduplica por player ID antes de devolver — api-sports double-lista jugadores que juegan los 90' como titular Y suplente. El fix evita que aparezcan duplicados en stats/puntajes.

**Resolución URL FotMob auto**: `scrape_fotmob_mundial.py` tiene `resolve_fotmob_url(stats_id, date_str, local_slug)` que baja `fotmob.com/teams/{fotmob_id}/fixtures` (por HTTP), extrae `__NEXT_DATA__`, encuentra el partido por fecha y devuelve la URL exacta — sin tener que buscarla manualmente.

**Photo matching** (`estadisticas.html` + `equipo.html`): jerarquía de 5 niveles:
1. Exacto normalizado (tildes/case)
2. First+Last token
3. Token key (sorted set)
4. Last word único
5. Token overlap ≥ 2
6. **Surname contained**: todos los tokens no-iniciales del nombre abreviado (ej. "A. Amaimouni") están en el nombre del plantel, match único → usa ese fid. Maneja "A. Amaimouni" → "Ayoube Amaimouni-Echghouyab".

### Las 3 opciones de automatización (histórico — etapa del Mundial)

> Registro de cómo se pensó automatizar el Mundial. Hoy **no aplica**: Actions está apagado y la operación es manual con skills (ver "Dónde vive el código" y `PROYECTO.md`).


#### 🖥️ Opción "Compu" (local — ya funcionando)
- **Mecanismo**: Claude Code scheduled tasks (skill `/schedule`) en la máquina local
- **Tareas programadas**: `mundial-post-match` (kickoff+2h05), `mundial-post-match-b1` (+5min backup), `mundial-post-match-b2` (+10min backup)
- **Lógica backup**: cada tarea verifica si el partido ya fue procesado antes de actuar; si sí, termina sin hacer nada
- **Requiere**: compu encendida + Claude Code app abierta
- **Costo**: tokens del plan normal (~15k–30k tokens por partido estimado)
- **Token tracking**: registrar en tabla abajo

#### ☁️ Opción "Actions" (GitHub Actions — ya en prod)
- **Mecanismo**: `.github/workflows/mundial-match-stats.yml` con 52 crons pre-calculados (kickoff UTC + 2h20m grupos, +3h15m eliminatorias)
- **Pipeline**: fetch_mundial_fixtures → fetch_mundial_match --auto → scrape_fotmob_mundial --auto → fetch_mundial_standings → fetch_mundial_estado --force → git auto-commit
- **No usa IA** — scripts Python determinísticos corriendo en runners de GitHub
- **Requiere**: nada (funciona 24/7 sin compu)
- **Costo**: $0 (gratis en repos públicos)
- **Nota FotMob**: el scraper ahora baja los datos **por HTTP (urllib)**, no con el browser, así que el bloqueo de Playwright en la IP de GitHub ya no aplica. Si aun así FotMob fallara, el workflow continúa con stats de api-sports (sin stats individuales por jugador).

#### 🤖 Opción "Agente Cloud" (todavía no implementada)
- **Mecanismo**: servidor cloud (AWS Lambda / Render / Railway) + API de Anthropic corriendo Claude Code como agente autónomo
- **Ventaja**: puede razonar, reintentar, manejar errores inesperados, notificar si algo sale mal
- **Costo estimado**: $5–20/mes servidor + ~$0.50–2 por partido en tokens Claude Sonnet → **~$50–130 total para los 64 partidos del mundial**
- **Estado**: pendiente de evaluación. Se implementará si Opción Actions falla sistemáticamente.

### Registro de tokens por partido (para comparar opciones)

| Partido | Opción | Tokens input | Tokens output | Total | Resultado |
|---------|--------|-------------|---------------|-------|-----------|
| — | — | — | — | — | — |

*(Completar después de cada run de Opción Compu con el contador de tokens de la sesión)*

### Stats_id de partidos del Mundial

El `stats_id` en `mundial.json` es el nombre del archivo en `data/partidos/`. Se deriva del slug local-visitante.
Slugs especiales que requieren mapeo manual en `fetch_mundial_match.py → NOMBRE_A_SLUG`:
- `Bosnia and Herzegovina` → `bosniaandherzegovina`
- `South Korea` → `southkorea`
- `Czech Republic` / `Czechia` → `czechia`
- `Türkiye` → `turkiye` (evitar unicode en filename)
- `Congo DR` → `congodr`
- `Ivory Coast` → `ivorycoast`
- `Cape Verde Islands` → `capeverdeislands`
- `USA` / `United States` → `usa`

## Información legal y privacidad

La portada enlaza a Privacidad y Términos. La baja está en privacidad.html#baja. Los avisos son estáticos y solo llevan el correo de soporte confirmado. No se configura ni se consulta ningún dato personal del titular en Vercel. Ejecutar `node scripts/check_contacto.mjs --publicar` antes de publicar.

El perfil confirmado deja visibles alias, avatar y total de votos. La visibilidad ampliada requiere elección expresa. Pendiente revisar las obligaciones informativas.

## Validación y privacidad · 14/12/2026

js/entradas.js valida refuerzos al guardar. Probar con node scripts/check_entradas.mjs. En 002, avatar nulo excluye cuentas anteriores de resumen_perfil. Los clubes admitidos en las dos reglas deben coincidir con data/equipos.json. actividad_visible pagina por alias de a 15 filas y exige avatar y doble indicador de publicación. No devolver el estado completo del plantel. En 002 el disparador version_perfil asigna actualizado_at en el servidor. Para editar, filtrar por id y la versión leída sin redondearla. Si no vuelve una fila, pedir recarga sin reintentar la edición anterior.

## Revisión completa · 14/12/2026

Revisión de todo el sitio después del #440, sobre `master` e943393. El informe completo está en `PROYECTO.md` ("Revisión completa del sitio · 14/12/2026") y los pendientes, también en `AGENTS.md`. En resumen:
- **Bien**: PKCE con `prompt=select_account` y retorno exacto; previews sin ingreso ni votos; un visitante anónimo no lee `device_id`/`user_id`/`equipo_hincha`, `perfiles`, `planteles_usuario` ni `mi_actividad` (42501); votos intactos (293/113/33, iguales al respaldo); los `check_*` del repo OK; 23 páginas sin errores en compu y celular; los archivos internos dan 404.
- **Dependencia de jsDelivr** (resuelto, ver la sección siguiente): si supabase-js no carga, `estadoListo` queda en falso, `firmaVoto()` frena también al invitado y `nubeIniciar()` de `plantel.html` deja la página en "No se pudo verificar tu plantel". Pendiente: `js/vendor/` y un modo invitado o local que no dependa de la librería.
- **Supabase**: el proveedor Email estaba habilitado (ya se desactivó); `votos_cruzados` tenía permisos de más y quedaban políticas viejas y `trg_validate_puntajes` (resuelto con `db/limpieza_post_002.sql`, aplicada el 15/12). `resguardo_antes_002` (copia de `perfiles`) se conserva hasta el 21/12/2026; después se borra, con OK de Fede.
- **Menores** (resueltos): los 404 de `/puntuar/js/…` y `/armar/js/…` (el preescaneo lee las rutas antes del `<base>`), `equipo.html` pide `estado_mundial.json`, html2canvas desde cdnjs, y el `closedMsg` de `club.html` dice "se abren cuando termina" también con la ventana vencida o un cierre anticipado.
- Para probar sin tocar producción: no mandar votos reales; en Playwright cortar las escrituras a `supabase.co/rest/v1/` con `ctx.route`. Para probar la caída de la librería, bloquear `/js/vendor/supabase-2.45.4.js` (y, para el caso con sesión, poner cualquier valor en `localStorage["tribunapp-auth"]`).

## Correcciones posteriores a la revisión del 14/12/2026

- Las versiones npm @supabase/supabase-js 2.45.4 (dist/umd/supabase.js) y html2canvas 1.4.1 (dist/html2canvas.min.js) se sirven desde /js/vendor/ con licencia y SRI. Conservar los bytes originales al actualizar y revisar las huellas en scripts/check_cuentas.mjs. Ya no hace falta interceptar el CDN en las pruebas.
- Si falta el SDK, js/cuenta.js solo habilita la firma de invitado cuando puede comprobar que no existe sesión ni verificador PKCE. Repite el control al firmar y recarga ante cambios de sesión. Un error al leer una sesión o perfil nunca autoriza un voto como invitado. Los previews siguen sin poder votar. Si la sesión es incierta y falta el SDK, el plantel es temporal en memoria, sin leer ni escribir el borrador local.
- Email se desactivó en producción, Google sigue habilitado. No aplicar la limpieza ni la 003 de forma automática. Para la limpieza ejecutar scripts/check_permisos.mjs con PGlite, revisar el catálogo, obtener autorización y ensayar con ROLLBACK. El validador anterior de puntajes conserva su cobertura de UPDATE. No se modifica el respaldo.
- Verificado por Claude el 15/12/2026 en producción (detalle en `PROYECTO.md`, "Verificación de Claude"): las huellas de `js/vendor/` coinciden, los tres casos de caída de la librería se comportan como dice el punto anterior, el recorrido de 25 páginas da limpio (salvo `equipo.html?c={selección}`, sin datos desde `e4ab432`) y los controles previos de `db/limpieza_post_002.sql` coinciden con producción (después se aplicó). Los tres detalles chicos que quedaban (el aviso de puntajes con el partido en juego, el plantel con cuenta y Supabase pausado, y los dominios sin uso de la CSP) se corrigieron en `9591966` (ver la sección siguiente).

## Cierre de la revisión posterior a 32f4298

- db/limpieza_post_002.sql aplicada en producción después de probar ROLLBACK. No repetir. La vista votos_cruzados ya no concede permisos a anon o authenticated. validar_voto_tribunapp valida INSERT y trg_validate_puntajes conserva UPDATE. Resguardo y 003 sin cambios.
- club.html separa el estado del encuentro actual de la ficha del anterior para mostrar los avisos y el cruce en juego. applyGating sigue decidiendo si se vota. Probar con scripts/check_web.mjs.
- En plantel.html leerPlantelInicial espera la sesión y lee la cuenta sin modificar el editor. Si falla o transcurren 12 segundos, se arma el plantel base en memoria. Las respuestas tardías no se aplican. El guardado de invitado, la verificación de identidad y el control de versiones se mantienen. Probar con scripts/check_cuentas.mjs.
- La CSP de Vercel deja de permitir cdnjs y html2canvas.hertzen.com en script-src. jsDelivr sigue habilitado para XLSX fuera de cuenta y retorno, donde solo se permiten scripts propios.
- `resguardo_antes_002` se conserva hasta el 21/12/2026 (decisión de Fede del 15/12). Desde ese día se puede borrar, confirmando con Fede antes de ejecutarlo. Mientras exista, una baja de cuenta también se borra de su copia de `perfiles`.
- Segunda verificación de Claude (15/12, sobre `9591966`, detalle al final de `PROYECTO.md`): pruebas del repo OK, limpieza aplicada y votos intactos, aviso de puntajes con un partido en juego simulado, plantel con Supabase caído o colgado (temporal, sin bloquear ni tocar el borrador), CSP de producción y recorrido de 27 páginas en compu y celular sin errores (salvo `equipo.html?c={selección}`). Para simular un partido en juego sin tocar datos: interceptar `data/fixtures/liga.json` con `ctx.route` y agregarle un partido arrancado; para Supabase caído, cortar `supabase.co` y poner en `localStorage["tribunapp-auth"]` una sesión con `expires_at` futuro.


## 16/12/2026 · Previa del Trofeo de Campeones y rankings

La publicación autorizada por Fede integra #449 en #444. Desde el cartel «Jugar la previa» del inicio,
la portada con los dos escudos lleva a una lista de cinco partidos por club, sin carrusel.
Marcador horizontal, local a la izquierda. La reseña aparece al terminar los bonus.
Se conservan los enlaces directos por club y partido.

- Se guarda cada etapa terminada. Invitados en el navegador, cuentas completas en Supabase con copia
  local por identidad y reintento al recargar. Sin importación del invitado. No se guarda un once a medio armar.
- Dos tablas independientes (16/12). Las cuentas participan al guardar una formación en esa campaña.
  Top 100 público por puntos, empates con igual puesto. Se ven cinco filas y la propia si queda afuera.
  El puesto se calcula sobre todos. Solo la cuenta recibe su fila adicional cuando queda fuera del Top 100.
  Solo alias y puntos. El equipo elegido para jugar no revela el club del perfil.
  Al pie de ambas tablas, solo los invitados ven el enlace a cuenta.html para participar.
  Los puntos de invitado quedan en el navegador y no se transfieren al ingresar.
  Reiniciar borra el intento local, conserva los máximos de la cuenta y al recargar se recuperan.
- El 16/12/2026 se aplicó `db/004_previa_trofeo.sql` en Supabase de producción con autorización de Fede,
  desde el editor SQL, tras ensayar con reversión. Requiere 002 y es independiente de 003. No volver a aplicarla.
  Se verificaron los dos rankings por la API pública, las diez fichas, el acceso restringido a las tablas y
  el máximo de 91 puntos por campaña. El guardado con dos usuarios ficticios se probó solo en Supabase local.
  Las respuestas se validan contra las fichas y no se almacenan en la base.
  No se aceptan totales enviados por el cliente. Topes 11 + 4 + hasta 4 por partido, 91 por equipo.
  Es un juego de memoria recreativo con datos descargables, sin garantías contra respuestas automatizadas.
  Si cambian las fichas de juego, revisar también las diez referencias SQL antes de desplegar.
- `js/previa-ranking.js` utiliza TA_CUENTA y funciones con permisos acotados. Eliminar el perfil
  elimina las marcas por cascada. Las tablas no permiten acceso directo desde la web.
  Probar con `node scripts/test-ranking.cjs` (PGlite y Playwright externos al repo mediante NODE_PATH),
  `node --test scripts/test-previa.cjs` y `node scripts/test-previa-browser.cjs` con servidor local.
  El login y las escrituras siguen deshabilitados en previews de Vercel. Probar sesiones reales en entorno aislado.


### Planteles 2027 · 22/12/2026
plantel.html usa CLUBES_CONFIG de 2027. Los ascendidos usan SOLO_LOCAL porque la política de db/002_cuentas.sql aún no admite esos clubes. FotMob público godoy-cruz 10227 y deportivo-madryn 568706, API-Sports 439 y 1929. Se omitieron dorsales de relleno repetidos. El actualizador general usa el padrón de 2027.

El inicio, plantel y club comparten CLUBES_CONFIG. La copia de 2026 conserva los datos anteriores.

Un seguimiento con descartado en true queda en la cronología con la leyenda Descartado y se excluye del contador y la columna En carpeta.


## Campañas de Racing campeón (rama `claude/previa-racing`, sin publicar)

- 29/12. En 2014, `tres_puntas` de `scripts/previa-racing.py` abre los extremos de Boca y Tigre igual que en la Transición completa. La cancha de campañas dibuja un grupo SVG por uniforme y reutiliza el del primer jugador con `use` para el resto de ese equipo. Los grupos se renuevan al cambiar el partido. Los estilos de nombres y dorsales para las tres páginas están en `.pitch.historica` de `css/campanas.css`. Se calcula una sola vez la lista de goleadores por ronda. Pruebas con `node --test scripts/test-campanas-historicas.cjs scripts/test-previa.cjs`.

`previa-racing.html` (desde el especial de `campanas.html`) reusa el juego de la previa con `previa.tipo: "campanas"`: se elige una campaña del mismo club y los partidos se agrupan por `previa.grupo`. En la rama de integración usa los rankings y el guardado de Campañas que se describen abajo.

- Datos: `data/campanas/previa-racing.json`, generado con `python3 scripts/previa-racing.py` desde `scripts/datos/`. No editarlo a mano.
- Camisetas: `scripts/previa-racing-kits.py` (el generador las vuelca en `kits.json` → `campanas["previa-racing"]`). Salen de cuadros de resúmenes en YouTube (2014: Fútbol Para Todos; 2001: programas de TV, con imagen de baja calidad), del partido o de otro del mismo torneo. El rival cuyo arquero no se vio con claridad usa un buzo gris con su escudo y su marca.
- Escudos: imagen real desde `escudos/{slug}.png` con `escudo: { img }` en `js/kit-figura.js` (solo acepta rutas `escudos/…png`). Se sumaron los de Arsenal, Atlético de Rafaela, Chacarita, Nueva Chicago, Olimpo y Quilmes (del CDN de ESPN).
- Marcas: `marca` dibuja el logo del fabricante (tabla `MARCAS` del script). Puma, Nike, Adidas y Fila usan el contorno real de Simple Icons (CC0), en `TRAZOS` de `js/kit-figura.js`, igual que Samsung y Sky. Lotto, Kappa, Topper y KDY se dibujaron mirando los cuadros. Topper cambia de orden: `topper-2001` lleva la palabra arriba y `topper` (2014), abajo. `lotto-etiqueta` es el rectángulo del pecho de 2014. Solo va la marca que se vio en los cuadros o figura en las fuentes de la temporada; sin dato no se dibuja ninguna (Rafaela 2014).
- Auspiciantes: las palabras van en contornos, no en texto, para que se vean igual en cualquier teléfono. Los genera `python3 scripts/previa-racing-letras.py <carpeta con los paquetes @fontsource>` (tipografías libres, SIL OFL; necesita fonttools y brotli) en `js/kit-letras-racing.js`, que usan las campañas históricas. Una palabra nueva se suma a `LETRAS` y se corre el script; `con_letras()` de `previa-racing-kits.py` le pone la clave `d`. `insignia` es el parche de la manga (Racing 2014). Las dos opciones son nuevas: las camisetas ya publicadas se dibujan igual. Las de Boca y River 2014, compartidas con otras campañas, se copian con el sufijo `-escudo` en vez de modificarlas.
- Segunda pasada (pedido de Fede: que cada camiseta se parezca a la real): las de Racing 2001 se copiaron de una foto de la camiseta; River, Boca, Independiente, Estudiantes y Tigre 2014 de fotos de producto de footyheadlines (las imágenes de `blogger.googleusercontent.com`), y el resto se repasó contra los cuadros de cada partido. Las tiendas (worldfootball, classicfootballshirts, MercadoLibre, eBay), El Gráfico y Flickr cortan el acceso automático: no insistir.
- Para lo que no sale de las opciones de siempre, `js/kit-figura.js` tiene `piezas` (`[{ d, color?, borde?, grosor?, trama?, espejo? }]`: paneles y letras manuscritas como path, en el viewBox 64×84) y en `textos` `gordo`, `espaciado` y `giro`. Las camisetas compartidas con otras campañas se corrigen solo en la copia, con `AJUSTES` en el script. El logo redondo de Belgrano 2014 no se llega a leer y va sin nombre.
- Las dos campañas están completas: Apertura 2001 y Transición 2014, 19 partidos cada una. En 2001 los rivales van sin dorsal y los de Racing siguen a es.wikipedia salvo donde la imagen dice otra cosa (Campagnuolo 1, Chatruc 19; Pezzuti sin número). El once de Vélez de la fecha 19 sale de una ficha citada por un buscador, contrastada con La Nación.
- Repaso del 29/12 con las síntesis de El Litoral (diario de Santa Fe, edición impresa en ellitoral.com, con los once, los cambios y los minutos): las notas de las fechas 1 y 5 no traen los once y los otros 17 partidos de 2001 coinciden, salvo cuatro detalles corregidos. En la fecha 17 Banfield puso a Santa Cruz (Giménez era el once probable de La Nación), en la 4 el gol de Dueña fue a los 90, en la 5 el de Loeschbor a los 74 y en la 11 el segundo de Estudiantes es de Quatrocchi (El Litoral, RSSSF y La Nación de esa noche; la crónica de La Nación del día siguiente y es.wikipedia lo daban en contra de Loeschbor).
- Repaso final (pedido de Fede: escudos parejos): `ESCUDO_ANCHO` en el script fija el lado del PNG de cada club para que todos los escudos ocupen lo mismo a la vista (los PNG traen distinto margen y proporción). Escudo y marca van a la misma altura (`Y_PECHO`) salvo que la camiseta diga otra. Al sumar un club hay que cargarlo en esa tabla. Opciones nuevas del dibujo, que no cambian las camisetas publicadas: `dibujo` `degrade`, `escudo.x`, `marca` con `tam`, `pecho: false` y `mangasFondo`, `insignia.forma` (`buho`, `flecha`) y `contorno` en `textos`.
- Repaso de los rivales y del cuello de Racing 2014 (pedido de Fede, 27/12): cada camiseta se dibujó al lado de su cuadro. Los cuellos de esta colección llevan `prolijo: True` (`con_cuello` del script), que rehace el dibujo del cuello en `js/kit-figura.js` con `hondo`, `suave`, `cruce`, `ancho`, `grosor` y `botones`. Las camisetas de otras campañas no lo usan y se dibujan igual. También se sumaron `mediasFranjas.colores` y `paso`, `mediasPanel` y `textos.letra: "serif"`. En el script, `flor()` dibuja la de Parmalat y `escudo=False` evita el escudo automático.
- Correcciones de ese repaso: Racing jugó de negro ante Rafaela en 2014 (`racing-2014-negra`). En 2001 Huracán usó la blanca con el panel rojo al medio. `SIN_VER_2001` (las que se vieron a medias) hoy está vacío.
- Lo que sigue sin confirmar en 2001: las medias oscuras de Lanús, de un cuadro borroso.
- Último barrido (pedido de Fede, 27/12), auspiciantes identificados: Fox Sports en Huracán 2001, La Nueva en Arsenal 2014, Banco Provincia en Banfield, Banco Municipal en Central, CATA en Godoy Cruz y Sancor Seguros y Prevención Salud en Rafaela. Vélez 2014 lleva la V oscura en el pecho.
- Arqueros sin ver, con buzo gris: solo Newell's 2001.
- Tercera fuente (27/12, a partir de la foto que mandó Fede): las fotos de producto de thevintageboysclub.com, comparadas siempre con un cuadro del partido. De ahí salen Argentinos 2001 (pechera blanca en punta, Amanco y Tubosistemas confirmados), el escudo redondo de Estudiantes 2001 (`ESCUDO_EDLP_2001`), Olimpo 2014 (Kappa, Chevrolet, Lotería, Puerto, Gobierno de Bahía Blanca, Polacrin), y Belgrano 2001 (la marca dice «Mtr»). El dominio está permitido en la red del entorno. Google Imágenes responde con un control antirrobots y no se insiste.
- Independiente 2001 va sin auspiciante: AdeS era del Clausura 2001 (el 0-1), no del 1-1 del Apertura (corrección de Fede con el cuadro del partido). Antes de copiar un cuadro, comprobar que sea de ese torneo.
- Fotos que mandó Fede el 27/12, que mandan sobre los cuadros: Rosario Central (puma al medio, paño azul de Cablehogar con la H de colores, parche del Monumento a la Bandera), Newell's (cinta «Mitre» en los hombros, recuadro de Diario La Capital, cinco estrellas), Talleres (mangas azules y bordó, escudo redondo, CTI Móvil), Huracán (polo rojo, paños rojos, Fox Sports «Ponemos todo») y Belgrano (la cara de Rodrigo con «¡No me olviden!» debajo del escudo). La estampa de Belgrano está calcada en capas de grises en `scripts/datos/estampa-belgrano-2001.json` y `previa-racing-letras.py` la suma a `js/kit-letras-racing.js` como `rodrigo-*`: es un dibujo, no la foto. En la misma tabla, `DIBUJOS` tiene la flechita de Mitre y la viborita de Envión.
- Las otras doce de 2001 también salen de fotos de Fede (27/12) y mandan sobre los cuadros: San Lorenzo (cinta de Signia, escudo redondo con aureola), Unión (Mitre con línea azul en el pecho; en vez de la flecha grande de la foto lleva flecha BUS, que es lo que usó ante Racing), Colón (mitad roja y mitad negra, 200 VET), Estudiantes, Gimnasia (Fideos Manera; el gris claro del auspiciante es el de los cuadros, en la foto está gastado), Nueva Chicago (Penalty de marca y de auspiciante, cinta verde con el sol), Chacarita (óvalo de SKY), Boca (costados azul noche; las mangas quedaron como estaban, por pedido de Fede), River (cuello polo negro), Banfield (Nanque y CartaSur), Lanús (Le Coq Sportif y Royal) y Vélez (V con FILA, castillo y bandera).
- Los auspiciantes con dibujo propio de esas fotos están calcados en `scripts/datos/logos-rivales-2001.json` (500 de ancho, centrados) y `previa-racing-letras.py` los suma a `js/kit-letras-racing.js`. Se usan en `textos` con `"t": ""`, `d` y `huecos: True`.
- Funciones del script para esas doce: `en_manga` (un punto de la manga), `pano_manga`, `puno` (el puño por encima de los paños), `del_otro_lado` (la misma pieza en la otra mitad, para camisetas partidas) y `ovalo`. `cinta_mitre` acepta `punta=True`, la flechita entre las palabras.
- Funciones del script para las cinco anteriores: `cinta_mitre`, `ovalo_cti`, `disco`, `leyenda` (letritas de un escudo redondo) y `girado`. En `js/kit-figura.js`, `cuello.abierto` (solapas separadas), `marca.contorno` y `textos.huecos`.
- Opciones nuevas del dibujo: `contornoAncho` en `textos` y `tipoMangas` en `marca` (otro dibujo en la manga, como `topper-simbolo`). Con `franjas` y `repetir: 1` el primer bastón se repite solo al final, así que no hay que cerrarlo a mano o el dibujo queda corrido.
- `js/kit-figura.js` sumó para estas camisetas `tirantes`, `flecha`, `costuraAncho` y `escudo.y`. `js/campanas-core.js` abre a los tres centrales cuando no hay laterales, para que no se pisen los nombres en el celular.
- `scripts/test-previa-browser.cjs` espera el cartel `#previa-banner` en el inicio, que se quitó en #455: esa parte falla también en `master`.
- **Pasada antes de publicar** (28/12): la portada, la cabecera de la lista y el cierre muestran la camiseta de cada campaña (`kit` en `previa.clubes`, puesto en `scripts/previa-racing.py`; `prenda()` en `js/campanas-ui.js` recorta el pantalón y las medias con el `viewBox`). El cierre dice «de N posibles» (en la integración, 179 en 2001 y 186 en 2014) y la frase del partido (`historia`) aparece también al terminar los goleadores. Solo cambia en las páginas con `previa.tipo: "campanas"`; en `previa.html` cambian apenas el texto del buscador y «gol» en singular.
- Lo mismo en las mangas: los textos y logos de Arsenal, Belgrano, Lanús, Quilmes, Olimpo y Tigre 2014 y Chicago 2001 ya no se pisan ni se salen del borde. `marca.mangasEn` ubica también el logo con fondo (`mangasFondo`). Al mover algo en una manga, mirarla ampliada.
- `escudos/chacarita.png` se recortó a 120×120 (tenía mucho margen y se veía chico en la lista). `img/racing-campeon.jpg` (1200×630) es la imagen que sale al compartir el link.
- **2014 completo, camiseta por camiseta** (pedido de Fede, 27/12, con el método de abajo): se rehicieron las 20 camisetas y los buzos mirando cuadros de los partidos y de ese mismo torneo. Correcciones de fondo: Estudiantes llevaba cuello y puños negros (se había copiado de otra temporada), Gimnasia usó el cuello azul, Vélez la V como banda azul noche, Lanús el escudo bordado en plateado con tres estrellas, y Racing ante Banfield (F15) sumó la estampa de la Copa de 1967 (`racing-2014-suplente-1967`).
- Arqueros 2014 corregidos: Saja de celeste en los 18 partidos que jugó (el verde ante Quilmes estaba mal), Conde y Champagne de rojo, Caranta de negro con cuello polo, Pellegrino de violeta y Orion de naranja con mangas amarillas.
- Lo que no se pudo confirmar en 2014: el arquero de Gimnasia (blanco con la franja azul) se vio solo de lejos, el de Estudiantes, de espaldas, y los de Arsenal, Godoy Cruz y Tigre no se vieron de cerca. El «Banco Ciudad» del pecho de Newell's sale de su camiseta blanca.
- Los logos con dibujo propio de 2014 («dueño», «de una pasión», Topper, Quilmes y SanCor) están calcados de los cuadros en `scripts/datos/logos-2014.json` y pasan a `js/kit-letras-racing.js`. Se ponen con `calco(clave, color, x, y, ancho)`. En el script, `mover` y `en_los_dos` ubican un dibujo propio en el pecho o en las dos mangas; `escudo_racing`, `escudo_lanus` y `escudo_olimpo` son escudos dibujados, para los que iban en el tono de la camiseta.
- Opciones nuevas de `js/kit-figura.js` (lo publicado se dibuja igual): `escudo.gris`, `oro` y `tono`, `cuello.hombros` (el color de la V solo adelante) y `marca.mangasEn` (dónde va el logo de la manga, uno o varios).
- **Fotos de Fede del 28/12** (mandan sobre los cuadros): Arsenal, Belgrano, Rafaela, Estudiantes, Vélez, Olimpo, Gimnasia, Banfield y su arquero naranja se rehicieron desde sus fotos, y los auspiciantes con dibujo propio están calcados en `scripts/datos/logos-2014.json`. El parche de la manga de Vélez es de la Universidad de Morón. Gimnasia lleva «PLP» en el pecho, que se ve en el partido con Racing.
- Tigre queda con la camiseta de rayas de tigre: es la que usó en el 4-0 a Racing (fecha 3 de la Transición, `Sr9KthGNQ6A`, `zkSJHUYHeU4` y `Ff6r1psVGgo` en YouTube). La de cuartos que mandó Fede es del otro Racing–Tigre de 2014, el 0-1 del Torneo Final (`HwkKp40cI6U`). Kappa presentó la de rayas el 17/4/2014.
- Ante Banfield (F15) Racing jugó con la suplente azul y la Copa de 1967 en blanco (`THPN_tlotlg`, `pGaQzfVE0jA`). La titular con la copa azul de la foto de Fede no se vio en ningún partido: de ahí sale solo el dibujo de la copa. El buzo celeste de Saja tiene un dragón en el tono de la tela.
- Camisetas de Racing, repaso del 28/12: en 2014, «dueño de una pasión» está calcado de esa foto y el escudo es más angosto, con el borde fino. En 2001, SKY y el Topper con la flecha están calcados de fotos de la camiseta (`sky-letras-2001` y `topper-lobo-2001` en `scripts/datos/logos-rivales-2001.json`), «RACING» va ancha y chata (`RACING-2001`) y el cuello suma la línea celeste. `etiqueta_2001` es la etiqueta cosida de abajo y `Y_TOPPER … Y_LEYENDA` son las alturas de cada cosa. El buzo de Campagnuolo comparte las mismas piezas.
- `piezas` de `js/kit-figura.js` acepta también un calco (`{ calco, color, x, y, ancho }`), que queda por debajo del cuello, el escudo y las letras.
- **Cómo buscar una camiseta** (método de Fede, 27/12): el partido en YouTube y, sin bajar el video, sus cuatro cuadros `https://i.ytimg.com/vi/{id}/hqdefault.jpg`, `hq1`, `hq2` y `hq3` (a veces `maxresdefault`) en una sola hoja de contactos. Google Imágenes no abre desde la nube (pide verificar que no es un robot): si hace falta una foto de ahí, la manda Fede.
- Buzos de 2001 sacados así: Olave (Belgrano), Saja (San Lorenzo, gris y azul: reemplaza al negro), Lucchetti (Banfield, rojo con «Laucha»), Pontiroli (Lanús), Rocha (Independiente) y los de Chacarita, Talleres y Boca, de cerca; Huracán y Gimnasia, de lejos (valen los colores). Constantes `*_2001` en `scripts/previa-racing-kits.py`.
- **Repaso con videos del 29/12** (pedido de Fede). Independiente no usó AdeS en ningún partido del Apertura 2001: era del Clausura. La camiseta negra y verde que estaba puesta como buzo de Lucchetti era la suplente de Banfield. Campagnuolo atajó de azul marino en la fecha 11. En 2014 se vieron de cerca y se rehicieron los buzos de Independiente (negro con OCA), River (verde con BBVA), Newell's (celeste con costados negros: el gris era del Torneo Final, no de la Transición), Quilmes, San Lorenzo, Belgrano y Vélez. Al buscar un cuadro de 2014, descartar los videos que digan «Torneo Final» o «Inicial».

## Apertura 2001 completo (rama `claude/previa-torneos-2001-2014`, sin publicar)

`apertura-2001.html` (noindex, desde `campanas.html`) lleva el mismo juego a los 20 equipos: se elige el equipo y se juegan sus partidos con su once, el resultado y los goleadores.

- Datos: `data/campanas/apertura-2001.json`, generado con `python3 scripts/apertura-2001.py` desde `scripts/datos/apertura-2001-base.json` (equipos, planteles y 171 partidos) más los 19 de Racing, que salen de `scripts/previa-racing.py`. No editarlo a mano. Correr antes `scripts/previa-racing-kits.py` y `scripts/previa-racing.py`, en ese orden, porque comparten `kits.json`.
- Cada partido está una sola vez. Con `previa.porClub: true`, `preparar()` de `js/campanas-historia.js` lo muestra en la campaña de cada uno de los dos equipos (id `{año}-{club}-{número de fecha}`, también acepta los enlaces viejos). `?equipo={slug}` abre un equipo.
- Están los 190 partidos. Los onces salen de La Nación, de las síntesis de El Litoral de Santa Fe (`"fuente": "ellitoral/AAAA/MM/DD/NN"`, la página NN de Deportes de ese día en ellitoral.com), del sitio de estadísticas de River y de Pasión Granate (Lanús).
- La Nación de esa misma noche a veces imprimía el once probable. La síntesis de El Litoral es posterior al partido y trae los cambios: si no coinciden, manda El Litoral. Así se corrigieron 17 partidos el 29/12 (F2 Newell's–Vélez, F5 Boca–Chacarita, F8 Talleres–Estudiantes, F9 San Lorenzo–Colón, F13 Vélez–Huracán y San Lorenzo–Lanús, F15 San Lorenzo–Central, F16 Huracán–Belgrano y Argentinos–Gimnasia, F17 Belgrano–Unión, F18 Central–Chacarita, Huracán–Colón y Chicago–Newell's, F19 Independiente–Banfield y Belgrano–Chicago; en F5 Independiente–San Lorenzo y F11 San Lorenzo–Chacarita manda estadisticascasla.com). El Santana de San Lorenzo es Mario, no Jonathan. Quedan con una fuente contra otra: F16 Huracán–Belgrano (Garipe y Zárate), F16 Argentinos–Gimnasia (Cavallo) y F19 Belgrano–Chicago (Julio López y Huerta). En F4 Argentinos–Huracán quedó Moner (La Nación y RSSSF; El Litoral dice Soto).
- Los goles se compararon con RSSSF. En River–Vélez (F8) manda la ficha de River: el 2-2 es gol en contra de Hidalgo y el 3-2 de Cardetti, que así llega a sus 17 goles oficiales. En Lanús–Independiente (F10) el 1-2 es gol en contra de Pontiroli, y Forlán queda en sus 11. En Independiente–Banfield (F19) el tercero es de Bueno.
- Solo con La Nación, sin otra fuente para el once: F1 Racing–Argentinos; F2 Lanús–Talleres y Argentinos–Central; F5 Talleres–Racing y Huracán–Central; F6 Gimnasia–Vélez y Talleres–Huracán; F7 Vélez–Chacarita; F8 Central–Chicago; F10 Huracán–Chicago; F11 Vélez–Central; F12 Talleres–Vélez.
- Colón–Chicago (F2) se jugó en dos partes, el 25/8 y el 12/9, con equipos distintos: va el once que empezó. Los 528 goles ya tienen minuto. En F2 Lanús–Talleres, F6 Talleres–Huracán y F10 Huracán–Chicago se tomó la síntesis de Ámbito (enlaces en `fuentes` de la base), pasando el segundo tiempo a minutos corridos. Padra figura a los 92. Para Lanús se mantuvo una única fuente para los cuatro minutos aunque Pasión Granate difiere en uno para el segundo y el cuarto gol.
- F19 Chacarita–Talleres. Eduardo Escobar según [La Voz](https://archivo.lavoz.com.ar/2002/0907/deportes/index.htm) y [la ficha](https://www.weltfussball.de/spielbericht/co103/primera-division/ma1693775/chacarita-juniors_talleres-de-cordoba/). Para Di Paolo se tomó Leandro Martín de [BDFutbol](https://www.bdfutbol.com/es/j/j62387.html) y también vale Leonardo Di Paolo, como lo llamó [Clarín](https://www.clarin.com/deportes/empieza-futbol-serio-chacarita-talleres_0_BJ2Xt1Ug0Kx.html).
- La clave de cada jugador en la base es su nombre completo cuando se conoce. Dos del mismo apellido en un once van con nombre y apellido y el generador corta si quedan iguales.
- Camisetas: qué usó cada equipo en cada fecha está en `USOS_2001` de `scripts/torneos-kits.py` y las 19 que se dibujaron para el torneo, en `SUPLENTES_2001`. Los partidos de Racing copian las de su campaña (`rc2001-fNN`). La de casi siempre de Vélez (blanca con la V azul), Huracán (mangas rojas), Banfield (a bastones) y Unión (flechas rojas y pantalón azul) no es la que usaron ante Racing.
- `SIN_VER_2001` son los partidos sin video o vistos de muy lejos: llevan la de siempre y quedan como `probable` en `kits.json`. Del frente de la azul de Huracán y de las blancas de Colón, Chacarita, Central y Newell's no se consiguió un cuadro claro: siguen el molde de la titular. La negra de Banfield no llevaba auspiciante. Los arqueros usan el buzo que ya tenía cada club, salvo los siete vistos de cerca en un partido puntual (`ARQUEROS_2001`).
- Clarín, Olé, worldfootball y El Gráfico no dejan leer sus páginas de forma automática: no insistir. Sí se leen, de a una y con pausa, ellitoral.com, estadisticascasla.com, historiadelmaspopular.blogspot.com (Newell's) e historiadeindependiente.blogspot.com, permitidos en la red del entorno.
- El Clausura 2001 queda para más adelante; las camisetas pueden ser otras (Independiente llevaba AdeS).

## Transición 2014 completa (rama `claude/previa-torneos-2001-2014`, sin publicar)

`transicion-2014.html` (noindex, desde `campanas.html`) es el mismo juego con los 190 partidos de los 20 equipos. Usa `css/torneo-completo.css`, compartido con `apertura-2001.html`.

- Datos: `data/campanas/transicion-2014.json`, generado con `python3 scripts/transicion-2014.py` desde `scripts/datos/`. No editarlo a mano. Orden para regenerar todo: `previa-racing-letras.py` (si cambió una palabra), `previa-racing.py`, `apertura-2001.py` y `transicion-2014.py`.
- Los onces, goles y resultados salen de ESPN. Correcciones: goles repetidos en Racing–Rafaela (F10), Independiente–Tigre y Newell's–Godoy Cruz (F13), el gol en contra de Servio en Banfield–Defensa, Galmarini en Tigre–Lanús (F14) y el once de Olimpo en la fecha 6, armado con el relato y la síntesis publicada (Champagne se dedujo). Los puestos de Central y Boca en la fecha 17 se acomodaron a mano.
- Camisetas: `USOS_2014`, `SUPLENTES` y `SIN_VER_2014` de `scripts/torneos-kits.py`, con el mismo formato que las de 2001. Salen de cuadros de Fútbol para Todos. Repasadas el 29/12 con los videos de los 190 partidos: Belgrano fue de blanco ante Tigre (F17) y no quedó ninguna como probable. `ARQUEROS_2014` tiene los buzos vistos de cerca en cada fecha; donde no hay entrada va el habitual del club. Sin confirmar: el de Rafaela ante Newell's (F4) y los frentes de los negros de Estudiantes y de River (F18), vistos de espaldas.
- `scripts/previa-racing-kits.py` es de la campaña de Racing: lo de los torneos va en `scripts/torneos-kits.py`, que lo importa. Si cambia una camiseta de Racing, traer el cambio a esta rama y regenerar las tres colecciones.
- Control del 29/12: con los resultados de las dos colecciones las tablas dan iguales a las finales de es.wikipedia (puntos, goles a favor y en contra de los 20 equipos). También coinciden los goleadores (en 2001, Cardetti 17, Forlán 11, Farías y Sava 10).
- Control de las 760 formaciones en Chrome a 320, 375 y 1366 px con fuentes de respaldo. Se corrigieron los cruces de nombres y dorsales, incluido el de los dos Domínguez de Vélez.

## Integración de Campañas · 29/12/2026 · codex/campanas-historicas

En revisión, sin habilitar en producción. La rama parte de los torneos completos e incorpora master. Las páginas y el SQL de la previa del Trofeo 2026 siguen con sus propias reglas.

- `campanas.html` es el acceso desde el inicio y el botón de `js/header-menu.js`. `js/campanas-portada.js` muestra los dos destacados de Racing, los dos torneos y el historial de la identidad actual. Se puede visitar antes de elegir apodo.
- `js/campanas-historia.js` respeta el orden del archivo, incluidos los postergados. El especial y el torneo comparten las claves `historicas-v1` y `2001-racingclub-1`, por ejemplo. El ID original se usa para la camiseta y los enlaces.
- Cada partido elegido como inicio pide los once. Al avanzar solo se revelan titulares que estaban en el último once completado en el recorrido y repiten respecto del partido anterior del torneo. Si no falta nadie se pregunta el resultado. Los partidos 1, 10 y 19 del orden de juego siempre piden los once. `ocultos` controla los nombres a resolver. `puntuables` conserva el máximo original según las fichas de 005. Solo `aciertos()` alimenta el registro de titulares en el navegador y el envío a la cuenta. Los nombres extra permiten adivinar el once de arranque sin dar ventaja por cambiar el orden.
- `js/campanas-ui.js` guarda una posición local por identidad y campaña para retomar el último partido o seguir al próximo pendiente. Elegir otra fecha desde la lista empieza de nuevo sin borrar marcas ni borradores. Al avanzar se omiten partidos ya jugados y al final se vuelve a la lista si faltan partidos anteriores. La rápida toma hasta tres pendientes. La revancha y la práctica del once siguen disponibles por elección. La primera pista sigue sumando. Desde la segunda el jugador ya no puntúa. Se guardan las mejores marcas de cada etapa, los aciertos y un borrador local para el primer intento en curso. Revancha y práctica son temporales. Los borradores de goleadores usan local/visitante para admitir diferencias entre los nombres de las dos páginas. El progreso de las pruebas anteriores con 209 titulares se conserva separado, por incompatibilidad de puntajes.
- Al abrir una campaña, `portadaCampanas()` incluye una única tabla `#ranking` dentro de `.run`. A partir de 820 px se ubica al lado del calendario y muestra los cinco primeros. Por debajo se ubica después del último partido y muestra tres. El orden del HTML coincide con el del celular. Se añade la fila propia si queda afuera. El aviso de la cuenta usa la fila propia del ranking seleccionado, incluso al volver a una tabla ya cargada. Mientras no haya participación explica cuándo aparecen el apodo y los puntos. La portada general y los cierres conservan su tabla ancha. «Cómo sumar puntos» es un desplegable nativo y no cambia el cálculo.
- `js/campanas-ranking.js` usa la sesión de TA_CUENTA solo en origen habilitado. Invitados con apodo, cuentas de prueba y cuentas reales usan claves distintas. En previews la tabla solo compara apodos de prueba de ese navegador. En origen de cuentas la cola local se reintenta al abrir o recuperar la conexión. Se sincronizan etapas cerradas. No migrar automáticamente partidas entre identidades. El ingreso conserva la página, equipo, partido y práctica mediante `cuenta.html?volver=`. Se esperan hasta 15 segundos para confirmar la sesión. Si la sesión queda sin verificar o el perfil está incompleto, se pide elegir explícitamente antes de jugar como invitado, aunque haya un apodo guardado.
- `db/005_campanas.sql` es una plantilla sobre 002. Generar con `node scripts/campanas-ranking.cjs <archivo-nuevo-fuera-del-repo.sql>`. La plantilla sin fichas falla a propósito. El esquema privado guarda 760 referencias y calcula los puntos por etapa. Las funciones públicas son campanas_guardar, campanas_mios y campanas_ranking. La general suma por campaña el redondeo de 1000 × puntos / máximo. Los empates comparten puesto. Hay 100 filas públicas más la propia si queda afuera. Solo se muestran alias, puesto, cantidad jugada y puntos. Los datos son descargables, por lo que el ranking es recreativo.
- En Campañas hasta 600 px, `inicioOnceMovil()` da la referencia de las etapas para medir la cancha en `fitPitch()` y ubicar la vista en `focusMain()`. Si el mínimo táctil no entra, la vista sube lo necesario para mostrar al arquero. El marcador compacto de `css/campanas-historia.css` solo afecta al once activo. El club comparte la fila de la consigna y el rival conserva su encabezado. La proporción de la cancha varía entre 68 × 85 y 68 × 92 según el alto disponible. Los apellidos compuestos se centran con la camiseta y el del arquero ocupa una sola línea. Probar con `probar_cancha_movil` en `scripts/test-campanas-browser.py`.
- En la vista de las campañas, `C.pitchLayout(xi, true)` ajusta la posición del cinco después de equilibrar las líneas. Se usa el puesto, independientemente del dorsal. CM o DM queda en el centro del semicírculo propio, CM-L y CM-R forman el doble cinco en ausencia de un cinco único. En el 4-2-3-1 de ESPN son LM y RM. Se reserva lugar para nombres de dos líneas y se limita la etiqueta en las bandas. Las previas cortas conservan la distribución anterior.
- En `renderRound` el cierre de resultado de Campañas lleva la vista a `.match-board` y mantiene el foco en `.completion` con el marcador como descripción accesible. Incluye el salto directo desde el cierre del once con «No me acuerdo». En los demás desafíos la vista empieza en el cierre de la etapa.
- Pruebas locales con `node --test scripts/test-previa.cjs scripts/test-campanas-historicas.cjs scripts/test-volantes-campanas.cjs`, `python scripts/test-campanas-browser.py` (Playwright de Python y Chrome) y `node scripts/test-campanas-ranking.cjs` (PGlite 0.3.15 en NODE_PATH). La 005 se ensayó en Supabase local. Ver el recorrido de dos cuentas en `scripts/PRUEBAS_CUENTAS.md`. Con Google se verificó el guardado de las tres etapas y la consulta de ambos rankings desde otra sesión. La 005 generada ya se aplicó en producción el 30/12/2026 con autorización de Fede. Se verificaron las 760 fichas, los permisos y el ranking vacío. No volver a aplicarla al desplegar la web. No ejecutar contra producción durante pruebas.

## 31/12/2026 · Clausura 2007 y Libertadores 2014

- `clausura-2007.html` y `libertadores-2014.html` comparten el juego de los torneos. La portada enlaza a cada una con `?equipo=sanlorenzo`. No hay copia de los partidos del especial. En `preparar` se juega únicamente con los clubes de `previa.clubes`. Los rivales extranjeros conservan ficha, once y goles. En `historicas-v1` se mantienen los identificadores anteriores. Los nuevos usan `2007-<club>-<fecha>` y `lib2014-<club>-<número de partido>`. El orden de juego y la comparación de titulares siguen la cronología, aunque haya fechas postergadas. En la Copa `previa.etapa` identifica fase y tramo.
- Corregir en `scripts/datos/clausura-2007-base.json` y `scripts/datos/libertadores-2014-base.json`, nunca en los JSON publicados. Formato, fuentes y excepciones en las bases. ESPN aporta las planillas, con titulares activos de ambos equipos. Se cotejaron las campañas del Ciclón con [Estadísticas CASLA 2007](https://estadisticascasla.com/torneo/clausura-2007/) y [2014](https://estadisticascasla.com/torneo/libertadores-2014/). Resultados y tabla en RSSSF para [Argentina](https://www.rsssf.org/tablesa/arg07.html) y la [Copa](https://www.rsssf.org/sacups/copa2014.html). El generador comprueba 190 cruces distintos, puntos y goles de los 20 equipos y los 50 partidos de Copa. En 2007 hay puestos por línea sin ubicación táctica exacta.
- En Newell’s contra River de la fecha 2 vale el 0 a 2 oficial. Nueva Chicago contra Banfield y Lanús contra Quilmes usan la fecha y los titulares de la reanudación según ESPN, con el comienzo original en `inicio`. En la vuelta contra Grêmio solo cuenta el gol de Dudu. La tanda 2 a 4 va en `penales`.
- Cada ficha exige dorsales enteros del 1 al 99 y únicos dentro del mismo equipo y partido, incluidos los goleadores que entraron desde el banco. Si cambia el número entre fechas se usa `id:puesto:dorsal` en el once. El generador rechaza los vacíos y los duplicados. Las referencias de las correcciones están en `fuentes` de cada jugador de las bases. Si aparecen imágenes más claras, revisar el campo `nota` de Cervera, Imperiale y Candía. Mantener los identificadores de jugador y partido para conservar el progreso y los máximos del ranking.
- `scripts/torneo_espn.py` arma las fichas de estos torneos y de la Transición 2014. `scripts/camisetas_ciclon.py` usa la referencia de cada partido de Estadísticas CASLA y, para 2014, parte de las prendas de la Transición. Los escudos agregados provienen del catálogo de ESPN. Los 44 planteles de estas dos ediciones tienen modelos propios.
- Para corregir la ropa de campo, consultar las referencias por club y torneo en `scripts/datos/fuentes-camisetas.json` y las tomas de partido de `scripts/datos/camisetas-clausura-2007.csv` y `scripts/datos/camisetas-libertadores-2014.csv`. Los catálogos de temporada pueden abarcar dos torneos. Priorizar la foto de Fede y las tomas del partido sobre el catálogo. En los CSV, la clave es el id de ESPN y `youtube` es el id de un video del partido. Cada lado tiene su propio modelo. Un `?` al final indica uso probable y corre solo para ese equipo. Sin `?` se identifica el modelo en la ficha de CASLA o en la imagen del partido. No implica que se hayan podido leer todos los detalles. Si una toma es dudosa, mantener el `?`. Revisar el año y el resultado y descartar las recreaciones.
- Los frentes están en `scripts/camisetas_2007.py`, `scripts/camisetas_libertadores.py` y `scripts/camisetas_ciclon.py`. Las piezas comunes de dibujo están en `scripts/indumentaria.py`. `scripts/indumentaria_campanas.py` cruza el id, la fecha, los dos clubes y la variante, y carga `porDefecto` y `partidos` de cada torneo. Copia los modelos compartidos antes de cambiar la publicidad y la indumentaria de Copa. Los escudos circulares de San Lorenzo 2014 y las estrellas de Cruzeiro se dibujan con piezas. Evitar dibujarles encima el escudo actual. Mantener separados los dibujos de la ida y la vuelta de la final.
- En estos 112 uniformes `confeccion` activa costuras y pliegues de tela en `js/kit-figura.js`. El pantalón usa `shortEscudo: [x, y, ancho]` para repetir el escudo de la camiseta o `shortPiezas` para una insignia propia. Admite `shortMarca` y `shortTextos`. Estos elementos se recortan dentro del pantalón. El degradado de las medias y el recorte de las tiras de la manga llevan identificadores distintos. La prueba de campañas comprueba las referencias de cada figura.
- La blanca de San Lorenzo 2007 lleva monograma. En la serie contra Nacional se ven una y dos estampas de Despegar en las fotos de ida y vuelta. La azul de Independiente lleva la insignia circular. En Arsenal de Copa, usar los paños celestes con los costados rojos que se ven ante Unión Española. Mantener el conjunto de la Transición aparte.
- En Argentinos 2007 las fotos de las Signia muestran el símbolo en el hombro derecho del jugador y las mangas con Inquinat. Evitar los filetes diagonales contrastantes. Revisar la blanca ante Arsenal, Belgrano, Boca y Banfield (`shortrojo`) y ante Central (`suplente` con short blanco). La ficha de De Muner corresponde al Apertura 2006 y sirve para leer la publicidad. Para el uso en el Clausura 2007 mandan las imágenes de cada fecha.
- La roja de Independiente lleva el escudo a la izquierda del jugador y Umbro a la derecha (F5 y F13). En la Copa, las mangas de Botafogo se ven en la F6, las de Nacional de Uruguay en la F2 y las de Cerro Porteño en la F4. La placa de Cerro pasa de la manga al pecho en la blanca.
- Tras generar los torneos anteriores y sus camisetas, ejecutar `python -X utf8 scripts/san-lorenzo.py` y luego `node scripts/campanas-ampliacion.cjs --indice`. Repetir al regenerar los kits originales. El índice reúne rutas, totales y máximos de las 65 campañas para la portada y el ranking local. Regenerarlo al cambiar los datos o el puntaje de cualquier torneo.
- `db/006_campanas_san_lorenzo.sql` es una plantilla sobre la 005 ya instalada. Generar con `node scripts/campanas-ampliacion.cjs <archivo-nuevo-fuera-del-repo.sql>`. La plantilla vacía falla a propósito. Suma 380 fichas locales y 50 de Copa. Si una ficha existente difiere, se revierte la carga. Se ensayó con `node scripts/test-campanas-ranking.cjs` en PGlite, con 1.190 fichas. No se ejecutó en producción. Requiere autorización de Fede. Mantener las pruebas del apartado anterior, incluido el recorrido de los cinco clubes de Copa en `scripts/test-campanas-browser.py`.

## Álbum de camisetas · PR #457

- `js/campanas-camisetas.js` relaciona los 207 uniformes de campo con 194 frentes. Los alias comparten ficha. Los cuatro campeones, las ediciones especiales y los 19 modelos sin partido se indican allí. Al cambiar las prendas, mantener estas relaciones, correr los generadores de la sección anterior y regenerar el índice con `node scripts/campanas-ampliacion.cjs --indice`. El índice incluye por fecha el número, la cantidad de titulares puntuables, el máximo, la camiseta del rival, su uso probable si corresponde y, en la Copa, la del club elegido y la etapa. Se reutiliza la ruta de cada campaña. No contiene respuestas de los desafíos.
- `js/campanas-coleccion.js` calcula los premios a partir de las marcas `historicas-v1` del jugador activo. Se toma el mejor valor válido por etapa de cada partido, con un once registrado. La meta es `Math.ceil(maximo * 7 / 10)`. El final de campaña se determina por los onces, igual que en `routeStatus`. No guardar un inventario paralelo. Invitados, demos y cuentas mantienen identidades distintas. No hay RPC nuevas ni cambios en la puntuación.
- `js/campanas-album.js` y `css/campanas-album.css` se comparten entre portada y juego. `campanas.html#coleccion` abre el álbum. El calendario y las fichas reservan el objetivo exacto hasta revelar el resultado. `desafio=1` abre una revancha si el partido ya no tiene etapas pendientes y se retira de la URL al arrancar. Un premio nuevo se presenta al cerrar la etapa, incluso cuando se gana el sello sobre una camiseta conseguida. `kitFiguraSVG` acepta `solo: true` para el frente sin pantalón y `bloqueada: true` para la silueta. El álbum genera los frentes ganados al entrar en pantalla. En cancha se reutilizan los trazos repetidos de las publicidades dentro de cada figura.
- Pruebas con `node --test scripts/test-campanas-camisetas.cjs scripts/test-campanas-coleccion.cjs scripts/test-kit-figura.cjs scripts/test-campanas-historicas.cjs scripts/test-previa.cjs scripts/test-volantes-campanas.cjs` y `python -X utf8 scripts/test-campanas-browser.py`. El control de 1.190 perspectivas verifica que todo el álbum sea alcanzable. El recorrido de Chrome pasa del álbum al partido de Racing, gana la roja, vuelve por el torneo y abre una fecha para conseguir la blanca.
