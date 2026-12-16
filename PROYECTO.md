# TribunApp — Documento del proyecto

> Estado al **18 de septiembre de 2026** (Clausura 2026 con la Fecha 9 cerrada; cuartos de
> Libertadores y Sudamericana en juego).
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
| `index.html` | `/` | Home: arriba el banner **"Puntuá…"** (partidos de playoffs con los puntajes abiertos; aparece después de la final), después la tira **EN JUEGO** (partidos en vivo con ficha desplegable), posiciones por zona (Torneo local) y cruces de copas. El banner de la **previa** y la tarjeta de **la final** con "Armá tu formación" se sacaron el 12/12 (pedido de Fede); quedan en el historial de `index.html` |
| `club.html?c={slug}` | `/boca`, `/river`… · copa: `/boca/sudamericana` | La app de cada club: tiles **Formación**, **Puntajes**, **Estadísticas**, **Est. TribunApp** y, en la liga, **Armá tu plantel**. Si el club ya no juega (sin próximo partido ni puntajes abiertos) no se muestra Puntajes y el plantel va segundo; si sigue compitiendo, el plantel va al final + ver fechas |
| `plantel.html?c={slug}` | — | **Armá tu plantel** de la temporada 2027: descartar, sumar refuerzos de cualquier club, crear jugadores, cambiar números, elegir tu 11 y bajar las imágenes. Sin `?c=`, elegir club |
| `puntuar.html` | `/armar/{a}-{b}` · `/puntuar/{a}-{b}` | Landing compartible de un partido: "¿Qué equipo armás?" / "¿A quién puntuás?". El contenido lo decide el estado del partido |
| `previa.html` | `/previa` | **Previa de la final del Clausura 2026** (River vs Central, 12/12): el juego de los once (el Futbolero de la rama `login`, sin nombre en la página) con cinco River–Central; cada hincha elige su equipo y juega con el 11 de su club. Antes fue la previa de las semis (5–6/12). Sin cuenta: el progreso queda en el navegador |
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
**Hoy: previa de la final River vs Rosario Central** (sáb 12/12; publicada el 2026-12-08).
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
  las correcciones anotadas en el script). Todo lo demás (pistas, etapas, saltar, volver a jugar, GA) es igual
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
  | `previa_banner_click` | toque en el banner de la previa del inicio (ya no se envía: banner sacado el 2026-12-12) | `desde` |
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
| `fixtures/copas.json` | Ronda actual de Libertadores, Sudamericana y Copa Argentina (final 2026) | `fetch_copas_fixtures.py` |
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
| `claude/previa-final` | **Previa de la final** (`/previa`): cinco River–Central, campaña de River o de Central | En prueba: PR a `master` abierto, sin mergear hasta el OK de Fede (2026-12-08) |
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
- **Previa de la final**: `/previa` pasó a ser la de River–Central (2026-12-08); el banner del inicio se
  oculta solo cuando termina la final. Falta definir qué se hace con la página `/previa` después. Mide jugadas con eventos de Google Analytics desde el 2026-12-06 (sección 4,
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

## Piloto de Noticias y Mercado · rama noticias
> **Histórico (16/12/2026).** Fede eligió la interfaz de Claude (sección siguiente, "Interfaz elegida de Noticias y Mercado"). Lo que este párrafo y la "Revisión del piloto" de más abajo cuentan de la **pantalla** (solapa Noticias, Lista, Columnas, el tablero, la cinta, la pausa, las animaciones de cada recorrido) ya no existe. Siguen valiendo el corte editorial, las reglas de carga de `data/mercado.json`, los clubes externos y el registro de jugadores.

La portada abre en Clubes. Noticias y Mercado comparten filtro. El corte manual del 16/12/2026 en data/mercado.json reúne 30 noticias del 13 al 16 de diciembre. Conserva las 19 operaciones anteriores, actualiza 7 de ellas y suma 11. El barrido de X se hizo por fuentes generales, seis grupos de clubes y medios partidarios y regionales. Las fuentes quedan en el JSON para verificación editorial y se omiten en las fichas. Hay 10 confirmados, 10 negociaciones y 10 seguimientos. La lista incluye los tres estados. Columnas y Mercado excluyen el seguimiento para evitar que una aclaración, un interés o una continuidad se conviertan en un pase.
En columnas una cesión se ve desde ambos lados. El tablero cuenta una vez cada operación y solo los confirmados terminan el recorrido. Las bajas confirmadas sin destino aparecen en rojo únicamente como salidas. Los siete clubes externos tienen escudo local y kit propio. Las solapas distinguen Noticias en celeste, Clubes con una cancha violeta y Mercado en verde. Si falta el dorsal, la ficha del jugador muestra solo los colores del kit. No se modifican los planteles ni la base de jugadores al editar noticias. El relevamiento y n8n siguen en Manager TribunApp. No activar en producción sin validar.

## Interfaz elegida de Noticias y Mercado · 16/12/2026
**Fede la eligió el 16/12** ("quedó muy bien… vamos con eso"), junto con el rediseño del inicio y del header de más abajo. Se armó en la rama `claude/happy-hamilton-zmb7ks` y **pasó a `noticias`** (commits `9b76d79`, `a76d053` y `511910c`, más la documentación y `scripts/test-mercado-browser.cjs`). Reemplaza a las tres vistas del piloto (Lista, Columnas y tablero). Usa los mismos datos (`data/mercado.json`, `data/equipos.json`, escudos y kits externos) y no toca el registro de jugadores, los planteles ni Supabase. **Sigue siendo un piloto**: no está en `master` ni en producción, y para llevarlo hay que revisar antes lo pendiente (ver "Para Codex" abajo).
- **Dos solapas**: Clubes (sigue siendo la portada) y Mercado de pases, con un cartelito de las novedades del día. Noticias y Mercado eran las mismas 30 fichas en tres vistas (Lista, Columnas y tablero): quedan en una. `#noticias` abre el mercado para no romper links viejos.
- **Lo último del mercado** arriba de Torneo Local / Copas: las cuatro novedades más nuevas (sin seguimientos), cada una con link a su noticia, y "Ver todo".
- **Portada del mercado** (`#mercado`): "Actualizado hoy/ayer/hace N días" según `corte`; escudos de los 30 clubes para filtrar (atenuados los que no tienen novedades) y botones por estado con su cantidad. La noticia **destacada** es el último pase confirmado con los dos clubes: escudos grandes, fondo con los colores de los dos y la camiseta que viaja una sola vez (quieta con movimiento reducido). Debajo, el resto agrupado por día (Hoy, Ayer, fecha), en dos columnas en la compu; sin filtros arranca con 12 y "Ver N noticias más" (en el celular la página mide unos 3.900 px contra 6.900 de la Lista del piloto).
- **Tarjeta**: estado con color fijo (verde confirmado, amarillo negociación, gris seguimiento) y la etiqueta editorial al lado en gris; nombre y puesto; recorrido con escudos y nombres cortos. En seguimiento la línea es punteada y sin flecha, así una aclaración o un interés no se lee como pase. Con un club elegido, "Llega" o "Se va". Sin fuentes en pantalla (pedido de Fede).
- **Club en la URL** (`#mercado/boca`, alias de `URL_ALIAS`) con un **balance** (llegaron, se fueron, negocia; los seguimientos no suman) y "Ir al club". **Link por noticia** (`#mercado/n/{id}`: abre el mercado y la resalta) y botón **Compartir** (menú del celular o copia el link).
- **Página del club**: `club.html` muestra el bloque "Mercado de pases" debajo de las secciones (balance y las tres más nuevas, con "Ver las N" a `/#mercado/{alias}`), solo si el club tiene novedades.
- Google Analytics: `mercado_ver` (`club`, `nota`), `mercado_club`, `mercado_compartir` (`nota`), `mercado_desde_inicio` y `mercado_desde_club`.
- Código legible en `js/mercado.js` y `css/mercado.css` (los mismos archivos del piloto, reescritos). Probado en 390 y 1280 px: filtros, URL, link de noticia, compartir, Clubes ↔ Mercado, movimiento reducido y club con y sin novedades, sin errores.
- Pendiente de decisión: el cuadro de cedidos de `plantel.html` todavía muestra "Fuente ↗", distinto del mercado; sumar Mercado a los botones del header de todas las páginas; páginas por club que encuentre Google; reels y automatización siguen como en el piloto.
- La ayuda "Cómo funciona" con videos de YouTube (charlada el 16/12) quedó para más adelante: Fede pidió por ahora solo la interfaz.

### Rediseño visual del inicio y del header · 16/12/2026
Pedido de Fede después de ver el mercado: el mismo trabajo en la solapa Clubes, solo estética (sin cambiar qué hace cada cosa). Hecho en `claude/happy-hamilton-zmb7ks` (`511910c`), encima del mercado; **elegido el 16/12 y pasado a `noticias`** junto con el mercado.
- **Header de todas las páginas** (`css/header.css`, lo cargan las 13 páginas con `#site-header` como `/css/header.css`, después de su `<style>`): los botones van juntos en una cápsula; cada uno sin caja propia, con el ícono en celeste y el nombre en Barlow Condensed; la página en la que estás (`active` en fixture y tablas, `primary` en las de estadísticas) queda resaltada en celeste; Ingresar / mi cuenta, en dorado y con el mismo alto; en el celular, solo los íconos; debajo de 360 px el ☰ y la cuenta quedan en la misma cápsula. Fondo del header con una luz suave detrás del logo y un filo de luz abajo. El logo no se tocó.
- **Inicio** (`css/inicio.css`, solo `index.html`): fondo con una luz suave arriba; TORNEO LOCAL / COPAS como un selector redondo con la opción elegida en celeste lleno; "Zona A" / "Zona B" y los títulos de copas sin caja, más grandes, con un punto de color; tarjetas de los equipos con un brillo suave del color del club detrás del escudo (más fuerte al pasar el mouse, con el borde de ese color) y los puntos más legibles ("34 PTS"); la posición en celeste para los 8 que van a playoffs; tabla con la misma superficie que las tarjetas del mercado, diferencia de gol en verde y rojo suaves; cuadro de playoffs y modal con las mismas superficies; en copas, el brillo es un círculo del color del club y el borde al pasar, el de la competición.
- El color de cada tarjeta sale de `js/club-colors.js` (`colorTarjeta()` en `index.html`: los muy oscuros, como Boca o Talleres, se aclaran un poco para que se vean).
- Probado en compu (1280, 1100, 901, 900) y celular (390, 359, 300, 250, 205 px), Torneo Local y Copas, el header de las 13 páginas en 1280, 390 y 340 px: sin desbordes ni errores; los `check_*` del repo, OK.
- El header se puede llevar a producción por separado del mercado: es `css/header.css` más el `<link rel="stylesheet" href="/css/header.css">` al final del `<head>` de las 13 páginas. El inicio es `css/inicio.css`, su `<link>` y `colorTarjeta()` con los cambios de `renderGrid` / `renderCopaGrid` / `renderClasificados` en `index.html` (en `index.html` de `noticias` esos cambios están mezclados con los del mercado: al llevarlos a `master`, pasar solo esas partes). Para volver atrás alcanza con sacar los `<link>`.

### Para Codex: cómo seguir desde acá
La interfaz del mercado y del inicio ya está decidida: **corregir o sumar sobre ella, no volver a las vistas del piloto**. Lo editorial no cambió.
- **Archivos.** `js/mercado.js` (un solo archivo, comentado por partes: utilidades → `cargar()` → piezas `escudo`/`kit`/`lado`/`recorrido`/`meta`/`tarjeta`/`destacada` → compartir → la parte del inicio con `leerHash`/`pintarUltimo`/`pintar`/`abrir`/`contarHoy` → la parte de `club.html`). `css/mercado.css` (tokens `--mk-*` arriba; cada estado define `--tinta` con su clase `ok`/`neg`/`seg`). `css/header.css` (todas las páginas con `#site-header`) y `css/inicio.css` (solo `index.html`). En `index.html`: `#ta-secciones` (solapas Clubes / Mercado de pases), `#ta-ultimo` (Lo último del mercado, arriba de Torneo Local / Copas), `#ta-mercado` (el mercado) y `colorTarjeta()`. En `club.html`: `#ch-merc`, con `/css/mercado.css` y `/js/mercado.js` en rutas absolutas (si no, fallan en `/boca/sudamericana`).
- **Un cambio de estilo va en los `.css`**, no en el `<style>` de cada página: `header.css` e `inicio.css` se cargan después y ganan (por eso sus selectores llevan `#site-header`, para ganarles también a los estilos que inyectan `js/cuenta.js` y `js/header-menu.js`). La cápsula del header solo aparece si hay `.header-pill`; la página actual va con `.active` (fixture, tablas) o `.primary` (las de estadísticas). Una página nueva con `#site-header` tiene que cargar `/css/header.css` al final del `<head>`.
- **Datos: `data/mercado.json` con el mismo formato** (`corte`, `externos`, `personas`, `movimientos`; cada movimiento con `id`, `persona`, `origen`, `destino`, `fecha`, `estado`, `etiqueta`, `detalle`, `fuentes` y, si hace falta, `relacionados` y `dorsalOrigen`). Las reglas de carga de "Corte editorial y reglas para la próxima carga" siguen todas. La página ordena sola (fecha más nueva primero y, en el mismo día, confirmados, negociaciones y seguimientos): no hace falta ordenar el archivo.
- **Qué muestra cada cosa.** Una sola lista por día con los tres estados; el seguimiento con línea punteada y sin flecha (no es un pase). La **destacada** es el primer confirmado con origen y destino; sin filtros la lista arranca con la destacada y 12 más, y "Ver N noticias más" (`PRIMERAS`). **Lo último** = las cuatro más nuevas que no son seguimiento. El **balance** de un club cuenta llegadas y salidas confirmadas y negociaciones, nunca seguimientos. El cartelito de la solapa = noticias con `fecha` de hoy (día argentino). Un club ve también lo que lo nombra en `relacionados`. Las tarjetas muestran escudos (los kits van solo en la camiseta que viaja en la destacada): una baja confirmada con destino `null` muestra "Por definir" con un signo de pregunta en lugar del escudo y cuenta solo como salida; sin origen dice "Sin club" ("Nuevo DT" si es técnico). Como la destacada exige los dos clubes, una baja sin destino nunca es la destacada.
- **Direcciones**: `#mercado`, `#mercado/{alias o slug}` (alias de `URL_ALIAS`), `#mercado/n/{id}` (el link que se comparte; por eso los `id` no se cambian nunca) y `#noticias` (links viejos, abre el mercado).
- **Reglas que no hay que romper**: todo el texto de los datos entra con `textContent` (nunca `innerHTML` con datos del JSON); sin fuentes, medios ni periodistas en pantalla (pedido de Fede; quedan en el JSON, que igual es público); sin dorsal, el kit va sin número; el dorsal de origen nunca va en la camiseta del destino; con movimiento reducido la camiseta de la destacada queda quieta; los eventos de GA se llaman `mercado_ver`, `mercado_club`, `mercado_compartir`, `mercado_desde_inicio` y `mercado_desde_club`.
- **Pruebas** (con `python -m http.server 3031` en la raíz): `node scripts/test-mercado-browser.cjs` (recorre Lo último, la portada, los filtros, el club en la URL, el link de una noticia, Compartir, `#noticias`, movimiento reducido, el bloque de `club.html` con y sin novedades, la cápsula del header y el color de las tarjetas; las cantidades salen del mismo `data/mercado.json`, así que sigue sirviendo con cada corte nuevo), `node --check js/mercado.js`, los `<script>` de `index.html` y `club.html` con `node --check`, `node scripts/check_web.mjs` y `python scripts/check_datos.py`. Mirarlo también en 390 px y debajo de 360 px (ahí el header pasa al ☰).
- **Antes de producción** (nada de esto está hecho): decidir qué pasa con las fuentes (el JSON es público aunque no se muestren), el "Fuente ↗" de cedidos en `plantel.html`, si Mercado va también en el header de las demás páginas, y cómo se mantiene el corte al día (hoy es manual). Llevarlo a `master` es un cambio grande: va por PR con la preview de Vercel y con el OK de Fede.

## Registro de jugadores · piloto en noticias, 15/12/2026
Cada jugador tiene una identidad local TA-J independiente de los proveedores. La primera carga conserva el club observado en el listado, sin inferir quién es dueño del pase. Solo los movimientos confirmados con fuente cambian la disponibilidad. En Armá tu plantel los préstamos salientes se muestran aparte. No se modifican los borradores personales. Caso real de prueba, Lautaro Ovando, de Argentinos a San Martín de Tucumán. La fecha corresponde al anuncio de renovación. Revisar al cierre de 2027 sin asumir el regreso. No se cargaron las operaciones ficticias de Mercado en esta base ni se modificó Supabase.


### Cómo retomar y actualizar el registro
- El piloto está en la rama noticias. El registro versionado vive en db/jugadores.json y db/movimientos.json. Mantenerlo separado del corte editorial de las solapas. La carga inicial dejó 1.103 identidades, incluyendo a Ovando (TA-J-000001). Ezequiel y Chimy Ávila comparten ficha por su mismo ID externo.
- La actualización es manual o al ejecutar scripts/fetch_planteles_liga.py sin --dry-run. No hay un proceso periódico de noticias. El refresco aplica los ajustes manuales y luego prevalecen los movimientos propios confirmados. No se reinician los IDs TA-J. Los IDs externos son complementarios. La interfaz de planteles aún necesita fid para proyectar altas y los vínculos de API-Sports siguen pendientes.
- Ante una noticia, identificar al jugador por su ficha, comprobar la fuente y registrar el movimiento con fecha, enlace y estado según CLAUDE.md. No deducir propiedad de observado_en. Una negociación pendiente no modifica la disponibilidad. Una cesión conserva titular y cambia actual. Registrar el regreso confirmado como otro evento, sin borrar la cesión.
- Desde la raíz, ejecutar python scripts/registro_jugadores.py para revisar las diferencias y reconstruir export/tribunapp.sqlite3 (copia local, vista situacion). Usar --importar para incorporar nuevas identidades desde los listados y --aplicar para regenerar los planteles afectados y data/cedidos.json. Revisar el diff y subir los JSON, sin subir el binario local.
- Validar con python scripts/test_registro_jugadores.py y python scripts/check_datos.py. En plantel.html?c=argentinosjuniors comprobar la sección de cedidos. Nunca usar automáticamente el feed de Mercado para generar vínculos reales ni modificar los planteles guardados por los hinchas.

## Revisión del piloto de Noticias y Mercado de pases · 16/12/2026
> **Ojo, Codex:** la parte de "Objetivo y navegación" (tres solapas, Lista, Columnas) y las frases sobre qué vista muestra cada estado quedaron reemplazadas por la "Interfaz elegida de Noticias y Mercado" (más arriba). "Corte editorial y reglas para la próxima carga" sigue vigente tal cual.

Revisar la rama `noticias` de TribunApp. [Vista previa de la interfaz en ca87574](https://tribunapp-3q4qajbt0-formaaajcions-projects.vercel.app/). El piloto no se integró a `master`. Para ver el cambio completo respecto de producción, usar `git diff origin/master...noticias`. Las decisiones de esta sección actualizan las notas anteriores del piloto.

### Objetivo y navegación

El objetivo es que los hinchas puedan seguir el mercado por club y volver a TribunApp a consultar novedades. La portada sigue siendo Clubes, con sus escudos y tablas. En `index.html`, `css/mercado.css` y `js/mercado.js` se implementaron tres solapas con ícono, color, subrayado activo y navegación por URL.

- [Noticias](https://tribunapp-3q4qajbt0-formaaajcions-projects.vercel.app/#noticias) usa un diario celeste. La lista agrupa las notas breves por fecha, de más reciente a más antigua. Columnas distingue Llegaron en verde, En negociación en amarillo y Se fueron en rojo. Se quitaron Caídos y el acceso a Armá tu plantel dentro de esta sección.
- Clubes ocupa el centro. El escudo con estrella recordaba al de Botafogo. Se reemplazó por una cancha violeta vista desde arriba. Conservar los escudos reales de los clubes.
- [Mercado de pases](https://tribunapp-3q4qajbt0-formaaajcions-projects.vercel.app/#mercado) usa flechas verdes. Comparte el filtro con Noticias. Incluye totales, cinta de novedades, recorridos animados con los kits de TribunApp, pausa y preferencia de movimiento reducido. Las negociaciones pulsan y los confirmados completan el recorrido. Si falta el dorsal, dejar el kit sin iniciales. Los técnicos llevan DT.

### Corte editorial y reglas para la próxima carga

- Se hicieron búsquedas manuales en X desde el 15/12, agrupando los 30 clubes en seis consultas por hashtags. Se revisaron Sudanalytics, Ataque Futbolero, César Merlo, Germán García Grova y medios partidarios y regionales. Se contrastaron reportes con prensa y anuncios de clubes. La muestra no es exhaustiva. No se midió un total fiable de publicaciones únicas ni un costo equivalente de API.
- `data/mercado.json` reúne 30 fichas del 13 al 16/12. Se conservaron las 19 del corte previo, se actualizaron 7 de ellas y se sumaron 11. Hay 10 confirmados, 10 negociaciones y 10 seguimientos. Mercado muestra 20 operaciones únicas. Los seguimientos solo aparecen en Lista. En Columnas un mismo pase puede figurar como salida y llegada.
- Antes de sumar una noticia, contrastar el dato, comprobar si ya existe la operación, conservar su ID y sus fuentes, actualizar fecha y estado y evitar duplicados. Mantener la incertidumbre en el texto si falta firma o hay versiones distintas. Por ejemplo, se omitió el plazo de la oferta por Zalazar porque las fuentes diferían. Una noticia en seguimiento no prueba un pase.
- Por pedido de Fede, las fichas omiten los enlaces y las menciones a medios y periodistas. Conservar `fuentes` con medio y URL en el JSON para revisión editorial. El archivo es público y se descarga en el navegador. Ocultar los enlaces en pantalla no hace privadas las fuentes.
- En bajas confirmadas sin nuevo club, usar origen conocido y destino nulo. Mostrar Por definir con kit de origen y contar solo como baja. Ejemplos para revisar en Atlético Tucumán son Ham, Compagnucci y Fernández. En altas de técnicos sin origen figura Nuevo DT.
- Los clubes externos se registran en `externos` con escudos locales en `escudos/<slug>.png` y patrones en `js/kits.js`. Se completaron San Martín de Tucumán, Estudiantes de Caseros, Godoy Cruz, Lille, Colo-Colo, FCSB y Racing de Córdoba. Revisar en particular los recorridos de Ovando y Ardiles. Estos clubes no se agregan automáticamente al selector de Primera.

### Validación y próximos pasos

- Se probaron localmente los anchos de 320, 390, 930 y 1280 px, navegación, carga de imágenes, filtro de Atlético Tucumán, columnas, conteos y ausencia de enlaces a fuentes. Se inspeccionó la cancha final en 390 y 1280 px. Pasaron `node --check js/mercado.js`, `node --check js/kits.js` y `python scripts/check_datos.py` con 48 fixtures. Estas pruebas de interfaz fueron puntuales.
- El registro de jugadores descrito arriba sigue separado. Reutilizar TA-J cuando exista. No sincronizar automáticamente el feed con planteles, préstamos, votos ni Supabase. Revisar los equipos de Primera una vez definidos ascensos y descensos.
- El relevamiento sigue siendo manual. La propuesta para reducir costos es consultar fuentes generales cada dos o tres horas entre las 08 y las 24 de Argentina y hacer barridos completos al mediodía y a la noche. Falta definir horarios finales, costos y automatización en Manager TribunApp. No se activó la API de X ni se programó un bot en esta rama.
- Para redes se propuso reservar posteos o encuestas para noticias importantes y preparar un reel diario con el resumen. No se generó ni publicó ese contenido en este cambio. Pendiente de revisión antes de pasar a producción.
- Historial para revisar en Git. `22a92a6` incorporó las primeras 19 noticias, `aa959e0` quitó las iniciales, `4438795` actualizó el corte, las solapas y los recursos de clubes, `5ac945b` retiró las fuentes visibles y `ca87574` cambió el ícono de Clubes.


## Guías de uso · prueba del 16/12/2026

La rama `como-funciona` parte de `noticias` (50e8179). Fede pidió mantener ambas pruebas fuera de producción hasta revisar el lanzamiento posterior a River–Belgrano. No integrar en master sin su indicación.

Desde el signo de pregunta de la cabecera compartida o el pie de la portada se llega a `como-funciona.html`. Hay un recorrido general y ocho guías con pasos escritos y accesos a la web. Cubren plantel, mercado, formación, puntajes, opinión de la comunidad, fixture y tablas, estadísticas y cuenta. Sin juegos. Los spots de 26 segundos recrean la interfaz con el estilo del reel fijado. Se animan escudos, kits, votos y acciones de cada sección. La versión anterior con capturas de un teléfono quedó descartada. Los escenarios de partido, votos y cuenta son ejemplos locales. Formación y puntajes dependen de la fecha y la disponibilidad del partido.

Las portadas y los videos son propios. No hay videos publicados en YouTube por este cambio. Antes de reemplazar los MP4 por videos del canal, revisar que la interfaz y los pasos sigan vigentes. Los originales Full HD y las portadas están en Manager tribunapp, en `video-produccion/guias-web/animados`. Ver `ANIMACION.md` en el directorio superior. La grilla observada en Instagram de escritorio usa 3:4. Las tapas se entregan verticales 9:16 con título y marca dentro del recorte central de 1080 × 1440.
