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

## Rama noticias · interfaz elegida el 16/12/2026

Fede eligió la interfaz de Claude para el mercado de pases y el rediseño del inicio y del header
(una sola lista por día con destacada, Lo último en la solapa Clubes, bloque del mercado en cada club,
`css/header.css` y `css/inicio.css`). Está en la rama `noticias`, no en `master`.

- Seguir sobre esa interfaz; no volver a Lista, Columnas ni el tablero del piloto.
- La guía completa está en PROYECTO.md, "Interfaz elegida de Noticias y Mercado" → "Para Codex: cómo
  seguir desde acá". Las reglas editoriales de `data/mercado.json` no cambiaron.
- Antes de subir un cambio del mercado o del inicio: `node scripts/test-mercado-browser.cjs` con el
  server local en el puerto 3031.
- Llevarlo a `master` es un cambio grande: va por PR, con la preview de Vercel y el OK de Fede.

## Cómo hablarle a Fede

En español rioplatense y sin tecnicismos: qué cambió para el hincha y qué tiene que hacer él, si algo.
