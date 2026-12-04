# AGENTS.md: guía para agentes de IA (ChatGPT/Codex, Claude y otros)

Este archivo junta las reglas y el método de trabajo de TribunApp, sobre todo los de la rama `login` y el
juego **Futbolero**, para que cualquier agente pueda seguir el trabajo donde quedó. No reemplaza a:
- **`CLAUDE.md`**: la guía técnica completa (esquemas, funciones, convenciones). Ante una duda técnica, manda ese.
- **`PROYECTO.md`**: la foto del proyecto (objetivos, mapa del sitio, procesos, historia, pendientes).

Si algo de acá cambia (una regla, el flujo, el método de las camisetas), **actualizar este archivo** en el mismo commit.

## 1. Qué es TribunApp

Sitio estático (HTML + CSS + JS, sin build ni framework) para los hinchas de los 30 clubes de la Liga
Profesional argentina: armar la formación antes del partido, seguirlo en vivo, puntuar a los jugadores después,
estadísticas, tablas y placas para redes. Producción: **www.tribunapp.com.ar** (Vercel, sale de la rama `master`
de `federiva1/TribunApp`). Lo opera **Fede** (el dueño) a mano, con ayuda de agentes.

**Cómo hablarle a Fede:** en castellano rioplatense, claro y sin jerga técnica. Decir qué se hizo, qué
quedó aproximado y qué no se pudo; citar las fuentes con link. Nunca inventar datos: si algo no se pudo
confirmar, decirlo.

## 2. Reglas que no se rompen

- **`master` = producción.** Lo que entra a `master` sale a la web en ~1 minuto. **No trabajar en `master`**:
  el trabajo de Futbolero/login va en ramas aparte y entra a `login` por PR.
- **Nunca `push --force` a `master`.** No reescribir historia de ramas ajenas.
- **Borrar ramas o datos, tocar GitHub Actions o la configuración de Vercel: solo con OK explícito de Fede.**
- **GitHub Actions está apagado a propósito** (la cuenta fue suspendida por ~600 corridas automáticas por día).
  No reactivar crons.
- **La API key de api-sports nunca va a un commit** (ni en código, ni en logs, ni en mensajes).
- **No compartir datos personales** (mail de Fede, etc.) con servicios externos. No hacerse pasar por un
  navegador: los scripts usan el User-Agent genérico `TribunApp-kit-research/1.0`.
- **`.vercelignore`** decide qué no se publica (docs internos, `scripts/`, `.claude/`). Un archivo interno nuevo
  en la raíz se suma ahí (este `AGENTS.md` ya está).
- Commits: mensaje corto en castellano con prefijo de página o área (`campanas: …`, `data: …`). No poner
  identificadores de modelos de IA en commits, PRs ni código.

## 3. Ramas

- **`master`**: producción.
- **`login`**: **rama de lanzamiento** (desde el 3/12/2026). Tiene el login opcional (cuentas con Supabase) y el
  juego **Futbolero** (`campanas.html`, `/futbolero`) + **Armá tu plantel** (`plantel.html`). Sale de `master` y
  se le mergea `master` para no quedar atrás; pasa a `master` solo con el OK final de Fede.
- `eurotribunapp` (prototipo Champions + ligas europeas): aparte, no se toca ni se mergea hasta que Fede lo pida.
- `pizarra` (pizarra táctica, en pruebas), `campanas` (vieja, congelada, sin historia común con `master`),
  `video` (demo: **nunca mergear**).

## 4. Cómo se publica un cambio en `login`

1. Partir de `login` actualizado: `git fetch origin login` y mergear `origin/login` en la rama de trabajo.
2. Hacer los cambios, correr las pruebas (sección 8) y commitear.
3. Push de la rama de trabajo (reintentar ante errores de red).
4. Abrir un PR **hacia `login`** con descripción en castellano: qué cambia, por qué y cómo se probó.
5. Mergear el PR (merge común). Con cambios chicos el PR es solo el vehículo: se mergea enseguida.
6. Esperar el deploy de Vercel del commit del merge y pasarle a Fede el link del preview + `/futbolero`.
   (Con `gh`: `gh api "repos/federiva1/TribunApp/deployments?sha=<sha>"` → statuses → `environment_url`.)

Desde una sesión en la nube, el proxy de GitHub solo deja pushear la rama de la sesión: siempre PR.

## 5. Futbolero: qué es y dónde está

Juego de memoria con partidos históricos de campañas de clubes y de la Selección. Por partido hay tres
etapas: **"¿Te acordás del 11?"** (escribir el once en una cancha con figuritas vestidas con la ropa de ESE
partido), **Resultado** y **Goleadores**. Puntos: 1 por jugador acertado con 0–1 pistas, resultado exacto 4 /
ganador 1, goleadores hasta 4 → máximo 19 por partido. Sin login guarda el progreso en el navegador.

| Archivo | Qué hace |
|---|---|
| `campanas.html` | La página del juego |
| `js/campanas-ui.js` | Pantallas, cancha, barra de abajo, `kitFor()` (elige la ropa de cada equipo en cada partido) |
| `js/campanas-core.js` | Lógica: normalización de nombres, puntajes, `pitchLayout` (dónde va cada jugador) |
| `js/campanas-progress.js` | Progreso guardado (localStorage) |
| `js/kit-figura.js` | Dibuja la figurita (camiseta, pantalón, medias) en SVG desde un kit de `kits.json` |
| `data/campanas/catalog.json` | Las 26 campañas (colecciones) |
| `data/campanas/{campaña}.json` | Partidos de cada campaña: onces, resultado, goles, fuentes (ESPN) |
| `data/campanas/kits.json` | **Las camisetas** (ver sección 6) |
| `scripts/campanas-puestos.cjs` + `.json` | Puesto aproximado de cada jugador cuando la fuente da solo G/D/M/F |
| `scripts/kits/` | Herramientas para hacer y revisar camisetas (sección 7) |
| `scripts/test-campanas*.cjs` | Pruebas (sección 8) |

Las 6 campañas con camisetas investigadas a fondo: `boca-libertadores-2007`, `boca-liga-2022`,
`river-libertadores-2015`, `river-libertadores-2018`, `argentina-mundial-1990`, `argentina-mundial-2022`.
Las otras 20 usan camisetas genéricas con los colores de hoy del club (`js/kits.js`) hasta que se investiguen.

### Ubicación de los jugadores en la cancha (resumen; detalle en `CLAUDE.md`)
- Si ESPN da el puesto (códigos `CD-L`, `LB`, `AM-R`, …), `pitchLayout` usa una posición por código. Los códigos
  dependen del dibujo táctico: `ajustesEspn` + la tabla `DIBUJOS` corrigen los casos donde la posición de
  siempre queda mal (4-2-3-1, 4-3-3, rombo, 4-2-2-2, "M"/"F" que es el otro 9, "SW" que es el cinco).
- Si ESPN da solo G/D/M/F, `scripts/campanas-puestos.cjs` calcula un `slot` aproximado con el rol de cada
  jugador (`roles` en `campanas-puestos.json`) o el número de camiseta. Si la fuente da mal la línea de un
  jugador en un partido, se corrige en `lineas` (colección → partido → apellido → G/D/M/F) y se vuelve a
  correr `node scripts/campanas-puestos.cjs`.
- `balanceLines` reparte las líneas parejas; nadie queda justo delante de otro (sube hasta 14,5 %); los
  nombres se cortan (`room`) para no tapar la camiseta del vecino. Objetivo: **0 superposiciones** en la
  auditoría (`scripts/kits/auditoria-canchas.cjs`).

## 6. Las camisetas: `data/campanas/kits.json`

```jsonc
{
  "kits": {
    "boca-0607-titular": {            // id: club-temporada-variante
      "equipo": "Boca Juniors", "temporada": "2006-07", "nombre": "Titular Nike 2006-07",
      "camiseta": "#1f2a66", "dibujo": { "tipo": "franja", "color": "#f0d27e", "desde": 34, "hasta": 60 },
      "cuello": { "tipo": "cruzado", "color": "#1a2359" }, "short": "#1a2155", "medias": "#1a2155",
      "arquero": { "camiseta": "#4a4f5a", "short": "#1b1d22", "medias": "#4a4f5a" },
      "fuente": "De dónde sale el dibujo (siempre con link o página)"
    }
  },
  "campanas": {
    "boca-libertadores-2007": {
      "porDefecto": { "bocajuniors": "boca-0607-titular", "velezsarsfield": "velez" },   // slug → kit
      "partidos": {                                                                      // excepciones por partido
        "espn-218995": { "bocajuniors": { "kit": "boca-0607-titular-amarillo", "estado": "confirmado",
                                          "fuente": "Qué fuente ata esta ropa a ESTE partido" } }
      }
    }
  }
}
```

- `kitFor()` busca primero `partidos[partido][slug]`, después `porDefecto[slug]`; si no hay nada usa los
  colores de hoy del club (`js/kits.js`) y, si tampoco, gris.
- **`estado: "confirmado"` solo si una fuente ata esa camiseta a ESE partido** (página del partido en
  Wikipedia con el kit dibujado, crónica o foto del partido). Todo lo demás es "aproximado": la camiseta de esa
  temporada o los colores tradicionales del club (`"fuente": "Colores tradicionales del club"`).
- Todo kit lleva `fuente`. El escudo es **genérico** a propósito (nunca el real); Argentina 1990 y 2022 van
  **sin escudo** (pedido de Fede). El número no va en la camiseta: lo muestra la UI junto al nombre.
- Los campos del dibujo están documentados arriba de `js/kit-figura.js`: `corte` (raglan), `dibujo`
  (`franja`, `aros`, `bastones` con `franjas` y pesos, `banda`/`bandaR` diagonales, `mitades`, `franjaV`, `v`,
  `zigzag`, `llamas`), `laterales`, `costados`, `mangas`, `tiras` (las de Adidas, con `hasta: "hombro"` o
  `"cuello"`), `parche`, `puños` (con ribetes, `paso`, `grosor`), `cuello` (`redondo`, `v`, `cruzado`, `polo`,
  `boton`, `mao`), `short`, `shortRibete`, `shortTiras`, `shortRuedo`, `medias`, `mediasDetalle`,
  `mediasFranjas`, `arquero`. Si una camiseta necesita un detalle que no existe, se agrega el campo en
  `kit-figura.js`, se documenta arriba y se prueba que no cambien las demás.
- Después de editar `kits.json`: `python3 scripts/kits/formatear-kits.py` (deja un campo por línea).

## 7. Cómo se hacen y se optimizan las camisetas (el método)

Cada pasada repite estos pasos. La idea es mejorar por capas: primero que ningún equipo salga gris, después
que cada camiseta se parezca a la real, después que cada partido tenga la ropa que se usó ese día.

1. **Buscar la fuente de la camiseta de la temporada.** La mejor son los dibujos de kits de Wikipedia:
   - es.wikipedia "Historia del uniforme del Club Atlético X" (todas las temporadas, titular/suplente/especiales).
   - en.wikipedia: páginas de finales ("2015 Copa Libertadores finals") y de grupos/eliminatorias del Mundial,
     que traen **la ropa de cada partido** (sirven para "confirmado").
   - `python3 scripts/kits/plantillas-wikipedia.py es "<página>" <filtro>` lista cada kit con su color de
     fondo y la URL de cada parte.
2. **Bajar las plantillas**: guardar las URLs en un txt y correr `scripts/kits/bajar-plantillas.sh urls.txt`
   en segundo plano (Wikimedia corta con 429: el script espera y reintenta). Quedan en `scripts/kits/img/`
   (no se commitean).
3. **Armar la referencia**: `python3 scripts/kits/referencia.py ref.png leftarm=#hex:archivo body=#hex:archivo
   shorts=#hex:archivo socks=#hex:archivo` (`--colores archivo.png` da los colores exactos de una plantilla;
   ojo: el azul `#0000FF` de Wikipedia es un genérico, ajustarlo al tono real del club).
4. **Dibujar el kit** en `kits.json` y **compararlo**: `node scripts/kits/comparar.cjs salida.png
   kitId=ref.png …` pone nuestro dibujo al lado de la referencia. Mirar la imagen y corregir colores, franjas,
   cuello, puños, tiras, pantalón y medias hasta que se parezca. Repetir.
5. **Asignar por partido**: `porDefecto` con la camiseta de la temporada (ojo con los cambios de camiseta en
   medio del torneo: Boca 2022 usó la 2021-22 hasta el 1/7/2022 y la 2022-23 desde ahí) y excepciones en
   `partidos` (suplente, alternativa, especial). Marcar "confirmado" solo con fuente del partido.
6. **Mirar en el juego**: server local (`python3 -m http.server 3040 --bind 127.0.0.1` desde la raíz) y
   `node scripts/kits/captura-partido.cjs carpeta coleccion:partido:club` (con `RIVAL=1 ALL=1 VW=1366 VH=900`
   para ver también al rival en compu).
7. **Probar** (sección 8) y sumar una prueba en `scripts/test-campanas.cjs` si la regla nueva lo amerita
   (ej. "Argentina 2022 sin escudo", "ningún equipo sale gris").

**Qué camiseta se usó en cada partido (desde 2019 en copas, 2022 en la liga):** api-sports guarda el color de
la ropa de cada partido en `fixtures/lineups` (`response[].team.colors.player.primary` y
`.goalkeeper.primary`). Primero `fixtures?league=128&season=2022&team=451` (Boca; River es 435) para los ids,
después `fixtures/lineups?fixture=<id>`. Calibración del 4/12/2026: en los 7 partidos de Argentina 2022 coincide
con en.wikipedia (incluida la suplente ante Polonia). **Ojo:** en la liga a veces repite el color de siempre del
club aunque se haya usado otra camiseta (Boca de amarillo en La Plata y en el Monumental en marzo de 2022 figura
azul), así que sirve cuando **se aparta** del color habitual, no cuando lo repite. Solo da el color, no el
diseño. La Libertadores no tiene datos antes de 2019 (2007, 2015 y 2018 no están).

Fuentes que **no** se pueden leer desde la nube de Claude: ESPN, RSSSF, YouTube, Goal, diarios argentinos
(la red del entorno solo permite algunos hosts). Desde otra herramienta con navegador, fotos y resúmenes de
cada partido son la mejor forma de confirmar qué camiseta se usó.

## 8. Pruebas

```bash
node --test scripts/test-campanas.cjs scripts/test-campanas-journeys.cjs scripts/test-campanas-random-order.cjs scripts/test-historical-campaigns.cjs
python3 -m http.server 3040 --bind 127.0.0.1   # en otra terminal, desde la raíz (lo necesitan las de navegador)
node scripts/test-campanas-access-browser.cjs
node scripts/test-campanas-argentina-browser.cjs
node scripts/test-campanas-browser.cjs
node scripts/test-campanas-journeys-browser.cjs
node scripts/test-campanas-random-browser.cjs
node --check js/campanas-core.js js/campanas-ui.js js/kit-figura.js
node scripts/kits/auditoria-canchas.cjs /tmp/auditoria.json   # si se tocó la ubicación o el tamaño de las figuras
```

Las de navegador usan Playwright con Chromium. Las URLs amigables (`/futbolero`) son rewrites de Vercel: en el
server local se entra por `campanas.html`.

## 9. Estado y pendientes (al 4/12/2026)

**Hecho:** ubicación corregida en las 6 campañas grandes (0 superposiciones en los 336 partidos); camisetas
de las 6 campañas dibujadas desde las plantillas de Wikipedia; Selección 1990 y 2022 con la ropa confirmada de
cada partido; ningún equipo gris en esas 6. Repaso por partido del 4/12 (sección 10): Vélez–Boca 2007 con la
suplente, Boca 2022 con la suplente blanca desde Colón y tres rivales con su alternativa en la Bombonera.

**Quedan dudosos** (sin fuente que diga qué camiseta se usó; están con la titular). La lista completa, con
los partidos sin verificar, está en `scripts/kits/DUDAS-CAMISETAS.md`:
- Boca 2022, de visitante antes del 4/9/2022: San Lorenzo (`espn-635346`), Patronato (`espn-635410`), Racing
  (`espn-635433`) y Defensa y Justicia (`espn-635471`). api-sports da a Boca con camiseta clara; en esa época
  Boca tenía la suplente gris 2021-22 (es.wikipedia: todo `#EBEBEB`) y la alternativa amarilla "Casa Amarilla"
  (estrenada el 13/3/2022 en La Plata y usada en el Monumental el 20/3/2022).
- Boca–River 2022 (`espn-635508`): api-sports da a River de negro; River presentó la alternativa roja (1986) el
  7/9/2022. Está con la titular blanca.
- Otros rivales que api-sports da con otro color en la Bombonera 2022: Huracán rojo, Aldosivi blanco,
  Independiente blanco. Sin cambiar.
- River 2015: San José–River en Oruro (`espn-411929`), los dos de blanco y azul/blanco; River tenía la suplente
  negra 2014-15 y desde el 19/5/2015 la tercera roja y negra. River 2018 de visitante (Flamengo, Emelec, Santa
  Fe, Grêmio): sin choque de colores, quedan con la titular.

**Postergado por Fede (no empezar sin que lo pida):** temporizador + modo Mezcla, desafíos/ranking, reloj de
ajedrez 1 vs 1 en vivo, "Partido del día", colores de los escudos de los clubes, el error de los apellidos
cortos en otras campañas.

## 10. Bitácora del repaso de camisetas por partido

Formato: campaña · partido · qué se verificó · fuente · estado.

- boca-libertadores-2007 · final ida y vuelta (`espn-218994`, `espn-218995`) · Boca titular en la Bombonera; en
  Porto Alegre titular con pantalón y medias amarillas · switchimageproject, El Gráfico, Diario Panorama · confirmado.
- boca-libertadores-2007 · Vélez–Boca (`espn-216615`) · Boca con la suplente 2006-07 (`boca-0607-suplente`,
  blanca con rayitas azules) · enunabaldosa.com "Boca pijama Nike 2007" (se usó ante Vélez en la Copa; el único
  de visitante es este) + Fede · confirmado.
- boca-libertadores-2007 · resto de visitante (Bolívar, Toluca, Cienciano, Libertad, Cúcuta) · sin choque de
  colores, titular · aproximado.
- river-libertadores-2018 · Racing–River ida (`espn-511433`) suplente roja; Independiente–River ida
  (`espn-526517`) alternativa violeta; finales · Bolavip, Líbero, Elonce, Footy Headlines · confirmado.
- river-libertadores-2015 · las dos finales con Tigres · en.wikipedia 2015 Copa Libertadores finals · confirmado.
- boca-liga-2022 · Boca–Banfield (`espn-635341`) estreno de la titular 2022-23 · Goal · confirmado.
- boca-liga-2022 · Colón–Boca (`espn-635496`) estreno de la suplente blanca 2022-23 (`boca-2223-suplente`) ·
  MDZ + api-sports · confirmado. Lanús, Sarmiento y Newell's de visitante con la misma · api-sports · aproximado.
- boca-liga-2022 · en la Bombonera, Arsenal (`espn-635650`), Tigre (`espn-635301`) y Rosario Central
  (`espn-635449`) de blanco · api-sports · aproximado (el diseño de esas alternativas es aproximado).
- argentina-mundial-1990 y 2022 · los 14 partidos · páginas de cada partido/grupo en en.wikipedia · confirmado.
