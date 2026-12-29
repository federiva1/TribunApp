# AGENTS.md

Instrucciones para cualquier agente de IA que trabaje en este repo (ChatGPT / Codex, Claude u otro).
Claude lee además `CLAUDE.md`; **esa guía técnica vale igual para vos**: leela antes de tocar código.

## Qué es

TribunApp: sitio estático (HTML + CSS + JS, sin build ni framework) para los hinchas de los 30 clubes
de la Liga Profesional argentina: armar la formación antes de cada partido, seguirlo en vivo y
puntuar a los jugadores después. Producción: **www.tribunapp.com.ar**, en Vercel. Datos en `data/`,
votos en Supabase, scripts de Python en `scripts/`.

Documentos (ninguno se publica en la web):
- **`PROYECTO.md`**: la foto completa del proyecto: objetivos, mapa del sitio, procesos, historia,
  decisiones, problemas conocidos y pendientes.
- **`CLAUDE.md`**: la guía técnica detallada: esquemas de datos, funciones y convenciones de código.
- **`FLUJO.md`**: histórico, no describe el flujo actual.

Si estos documentos y el código no coinciden, manda el código, y se corrigen los documentos.

## Una sola fuente de verdad: `master` en GitHub

Fede trabaja en **tres lugares**: Claude en la nube, ChatGPT y su compu. No comparten carpeta: se
sincronizan **solo a través de GitHub** (`federiva1/TribunApp`, rama `master`). Lo que está en
`master` es lo que sale en la web (Vercel publica cada commit en ~1 minuto).

1. **Empezá siempre desde lo último de `master`** (`git pull --rebase origin master`, o una tarea
   nueva creada desde `master`). Otro agente pudo haber cambiado algo hace un rato.
2. **Terminá con el cambio en `master`.** Nada queda guardado solo en tu entorno: lo que no llega a
   `master` no existe para los otros dos.
   - Si podés pushear a `master` (desde la compu): commit y `git push origin master`.
   - Si no podés (nube): rama + PR + squash-merge. Si no podés mergear, avisale a Fede que el PR quedó
     abierto: hasta que se mergea, los otros no lo ven.
3. **Commits chicos y seguidos**, no ramas que vivan días: así los otros se enteran rápido y no hay
   choques.
4. **Si chocás con un cambio de otro** (conflicto al hacer pull o merge), no lo pises: integralo. Si no
   está claro qué versión vale, preguntale a Fede.
5. **Nunca `--force` a `master`** ni reescribir su historia.
6. **Si cambiás cómo funciona algo, actualizá `PROYECTO.md`** (y `CLAUDE.md` si es técnico) en el
   mismo cambio: es la forma en que se enteran los otros agentes.
7. Al terminar, contale a Fede qué cambió y en qué commit o PR.

## Antes de publicar

- **Datos** (`data/`): correr `python scripts/check_datos.py`. Si falla, no se commitea (algo se
  perdería: un fixture que achica, un resultado que se borra, un JSON roto).
- **Código**: `node --check` de los `<script>` inline que tocaste y probar la página con un server
  local (`python -m http.server` en la raíz). Ojo: el proxy `/api/...` y las URLs amigables
  (`/river`, `/puntuar/...`) solo existen en Vercel; en local se prueba con `club.html?c=…`.
- Mensajes de commit en español: `data: …` para datos, `<página>: …` para código
  (`club: …`, `index: …`).

## Lo que no se hace sin el OK explícito de Fede

- **Cambios muy grandes**: van por PR y Fede mira el preview de Vercel antes de mergear.
- **GitHub Actions**: está apagado a propósito y los crons comentados. No reactivarlos.
- **Configuración de Vercel** (`vercel.json`: headers, CSP, rewrites).
- **Borrar ramas o datos.**
- **Supabase de producción**: SQL, permisos, políticas y configuración de Auth (proveedores, URLs de
  retorno). Se ensaya antes con `scripts/check_permisos.mjs` y `scripts/PRUEBAS_CUENTAS.md`, y
  Fede lo aplica o lo aprueba. Subir un `.sql` al repo no lo ejecuta.

## Seguridad

- **La clave de api-sports nunca va a un commit** (el repo es público). Vive en `scripts/.apikey`
  (en `.gitignore`) o en la variable `API_SPORTS_KEY`. Los scripts arman el header con
  `apikey.api_headers()`, nunca a mano.
- `.vercelignore` decide qué no se publica. Si agregás un archivo interno en la raíz, sumalo ahí.
- No volver a correr `scripts/migrar_votos_formaaajcion.py --execute` (duplica votos).
- La carpeta `tribunapp-deploy` de la compu de Fede es un **respaldo congelado**: nunca publicar desde
  ahí (`vercel --prod`). El único camino a producción es `master`.
- Ramas especiales: `video` **nunca se mergea**; `login` y `pizarra` están en pruebas.
- **No mandar votos de prueba a producción.** Para probar votos y cuentas usá la copia local
  (`scripts/PRUEBAS_CUENTAS.md`) o los previews, que tienen el envío bloqueado.
- **Todo dato que escribe un hincha** (alias, jugador inventado, nombre de plantel) se muestra con
  `textContent` o escapado (`esc`/`escapeHtml`). Nunca con `innerHTML` crudo: la CSP permite scripts
  dentro del HTML y la sesión vive en el navegador, así que una inyección podría robar el acceso.
- **Votar como invitado y armar el plantel en el navegador no tienen que depender de una librería
  externa.** Las copias de js/vendor/ conservan la integridad SRI. Probar también con el SDK bloqueado.
- Un script de terceros nuevo va con `integrity` (SRI) y `crossorigin`, y su dominio en la CSP de
  `vercel.json` (eso es configuración de Vercel: con OK).

## Revisión del 14/12/2026

La revisión de Claude sobre #440 y las correcciones posteriores están al final de PROYECTO.md.
Ya se sirven las bibliotecas locales, se corrigieron las rutas y los avisos y se desactivó Email
en producción. Google sigue habilitado.

- La limpieza de db/limpieza_post_002.sql ya se aplicó con aprobación de Fede y ensayo con reversión.
  El respaldo resguardo_antes_002 se conserva hasta el 21/12/2026 (decisión de Fede del 15/12).
  Desde ese día se puede borrar, confirmando con Fede antes de ejecutarlo. Mientras exista, una
  baja de cuenta también se borra de la copia de perfiles.
- Si no se puede leer el plantel de la cuenta se ofrece una copia temporal del plantel base.
  No importar, sincronizar ni reemplazar automáticamente el borrador o el plantel de la cuenta.
- Antes de activar la 003, sumar la carga del calendario a /actualizar-fecha.

## Ramas en curso: campañas de 2001 y 2014

El juego de la previa con partidos históricos está en dos ramas, sin publicar. Fede decide cuándo sale cada una:
primero la de Racing y después los torneos completos.

- **`claude/previa-racing`**: `previa-racing.html`, con las campañas de Racing en el Apertura 2001 y la
  Transición 2014. Terminada.
- **`claude/previa-torneos-2001-2014`**: `apertura-2001.html` y `transicion-2014.html`, con los 20 equipos de
  cada torneo. Incluye también la página de Racing.

Antes de tocar algo:
- Leé las secciones de estas campañas al final de `CLAUDE.md` de cada rama. Ahí están las fuentes, el orden de los
  generadores y cómo se dibuja una camiseta.
- Los JSON de `data/campanas/` se generan con los scripts. Se corrigen los datos de `scripts/datos/` o las
  camisetas de `scripts/previa-racing-kits.py` y `scripts/torneos-kits.py`, nunca el JSON a mano.
- Lo de Racing se corrige en su rama y se pasa a la de los torneos con cherry-pick. No mergear una rama en la otra:
  la de Racing borró los archivos del Apertura 2001 completo, así que el merge choca y puede borrarlos.
- Las fotos que manda Fede mandan sobre los cuadros de video. No se inventan formaciones, goles ni camisetas.

Pendiente:
- Ver el frente de estas suplentes de 2001: Huracán azul y las blancas de Colón, Chacarita, Central y Newell's.
- Buzos de arqueros. En 2001, Newell's (no se vio nunca) y los de Huracán y Gimnasia (de lejos). En 2014, el blanco de
  Gimnasia (de lejos), el negro de Estudiantes y el de River en la fecha 18 (de espaldas) y los de Arsenal, Godoy Cruz
  y Tigre (sin ver de cerca). Los demás se vieron de cerca, pero no en todas las fechas: donde no se vio va el habitual.
- Los 29 partidos del Apertura 2001 sin los dos onces (la lista está en `CLAUDE.md` de la rama de los torneos).
- Los partidos en los que no se vio qué camiseta usó un equipo llevan `"estado": "probable"` en
  `data/campanas/kits.json`. Son 23 casos, todos de 2001 (`SIN_VER_2001` en `scripts/torneos-kits.py`).

## Cómo hablarle a Fede

En español rioplatense y sin tecnicismos: qué cambió para el hincha y qué tiene que hacer él, si algo.
