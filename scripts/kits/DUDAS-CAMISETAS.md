# Camisetas con dudas (Futbolero)

Partidos de las campañas de clubes donde no hay una fuente que diga qué camiseta usó cada equipo ese día.
Lo confirmado está en `data/campanas/kits.json` con `"estado": "confirmado"`; el método y las fuentes, en `AGENTS.md` §7 y §10.
Para cerrar una duda: buscar una foto o un video del partido, cambiar `kits.json` (`campanas → partidos`) con la fuente y borrar la línea de acá.

## 1. Hay indicios de que se usó otra camiseta

- **River · Libertadores 2015** · San José 2 — 0 River Plate (19 de feb de 2015, `espn-411929`): San José juega de blanco y azul: River seguramente cambió. Tenía la suplente negra 2014-15.
- **Boca · Liga 2022** · San Lorenzo 2 — 1 Boca Juniors (09 de jul de 2022, `espn-635346`): api-sports da a Boca con camiseta clara. En esa época tenía la suplente gris 2021-22 y la alternativa amarilla "Casa Amarilla". San Lorenzo es azulgrana.
- **Boca · Liga 2022** · Patronato 3 — 0 Boca Juniors (31 de jul de 2022, `espn-635410`): api-sports da a Boca con camiseta clara (¿gris 2021-22 o amarilla "Casa Amarilla"?).
- **Boca · Liga 2022** · Racing Club 0 — 0 Boca Juniors (14 de ago de 2022, `espn-635433`): api-sports da a Boca con camiseta clara; la gris contra Racing chocaría, quizás fue la amarilla.
- **Boca · Liga 2022** · Defensa y Justicia 0 — 1 Boca Juniors (21 de ago de 2022, `espn-635471`): api-sports da a Boca con camiseta clara; la amarilla contra Defensa chocaría, quizás fue la gris.
- **Boca · Liga 2022** · Boca Juniors 1 — 0 River Plate (11 de sept de 2022, `espn-635508`): api-sports da a River de negro; River presentó la alternativa roja (1986) el 7/9/2022. Está con la titular blanca.

## 2. Rivales que quizás usaron alternativa (Boca 2022, en la Bombonera)

- Boca Juniors 0 — 0 Huracán (19 de sept de 2022, `espn-635537`): Huracán: api-sports lo da de rojo en la Bombonera.
- Boca Juniors 1 — 0 Vélez Sarsfield (02 de oct de 2022, `espn-635564`): Vélez: api-sports lo da de azul (puede ser el color que el proveedor pone por defecto).
- Boca Juniors 2 — 1 Aldosivi (09 de oct de 2022, `espn-635596`): Aldosivi: api-sports lo da de blanco.
- Boca Juniors 2 — 2 Independiente (23 de oct de 2022, `espn-635629`): Independiente: api-sports lo da de blanco.

## 3. Sin verificar: se supuso la camiseta de siempre

Sin fuente del día. Tienen la titular de la temporada porque los colores no chocan; puede haber sorpresas (como pasó con Vélez–Boca 2007).

- **Boca · Libertadores 2007** (11): Bolívar 0 — 0 Boca Juniors (14 de feb de 2007, visitante); Boca Juniors 1 — 0 Club Sportivo Cienciano (01 de mar de 2007, local); Toluca 2 — 0 Boca Juniors (15 de mar de 2007, visitante); Boca Juniors 3 — 0 Toluca (22 de mar de 2007, local); Club Sportivo Cienciano 3 — 0 Boca Juniors (04 de abr de 2007, visitante); Boca Juniors 7 — 0 Bolívar (26 de abr de 2007, local); Boca Juniors 3 — 0 Vélez Sarsfield (02 de may de 2007, local); Boca Juniors 1 — 1 Libertad (17 de may de 2007, local); Libertad 0 — 2 Boca Juniors (24 de may de 2007, visitante); Cúcuta Deportivo 3 — 1 Boca Juniors (31 de may de 2007, visitante); Boca Juniors 3 — 0 Cúcuta Deportivo (07 de jun de 2007, local).
- **River · Libertadores 2015** (11): River Plate 1 — 1 Tigres UANL (05 de mar de 2015, local); Juan Aurich 1 — 1 River Plate (12 de mar de 2015, visitante); River Plate 1 — 1 Juan Aurich (19 de mar de 2015, local); Tigres UANL 2 — 2 River Plate (08 de abr de 2015, visitante); River Plate 3 — 0 San José (15 de abr de 2015, local); River Plate 1 — 0 Boca Juniors (07 de may de 2015, local); Boca Juniors 0 — 0 River Plate (14 de may de 2015, visitante); River Plate 0 — 1 Cruzeiro (21 de may de 2015, local); Cruzeiro 0 — 3 River Plate (27 de may de 2015, visitante); River Plate 2 — 0 Guaraní (14 de jul de 2015, local); Guaraní 1 — 1 River Plate (21 de jul de 2015, visitante).
- **River · Libertadores 2018** (10): Flamengo 2 — 2 River Plate (28 de feb de 2018, visitante); River Plate 0 — 0 Independiente Santa Fe (05 de abr de 2018, local); Emelec 0 — 1 River Plate (19 de abr de 2018, visitante); River Plate 2 — 1 Emelec (26 de abr de 2018, local); Independiente Santa Fe 0 — 1 River Plate (03 de may de 2018, visitante); River Plate 0 — 0 Flamengo (23 de may de 2018, local); River Plate 3 — 0 Racing Club (29 de ago de 2018, local); River Plate 3 — 1 Independiente (02 de oct de 2018, local); River Plate 0 — 1 Grêmio (23 de oct de 2018, local); Grêmio 1 — 2 River Plate (30 de oct de 2018, visitante).
- **Boca · Liga 2022** (16): Boca Juniors 2 — 1 Arsenal Sarandi (05 de jun de 2022, local); Central Córdoba (Santiago del Estero) 1 — 0 Boca Juniors (12 de jun de 2022, visitante); Boca Juniors 5 — 3 Tigre (15 de jun de 2022, local); Barracas Central 1 — 3 Boca Juniors (19 de jun de 2022, visitante); Boca Juniors 1 — 2 Unión (Santa Fe) (24 de jun de 2022, local); Boca Juniors 1 — 0 Talleres (Córdoba) (16 de jul de 2022, local); Argentinos Juniors 2 — 0 Boca Juniors (19 de jul de 2022, visitante); Boca Juniors 3 — 1 Estudiantes de La Plata (24 de jul de 2022, local); Boca Juniors 2 — 1 Platense (06 de ago de 2022, local); Boca Juniors 0 — 0 Rosario Central (17 de ago de 2022, local); Boca Juniors 2 — 1 Atlético Tucumán (28 de ago de 2022, local); Lanús 0 — 1 Boca Juniors (14 de sept de 2022, visitante); Godoy Cruz Antonio Tomba 0 — 1 Boca Juniors (23 de sept de 2022, visitante); Sarmiento (Junín) 0 — 1 Boca Juniors (12 de oct de 2022, visitante); Newell's Old Boys 2 — 0 Boca Juniors (16 de oct de 2022, visitante); Gimnasia La Plata 1 — 2 Boca Juniors (20 de oct de 2022, visitante).

Las campañas de la Selección (1990 y 2022) están confirmadas partido por partido con en.wikipedia.
