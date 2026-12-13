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

## Seguridad

- **La clave de api-sports nunca va a un commit** (el repo es público). Vive en `scripts/.apikey`
  (en `.gitignore`) o en la variable `API_SPORTS_KEY`. Los scripts arman el header con
  `apikey.api_headers()`, nunca a mano.
- `.vercelignore` decide qué no se publica. Si agregás un archivo interno en la raíz, sumalo ahí.
- No volver a correr `scripts/migrar_votos_formaaajcion.py --execute` (duplica votos).
- La carpeta `tribunapp-deploy` de la compu de Fede es un **respaldo congelado**: nunca publicar desde
  ahí (`vercel --prod`). El único camino a producción es `master`.
- Ramas especiales: `video` **nunca se mergea**; `login` y `pizarra` están en pruebas.

## Cómo hablarle a Fede

En español rioplatense y sin tecnicismos: qué cambió para el hincha y qué tiene que hacer él, si algo.
