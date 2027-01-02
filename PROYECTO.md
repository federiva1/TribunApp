# TribunApp — Documento del proyecto

La ficha pública de cada club combina el plantel base con altas, bajas y retiros confirmados en orden cronológico. Las compras de jugadores ya presentes conservan el dorsal. La ficha del club, los planteles nuevos de «Armar plantel», los reinicios confirmados y el buscador de refuerzos usan la misma lista de data/planteles-club/. Abrir sin editar no crea un borrador. Un plantel ya guardado en el navegador o la cuenta conserva sus jugadores, descartes, números y once. No cambian los votos ni los partidos históricos.

## Fuentes del mercado de pases

Las tarjetas, el detalle del mapa y las notas individuales muestran al pie una sola fuente. Se abre en otra pestaña el post original de X o la nota del medio o club. Si se conoce la cuenta por una captura y falta el enlace al post, el pie indica «Perfil». Se omiten las referencias problemáticas y las de Tribuna.com. La redacción se mantiene breve y el carrusel de inicio conserva su diseño.

## Mapa de pases

Una noticia puede unir a varios clubes. Si hay más de una negociación abierta por un jugador, el mapa muestra cada interesado por separado. Cuando se reabre un pase ya publicado y la salida sigue confirmada, se conserva el enlace de la nota con el destino por definir y se corrigen los planteles. Cada línea punteada de seguimiento conecta al club del jugador con una de las partes interesadas. El contador suma una sola noticia, aunque se vean varias líneas. Al elegir un interesado se muestra únicamente su vínculo. Al tocar una línea, el detalle identifica a los dos clubes de ese vínculo.

La revisión del 25/12 cubrió 127 fichas. El mapa pasó a mostrar 39 noticias en 42 líneas. Mavilla conecta a Sarmiento con Belgrano (opción de repesca), Lanús y Gimnasia de Mendoza. Cuello conecta a San Lorenzo con Racing e Independiente. El préstamo anterior de Zalazar en Gimnasia de La Plata queda como antecedente de la negociación entre Boca y Atlético Tucumán.

Sin escudos seleccionados, la lista muestra los pases entre clubes de Primera. En la lista de cada club aparecen primero los movimientos «En el mapa» y después «Otros movimientos», que incluye pases con el exterior y el ascenso, renovaciones y movimientos sin destino definido. Cada bloque muestra su cantidad y se oculta si queda vacío. Los filtros abarcan ambos y el mapa conserva los 30 escudos.

En el celular, el mapa ocupa menos alto y distribuye los escudos dentro de cada anillo para reducir los cruces de líneas. Los toques tienen más margen. Deslizar hacia arriba o abajo sobre un escudo permite recorrer la página. Para mover un escudo hay que empezar el arrastre hacia un costado. «Reordenar» recupera la distribución inicial.

En el mapa, los préstamos siguen en azul aunque se elija un solo club. Para saber quién lo cede y quién lo recibe se usa la dirección de la flecha y la descripción de cada club.

Cada toque en un escudo suma o quita ese club. Con dos o más clubes seleccionados, el panel agrupa sus noticias en desplegables independientes. Limpiar quita la selección de clubes. Los pases compartidos cuentan una vez en el total y se ven en ambos clubes. En carpeta reúne negociaciones y seguimientos, con la opción de filtrarlos por separado.

La vista Actividad acerca al centro los clubes con más movimientos entre equipos de Primera. Circular coloca a los 30 en un anillo. En ambas, los escudos crecen con el total de noticias del mapa. El filtro mantiene el tamaño y la ubicación. Un pase definitivo confirmado comienza en rojo en el origen y termina en verde en el destino. Las negociaciones y seguimientos se muestran en amarillo. Los préstamos y sus extensiones van en azul con línea continua si se confirmaron, discontinua si se negocian y punteada si están en seguimiento.

En Mercado de pases se puede alternar entre Noticias y Mapa. La vista global muestra los 30 clubes, incluso si no tienen movimientos con otros equipos de Primera. Tocar un escudo destaca sus conexiones. Tocar una línea o un jugador de la lista abre la noticia. Al arrastrar un escudo aparece Reordenar para volver a la distribución inicial.

## SEO del 24/12/2026

Search Console ya tenía verificado el dominio y registraba 67 páginas indexadas al 20/12. La portada y las fichas de los 30 clubes tienen título, descripción y dirección principal propios. Las fichas incluyen el técnico y el plantel para lectura sin JavaScript. El mapa del sitio incluye inicio, fixture, tablas y los 30 clubes. Godoy Cruz usa /godoycruz y Deportivo Madryn /madryn. /deportivomadryn redirige a /madryn. La segunda etapa genera una página general del mercado, una por club y una por noticia confirmada con fuentes y detalle vinculada a la Liga. El carrusel abre el mercado del club de destino o, si es externo, el de origen. Dentro del mercado, el nombre enlaza a la nota. Los enlaces antiguos siguen funcionando. Las noticias incluyen fecha y otras novedades del equipo. Los clubes sin noticias quedan fuera del mapa hasta que haya novedades.

En la pretemporada 2027, el menú del club ofrece únicamente Armá tu plantel, sin la insignia Nuevo. El plantel muestra el cuerpo técnico actual aunque todavía no haya partidos. El historial de cada partido conserva al DT de esa fecha.

> **Temporada 2027 · actualización del 22/12/2026**. La liga empieza con 30 clubes y 450 partidos.
> El detalle vigente está en “Cambio de temporada 2027”, al final. Las secciones de 2026 son históricas.
>
> **Qué es cada documento:**
> - **`PROYECTO.md`** (este): la foto completa — objetivos, cómo funciona, procesos, skills,
>   historia, decisiones y pendientes. Para entender el proyecto de punta a punta.
> - **`CLAUDE.md`**: la guía técnica detallada (esquemas, funciones, convenciones de código) que
>   Claude lee en cada sesión. Si algo acá y allá no coincide, manda el código y se corrigen los dos.
> - **`FLUJO.md`**: histórico (describe la etapa con GitHub Actions automáticos). No es el flujo actual.
> - **`AGENTS.md`**: las reglas de trabajo para otros agentes de IA (ChatGPT / Codex), que lo leen como
>   Claude lee `CLAUDE.md`. Ver §9, "Varias IAs".
>
> Ninguno se publica en la web (`.vercelignore`).

---

## 1. Qué es TribunApp

Una web para **hinchas de los 30 clubes de la Liga Profesional Argentina** (y de los clubes
argentinos en Libertadores, Sudamericana y la final de la Copa Argentina). Producción: **www.tribunapp.com.ar**.

Lo que puede hacer un hincha:

| Antes del partido | Durante | Después |
|---|---|---|
| **Armar su formación** para el próximo partido y votarla en la encuesta de su club | Seguir el **partido en vivo**: marcador, formaciones en cancha y estadísticas | **Puntuar a los jugadores** que jugaron (ventana de 48 h) |
| Ver qué equipos armó la gente | | Ver los **promedios de la gente** y el ranking acumulado |
| Descargar/compartir la placa de su formación | | Ver **estadísticas FotMob** del partido y del torneo y las tablas |

### Objetivos

1. **Participación**: que el hincha tenga algo para hacer antes (formación) y después (puntajes)
   de cada partido, y que vea lo que votó el resto.
2. **Contenido compartible**: placas descargables, links cortos (`/boca`, `/armar/boca-river`,
   `/puntuar/boca-river`) y placas para redes (@tribunAppFutbol en X).
3. **Datos de calidad**: estadísticas individuales tipo FotMob por partido y acumuladas.
4. **Operación barata y simple**: sitio estático, sin servidores propios. El único costo fijo
   es api-sports (plan Pro). Se opera "a mano" con skills de Claude, desde la compu o desde la nube.
5. **Cuenta opcional**. Se puede votar como invitado o ingresar con Google y guardar los planteles en la cuenta.

### Público y canales

- Web (mobile-first: la mayoría entra desde el celular).
- X: **@tribunAppFutbol** — placas de previa, formaciones confirmadas y final del partido.
  Hoy se publican a mano (no hay credenciales de X cargadas en ningún lado).
- Instagram y TikTok: sin cuenta confirmada en este documento. La promo de la previa (sección 4, "Promo de la
  previa") tiene los textos para ambas, pero hay que confirmar las cuentas antes de publicar.

---

## 2. Arquitectura e infraestructura

```mermaid
flowchart LR
  subgraph EXT["Fuentes externas"]
    AS["api-sports<br/>fixtures, lineups, stats, standings"]
    FM["FotMob<br/>stats por jugador, formaciones reales"]
  end
  subgraph REPO["Repo GitHub federiva1/TribunApp"]
    PY["scripts/*.py<br/>se corren a mano o con skills"]
    DATA["data/*.json<br/>fixtures, partidos, planteles"]
    WEB["*.html + js/*.js"]
    API["api/apisports.js<br/>api/fotmob.js"]
  end
  subgraph VER["Vercel"]
    SITE["www.tribunapp.com.ar"]
    EDGE["edge functions<br/>proxy con la key"]
  end
  SB[("Supabase<br/>formaciones, puntajes")]

  AS --> PY
  FM --> PY
  PY --> DATA
  DATA -->|push a master| SITE
  WEB -->|push a master| SITE
  API --> EDGE
  SITE -->|en vivo| EDGE
  EDGE --> AS
  EDGE --> FM
  SITE <-->|votos| SB
```

| Pieza | Qué es | Notas |
|---|---|---|
| **Frontend** | HTML + CSS + JS puro, sin framework ni build | Cada página es un archivo; JS compartido en `js/` |
| **Hosting** | **Vercel**, conectado al repo de GitHub | Push a `master` = producción en ~20-60 s. Push a otra rama = *preview* (pide login de Vercel) |
| **Edge functions** | `api/apisports.js`, `api/fotmob.js` | Proxy con la key de api-sports (variable de entorno de Vercel) y passthrough a FotMob (el navegador no llega por CORS) |
| **Repo** | `github.com/federiva1/TribunApp` (público), rama `master` | Fuente de verdad. **Actions deshabilitado** a propósito (ver §11 y §12) |
| **Base de datos** | **Supabase** (plan free) | Tablas `formaciones` y `puntajes`. Se auto-pausa tras ~7 días sin tráfico (ver §13) |
| **api-sports** | API de fútbol, plan **Pro** (7.500 requests/día) | Fixtures, estados, formaciones y eventos en vivo, tablas |
| **FotMob** | Se lee el `__NEXT_DATA__` de sus páginas por HTTP | Fuente de las estadísticas individuales y de las posiciones reales en cancha |
| **Scripts Python** | `scripts/` | Generan/actualizan todo lo de `data/`. Solo librería estándar para el circuito de cierre |

**Configuración de Vercel** (`vercel.json`): 36 rewrites (los 30 alias de club, `/club/copa`,
`/armar/…`, `/puntuar/…` y el proxy) y headers de seguridad (HSTS, X-Frame-Options, nosniff,
Referrer-Policy, Permissions-Policy, CSP). **`.vercelignore`** decide qué NO se publica: la key,
`CLAUDE.md`, `FLUJO.md`, `PROYECTO.md`, `.claude/`, `.github/`, `scripts/`, `*.pyc`, previews de placas.

---

## 3. Mapa del sitio

| Página | URL amigable | Qué muestra |
|---|---|---|
| `index.html` | `/` | Inicio con la tira **EN JUEGO**, puntajes abiertos de playoffs, **Jugar la previa** (Trofeo de Campeones), posiciones por zona y cruces de copas. |
| `club.html?c={slug}` | `/boca`, `/river`… · copa: `/boca/sudamericana` | La app de cada club: tiles **Formación**, **Puntajes**, **Estadísticas**, **Est. TribunApp** y, en la liga, **Armá tu plantel**. Si el club ya no juega (sin próximo partido ni puntajes abiertos) no se muestra Puntajes y el plantel va segundo; si sigue compitiendo, el plantel va al final + ver fechas |
| `plantel.html?c={slug}` | — | **Armá tu plantel** de la temporada 2027: descartar, sumar refuerzos de cualquier club, crear jugadores, cambiar números, elegir tu 11 y bajar las imágenes. Sin `?c=`, elegir club |
| `puntuar.html` | `/armar/{a}-{b}` · `/puntuar/{a}-{b}` | Landing compartible de un partido: "¿Qué equipo armás?" / "¿A quién puntuás?". El contenido lo decide el estado del partido |
| `previa.html` | `/previa` | **Previa del Trofeo de Campeones 2026** (River vs Belgrano, sáb 19/12 en el Kempes): el juego de los once (el Futbolero de la rama `login`, sin nombre en la página) con cinco River–Belgrano; cada hincha elige su equipo y juega con el 11 de su club. Antes fue la previa de las semis (5–6/12) y la de la final River–Central (8–12/12). Sin cuenta: el progreso queda en el navegador |
| `fixture.html` | — | Fixture por fecha (liga) y por ronda (copas), con marcador en vivo y pestañas por partido |
| `estadisticas.html?p={id}` | — | Ficha completa de un partido: **Estadísticas / Formaciones / Tabla** |
| `estadisticas-torneo.html` | — | Landing de estadísticas: goleadores/asistidores del torneo + grilla de los 30 clubes |
| `equipo.html?c={slug}&s=estadisticas` | — | Estadísticas del club: tabla FotMob sumada por partidos, filtros, Excel. Con **un solo partido tildado** arma la ficha de ese partido |
| `estadisticas-tribunapp.html` | — | Landing de la comunidad: los 30 clubes con datos de votos |
| `tribunapp-equipo.html?c={slug}` | — | Votos de la gente de un club: formaciones y puntajes por partido real y acumulado |
| `tablas.html` | — | Torneo actual (zonas), Anual y Promedios (descenso). La Tabla xG se sacó de la web el 2026-10-11 |
| `kits-preview.html` | — | Herramienta interna: los 30 kits de camiseta para revisarlos |

Alias de los 30 clubes: `/river /boca /racing /independiente /sanlorenzo /huracan /velez
/argentinos /platense /tigre /lanus /banfield /union /sarmiento /belgrano /instituto /talleres
/newells /central /centralcordoba /estudiantes /gimnasia /gimnasiamendoza /riestra /barracas
/aldosivi /atleticotucuman /defensa /indrivadavia /erc`.

---

## 4. Cómo funciona cada cosa (para el hincha)

### Formación
- El banco muestra el plantel del club (`data/planteles/{slug}.json`); lesionados/suspendidos
  (`injured` en `js/clubes.js`) van al final del banco.
- Se arma tocando o arrastrando jugadores a la cancha. Con 11 se habilitan **descargar/compartir**
  la placa y **Enviar a encuesta** (un voto por dispositivo y partido).
- **"+ Crear"**: jugador inventado para la placa. Se puede descargar/compartir, pero con un
  inventado en cancha **no** se puede enviar a la encuesta.
- Al enviar: barras con el % de elección de cada jugador + "equipos de la gente".
- Se vota siempre para el **próximo partido** del club.

### Puntajes
- Se abren cuando el partido tiene su ficha procesada y se cierran **48 h después del kickoff** (`PUNTAJES_VENTANA_H` en `js/clubes.js` — único lugar donde se cambia; era 24 h hasta el 2026-10-05).
- Se puntúa a los que **jugaron** (titulares, suplentes que entraron y DT), 1 a 10. Los suplentes
  pueden ir con **S/P** (sin puntaje), que no cuenta para ningún promedio.
- Extensión manual: `data/puntajes_abiertos.json` (`{"local-visitante": "fecha ISO hasta"}`).
- Resultados: promedio de la gente por jugador. El acumulado ordena con **promedio ajustado estilo
  IMDb** y exige haber sido puntuado en al menos la mitad de los partidos.

### Armá tu plantel
- Desde el menú de cada club (botón **ARMÁ TU PLANTEL**, en la liga): el hincha arma el plantel que
  quiere para 2027. Arranca con el plantel de hoy, cada uno en su puesto (lateral, central, volante
  central, extremo…), y puede descartar, sumar refuerzos de cualquier club de la liga, crear jugadores
  que no están, mover a cualquiera de puesto y cambiar los números.
- Pestaña **Tu 11**: con ese plantel elige su equipo titular en una cancha.
- Baja las imágenes (plantel en cancha o en lista, y su 11). No hace falta cuenta: queda guardado
  en el navegador.
- En los clubes que ya no juegan, el botón reemplaza a "Poné tu puntaje" (que se saca del menú). En
  los que todavía juegan (próximo partido o puntajes abiertos) quedan los puntajes y el plantel va al
  final. Se acomoda solo: al arrancar el torneo siguiente vuelven los puntajes en todos.

### En vivo
- La web consulta `live=all` a api-sports (vía el proxy) cada 60 s y muestra solo **nuestros**
  partidos (los que están en `liga.json` / `copas.json`).
- Ficha en vivo: formaciones en cancha (kit chips, goles, tarjetas, cambios con ▲/▼) y estadísticas.
- Si api-sports no trae formaciones o estadísticas, las completa **FotMob** (`api/fotmob.js`).
- Regla: **una sola fuente por momento** — en vivo api-sports, terminado FotMob.

### Fixture
Por cada partido, según el momento:
- **Antes**: ⓪ *Armá tu formación* → landing `/armar/…` (solo si es el próximo de los dos clubes).
- **Arrancado**: ① *Ficha del partido* y ② *Estadísticas*, desplegables en la misma tarjeta.
- **Terminado (48 h)**: ③ *Puntuar jugadores* → landing `/puntuar/…`. Se retira sola al vencer.
- Con el torneo local sin partidos por jugar (terminó el Clausura), la página abre directo en
  **Copas**, en la primera copa con un partido pendiente: entre la final y el 19/12, el **Trofeo de Campeones**.

### Estadísticas
- **Del partido** (`estadisticas.html`): stats de equipo, cancha con las formaciones reales y tabla
  de jugadores de los dos equipos. En **Formaciones** (más ancha en la compu) se toca un jugador y
  sale su **mapa de calor**: dibujo propio (cancha azul, calor amarillo → naranja → rojo, flecha de
  ataque) sobre las coordenadas de sus acciones, que bajamos de FotMob.
- **Del club** (`equipo.html`): tabla ancha tipo FotMob que **suma** los partidos tildados, con
  filtros de jugadores y columnas y export a Excel. Si queda **un solo partido** tildado, al segundo
  se arma su ficha (Estadísticas / Formaciones / Tabla); al tildar otro se vuelve a la suma.
- **Est. TribunApp**: lo que votó la gente, agrupado por **partido real** (liga + copas, con
  etiqueta Ida/Vuelta en copa).

### Tablas
- Zonas A y B del torneo actual, Anual y Promedios salen de `standings` de api-sports,
  **corregido** con los partidos terminados que la API todavía no contó (`js/standings-fix.js`).
- Promedios usa totales históricos 2024-2025 fijos (`PROMEDIO_HIST`, **recalcular en 2027**).
- **Tabla xG** ("tabla moral"): cada partido se define por la parte entera del xG de cada equipo. **Fuera de la web desde el 2026-10-11** (pedido de Fede); el archivo se sigue generando.

### Previa (`/previa`)
**Hoy: previa del Trofeo de Campeones River vs Belgrano** (campeón del Clausura contra campeón del Apertura,
sáb 19/12 a las 19 en el Kempes; horario de api-sports, fixture 1657303).
- Cinco River–Belgrano. El 16/12 Fede eligió abrir ambas campañas con la **ida de la
  Promoción 2011** (Belgrano 2-0 en el Gigante de Alberdi; cargada a mano desde Wikipedia y FotMob porque ESPN
  no la tiene, con los puestos de River aproximados). Siguen el **1-2 del Torneo Final 2013** en el Kempes (Vangioni
  y el Chino Luna), el **3-1 del 18/3/2018** en el Monumental (gol del Pity a los 2 minutos y doblete de
  Scocco), el **2-1 de los cuartos de la Copa de la Liga 2023** en el Kempes (Colidio al final) y la **final
  del Apertura 2026** (2-3, doblete de Nico Fernández y primer título de Belgrano en Primera). La reseña de la ida
  se centra en los dos goles de esa noche, sin contar el desenlace de la serie.
- Formato, pantallas y GA: los mismos de la previa de la final (abajo), con la campaña de River o la de
  Belgrano. Links por club para redes: `/previa?equipo=river` y `/previa?equipo=belgrano`.
- Camisetas (14/12, con cuadros de los resúmenes de YouTube como en la de la final; las de Wikipedia no se
  pueden bajar desde la nube): 2011 River con el pantalón blanco y Carrizo de rojo con mangas negras, Belgrano
  celeste pálido con los hombros y el cuello negros y pantalón negro (foto del equipo que mandó Fede) y Olave con buzo
  gris muy clarito, mangas grises y cuello negro, el mismo que en 2013; 2013 River con tiras negras y pantalón negro, Belgrano con la Lotto de los 108 años (foto de Fede: celeste con
  cuello negro con una pieza blanca adentro, puños y vivos negros) y pantalón blanco, y Olave con el buzo de 2011 y pantalón y medias negras; 2018 River con la 2017-18 y Belgrano celeste con cuello en V y puños blancos (cuadro que mandó Fede) y pantalón negro;
  2023 River con la 2023-24 y Armani de naranja, Belgrano con la Erreà y el arquero de negro y rosa
  (api-sports daba a Belgrano de negro: era el arquero); 2026 River con la 2025-26 (banda roja, cuello bordó
  y tres rayas rojas alrededor de la manga, los hombros lisos) y Belgrano con la Umbro. Segunda pasada el
  14/12 (pedido de Fede): Barovero en 2013 con buzo gris de tiras grises y pantalón y medias negras, como lo
  vio Fede en el video del partido (no el de tiras verde lima de Unión–River). Sin cuadros queda Armani en
  2018 (el amarillo de esa temporada).
- Datos: `data/campanas/previa-trofeo-2026.json`, generado por `scripts/previa-trofeo.py` (ESPN para los
  cuatro con ficha; la Promoción 2011, a mano en el script). El Trofeo no está en `liga.json`: la hora sale
  del `kickoff` del archivo. El 16/12 vuelve el cartel «Jugar la previa» antes de Torneo Local y Copas.
  Para volver al inicio se toca el logo de TribunApp en el encabezado. Los escudos usan el fondo oscuro original.
  Solo los encabezados del ranking llevan los fondos de River y Belgrano.

**Previa de la final River vs Rosario Central (8–12/12, histórico)**
- Cinco River–Central que eligió Fede, con la ropa de cada partido: el **3-3 de 2007** (Apertura, Monumental;
  empate agónico de Falcao), el **1-2 de 2009** en el Gigante (gol de Fabbiani), el **4-3 de la final de la
  Copa Argentina 2016** (Kempes; triplete de Alario), el **1-2 de 2022** (despedida de Gallardo del
  Monumental) y el **0-0 de la semi de la Copa de la Liga 2023** (Central 2-0 por penales, con Broun figura).
- **Formato** (pedido de Fede del 8/12, el mismo de la previa de las semis): arriba "Mientras esperás, jugá
  con nosotros" con los escudos de River y Central, "5 PARTIDOS" y "EL 11 · RESULTADO · GOLEADORES" (sin la
  leyenda de "¿Te acordás del once?"); debajo del título, cómo se juega ("Descubrí los apellidos del once: 1
  punto por jugador; después, el resultado y los goleadores suman extra."), que al abrir una campaña pasa a la cabecera de esa campaña. Debajo, para
  elegir la **campaña de River** o la **de Central**: al tocar el escudo se despliega la campaña, con
  **"Jugar todo"** como opción principal (un bloque destacado) y, debajo, "O jugá de a uno": los 5 partidos en
  un **carrusel** centrado que se pasa con las flechas, deslizando o tocando el año (al volver de un partido
  queda ese partido a la vista). Más **"Volver al inicio"** y "Jugar la campaña de…" (la del otro equipo).
  Todo va en una sola columna del ancho de la tarjeta del partido, con las flechas a los costados.
  Cada campaña se juega con el 11 de ese club.
  Al entrar de nuevo arranca en los dos escudos (lo jugado queda guardado en el navegador). Links por club
  para redes: `/previa?equipo=river` y `/previa?equipo=central` (entran con esa campaña abierta).
- La frase de cada partido (la de la tabla de Fede) aparece en la tarjeta **después** de jugarlo: antes
  contaría el resultado y los goleadores.
- En el partido (pedidos de Fede del 8/12, valen para todo el juego): en la compu, con **"Rival"** activado
  las dos canchas ocupan juntas el ancho del marcador y las herramientas (buscar, Pista, Ocultar, Me rindo)
  pasan a una barra debajo de ellas, pegada abajo de la pantalla; con una sola cancha siguen al costado. Los
  **nombres en la cancha no se cortan**: un compuesto pasa al renglón de abajo ("Kily / González") y uno
  largo ensancha su caja ("Buonanotte").
- Camisetas (repasadas el 8/12, a pedido de Fede, con cuadros de los resúmenes en YouTube: las páginas de
  los diarios no se abren desde la nube; después Fede mandó fotos y correcciones, que mandan): las cinco con
  la ropa de ESE partido. 2007: River todo de blanco, Central de azul (Kappa) con bastones amarillos adelante
  y el arquero de verde. 2009: River de blanco con tiras negras en los hombros y pantalón negro, Central con
  bastones amarillos y azul oscuro. 2016: River con medias blancas con dos rayitas rojas y el pie rojo;
  Central azul marino con seis rayas amarillas finas (tres de cada lado) y el arquero de amarillo. 2022: River
  con la 2022-23 (cuello blanco con solapa, tiras negras), Central con la titular a bastones (azul en el
  medio, una franjita amarilla en cada costado, cuello azul en V con triangulito amarillo, mangas todas
  amarillas con sisa americana y los bastones hasta la costura; api-sports lo daba de blanco y estaba mal), Broun de verde y Armani de naranja. 2023: River con la 2023-24 (cuello, tiras y puños rojos), Central
  con el bastón del medio amarillo, triangulito blanco en el cuello, mangas amarillas con una franja azul del
  hombro al puño, pantalón y medias amarillas (La Capital lo
  anunció así) y Broun de rosa. Las fuentes de cada una quedan en `data/campanas/kits.json`.
- Datos: `data/campanas/previa-final-2026.json`, generado por `scripts/previa-final.py` (fichas de ESPN con
  las correcciones anotadas en el script; queda en el repo con sus pruebas). Todo lo demás (pistas, etapas, saltar, volver a jugar, GA) es igual
  que en la de las semis, que se describe abajo.

**Previa de las semis (5–6/12, histórico)**
- Mientras se esperan las semis: **¿te acordás del 11?** de 4 partidos — River 2-0 Independiente (2025) y
  River 1-3 Independiente (2009) en el Monumental; Central 1-0 Boca (2019) y Central 1-2 Boca (2021) en el
  Gigante. En cada uno se adivina el once del que ganó; después, resultado y goleadores (bonus).
- Al terminar cada partido aparece la semi de ese partido con el botón **"Armá tu River o tu Independiente"**
  (o Central/Boca), que va a la landing `/armar/…`: antes del partido lleva a la formación, en vivo a la
  ficha y después a los puntajes (el texto del botón cambia solo con la hora, que sale de `liga.json`).
  Al terminar los cuatro, una pantalla final con el puntaje y las dos semis.
- Sin nombre del juego por ahora (decisión de Fede: "más adelante se lo ponemos"), siempre con el número
  de camiseta a la vista y con **"Jugar de nuevo"** en cada partido jugado (y "Jugar todo de nuevo" al final),
  que borra lo jugado en ese partido y lo arranca de cero. El título "Mientras esperás, jugá con nosotros"
  ocupa todo el ancho de la tarjeta.
- Dentro del partido (correcciones de Fede del 5/12, "está todo un poco sobreinformado"):
  - Arriba solo el botón **"← Volver a la previa"**, sin el título de la colección.
  - **Pistas**: se ven en la misma cajita donde se escribe el apellido (las letras y si todavía suma), no en
    un cartel encima de la cancha; el botón pasa a "Otra pista" y "Mostrar". Esto vale también para el
    juego completo de `login` cuando se junten las ramas.
  - Al terminar cada etapa, una sola frase: **"Sumaste 8 de 11 puntos"** (o "¡Once perfecto!"),
    "¡Resultado exacto! Sumaste 4 puntos más", "Acertaste 2 de 3 goles". Sin desglose ni total.
  - **Cierre de cada etapa**, pensado para el que entra por primera vez (correcciones del 5/12): arriba lo que
    sumaste; después el desafío que sigue como tarjeta de juego ("Desafío 2 de 3 · Puntos extra",
    **"¿Te acordás del resultado?"**, "Sumá hasta 4 puntos más", botón **Jugar** y "No me acuerdo:
    mostrame cómo terminó"; después lo mismo con los goleadores) y abajo, aparte, **"Siguiente partido"**
    (antes "Siguiente partido sin bonus"). "No me acuerdo" muestra el resultado ("Así terminó") y deja el
    desafío de los goleadores. **Sin Compartir** (ni en el cierre ni en la pantalla final: sin login no
    suma) y sin "Jugar de nuevo" en el cierre (queda en la tarjeta de cada partido de la previa); sin la
    línea de cómo se suma.
  - **Gol en contra**: el autor figura en **su** equipo (Torrent, entre los que ingresaron de Central en
    el 1-2 de 2021), no del lado del que lo festejó, que era una ayuda obvia. Es la misma convención que
    las campañas de la rama `login` (`ownGoal` en el evento); al revelar se ve "⚽ e/c" y "Torrent (e/c)".
  - **"Saltar partido" pide confirmación** ("¿Saltear este partido?" → Seguir jugando / Sí, saltear): Fede
    lo tocó sin querer y pasaba de una al siguiente. Vale también para el juego completo.
- **Fecha a la vista** (pedido de Fede del 5/12: "no se ve mucho la fecha", y es clave): cada partido de la lista
  muestra un bloque con el día de la semana, la fecha larga y el torneo con la fecha ("SÁBADO · 8 DE FEBRERO DE
  2025 · Apertura 2025 · Fecha 4 · Más Monumental"); dentro del partido, el mismo bloque arriba del marcador. Cada
  semi lleva su fecha y hora en la cabecera de su grupo y en la tarjeta de la semi ("DOMINGO 6/12 · 22:00").
- **Estado**: en producción desde el 2026-12-05 (PR #400, squash a `master`, con el OK de Fede después de
  ver el preview de Vercel). La rama `claude/previa-semis` queda como histórico.
- Es el mismo juego de la rama `login` (`js/campanas-ui.js` en modo `window.FUTBOLERO_PREVIA`), sin la
  biblioteca de campañas ni las medallas. Datos: `data/campanas/previa-semis-2026.json` (lo arma
  `scripts/previa-semis.py` desde ESPN) y las camisetas en `data/campanas/kits.json`.
  Pruebas: `node --test scripts/test-previa.cjs` y `node scripts/test-previa-browser.cjs`.
- **Cuánta gente la juega (Google Analytics, desde el 2026-12-06)**: los partidos se juegan solo en el
  navegador (localStorage), así que no hay base que contar. Desde el 6/12 la página manda eventos a GA4
  (`G-0DN9D9L127`, el mismo tag de todo el sitio):

  | Evento | Cuándo | Parámetros |
  |---|---|---|
  | `previa_jugar` | se abre un partido (empezar, siguiente, volver a jugar) | `partido`, `club` |
  | `previa_etapa` | se cierra una etapa | `partido`, `etapa` (`once`/`resultado`/`goleadores`), `puntos`, `salteado` (0/1) |
  | `previa_completa` | se completa el 11 del último partido (pasa a "Jugaste los N partidos") | `puntos` (los de ese momento, sin los bonus del último), `club` (desde la final) |
  | `previa_hincha` | se abre la campaña de un equipo en la previa de la final (desde el 2026-12-08) | `club`, `desde` (`inicio`/`lista`/`cierre`/`link`) |
  | `previa_jugar_todo` | toque en "Jugar todo" (o "Seguir jugando") de una campaña | `club` |
  | `previa_semi_click` | toque en el link de una semi (armar / en vivo / puntuar) | `semi`, `estado` (`pre`/`vivo`/`post`), `desde` (`lista`/`cierre`) (ya no se envía: tarjetas sacadas el 2026-12-06) |
  | `previa_banner_click` | toque en el banner de la previa del inicio (reactivado para el Trofeo el 16/12) | `desde` |
  | `final_inicio_click` | toque en "Armá tu formación" (o "Seguilo en vivo") de la tarjeta de la final del inicio (desde el 2026-12-09; la tarjeta estuvo apagada del 9 al 10/12; ya no se envía: sacada el 2026-12-12) | `partido`, `estado` (`pre`/`vivo`) |
  | `puntuar_banner_click` | toque en un partido del banner "Puntuá las semifinales" del inicio (desde el 2026-12-07) | `partido`, `fase` |
  | `semis_inicio_click` | toque en una semi de arriba del inicio (sacadas del inicio el 2026-12-06; ya no se envía) | `semi`, `estado` |

  Dónde verlos: GA → **Informes → Tiempo real** (al instante) o **Informes → Interacción → Eventos**
  (con unas horas de demora). "Usuarios" de `previa_etapa` con `etapa = once` es la gente que completó al
  menos un 11. Para ver los parámetros en los informes (por ejemplo, qué partido o qué semi) hay que
  registrarlos una vez como **dimensiones personalizadas** (Administrar → Definiciones personalizadas); en
  Tiempo real se ven igual. Las visitas a `/previa` ya se contaban (páginas vistas). Lo anterior al 6/12 no
  quedó medido, salvo esas visitas.

### Promo de la previa (redes) — preparada, sin publicar

Estado (2026-12-05): **texto y guion del video listos, nada publicado.** Lo publica Fede a mano; ninguna
sesión tiene acceso a esas cuentas.

**Antes de publicar, tres condiciones:**
1. ~~**PR #400 mergeado a `master`**~~ — hecho el 2026-12-05: `www.tribunapp.com.ar/previa` ya está en
   producción.
2. **Video grabado** (ver abajo) y revisado.
3. **OK de Fede** sobre el texto.
Horario: sábado a la noche o domingo temprano, antes de las 19:00 (River–Independiente, domingo 6/12).

**Gancho:** "¿Te acordás del 11 que ganó?"

**Reglas del copy:** no decir "Futbolero" (el juego todavía no tiene nombre; hablar de "la previa" o "el
juego de los 11"); no prometer compartir resultados (el juego ya no tiene "Compartir"); no spoilear el gol en
contra; no inventar datos de los partidos más allá de los de la previa.

**X (@tribunAppFutbol), un post con el link al final:**
> ¿Te acordás del 11 que ganó la última vez en la cancha donde se juega la semi? 🔵🟡⚪
> Armalo de memoria, sumá puntos y llegá al domingo con tu formación lista. River–Independiente y Central–Boca.
> www.tribunapp.com.ar/previa
> @tribunAppFutbol

**Instagram (Reel; caption, el link va en la bio porque los links en captions no son clickeables):**
> ¿Te acordás del 11 que ganó? 👀
> River–Independiente y Central–Boca se juegan el domingo. Antes, calentá con 4 partidos: adivinás el once de
> memoria, sumás puntos y armás tu formación para la semi.
> Link en la bio 👆
> #Semifinales #LigaProfesional #RiverIndependiente #CentralBoca #TribunApp

En Stories: el mismo clip con el sticker de link a `/previa`.

**TikTok (caption):**
> ¿Te acordás del 11 que ganó? Calentá para las semis 🏟️
> #semifinales #riverplate #independiente #rosariocentral #boca #futbolargentino #ligaprofesional

**Video (idea, sin grabar):** un clip corto de **15–20 s, vertical 9:16**, grabado en tamaño celular (390×844)
sobre el juego real. Sirve para TikTok, Reels, Stories y también para X. Se usa video porque la mecánica (adivinar
el 11 y ver cómo suma) no se entiende en una imagen fija.
- **0–3 s:** texto grande "¿Te acordás del 11 que ganó?" sobre la cancha.
- **3–10 s:** se escribe un apellido en la caja del jugador; aparece "✔ suma 1 punto" y el contador sube.
- **10–14 s:** la tarjeta "Sumaste 8 de 11" y el desafío de goleadores. El gol en contra no se muestra.
- **14–18 s:** las dos semis con horario ("Domingo 6/12 · 19:00" y "22:00") y el botón "Armá tu formación".
- **18–20 s:** cierre con el link. Subtítulos en pantalla (mucha gente lo mira sin sonido); música solo en TikTok.

**Cómo grabarlo (propuesta, no hecha):** Playwright en tamaño celular sobre el server local, con `previa.html`
(esa página no depende de los rewrites de Vercel, así que el server local sirve). Los subtítulos se agregan
después al exportar. Antes de grabar, confirmar que no aparezca el nombre del juego ni el gol en contra.

**Cuentas:** X está documentada arriba. Instagram y TikTok no tienen cuenta confirmada en este documento;
confirmar antes de publicar.

### Ayuda e idioma
- Íconos de ayuda por sección (`data-help`, `js/ui-help.js`).
- Traducción: se usa el **traductor del navegador** (`lang="es"` + aviso para visitantes que no
  hablan español). No hay i18n propio, a propósito.

---

## 5. Datos

### Identificadores
| Id | Ejemplo | Dónde se usa |
|---|---|---|
| **slug** | `bocajuniors` | Canónico: URLs, archivos, escudos, columna `club` de Supabase |
| **alias** | `boca` | URLs amigables (`URL_ALIAS` en `js/clubes.js`, `ALIAS` en `scripts/clubes_map.py`) |
| **api_id** | `1493103` | Partido en api-sports (`liga.json`, `copas.json`, fichas) |
| **id de ficha** | `rosariocentral-gimnasialp` | `data/partidos/{local}-{visitante}.json` |
| **fotmob_id** | — | Club en FotMob, solo scripts (`clubes_map.py`) |
| **match_date** | `2026-08-29` | Partido en Supabase = **día local AR del kickoff** |

**Regla de oro**: los partidos se ordenan/eligen por **fecha real** (`status.utcTime`), nunca por
número de fecha (las postergaciones rompen el orden).

### Archivos (`data/`)
| Ruta | Contenido | Lo genera |
|---|---|---|
| `fixtures/liga.json` | Los 240 partidos del Clausura (estado, marcador, kickoff) | `fetch_liga_fixtures.py` / `cierre_rapido.py` |
| `fixtures/copas.json` | Ronda actual de Libertadores, Sudamericana, Copa Argentina (final 2026) y Trofeo de Campeones (clave `trofeo`) | `fetch_copas_fixtures.py` |
| `fixtures/{slug}.json`, `{slug}_{copa}.json` | Fixture por club | `fetch_fixtures.py` (Argentinos es manual) |
| `partidos/index.json` + `partidos/{id}.json` | Ficha de cada partido jugado: goles, formaciones, stats de equipo y por jugador (154 al 18/9) | `cierre_rapido.py`, `fetch_liga_partidos.py`, `cerrar_partido_fotmob.py` |
| `planteles/{slug}.json` | Plantel de cada club (dorsal, nombre, posición) | `fetch_planteles_liga.py` |
| `planteles_overrides.json` | Altas, bajas, dorsales y puestos a mano que sobreviven al refresco | a mano |
| `planteles_puestos.json` | Puesto detallado de FotMob de cada jugador (`{slug: {fid: "RB"}}`), para Armá tu plantel | `fetch_puestos.py` |
| `planteles_puestos_overrides.json` | Puesto detallado a mano (`{slug: {nombre: zona}}`), gana sobre FotMob | a mano |
| `dt_overrides.json` | DT correcto cuando api-sports está atrasado | a mano |
| `puntajes_abiertos.json` | Extensión manual de la ventana de puntajes | a mano |
| `tabla_xg.json` | Tabla xG (hoy no la muestra ninguna página) | `build_tabla_xg.py` |
| `equipos.json` | Los 30 clubes (slug + nombre) | a mano |
| `estadisticas/` | Formato viejo de stats por club (AAAJ y copas) | legacy |
| `mapas/` | Mapas de calor por jugador: coordenadas de cada acción y tiros (los usa Formaciones en `estadisticas.html`) | `fetch_mapas.py` (solo, en cada cierre) |
| `social/` | Estado anti-duplicados de placas automáticas; `preview/` = placas generadas (no se commitea) | scripts `social_*` |

Mundial 2026 (terminado, se conserva): `fixtures/mundial.json`, `estado_mundial.json`, fichas de selecciones.

### Supabase
| Tabla | Campos clave | Notas |
|---|---|---|
| `formaciones` | `club, rival, match_date, jugadores, likes, dislikes, device_id` | Una formación por dispositivo y partido. La web reconoce el conflicto por el índice de duplicados |
| `puntajes` | `club, rival, match_date, puntajes` | `puntajes` = `{id_jugador: 1-10 o null (S/P)}`. No tiene `device_id` |

El rol anónimo puede leer, insertar y actualizar (likes), **no borrar**. Datos de prueba se borran
desde el SQL Editor del dashboard.

---

## 6. Código

### Módulos JS compartidos (`js/`)
| Archivo | Qué hace |
|---|---|
| `clubes.js` | Config de los 30 clubes (`CLUBES_CONFIG`), mapas api-sports→slug, alias de URL, lesionados |
| `kits.js` | Kits de camiseta (kit chips) — fuente única |
| `club-colors.js` | Color de identidad de cada club (sacado del escudo) |
| `ficha-cancha.js` | Dibuja la cancha con las dos formaciones y el bloque de estadísticas (`fcCanchaHTML`, `fcStatsHTML`) |
| `mapa-calor.js` | Dibuja el mapa de calor de un jugador (`mcCanvas`) a partir de `data/mapas` |
| `match-live.js` | Arma la ficha en vivo desde api-sports (+ fallback FotMob) con el mismo formato que `data/partidos` |
| `standings-fix.js` | Completa la tabla con los partidos que api-sports todavía no contó |
| `partido-card.js` | Widget viejo de partido en vivo — **sin uso** (ninguna página lo carga) |
| `ui-help.js` | Tooltips de ayuda y aviso de traducción |
| `config.js` | URL y key pública (anon) de Supabase |
| `js/cuenta.js`, `js/pagina-cuenta.js` | Ingreso con Google, perfil y sesión. Los anteriores `auth.js` y `auth-ui.js` siguen sin uso. |

### Scripts (`scripts/`)
| Grupo | Scripts |
|---|---|
| **Cierre de partidos** | `cierre_rapido.py` (el principal), `fetch_liga_partidos.py`, `cerrar_partido_fotmob.py` (si api-sports está caído), `build_tabla_xg.py` |
| **Fixtures** | `fetch_liga_fixtures.py`, `fetch_copas_fixtures.py`, `fetch_fixtures.py`, `fetch_proximos_partidos.py`, `fetch_escudos_copa.py` |
| **FotMob / stats** | `scrape_fotmob_mundial.py` (motor del enrich), `backfill_formaciones.py`, `fetch_mapas.py`, `backfill_duelos.py` (one-shot: duelos disputados por tipo en fichas viejas), `fetch_match_stats.py` + `scrape_fotmob_partidos.py` (formato viejo) |
| **Planteles** | `fetch_planteles_liga.py`, `backfill_plantel_nums.py`, `fetch_puestos.py` (puesto detallado para Armá tu plantel), `scraper_planteles.py` (legacy) |
| **Placas** | `social_fecha.py`, `social_club.py`, `social_xi_cruce.py`, `social_resultado.py`, `social_lineups.py`, `social_comparativa.py` |
| **Datos / utilidades** | `check_datos.py` (red de seguridad), `exportar_datos.py`, `clubes_map.py`, `apikey.py`, `extract_club_colors.py` |
| **Mundial / one-shots** | `fetch_mundial_*.py`, `scraper_mundial.py`, `scraper_dt_mundial.py`, `excel_to_json.py`, `migrar_votos_formaaajcion.py` (**no volver a correr con `--execute`**) |

---

## 7. Procesos

### 7.1 Publicar
**Publicar = que el cambio llegue a `master`.** Vercel lo pone en producción solo.

| Tipo de cambio | Cómo |
|---|---|
| **Datos** (cierre de partido, fixtures, planteles) | Desde la compu: `python scripts/check_datos.py` → commit `data: …` → `git push origin master` |
| **Código o docs** (chicos o medianos) | Desde la compu: probar en local → commit → `git push origin master` |
| **Cambios muy grandes** o que necesitan una aprobación más contundente | Rama → PR → mirar el preview de Vercel → OK de Fede → squash-merge |
| **Desde una sesión en la nube** | La nube solo puede pushear a su rama `claude/…`: todo va por PR + squash-merge (en los cambios chicos se mergea enseguida) |

- `check_datos.py` es **obligatorio** antes de commitear datos: falla si un fixture pierde
  partidos, si `liga.json` "des-termina" un resultado, si se borra una ficha o si un JSON quedó roto.
- Empezar siempre con `git pull --rebase origin master`. Nunca `--force` a `master`.
- Volver atrás: `git revert <sha>` + push, o *Instant Rollback* desde el panel de Vercel.
- Verificar en producción con `curl` (el dato nuevo aparece en 20-60 s).

### 7.2 Ciclo de una fecha
| Momento | Qué se hace | Cómo |
|---|---|---|
| **Días antes** | Refrescar fixtures (postergaciones, horarios) | `/actualizar-fecha` (parte B) |
| **Día del partido** | Placa "partidos de hoy" | `/placas` → `social_fecha.py` |
| **~30 min antes** | Placa de formaciones confirmadas (los 22 en una cancha) | `/placas` → `social_xi_cruce.py` (si api-sports no las tiene, desde capturas de los clubes) |
| **En juego** | Nada: el vivo es automático (proxy + FotMob de respaldo) | — |
| **Al final** | **Cerrar el partido**: FT en `liga.json`, ficha en `data/partidos`, mapas de calor en `data/mapas`, tabla xG, link `/puntuar/…` | "cerrá X" → `/actualizar-fecha` (parte A) + publicar |
| **Al final** | Placa "final del partido" | `/placas` → `social_resultado.py --test-partido {id}` |
| **48 h después** | Los puntajes se cierran solos | — |
| **Cada 1-3 fechas** | Planteles (altas, bajas, dorsales) | `/actualizar-planteles` |

Detalles del cierre:
- `cierre_rapido.py --check` dice si hay candidatos (partidos que arrancaron hace 100-210 min).
- Pasadas 3,5 h del kickoff: `fetch_liga_partidos.py --torneo clausura --date YYYY-MM-DD` + `fetch_liga_fixtures.py`.
- api-sports caído: `cerrar_partido_fotmob.py --api-id <id>`.
- Copas: las toma el mismo `cierre_rapido`; después `fetch_copas_fixtures.py`.

### 7.3 Cambios de código
Regla desde el 18/9/2026: **directo a `master`**, salvo cambios muy grandes o que necesiten una
aprobación más contundente.

**Cambio chico o mediano** (lo normal):
1. Cambiar, chequear sintaxis (`node --check` de los `<script>`) y probar en el navegador de la app
   con el server local.
2. Commit + `git push origin master` → verificar producción por `curl` o en el navegador.
3. Si algo salió mal: `git revert <sha>` + push.

**Cambio muy grande:**
1. Worktree nuevo (`.claude/worktrees/<nombre>`) con una rama desde `origin/master`.
2. Cambiar y probar como arriba (config temporal en `.claude/launch.json` para servir el worktree).
3. Commit, push de la rama, PR con descripción y qué mirar en el preview.
4. Fede mira el preview (pide login de Vercel) y da el OK → squash-merge → verificar producción.
5. Borrar la rama. (OneDrive a veces no deja borrar la carpeta del worktree: se borra a mano.)

### 7.4 Correcciones manuales frecuentes
| Problema | Solución |
|---|---|
| Nombre mal escrito por FotMob ("Silveor") | Corregir a mano en las fichas afectadas (un reproceso con `--force` lo reintroduce) |
| DT viejo en api-sports | `data/dt_overrides.json` |
| Alta/baja/dorsal/puesto de un jugador | `data/planteles/{slug}.json` **y** `data/planteles_overrides.json` (`posiciones`: un volante que FotMob pone de delantero, como Andrada en River) |
| Puesto detallado mal en Armá tu plantel (lateral que sale de volante) | `data/planteles_puestos_overrides.json` (`{slug: {nombre: zona}}`) |
| Lesionado / suspendido | `injured: ['dorsal']` en `js/clubes.js` |
| Reabrir puntajes fuera de la ventana | `data/puntajes_abiertos.json` (borrar la entrada cuando vence) |
| `liga.json` sin el FT (lag de api-sports) | Lo repara solo `reparar_estados()` con la ficha del partido |
| Stats de equipo congeladas por api-sports | El pipeline las reemplaza con las de FotMob si detecta el snapshot |

---

## 8. Skills de Claude

Viven en `.claude/skills/` del repo y se invocan con `/nombre` o pidiéndolo en palabras.

| Skill | Cuándo | Qué hace |
|---|---|---|
| **`/actualizar-fecha`** | "cerrá X", "terminó el partido", "publicá", "refrescá el fixture" | Cierre de partidos, refresco de fixtures, `check_datos`, commit y push a `master`, verificación. Incluye la variante para la nube |
| **`/placas`** | "haceme la placa", "la previa", "las formaciones", capturas de los 11 | Placas de previa, formaciones confirmadas y final del partido en `data/social/preview/` (no publica nada) |
| **`/actualizar-planteles`** | "actualizá los planteles", altas/bajas | Planteles de los 30 clubes desde FotMob + dorsales desde api-sports, respetando los overrides |
| **`/exportar-datos`** | "exportá los datos", "pasame los CSV" | CSV de partidos, equipos y jugadores + README del esquema |

---

## 9. Entornos de trabajo

### Compu de Fede (Windows)
- Repo: `C:\Users\feder\OneDrive\Escritorio\TribunApp` (`master` alineado con GitHub). **Está dentro de
  OneDrive**, que lo sincroniza por su cuenta y choca con git (archivos tomados, copias duplicadas con el
  nombre de la compu): conviene moverlo, ver §14. Al moverlo, actualizar esta línea.
- Key de api-sports: `scripts/.apikey` (en `.gitignore`, nunca se commitea).
- `gh` (GitHub CLI) logueado como `federiva1`.
- Preview local: config `sitio` de `.claude/launch.json` (puerto 3031). El proxy `/api/apisports`
  y las URLs amigables **no** existen en local (probar con `club.html?c=…` o en un preview de Vercel).
- Carpeta vieja `Escritorio\tribunapp-deploy\tribunappdeploy`: fue producción durante la suspensión
  de GitHub. **Respaldo congelado: no publicar más desde ahí.**

### Sesiones en la nube (claude.ai/code, app del celular)
Configuración del entorno (ícono de nube → engranaje):
- **Red**: *Custom* + "include default list", con `v3.football.api-sports.io`, `www.fotmob.com`,
  `www.tribunapp.com.ar`. Con la red por defecto los scripts no llegan a esas APIs.
- **Key**: recomendada como *API credential* (header `x-apisports-key`, sin prefijo, sitio
  `v3.football.api-sports.io`) + variable `API_SPORTS_VIA_PROXY=1`: la key nunca entra a la sesión.
  Alternativa: variable `API_SPORTS_KEY`.
- Publicar desde la nube = PR + squash-merge (no puede pushear a `master`).

### Varias IAs y la compu: GitHub como punto de encuentro (desde el 2026-12-13)
Fede trabaja con **Claude en la nube**, **ChatGPT** y **su compu**. No comparten carpeta: los tres se
sincronizan solo por GitHub (`master`), que es también lo que sale en la web.
- **Regla única**: antes de empezar, traer lo último de `master`; al terminar, que el cambio llegue a
  `master`. Lo que queda solo en un lugar (o en un PR sin mergear) no lo ven los otros dos.
- **ChatGPT** lee sus reglas de `AGENTS.md` (las mismas de este documento y de `CLAUDE.md`, resumidas).
  Tiene que estar conectado al repo `federiva1/TribunApp`; sus cambios llegan como PR y hay que mergearlos.
- **En la compu**: "Pull" antes de tocar algo y "Commit" + "Push" al terminar (con Claude Code lo
  hace él; con botones, GitHub Desktop).
- No trabajar el mismo archivo en dos lugares a la vez sin subir el primero. Si igual hay un conflicto,
  se integra (no se pisa) y, si no está claro qué vale, decide Fede.
- Para que Claude en la nube vea la carpeta de la compu (lo que todavía no se subió) existe Remote Control
  en la app de escritorio (Configuración → Claude Code → Remote Control); el 2026-12-13 no ofrecía
  ninguna carpeta. Con la regla de subir todo a `master`, no hace falta.

### Vercel
- Producción: `www.tribunapp.com.ar` (cada commit de `master`).
- Previews: una URL por deploy y una fija por rama: `tribunapp-git-{rama}-formaaajcions-projects.vercel.app`.

---

## 10. Ramas

| Rama | Para qué | Estado |
|---|---|---|
| `master` | Producción | Fuente de verdad |
| `pizarra` | **Pizarra táctica** (`pizarra.html`: dibujar jugadas, animar por fotogramas, grabar video con micrófono y subtítulos) + botón en el header | En pruebas, no está en producción. Se actualiza mergeándole `master` |
| `login` | **Futbolero** (juego "¿te acordás del 11?" con campañas históricas, medallas y cuenta de usuario) + guardar Armá tu plantel en la cuenta | En pruebas, no está en producción (Armá tu plantel sí, sin cuenta, desde el 11/12) |
| `claude/previa-semis` | **Previa de las semis** (`/previa`): el juego de `login` acotado a 4 partidos | Mergeada a `master` el 2026-12-05 (PR #400, squash); queda como histórico |
| `claude/previa-final` | **Previa de la final** (`/previa`): cinco River–Central, campaña de River o de Central | Mergeada a `master` (PR #411); queda como histórico |
| `claude/previa-trofeo` | **Previa del Trofeo de Campeones** (`/previa`): cinco River–Belgrano | En prueba: PR a `master` abierto, sin mergear hasta el OK de Fede (2026-12-14) |
| `video` | **Demo para un video promocional**: Rosario Central-Gimnasia simulado en vivo + puntajes abiertos (el envío no se guarda) | **Nunca mergear.** Borrar cuando esté el video |
| `respaldo/local-2026-09-18` | Solo local: lo que la compu tenía sin commitear antes de alinearse con GitHub | No se pushea |
| Otras viejas (`claude/…`, `feature/…`, `stats`, `test`) | Ya contenidas en `master` salvo 2 con un commit suelto | Pendiente de limpieza |

---

## 11. Seguridad y reglas de trabajo

- **La key de api-sports nunca va a un commit** ni a la web: `scripts/.apikey` (gitignored), variable
  de entorno de Vercel para el proxy, *API credential* en la nube. El repo es **público**.
- **`.vercelignore`** mantiene fuera de la web los archivos internos (verificado: dan 404).
- El proxy `api/apisports.js` acepta las consultas de fixture, detalle y posiciones usadas por el sitio. Al cambiar de temporada revisar también las validaciones de año en ambos proxies.
- **Confirmaciones**: lo que Fede pide (datos, cambios de código chicos o medianos) se publica
  directo sin volver a preguntar. Con su OK explícito: cambios muy grandes (por PR), tocar
  Actions o la config de Vercel, borrar ramas o datos.
- **GitHub Actions apagado** y los 5 crons comentados (ver §12). No reactivarlos como estaban.
- **No abrir otra cuenta de GitHub** (sería evadir una sanción).

---

## 12. Historia y decisiones

| Cuándo | Qué pasó |
|---|---|
| Antes | **Formaaajcion**, app de Argentinos Juniors (formación + puntajes): la base de código |
| **15/4/2026** | **Lanzamiento de TribunApp**: los 30 clubes con un único `club.html?c=slug` y una sola base Supabase |
| Abr-May 2026 | Estadísticas por partido (FotMob) y votos migrados de Formaaajcion |
| Abr-Jul 2026 | Login con Supabase Auth / Google: se ocultó el 10/6 y se sacó del club el 25/7 → la app queda **solo invitado** |
| Jun-Jul 2026 | **Módulo Mundial 2026** (fixture, bracket, puntajes por selección). Varias páginas quedaron reutilizadas para la liga |
| Jul 2026 | Ficha en vivo (`match-live.js`), kits por club, colores del escudo, fixture con estadísticas |
| Ago 2026 | Clausura: cierre rápido de partidos, placas automáticas, fallback FotMob en vivo, tabla xG, URLs amigables, pizarra táctica (rama aparte) |
| **31/8 – 18/9** | **Cuenta de GitHub suspendida** (un sistema automático de detección de abuso; la hipótesis es el volumen de los crons: ~600 corridas/día de scraping + auto-commit). Se trabajó desde una carpeta local publicando con Vercel CLI |
| Esa etapa | Landing `/armar` y `/puntuar`, pestañas del fixture, "+ Crear", equipos de la gente, agrupado por partido real en Est. TribunApp, colores de copa, reapertura manual de puntajes |
| **18/9** | Cuenta recuperada. PR #137 vuelca producción al repo; **Actions queda apagado**, crons comentados. Desde ahí se publica con push a `master` |
| 18/9 | PR #138 (`check_datos` en Windows, key de api-sports para la nube, `.vercelignore` de `scripts/` y `.github/`); PR #139 (ficha de un partido dentro de las estadísticas del club); rama `video` |
| **5/12** | **Previa de las semis** (`/previa`, PR #400): el juego de los once de la rama `login` acotado a la última victoria de cada semifinalista en la cancha de su semi, con la invitación a armar el equipo para el domingo. Es la primera parte del juego que sale en producción (merge del PR #400 el mismo 5/12), sin nombre todavía |
| **5/12 (cont.)** | **Inicio con las semis**: arriba del home las dos semis en horizontal con "Armá tu formación" y debajo el banner "¿Te acordás del 11?" que lleva a `/previa`. Se decidió dejar el cuadro de playoffs donde estaba (abajo de las zonas) en vez de invertirlo; queda como alternativa si Fede lo pide. Los dos bloques se ocultan solos cuando las semis terminan. La promo para X, Instagram y TikTok quedó preparada (sección 4) sin publicar |
| **8/12** | **Previa de la final** (`/previa`): cinco River–Central (2007, 2009, final de la Copa Argentina 2016, 2022 y la semi de la Copa de la Liga 2023) con la ropa de cada partido; campaña de River o de Central (cada una con el 11 de su club), con "Jugar todo" o de a uno. El banner del inicio pasa a anunciar la final. En el partido: con el rival a la vista, las dos canchas a todo el ancho y la barra debajo; los nombres largos ya no se cortan. En la campaña abierta, "Jugar todo" como opción principal y los partidos de a uno en un carrusel |
| **11/12** | **Armá tu plantel** pasa a producción para los 30 clubes, sin cuenta (el guardado en la cuenta queda en la rama `login`). En el menú del club va segundo, donde estaba "Poné tu puntaje", y al final en River y Central mientras juegan la final; se acomoda solo. El mismo día, a pedido de Fede, el tile de puntajes sale del menú de los clubes que ya no juegan (vuelve solo con el torneo siguiente) |
| **12/12** | El día de la final, a pedido de Fede, salen del inicio el banner de la previa y la tarjeta de la final con "Armá tu formación" (la página `/previa` sigue en pie por link directo) |
| **13/12** | Fede trabaja también con ChatGPT: los tres lugares (Claude en la nube, ChatGPT y la compu) se sincronizan solo por GitHub `master`, y se suma `AGENTS.md` con las reglas para otros agentes. Queda pendiente sacar el repo de la compu de OneDrive |
| **14/12** | **Previa del Trofeo de Campeones** (`/previa`, River vs Belgrano del 19/12): cinco River–Belgrano (Promoción 2011, Torneo Final 2013, 2018, cuartos de la Copa de la Liga 2023 y la final del Apertura 2026) con la ropa de cada partido; mismo formato que la de la final. Va por PR para que Fede la revise en el preview |

**Decisiones de diseño que conviene no revertir sin pensarlo:**
- **Ingreso opcional**. Los invitados se identifican por dispositivo. Las cuentas conservan sus
  planteles entre dispositivos. Los historiales del invitado y de la cuenta son independientes.
- **Traductor del navegador** en vez de i18n propio: mantener cientos de textos en varios idiomas no
  pagaba. Si se pide traducción "de marca", se encara página por página.
- **FotMob para estadísticas, api-sports para estados y en vivo**: FotMob trae stats individuales mucho
  más ricas; api-sports marca el FT al instante por id.
- **Datos estáticos en el repo** (no en una base): el sitio sirve JSON versionado, cada cambio queda en
  git y se puede revertir. La base solo guarda lo que genera la gente.
- **Operación manual con skills** en lugar de crons: después de la suspensión, cualquier automatización
  nueva tiene que ser de baja frecuencia y decidida por Fede.

---

## 13. Problemas conocidos y cómo reconocerlos

| Síntoma | Causa | Qué hacer |
|---|---|---|
| "Error de conexión" / `Failed to fetch` / 503 al votar | **Supabase pausado** (plan free, ~7 días sin tráfico). No es un problema de permisos | Dashboard de Supabase → *Resume project* (1-3 min) |
| Partido terminado que sigue "en juego" o sin FT en `liga.json` | Los endpoints agregados de api-sports tardan en marcar el FT | `reparar_estados()` lo corrige con la ficha; si no, `fetch_liga_partidos --date` |
| Formaciones "aún no confirmadas" en pleno partido | api-sports sin lineups | El fallback FotMob las completa solo |
| Ficha sin stats individuales | FotMob todavía no publicó `playerStats` | Se auto-repara reprocesando más tarde (`fetch_liga_partidos.py`) |
| Placa sin escudo en iPhone en `/club/copa` | html2canvas en Safari pierde el `<base>` | Toda imagen de placa pasa por `_shAbs()` |
| El vivo no refresca en una pestaña de fondo | La página pausa el poll con la pestaña oculta (a propósito) | Traer la pestaña al frente |
| Preview de Vercel da 302 | Deployment Protection (login) | Abrirlo con la sesión de Vercel |
| `check_datos.py` u otro script falla con `UnicodeEncodeError` en Windows | Consola en cp1252 | Ya corregido en `check_datos`; en otros, `PYTHONIOENCODING=utf-8` |
| No se puede borrar la carpeta de un worktree | OneDrive la tiene tomada | Borrarla a mano más tarde |
| Con una cuenta iniciada no se puede votar ("No se pudo verificar tu sesión…") o Armá tu plantel queda en "plantel temporal" | No cargó la librería de cuentas (`js/vendor/supabase-2.45.4.js`) o Supabase está pausado. Los invitados sin sesión votan igual | Recargar; si sigue, ver si Supabase está pausado (primera fila) |
| git dice que no puede escribir un archivo (`index.lock`, "Permission denied") o aparecen copias tipo `archivo-NOMBREPC.json` | El repo está dentro de OneDrive, que lo sincroniza al mismo tiempo que git | Reintentar; la solución de fondo es mover el repo fuera de OneDrive (§14) |

---

## 14. Pendientes

- **Sacar el repo de la compu de OneDrive** (pedido del 2026-12-13): subir todo a GitHub, clonarlo en una
  carpeta fuera de OneDrive (por ejemplo `C:\Users\feder\TribunApp`), copiar a mano lo que no está en
  GitHub (`scripts\.apikey`, y `.claude\settings.local.json` si existe), trabajar desde ahí y renombrar la
  vieja (`TribunApp-viejo-no-usar`) hasta comprobar que no falta nada. Después, actualizar §9.
- **Supabase**: evitar la auto-pausa (keep-alive liviano o plan Pro).
- **Automatización**: si se quiere volver a automatizar cierres o placas, con intervalos largos y fuera
  de GitHub Actions (por ejemplo rutinas de Claude en la nube). Decisión de Fede.
- **Probar el modo "API credential"** de la key en la primera sesión en la nube.
- **Promedios 2027**: recalcular `PROMEDIO_HIST` en `tablas.html`.
- **Escudos de rivales extranjeros** en el marcador de la ficha del partido (tomarlos de `copas.json`).
- **Nombres de FotMob mal escritos**: evaluar un `data/nombres_overrides.json` para que sobrevivan a reprocesos.
- **Limpieza**: ramas viejas del remoto, carpetas de worktrees en `.claude/worktrees/`, rama `video`
  cuando esté el video.
- **Pizarra táctica**: definir si pasa a producción.
- **`FLUJO.md`**: reescribirlo o archivarlo (hoy es histórico).
- **Previa**: `/previa` pasa a ser la del Trofeo de Campeones River–Belgrano (19/12; antes, la de la final
  River–Central). Falta definir qué se hace con la página `/previa` después del Trofeo. Mide jugadas con eventos de Google Analytics desde el 2026-12-06 (sección 4,
  "Previa"); si se quieren ver por partido en los informes, registrar los parámetros como dimensiones
  personalizadas en GA (lo hace Fede: ninguna sesión tiene acceso a GA).
- **Promo de la previa**: grabar el video (15–20 s, ver sección 4), confirmar las cuentas de Instagram y
  TikTok, y publicar con el OK de Fede (el link `/previa` ya funciona en producción).
- **Revisión del 14/12/2026**: resuelta (ver las secciones del final). `db/limpieza_post_002.sql` se aplicó el 15/12. Queda el respaldo `resguardo_antes_002`: **Fede decidió conservarlo hasta el 21/12/2026**. Desde ese día se puede borrar, pero antes de ejecutar el borrado hay que confirmarlo con él. Mientras exista, si alguien pide la baja de su cuenta, hay que borrar también su fila en la copia de `perfiles`.
- **Nombre del juego de los once**: Fede lo deja para más adelante (en la previa no figura "Futbolero").

---

## 15. Glosario

| Término | Significado |
|---|---|
| **Ficha** | Archivo `data/partidos/{id}.json` de un partido (o su vista en la web) |
| **Cerrar un partido** | Marcar el FT, generar la ficha, recalcular la tabla xG y publicar: abre los puntajes |
| **Placa** | Imagen para compartir (formación, puntajes, previa, final) |
| **Kit chip** | Circulito con el diseño de la camiseta del club y el dorsal |
| **Gate** | Regla que abre/cierra formación o puntajes |
| **S/P** | Sin puntaje (suplente que casi no jugó); no cuenta para promedios |
| **Tabla xG / tabla moral** | Tabla donde cada partido se define por el xG de cada equipo |
| **Preview** | Deploy de Vercel de una rama que no es `master` (pide login) |
| **Worktree** | Copia de trabajo aparte del repo para una rama, en `.claude/worktrees/` |
| **FT** | *Full time*: partido terminado |


## Seguridad de la web · 13/12/2026

- Supabase usa la web oficial como Site URL. El feed marca como propia una formación por el recibo del envío en ese navegador. Los votos históricos sin recibo se siguen contando pero no llevan marca personal.
- Las vistas previas no envían votos ni likes a producción. Los proxies de Vercel limitan ráfagas por instancia. Verificar el firewall por separado.
- Probar con `node scripts/check_seguridad.mjs`. Para SQL, ejecutar `node scripts/check_permisos.mjs` en una copia temporal con `@electric-sql/pglite` instalado. Solo usa datos inventados.
- El 13/12/2026 se aplicó `db/001_votos.sql` en Supabase de producción con respaldo previo de permisos, políticas y función de likes. Reemplaza el SQL histórico de likes. No volver a aplicar en esa base. El ensayo como invitado se revirtió completo y se verificaron los permisos y las consultas públicas tras el cambio. Se conservaron 293 formaciones, 106 puntajes y 33 likes. El login sigue pendiente. Para volver al frontend anterior hay que restaurar primero los permisos previos.
- La validación SQL limita el día, formato y tamaño. El horario exacto de cierre y la pertenencia al plantel se siguen resolviendo con el fixture de la web. Para imponerlos en la base hace falta sincronizar allí el calendario y los jugadores elegibles.

## Correcciones del 13/12/2026

- La tabla anual suma solo las zonas A y B de Apertura y Clausura, aunque el proveedor incluya otra tabla anual. Promedios toma ese total una sola vez. La portada y Tablas usan la misma selección de zonas.
- Goleadores y asistidores se calculan con las fichas del Clausura 2026, sin copas. El cierre de liga regenera `data/lideres_liga.json`. Si se edita una ficha a mano, correr `python scripts/build_lideres.py` y agregar el resumen al commit. `python scripts/check_datos.py` detecta un resumen viejo. Al cambiar de torneo actualizar la constante de `scripts/build_lideres.py`.
- La ventana normal de puntajes es de 48 horas desde el inicio del partido. Los likes se muestran tras recibir la confirmación del servidor. Probar con `node scripts/check_web.mjs` y `node scripts/check_seguridad.mjs`.
- En partidos con alargue se consultan los minutos por jugador y, como respaldo, los cambios sobre 120 minutos. Se corrigieron seis fichas del Clausura y se incorporó el ingreso de Tomás Nosei en cuartos. Los penales directos tras 90 minutos no alargan el tiempo de juego.

## Cuentas opcionales con Google · 14/12/2026

El PR #440 integra las cuentas en la web actual. La rama histórica `login` sigue separada. Supabase tiene 001 y 002 aplicadas. La 003 queda pendiente para una etapa posterior.

- `js/cuenta.js` y `cuenta.html` usan Google a través de Supabase con PKCE y retorno dedicado en `auth-retorno.html`. El ID de usuario de Supabase identifica la cuenta y se conserva entre sesiones. El alias lo elige el hincha y el perfil solo se muestra con consentimiento explícito, también para cuentas antiguas.
- Los recibos y los borradores se separan por cuenta. El voto de invitado lleva identificador de dispositivo. El voto con cuenta lleva el ID del usuario y omite el identificador del dispositivo. Si falla la autenticación se interrumpe el envío. Los planteles privados usan una versión para detectar ediciones concurrentes.
- En el preview normal las cuentas y el envío de votos están deshabilitados. La copia de pruebas se genera con `scripts/preparar_pruebas.py`. Puede usar Supabase en Docker sin ocupar otro proyecto en la nube. La conexión local solo se admite con la web de prueba en `http://127.0.0.1:3031`. Ver [guía de pruebas](scripts/PRUEBAS_CUENTAS.md).
- `db/002_cuentas.sql` protege perfiles, planteles y actividad. Admite puntajes del sitio actual y del nuevo durante el cambio. La fase 003 exige el formato nuevo y un calendario generado. Activarla únicamente cuando los clientes ya manden el identificador correspondiente y se haya probado la actualización del calendario antes y después de cada partido. Una ficha ausente o desactualizada puede impedir votar.
- Para actualizar fechas, planteles o prórrogas sin cambiar reglas, generar el SQL con `scripts/calendario_votos.py --solo-calendario`. La vuelta atrás con `db/003_volver_a_compatibilidad.sql` recupera ambos formatos antes de restaurar la web anterior y conserva los votos.
- Se verificó la marca en Google y se probó el ingreso real en un piloto privado. Se retiró el retorno temporal. Solo se permite `https://www.tribunapp.com.ar/auth-retorno.html` en producción.
- Ensayo local del 13/12/2026 con PostgreSQL y PostgREST, dos identidades ficticias y autenticación simulada. Si existe un perfil antiguo sin alias, el primer ingreso lo completa conservando el ID y el club. El formulario diferencia cancelación, alias en uso y error de conexión. En la prueba de la final, la cuenta y el invitado mantuvieron sus notas separadas y los S/P quedaron fuera del promedio. La vuelta atrás y la reactivación conservaron los votos de prueba.
- Al reingresar con Google en el entorno local se conservaron el identificador, el alias y el club. El cierre de sesión se reflejó en dos pestañas.
- La 002 contempla la restricción antigua de cambios en formaciones. Ante una baja administrativa, quita el perfil y conserva los votos sin cuenta, dispositivo ni club de pertenencia. Se ensayó con datos ficticios y reversión completa.
## Portada y privacidad · etapa previa al ingreso con Google
## Privacidad y visibilidad de los perfiles
La portada enlaza a Privacidad y Términos. La baja está en privacidad.html#baja. Los avisos son estáticos y solo llevan el correo de soporte confirmado. No se configura ni se consulta ningún dato personal del titular en Vercel. Ejecutar `node scripts/check_contacto.mjs --publicar` antes de publicar.

Pendiente revisar el aviso previo sobre el responsable del tratamiento. Mantener los datos personales fuera del repositorio.

### Perfiles y planteles

Hay ocho avatares. Al confirmar el perfil se muestran el alias, el avatar y el total de votos. La opción pública agrega club, planteles de solo lectura, formaciones y puntajes anteriores. Para evitar sobrescribir cambios de privacidad desde otra pestaña, se requiere recargar si cambió la versión del perfil.

## Revisión completa del sitio · 14/12/2026

Fede la pidió después del ingreso con Google (#440, hecho con Codex): todas las secciones, la seguridad de la web, el código y Supabase. La hizo Claude desde una sesión en la nube, sobre `master` e943393. Esa sesión no puede usar el Chrome de la compu de Fede, así que el ingreso real con Google no se completó (ver "Qué falta probar").

### Cómo se probó

- Pruebas del repo, todas OK: `check_seguridad.mjs`, `check_cuentas.mjs`, `check_entradas.mjs`, `check_contacto.mjs`, `check_calendario.py` (7 casos) y `check_permisos.mjs` sobre PGlite.
- Supabase de producción **solo lectura**: conteos, permisos, políticas, funciones, disparadores y los avisos de seguridad del panel. No se escribió nada ni se leyeron datos personales.
- La API de Supabase como visitante anónimo (solo lecturas), para ver qué expone.
- Navegador (Chromium sin ventana) en producción: 23 páginas en compu (1366×900) y en celular (iPhone 13), más el ingreso hasta la pantalla de Google. No se mandó ningún voto real.

### Lo que está bien

- **Ingreso con Google**: usa PKCE (`code_challenge_method=s256`), `prompt=select_account` y el retorno exacto `https://www.tribunapp.com.ar/auth-retorno.html`. Un código inventado vuelve a `/cuenta.html?ingreso=error`. En los previews no se puede ingresar ni votar.
- **Datos privados**: un visitante anónimo solo lee las columnas públicas de los votos. `device_id`, `user_id` y `equipo_hincha` dan error de permiso (42501), igual que `perfiles`, `planteles_usuario` y `mi_actividad`. Cada perfil y cada plantel los ve solo su dueño.
- **Votos**: 293 formaciones, 113 puntajes y 33 likes, los mismos que guarda el respaldo `resguardo_antes_002`. La migración no perdió nada.
- **Controles en la base**: la formación tiene que tener 11 jugadores con formato y tamaño válidos y un partido que no haya pasado. Los puntajes van de 1 a 10 o S/P y solo de los últimos días.
- **La web**: todas las páginas responden, sin errores de JavaScript propios y sin desborde horizontal en compu ni en celular. Los archivos internos dan 404 (`/db/…`, `/scripts/…`, `/CLAUDE.md`, `/AGENTS.md`, `/PROYECTO.md`, `/package.json`) y `tribunapp.com.ar` redirige a www. Están activas las cabeceras de seguridad (HSTS, CSP con `frame-ancestors 'none'`, `X-Frame-Options: DENY`, `nosniff`), y supabase-js se carga con control de integridad (SRI).
- Lo que escriben los hinchas (alias, jugadores inventados) se muestra escapado.

### Hallazgos, de más a menos importante

> Estado al 15/12/2026: resueltos el 1, el 2 y los del 8. El 4 tiene el SQL listo y falta aplicarlo. El 3, el 5, el 6 y el 7 siguen como estaban. Ver "Resultado de la revisión" y "Verificación de Claude", más abajo.


1. **Votar y Armá tu plantel dependen de jsDelivr** (importancia media). `js/cuenta.js` baja supabase-js de `cdn.jsdelivr.net`. Si en 10 s no carga (el CDN caído, una red o un bloqueador que lo corta), `TA_CUENTA.estadoListo` queda en falso:
   - `firmaVoto()` frena el envío **también para los invitados**, con "No se pudo verificar tu sesión…".
   - `plantel.html` reemplaza toda la página por "No se pudo verificar tu plantel".
   
   Antes del #440 el invitado votaba sin esa librería y el plantel era solo local. Se reprodujo en el navegador bloqueando el CDN. Con sesión pasa lo mismo si Supabase está pausado. Arreglo propuesto: servir supabase-js desde el sitio (`js/vendor/`, con el mismo SRI) y, si igual falla, dejar votar como invitado y armar el plantel en el navegador, con un aviso de que la nube no está disponible.
2. **Supabase tiene habilitado el ingreso por email** (media, es configuración). `/auth/v1/settings` muestra `email: true` con las altas abiertas. La web solo ofrece Google, pero cualquiera puede crear cuentas de email y contraseña llamando directo a la API. Hoy hay 4 cuentas de email (una sin perfil) y 1 de Google. El riesgo son altas basura y el abuso de los correos de confirmación. Recomendación: desactivar Email en *Authentication → Providers* y antes revisar de quién son esas cuentas. Si se deja activo, prender la protección de contraseñas filtradas, que el panel marca como apagada.
3. **No hay tope de envíos para los invitados** (baja, ya pasaba antes del #440). El `device_id` es aleatorio: si alguien borra los datos del navegador, puede volver a votar. La base controla formato, tamaño y fecha, pero no la cantidad. Si alguna vez hace falta, se puede poner un límite por IP (función en Vercel o Supabase) o un captcha liviano. Lo decide Fede.
4. **Restos en la base** (baja, ninguno expone datos hoy):
   - La vista `votos_cruzados` tiene todos los permisos para `anon` y `authenticated`, que son los que Supabase pone por defecto. Leerla da 42501; igual conviene revocarlos.
   - Quedan políticas viejas que repiten a las nuevas (`formaciones_delete_own`, `puntajes_delete_own`, varias `perfiles_*`, "insert propio"/"select propio") y el disparador viejo `trg_validate_puntajes`. No tienen efecto porque no hay permiso de borrar ni de editar, pero confunden al revisar.
   - El respaldo `resguardo_antes_002` (6 tablas, sin acceso desde la API) incluye una copia de `perfiles`. Mientras exista, una baja de cuenta no borra esa copia. Hay que definir cuándo se elimina.
5. **La CSP permite scripts dentro del HTML** (`'unsafe-inline'`, baja). Hoy hace falta, porque cada página trae su código adentro. Con la sesión guardada en el navegador, un dato de usuario sin escapar podría robar el acceso, así que hay que mantener la regla: escapar todo y nunca usar `innerHTML` con texto de los hinchas.
6. **La 003 no está aplicada** (aviso). Si se activa, cada partido necesita su calendario cargado en la base antes de que empiece, o nadie puede votar. Antes de activarla hay que sumar ese paso a `/actualizar-fecha`.
7. **Los proxies dejan pasar pedidos sin origen** (`curl` y similares; baja). Los frenan el límite por instancia y la caché del CDN. Si alguien gastara la cuota de api-sports, el paso siguiente es una regla de límite en el firewall de Vercel, que es configuración de Vercel.
8. Detalles menores:
   - En `/puntuar/…` y `/armar/…` el navegador pide primero `/puntuar/js/config.js`, `…/clubes.js`, `…/cuenta.js` y otros, y recibe 404. Lee las rutas antes de que el script ponga `<base href="/">`. La página anda igual, pero son 7 pedidos de más por visita. Se arregla con rutas absolutas (`/js/…`).
   - `equipo.html` pide `data/estado_mundial.json`, que ya no existe: un 404 en cada visita.
   - html2canvas viene de `cdnjs`: si no carga, no se pueden descargar las placas.
   - Con los puntajes cerrados antes de tiempo (la final, `PUNTAJES_CERRADOS`) o con la ventana vencida, `?s=puntajes` dice "Los puntajes se abren cuando termina el partido". Debería decir que ya cerraron.

### Qué falta probar (lo hace Fede con su cuenta)

1. Ingresar con Google desde la portada (botón Ingresar), elegir alias, club y avatar, y confirmar.
2. En Armá tu plantel, guardar un plantel y abrirlo en otro navegador o en el celular con la misma cuenta.
3. Cerrar sesión y ver que la página vuelve a modo invitado.
4. Con el próximo partido abierto, votar una vez con la cuenta y otra como invitado en otro navegador, y ver que cuentan las dos.

### Qué necesita el OK de Fede

- Desactivar el ingreso por email en Supabase (y, si queda, la protección de contraseñas filtradas).
- Revocar los permisos de `votos_cruzados`, limpiar las políticas y el disparador viejos y decidir cuándo se borra `resguardo_antes_002`. Va todo en un SQL revisado y ensayado antes con `check_permisos.mjs`.
- Servir supabase-js desde el sitio y desacoplar de esa librería el voto de invitado y el plantel local.
- Los arreglos menores: los 404 de `/puntuar` y `/armar`, `estado_mundial.json`, html2canvas local y el texto de puntajes cerrados.

## Resultado de la revisión del 14/12/2026

Estado posterior al informe de Claude sobre e943393. El ingreso con Google, el cierre de sesión y la recuperación del perfil privado y del plantel con su once se comprobaron en producción. No se emitieron votos de prueba en producción.

- La web sirve las bibliotecas de cuentas y descarga de imágenes desde TribunApp. Si falla la de cuentas, los invitados sin sesión pueden seguir votando y armar su plantel en el dispositivo. En caso de duda sobre la identidad se impide el voto y se ofrece un plantel temporal sin guardar.
- Se corrigieron los siete pedidos de scripts en /puntuar/ y /armar/, la consulta al estado del Mundial en equipo.html y el aviso al abrir puntajes ya cerrados.
- Se desactivó el proveedor Email en Supabase con autorización, sin borrar cuentas ni cambiar Google.
- Limpieza pendiente de autorización de escritura. db/limpieza_post_002.sql se ensayó en memoria, con reversión y segunda ejecución. Revoca permisos de la vista votos_cruzados y quita reglas permisivas redundantes. El control de 001 cubre los puntajes nuevos. La regla anterior sigue protegiendo las ediciones.
- No se tocó resguardo_antes_002. Decidir aparte su retiro después de verificar la recuperación de datos y atender cualquier baja también sobre la copia mientras exista. La 003 sigue pendiente. El control de votos por dispositivo no impide repetirlos si se borra el almacenamiento del navegador.

## Verificación de Claude · 15/12/2026

Claude repasó de punta a punta el arreglo de Codex (32f4298, directo a `master`), con el mismo método que la revisión del 14/12.

- **Pruebas del repo**: todas OK (`check_seguridad`, `check_cuentas`, `check_entradas`, `check_contacto`, `check_web`, `check_datos`, `check_calendario` y `check_permisos` con PGlite, que incluye la limpieza). Sintaxis de los scripts de las páginas tocadas, OK.
- **Librerías locales**: `js/vendor/supabase-2.45.4.js` es idéntica a la de npm y las dos copias (también html2canvas) dan la misma huella SRI que pide cada página.
- **Si falla la librería de cuentas** (probado en producción bloqueándola, sin mandar votos):
  - Invitado sin sesión: puede votar como invitado y Armá tu plantel funciona con el aviso "Las cuentas no están disponibles. El plantel se guarda solo en este dispositivo".
  - Con una sesión guardada: no deja votar ("No se pudo verificar tu sesión…") y el plantel se arma como temporal, sin tocar el guardado. Es lo correcto: así un voto de una cuenta nunca se carga como invitado.
  - `cuenta.html` pide recargar y el botón de Google no hace nada.
- **Recorrido**: 25 páginas en compu y celular (50 cargas). Salvo la de una selección del Mundial (ver abajo), ninguna da errores de JavaScript, pedidos fallidos ni desborde. Ya no salen los 404 de `/puntuar/js/…` y `/armar/js/…` ni el de `estado_mundial.json`. La final y los clubes que ya no juegan dicen "La votación de este partido ya cerró".
- **Supabase** (solo lectura): el ingreso por email está apagado y Google sigue activo. La limpieza **todavía no se aplicó** (siguen las políticas viejas y los permisos de `votos_cruzados`), pero sus controles previos coinciden con producción: las políticas de la 002 están, el validador viejo es el esperado y quedan `cuenta_propia` y `plantel_propio` para que cada uno siga viendo lo suyo. Se puede aplicar tal cual. Los votos siguen intactos (293 formaciones, 113 puntajes, 33 likes).
- **Detalles que quedan** (chicos; los tres primeros se corrigieron después en `9591966`, ver la sección siguiente):
  - Durante un partido en juego, `?s=puntajes` dice "Estamos preparando los puntajes de este partido" en vez de "se abren cuando termina".
  - Con cuenta y Supabase pausado, Armá tu plantel sigue mostrando solo "No se pudo verificar tu plantel" (para los invitados ya no pasa).
  - La CSP de `vercel.json` todavía permite `cdnjs.cloudflare.com` y `html2canvas.hertzen.com`, que ya no se usan, y la de `cuenta.html` y `auth-retorno.html` permite `cdn.jsdelivr.net`, que esas páginas ya no necesitan. jsDelivr sigue haciendo falta en el resto del sitio para el Excel (`xlsx`, con SRI). Achicar la de `vercel.json` es configuración de Vercel: con OK.
  - `equipo.html?c={selección}` da "Equipo no encontrado" porque los planteles del Mundial se borraron con el cambio a fútbol argentino (`e4ab432`). No lo enlaza ninguna página de hoy.

## Seguimiento de la verificación de Claude · 15/12/2026

- Supabase de producción. Fede aprobó la limpieza posterior a la 002. Se ensayó con reversión, se comprobó la restauración y se aplicó con controles dentro de la transacción. Las reglas de las cuatro tablas pasaron de 30 a 16 y los permisos de la vista votos_cruzados para los clientes de 14 a 0. Los conteos permanecieron iguales con 293 formaciones, 113 puntajes, 33 likes, 4 perfiles y 1 plantel. Se conservan las seis tablas de resguardo_antes_002. Su eliminación es una decisión pendiente. La 003 sigue sin activarse.
- Con un partido en juego y la votación cerrada se informa que los puntajes se abren cuando termine. En la liga se muestra el cruce actual en lugar del marcador anterior.
- Si una cuenta no puede recuperar su plantel, el hincha puede armar y descargar uno temporal. No se guardan esos cambios ni se reemplaza lo que ya tenía.
- Se acotaron los permisos para cargar scripts externos en la web y en las páginas de acceso. Se mantiene el servicio de exportación a Excel.

## Segunda verificación de Claude · 15/12/2026

Claude volvió a revisar la web completa sobre `master` `9591966` (el arreglo de Codex con los tres detalles chicos y la limpieza de la base aplicada).

- **Pruebas del repo**: todas OK (`check_seguridad`, `check_cuentas` con los casos nuevos de cuenta sin servicio, `check_entradas`, `check_web` con los avisos en juego y la CSP, `check_contacto`, `check_datos`, `check_calendario` y `check_permisos` con PGlite). Sintaxis de los scripts de 12 páginas y de `js/cuenta.js`, `js/pagina-cuenta.js`, `js/votos-locales.js` y `js/entradas.js`, OK.
- **Supabase** (solo lectura): la limpieza está aplicada. Quedan 16 reglas en las cuatro tablas, ninguna de las viejas, la vista `votos_cruzados` no tiene permisos para los visitantes (ninguna página la usa) y el validador viejo quedó solo para ediciones. Un visitante sigue sin poder leer dispositivo, cuenta ni club de pertenencia, ni perfiles ni planteles. Votos intactos: 293 formaciones, 113 puntajes, 33 likes, 4 perfiles y 1 plantel. El respaldo `resguardo_antes_002` sigue (6 tablas, sin acceso desde la web) y **se conserva hasta el 21/12/2026** por decisión de Fede. Solo Google está habilitado para ingresar.
- **Partido en juego** (simulado solo en el navegador, agregando un River–Belgrano a `liga.json`): con el partido en el primer tiempo, o arrancado hace 50 minutos sin estado de la API, la pantalla de puntajes dice "Los puntajes se abren cuando termine el partido." y la tarjeta muestra "River VS Belgrano" sin el marcador anterior. Con el partido todavía por empezar sigue mostrando la final con "La votación de este partido ya cerró.".
- **Armá tu plantel con Supabase caído**: sin sesión se arma y se guarda en el dispositivo (1 s); con sesión y Supabase cortado pasa a temporal en 1 s, y con Supabase colgado a los 13 s. En los dos casos con sesión no toca el borrador guardado y la página nunca queda bloqueada.
- **Si falla la librería de cuentas**: igual que en la primera verificación (el invitado vota, con sesión no deja votar y el plantel es temporal).
- **CSP en producción**: la web ya no permite cdnjs ni html2canvas.hertzen.com, y `cuenta.html` y `auth-retorno.html` solo cargan scripts propios. jsDelivr queda para el Excel.
- **Recorrido**: 27 páginas en compu y celular (54 cargas), sin errores, pedidos fallidos, bloqueos de la CSP ni desborde, y sin ningún intento de escribir en la base. La única que falla sigue siendo `equipo.html?c={selección}` (Mundial, sin datos desde `e4ab432`, no la enlaza nadie).
- **Pendiente**: borrar el respaldo desde el 21/12 (confirmando con Fede antes de ejecutarlo), la 003 (sumar antes la carga del calendario a `/actualizar-fecha`) y el tope de votos de invitado, que se puede repetir borrando los datos del navegador.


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
  El ranking se ve directamente bajo el juego, con pestañas de colores sin escudos y el máximo de 91 puntos.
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

## 17/12/2026 · Trofeo de Campeones en el fixture y "Armá tu formación" en el inicio

Pedido de Fede: sumar el Trofeo de Campeones (River vs Belgrano, sábado 19/12 en el Kempes) al fixture y,
debajo del cartel «Jugar la previa» del inicio, un cuadro «Armá tu formación» que lleve directo a armar el 11.

- **Horario**: la Liga lo adelantó a las **19:30** (22:30 UTC); api-sports y FotMob seguían con las 20:00.
  Va en `data/horarios_overrides.json` (`riverplate-belgrano`, con `api_original` = 23:00 UTC); si la API cambia, gana la API.
  Fuentes: La Nación, El Doce y Cadena 3 (15 y 17/12).
- **El Trofeo es una competición más**, como la Copa Argentina: `COPAS_INFO.trofeo` en `js/clubes.js`
  (api-sports league **517**, **season 2027**, fixture 1657303, River local; `art: 'el'` para decir "el Trofeo").
  `fetch_copas_fixtures.py` lo suma a `copas.json` (y aplica los horarios a mano), `fetch_fixtures.py` genera
  `riverplate_trofeo.json` y `belgrano_trofeo.json`, y `fetch_liga_partidos.py --competicion trofeo` (o `copas`)
  y `cierre_rapido.py` lo cierran: la ficha va a `data/partidos/riverplate-belgrano.json`, "Trofeo de Campeones 2026".
  Las placas, Est. TribunApp y las estadísticas del club también lo reconocen.
- **Formación**: `club.html?c=riverplate&copa=trofeo&s=formacion` (y `c=belgrano`), con el rival y la fecha
  del archivo por club. `/armar/river-belgrano` (`puntuar.html?p=riverplate-belgrano&modo=armar`) ofrece los dos.
- **Fixture**: pestaña «Trofeo de Campeones» en Copas (dorada) y, con el Clausura terminado, la página abre ahí.
- **Inicio**: `#armar-banner`, mismo cuadro y mismo tamaño que el de la previa, en verde, con el día y la hora
  de `copas.json`. Se va solo al kickoff (el HTML trae el horario en `data-ko` para no mostrarse de más).
  Evento GA `armar_banner_click`. Después del partido, con la ficha cargada, el banner de puntajes del inicio
  ofrece «Puntuá el Trofeo de Campeones» durante la ventana de 48 h, como la final.
- **Para el sábado**: cerrarlo con la skill `/actualizar-fecha` (copas). Al terminar, sacar el cuadro y el cartel
  de la previa si Fede lo pide. El proxy `api/apisports.js` no se tocó: en vivo usa `live=all` e `id`, que ya
  sirven para cualquier liga.



### Planteles 2027 · 22/12/2026
Godoy Cruz y Deportivo Madryn reemplazan a Aldosivi y Estudiantes de Río Cuarto también en refuerzos. Se conserva el torneo 2026 y sus datos. Los dos ascendidos guardan en el dispositivo hasta habilitarlos en cuentas.

El inicio muestra los 30 clubes de 2027 por orden alfabético. Se retiró el enlace adicional a Armá tu plantel. El inicio ya no tiene el archivo de tablas ni playoffs de 2026.

## Cambio de temporada 2027

- Se retiraron el cuadro de 2026 y el banner del Trofeo. El inicio mantiene las 30 tarjetas por orden alfabético, con Godoy Cruz y Deportivo Madryn. La rama noticias sigue aparte.
- En cada club, mientras no haya horario confirmado ni puntajes abiertos, Armá tu plantel ocupa toda la fila superior en la compu. Abajo quedan Estadísticas y Est. TribunApp. En el celular se ven las tres opciones en una columna.
- Fixture muestra las 15 fechas del Apertura y las 15 del Clausura, con filtro por club. Se cargaron los [450 cruces de la LPF](https://www.ligaprofesional.ar/notas/primera/2026/12/22/se-conocio-el-fixture-2027/) y los [32 de la Copa Argentina](https://www.copaargentina.org/es/news/12025_Se-sorteo-la-Fase-Final-de-la-decimoquinta-edicion.html). Las fechas de referencia de LPF no habilitan votos. Los dos descendidos participan en Copa Argentina y no en la Liga.
- Las 15 parejas que repiten cruce en la fase regular invierten localía entre Apertura y Clausura. Estadísticas y Est. TribunApp distinguen cada partido por torneo y fecha. Los votos quedan separados aunque el proveedor aún no haya asignado un identificador a un partido programado.
- Tablas muestra Apertura y Promedios. Clausura y Anual quedan ocultas por ahora. Fixture conserva el calendario del Clausura y ofrece Libertadores, Sudamericana y Copa Argentina. Promedios incorpora [la base 2025 y 2026](https://www.elgrafico.com.ar/articulo/primera-division/103841/promedios-2027-la-pesadilla-del-descenso-acecha-a-cinco-clubes-y-rosario-central-rompe-un-record-historico). El empate Lanús–Central Córdoba completa los partidos que faltaban en el respaldo de posiciones. Los ascendidos dividen solo por sus partidos de 2027.
- Estadísticas empieza sin fichas ni destacados. Est. TribunApp muestra las votaciones de partidos de 2027. Se conserva el historial personal. No se ejecutó SQL. El guardado de los ascendidos sigue en el dispositivo hasta habilitarlos en las cuentas.
- El directorio 2026 contiene la copia de los datos del proyecto previa al cambio. No es un volcado de Supabase. Las campañas históricas y los jugadores de los clubes vigentes que necesita el sitio se mantienen disponibles.

## Interfaz de noticias y mercado · temporada 2027

En Clubes, el carrusel muestra hasta 12 noticias con una flecha a cada lado. Ver todo aparece al recorrer seis tarjetas o llegar al final. Se quitaron el contador diario, el indicador verde, la leyenda de actualización y los botones de compartir. El balance abre tres columnas con llegadas en verde, negociaciones y seguimientos en la columna amarilla «En carpeta» con su estado en cada ficha y salidas en rojo. En carpeta muestra primero las negociaciones y después los seguimientos, de más reciente a más antiguo en cada grupo. Las compras confirmadas tras un préstamo cuentan como incorporaciones. Cada pase confirmado suma una llegada al comprador y una salida al vendedor si participan en la Liga. Ingolotti llegó libre desde Gimnasia en enero de 2026 y vendió sus propios derechos, por lo que se ilustra su recorrido sin registrar otra baja en Gimnasia. Borgogno muestra el cambio desde San Martín de San Juan a Defensa y Justicia. El escudo de San Martín proviene de [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Escudo_de_San_Martin_de_San_Juan.svg) y los bastones de la [titular 2026](https://www.footballkitarchive.com/san-martin-de-san-juan-2026-home-kit-470444/). Hay un único botón para volver a las noticias por día.

Se integró el diseño elegido de la rama noticias (50e8179) sobre la temporada 2027. Se mantiene el inicio sin zonas ni playoffs y con los 30 clubes de 2027. El encabezado compartido tiene los accesos agrupados. En Clubes aparecen cuatro novedades que se pueden deslizar en el celular. Mercado de pases abre una lista por día con una destacada, doce noticias más y la opción de ver todas. Para ver las noticias y el balance de un club, se elige su escudo dentro de Mercado de pases. Se retiraron las noticias de las páginas individuales de los clubes.

La actualización del 22/12/2026 conserva los 30 enlaces del 16/12, actualiza 5 fichas y suma 29. Hay 34 confirmadas, 7 negociaciones y 18 en seguimiento. Se excluyeron 10 pendientes y una repetición. Los regresos previstos de Paredes y Zabala están en seguimiento hasta concretarse. Las renovaciones, compras de jugadores que ya estaban a préstamo y primeros contratos se muestran con un solo escudo, sin sumar llegadas ni salidas. La fecha en pantalla es la de actualización editorial. Es una carga manual y no modifica los planteles. Godoy Cruz y Deportivo Madryn son clubes de Liga. Estudiantes de Río Cuarto puede figurar en operaciones como club externo. Las fuentes se conservan en el JSON público y no se muestran en la interfaz. No se incorporaron el piloto de préstamos, las fichas de prueba ni la base de jugadores de esa rama.

La actualización del 23/12/2026 conserva los 59 enlaces publicados. Actualiza las fichas de Carneiro, Mavilla y Arzamendia y agrega 13 noticias. Son 72 en total, con 40 confirmadas, 10 en negociación y 22 en seguimiento. Las dos fichas de Mancuello distinguen su retiro en Argentinos y la posible dirección de la Reserva de Independiente. Ninguna cuenta como pase. El Alan Rodríguez de la negociación con Olimpia es el lateral paraguayo, distinto del volante uruguayo del plantel de Central.

El 23/12 por la tarde se sumaron 7 noticias y se actualizaron 3. El mercado quedó con 79 fichas, 41 confirmadas, 12 en negociación y 26 en seguimiento. Los informes de las 13:42 y 13:44 se ordenan por hora dentro del día. El anuncio de Racing y la salida de Barros Schelotto de Vélez conservan sus fechas y enlaces. Cada club registra un solo movimiento. Los cinco casos pendientes del cierre quedaron fuera de la web.

En celular, la columna elegida aparece primero debajo de los controles del balance. El 23/12 por la noche se agregaron 13 noticias y se actualizó la de Cannavo. Se retiraron las fichas de Valdez, Cinto, Trucco y el cambio de rol de Mancuello en Reserva. Se conserva su retiro como jugador. La confirmación del regreso de Orsi y Gómez a Platense actualizó la ficha N-20261222-23 y suma una sola llegada. Fede confirmó el regreso de Frank Darío Kudelka a Talleres. La ficha N-20261223-41 pasó a Llegaron y se actualizó el DT del club. Quedaron 88 noticias de Primera, con 43 confirmadas, 19 negociaciones y 26 en seguimiento.

La mañana del 24/12 se incorporaron 10 noticias y se actualizaron 4, con 98 fichas en total. El pase caído de Avellaneda a Riestra queda en el historial como descartado y no suma a En carpeta.

El 24/12 a las 16:33 se agregaron ocho novedades y se actualizaron Zalazar y Kudelka conservando sus IDs. Son 106 fichas. Bustos y Martínez suman páginas propias. La de Kudelka conserva su dirección y suma el anuncio oficial.

El 24/12 a las 19:46 se agregaron nueve novedades. Maxi Romero pasó de Argentinos Juniors a León y tiene página propia. Las seis negociaciones y los dos seguimientos quedan en «En carpeta». El mercado suma 115 fichas y el mapa muestra 34 movimientos entre clubes de Primera, incluidos Adoryán (Banfield y Talleres) y Torres (Racing y Lanús).

El informe del 25/12 a las 10:49 llevó el mercado a 117 fichas. Se actualizaron Miramón y Arzamendia en sus fichas originales. El antecedente N-20261223-07 del informe corresponde a N-20261222-25 en la web. Se sumaron la presentación de Berizzo en Newell’s del 21/12 y la posible renovación de Zielinski en Belgrano. Las tres negociaciones siguen en «En carpeta» y los planteles se mantienen.

El 25/12 a las 19:16 se sumaron las negociaciones por Martín Pino y Gonzalo Ríos y el interés de San Lorenzo por Diego Valoyes. Son 120 fichas y 35 conexiones entre clubes de Primera. Ríos figura en ambos clubes con una sola noticia. Para Valoyes se usa Juárez como dueño del pase. Se incorporaron los escudos y las camisetas de Eldense y Juárez.

El cierre del 25/12 a las 22:44 suma siete fichas y actualiza la oferta por Adoryán con el ID N-20261224-27. Las ocho novedades quedan en «En carpeta». Son 127 fichas y 37 conexiones en el mapa. La negociación por Herrera une a Newell’s, dueño del pase, con Independiente Rivadavia. Pumas figura como club deportivo. La de Fazzi vincula a Unión con Independiente Rivadavia.

El 26/12 a las 10:41 se actualizaron cinco casos. La negociación de Racing por Cuello (N-20261226-05) se separó del sondeo de Independiente (N-20261224-20) para mostrar el estado de cada club. La posible continuidad de Reyna en Universitario conserva el ID N-20261224-18. Se sumaron los seguimientos de Galván, Andrada y Thiago Fernández. Son 131 fichas y 43 conexiones en el mapa. Los planteles se mantienen sin cambios.

El 26/12 a las 17:23 se sumaron 13 fichas y se actualizaron seis. Hay 144 noticias y 46 conexiones en el mapa. Madryn ya tiene su primer refuerzo, Fernando Valenzuela. La compra de Tomás Palacios al Inter de Milán mantiene su dorsal en Estudiantes. El pago de la deuda con Farías deja sin efecto el posible regreso anticipado desde San Lorenzo.

Si se confirma una salida y falta cerrar la incorporación, se conserva una sola ficha. Fernando Martínez cuenta como baja de Central Córdoba y figura en «En carpeta» de Argentinos Juniors. El mapa conserva la negociación y el jugador queda fuera de ambos planteles hasta que se confirme el destino. Los planteles guardados por los hinchas se mantienen.

El 26/12 a las 22:31 se agregaron 13 fichas y se actualizaron seis. Argentinos presentó a Fernando Martínez, por lo que N-20261222-36 pasó a confirmado y dejó de usar salidaConfirmada. La salida de Malcorra se publicó como N-20261226-27 porque el antecedente N-20261222-37 del informe no figuraba en la web. El regreso de Brian Aguirre a Boca y el interés de Platense son operaciones distintas de la misma persona. El mapa muestra 49 noticias en 51 líneas y el mercado reúne 157 fichas.

El 27/12 a las 11:05 se agregaron 27 fichas y se actualizaron las de Gonzalo Ríos y Luciano Herrera. La compra de Juan Strumia figura como N-20261227-03 porque el antecedente N-20261222-39 no estaba publicado. Las compras de Strumia, Esteban Fernández, Luciano Paredes y Santiago Roggero muestran el cambio de camiseta. Los diez regresos previstos por fin de préstamo siguen en seguimiento. El mercado reúne 184 fichas y el mapa muestra 61 noticias en 63 líneas.

El 27/12 a las 13:03 se actualizaron Giampaoli y Mansilla y se agregó la salida de Sforza. Cuando el dueño del pase cede a un jugador que estaba en otro club, el plantel público también refleja la salida del último equipo. Giampaoli queda en Platense y conserva su identidad de Gimnasia de La Plata. Los planteles guardados se mantienen.

## 29/12/2026 · Campañas históricas en pruebas

Las formaciones de Boca y Tigre ante Racing en 2014 muestran los extremos más abiertos. En pantallas chicas se ajustaron los nombres compuestos y los dorsales para dejar lugar entre vecinos. La cancha reutiliza la camiseta entre compañeros para reducir el trabajo del navegador. El progreso sigue guardado en el dispositivo. Sin cambios en la portada ni publicación en master.

En la rama de torneos se completaron los minutos de los 528 goles del Apertura 2001. Se identificó a Eduardo Escobar y se aceptan las variantes Leandro y Leonardo Di Paolo de las fichas de Chacarita. Las 23 camisetas sin imagen concluyente siguen como probables. La prueba de los 380 partidos compara posiciones, titulares y goles con las campañas de Racing.

## 29/12/2026 · Prueba de Campañas en codex/campanas-historicas

El inicio y el menú llevan a Campañas. La portada destaca los títulos de Racing de 2001 y 2014 y ofrece los dos torneos enteros. Mis campañas permite volver a jugar con el mismo apodo. El progreso de Racing se comparte entre el especial y el torneo.

El juego conserva el desafío de adivinar nombres. Se pide el once completo en el debut, a mitad de campaña y en el cierre. En el resto aparecen los que repiten de la fecha anterior en orden de juego. Si repiten todos se pregunta directamente el resultado. Al jugar de corrido desde el debut de Racing hay 59 y 65 titulares por descubrir en lugar de 209 en cada torneo. También se puede jugar una tanda de tres, elegir un partido o practicar el once sin afectar el ranking. Repetir permite mejorar y nunca resta puntos.

Los invitados eligen un apodo local. Las cuentas de prueba permiten simular el ranking en el mismo navegador. Con cuenta real, al habilitar la base, se guardará cada etapa terminada. El ranking de cada campaña usa puntos directos y el general permite hasta 1.000 por campaña. Los borradores quedan en el dispositivo. La prueba se revisa antes de integrar, con la base real y master sin cambios.

### Inicio libre y posición del cinco

El hincha puede empezar en cualquier partido con los once nombres tapados. Desde ahí avanza en orden de juego, salta lo ya jugado y al final vuelve a la lista si quedaron fechas anteriores. «Seguir jugando» conserva la referencia del último once. Elegir otro partido para empezar reinicia esa ayuda y mantiene las marcas. La rápida incluye hasta tres fechas pendientes. El puntaje por partido se mantiene fijo para que elegir otro comienzo no dé ventaja. Cuando solo quedan titulares que repiten se puede tocar «Terminar».

En las dos campañas destacadas y en los torneos completos el cinco o el doble cinco se dibujan en la mitad del círculo central que mira al arco propio. En Racing ante Central de 2001, Bastía queda detrás de Chatruc y Barros Schelotto aunque lleve la camiseta 7.

### 30/12/2026 · Pantalla de cada campaña en pruebas

El botón Campañas vuelve a la portada. En los torneos se conserva Cambiar equipo. El ranking de la campaña queda a la derecha de las fechas en escritorio y al final de la lista de partidos en celular. Se puede consultar la general, ver más puestos y cambiar el apodo desde ahí. «Cómo sumar puntos» resume las reglas por etapa y explica qué titulares cuentan al empezar desde otra fecha. Se quitó la introducción y se mantuvieron el puntaje y el progreso.

El ingreso conserva el partido elegido y una sesión lenta ya no activa por su cuenta el último apodo de invitado. En una copia local de Supabase con las 40 campañas, una cuenta ficticia sumó 8 puntos en Racing 2001 y los recuperó desde otro navegador en el torneo completo. Otra cuenta vio ese alias en la tabla y empezó de cero. También se comprobó el reenvío de las tres etapas al volver la conexión y que una revancha peor conserva la mejor marca. En el ensayo con Google se guardaron las tres etapas del debut de Racing ante Argentinos. Desde otra sesión se confirmó el mismo puntaje en el especial y en el torneo, además de su conversión en la tabla general. Habilitar el guardado en la base de producción y publicar requieren el visto bueno de Fede.

Al confirmar el resultado o elegir «No me acuerdo», la pantalla muestra la fecha, los escudos y el marcador real junto con los puntos obtenidos. Si acertás el empate sin dar con la cantidad de goles, el juego indica «Acertaste el empate». Se mantienen los puntajes de las tres etapas.

Al cerrar el ensayo se retiraron las tres marcas de prueba de la copia local y se comprobó en Chrome que los dos rankings quedaran vacíos y la cuenta siguiera abierta. El aviso de la cuenta explica cuándo se ven el apodo y los puntos si todavía no hay una fila propia en la tabla elegida. El borrador sigue pendiente de autorización para habilitar el guardado en producción y publicar.

## 30/12/2026 · Lanzamiento de Campañas (#456)

Desde el inicio y el menú se puede jugar al Apertura 2001 y al Torneo de Transición 2014, con los dos títulos de Racing destacados. Los invitados guardan sus puntos en el navegador. Quienes juegan con su cuenta participan en el ranking de cada campaña y en el general.

Fede autorizó la publicación y la actualización 005 de Supabase. Antes de aplicarla se verificó que el esquema y las tres funciones de Campañas no existían. Tras la carga se comprobaron 40 campañas, 760 fichas y cero marcas. No se enviaron partidas de prueba a producción.

## 31/12/2026 · Prueba de la cancha de Campañas en celulares

Al jugar el once, el día aparece junto a la fecha y cada escudo al lado del equipo. La vista arranca en las etapas y se puede subir para volver a la campaña. El nombre del club comparte fila con la pregunta. La cancha se ensancha según el espacio disponible hasta la barra de herramientas. En la prueba de Racing contra Argentinos a 390 × 676 pasó de 256 a 286 px de ancho en la primera versión y a 333 px en la segunda. En pantallas muy bajas se prioriza que la barra no tape al arquero.

## 31/12/2026 · San Lorenzo campeón en 2007 y 2014, en prueba

En Campañas se puede entrar directo a los dos títulos del Ciclón. Cada partido tiene un recuerdo que aparece al terminar. También se puede entrar por torneo y elegir un club. Ambos caminos llevan a la misma partida.

- En el Clausura 2007 están los 20 clubes y los 190 partidos. Cada hincha juega las 19 fechas de su equipo.
- En la Libertadores 2014 están los 50 partidos con participación argentina. Se puede jugar con San Lorenzo (14), Lanús (12, incluida la primera fase), Arsenal (10), Vélez (8) y Newell’s (6). Los rivales extranjeros aparecen con sus titulares y goleadores. El calendario distingue los grupos y las llaves de ida y vuelta. La definición por penales contra Grêmio se explica al revelar el resultado.
- «Mis campañas» muestra la cantidad de partidos de cada recorrido. La Copa y el torneo local de 2014 guardan avances separados. Siguen disponibles las dos campañas de Racing y los dos torneos anteriores.

Se cotejaron los 33 onces de San Lorenzo con Estadísticas CASLA. La ropa de campo se elige para los dos equipos de cada partido. Se prepararon 49 variantes para los 20 clubes del Clausura y 63 para los 24 participantes de los cruces de Copa, incluidos los rivales extranjeros. Hay titular y suplente de cada club, aunque no todas se hayan usado. En las dos finales del Ciclón cambian la inscripción, el orden de los escudos y el pantalón.

En la revisión de los uniformes se ajustaron escudos de época, franjas, puños y publicidades. Se distinguen el monograma de la blanca de San Lorenzo de 2007, el escudo redondo de la azul de Independiente y las mangas celestes del Arsenal de la Copa. Al ampliar se ven costuras y, en algunos pantalones, el escudo y la marca.

En la última revisión se corrigieron los hombros de las dos camisetas de Argentinos y se distinguió la blanca con pantalón rojo (fechas 8, 12, 13 y 14) de la que se ve con pantalón blanco ante Central (fecha 15). Se ajustaron la ubicación del escudo de Independiente en la roja y las publicidades de las mangas de la Copa.

Se pudo identificar la camiseta en 252 de las 380 apariciones del Clausura y en las 100 de la Copa, con fotos, fichas y cuadros públicos de YouTube. Quedan como probables 128 elecciones de camiseta en 89 partidos de 2007. Las 33 de San Lorenzo tienen referencia de partido. Los dibujos a escala simplifican escudos, publicidad y parches. Falta comprobar detalles y combinaciones con pantalón y medias, y revisar los buzos de arquero.

Revisión del 01/01/2027. Se completaron los tres números que faltaban en 2007. Kuhl lleva el 34 ante Colón, Ibáñez el 15 ante Arsenal y Grabowski el 34 ante Colón. También se corrigieron otros dorsales y nombres al cotejar las planillas. Los 480 onces de ambos torneos ya tienen los once dorsales. Al generar los partidos se controla que cada jugador tenga un número y que no se repita dentro de su equipo. Los puntos y los máximos del ranking siguen iguales.

Queda por confirmar en imágenes el 35 de Cervera y el 33 de Imperiale, con diferencias entre las fuentes, y el 6 de Candía, que se conserva de ESPN. En dos partidos del Clausura se juega con el once de la reanudación.

La prueba queda en la rama `codex/san-lorenzo-2007-2014`. Se ensayaron en el navegador los dos títulos y las cinco campañas de Copa. El ranking se probó en una base local. Antes de publicar hay que revisar la vista previa con Fede y autorizar la carga de las 430 fichas nuevas con la 006. La 005 ya está aplicada.

## Mi colección en Campañas · prueba del 31/12/2026

Desde Campañas o desde el calendario, cada hincha puede abrir su álbum. Las 194 camisetas de campo de los cuatro torneos tienen una ficha con los partidos que permiten conseguirlas. La titular y la suplente se ganan por separado. Cambiar solo de pantalón o medias conserva la misma ficha. Los modelos de finales, aniversarios y otras fechas especiales tienen borde dorado. Las fichas de partidos cuyo uniforme no se pudo verificar llevan el aviso «Uso probable».

Al llegar al 70 % de los puntos posibles del partido se gana la del rival. Vale la mejor marca guardada de cada etapa, incluidas las revanchas y la rápida. La práctica queda fuera. En la Libertadores, como los clubes extranjeros se juegan solo como rivales, se ganan ambas camisetas. Al completar los onces de una campaña sale la camiseta de la consagración del campeón de ese torneo con su sello. Si ya la tenía, suma el sello. Las 19 camisetas de temporada sin partido asignado se consiguen al completar la campaña del club o, en el caso de los extranjeros, la de cualquiera de sus rivales argentinos. Así se pueden completar las 194 sin adjudicarles partidos sin evidencia.

El álbum recupera lo jugado con el mismo apodo en ese navegador o con la misma cuenta cuando hay marcas sincronizadas. El enlace directo es `campanas.html#coleccion`. En el ejemplo de Racing frente a Argentinos del Apertura 2001, 13 puntos de 18 alcanzan para ganar la roja. La blanca se puede ganar con Colón en la fecha 15. En el celular se corrigieron la posición de la caja de respuesta, las pistas de quienes repiten y el regreso del foco al jugador. Se afinó el dibujo de las camisetas de 2001 y 2014.

Sigue en revisión en el PR #457. La ampliación 006 del ranking requiere aprobación aparte para guardar en la cuenta los dos torneos nuevos. La colección no requiere cambios en la base de datos.
