"""Genera los diagramas de la explicación de TribunApp (SVG -> PNG con Playwright).

    python explicacion-tribuna/fuente/diagramas.py

Escribe explicacion-tribuna/diagramas/*.png. Cada diagrama es una lista de cajas y flechas
con coordenadas a mano (lienzo de 1600 px de ancho)."""
import os
from pathlib import Path
from html import escape

OUT = Path(__file__).resolve().parent.parent / 'diagramas'

COL = {   # header, fondo
    'ext':  ('#d9822b', '#fdf3e7'),   # fuentes externas
    'py':   ('#7b5ea7', '#f3eefa'),   # scripts
    'data': ('#2f8f5b', '#eaf6ef'),   # archivos de datos
    'git':  ('#3d4451', '#eef0f3'),   # github
    'ver':  ('#111111', '#f2f2f2'),   # vercel
    'web':  ('#2563b8', '#eaf1fb'),   # páginas
    'sb':   ('#1f9e8f', '#e6f6f4'),   # supabase
    'gente':('#c0392b', '#fbecea'),   # hincha
    'op':   ('#b8860b', '#fbf5e3'),   # operación manual
    'gris': ('#6b7280', '#f4f5f7'),
}


class D:
    def __init__(self, w, h, titulo=None):
        self.w, self.h, self.parts, self.b = w, h, [], {}
        if titulo:
            self.parts.append(f'<text x="{w/2}" y="40" text-anchor="middle" font-size="30" font-weight="700" fill="#1f2937">{escape(titulo)}</text>')

    def box(self, k, x, y, w, h, titulo, lineas=(), c='web', fs=19):
        hc, bg = COL[c]
        self.b[k] = (x, y, w, h)
        p = [f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="14" fill="{bg}" stroke="{hc}" stroke-width="2.5"/>',
             f'<path d="M{x},{y+14} a14,14 0 0 1 14,-14 h{w-28} a14,14 0 0 1 14,14 v30 h-{w} z" fill="{hc}"/>',
             f'<text x="{x+w/2}" y="{y+31}" text-anchor="middle" font-size="20" font-weight="700" fill="#fff">{escape(titulo)}</text>']
        for i, l in enumerate(lineas):
            bold = l.startswith('*')
            l = l.lstrip('*')
            fw = ' font-weight="700"' if bold else ''
            p.append(f'<text x="{x+16}" y="{y+72+i*(fs+8)}" font-size="{fs}" fill="#1f2937"{fw}>{escape(l)}</text>')
        self.parts += p

    def pt(self, k, lado, f=0.5):
        x, y, w, h = self.b[k]
        return {'t': (x + w*f, y), 'b': (x + w*f, y + h), 'l': (x, y + h*f), 'r': (x + w, y + h*f)}[lado]

    def flecha(self, pts, label=None, dash=False, color='#374151', lpos=None, lseg=0, both=False):
        d = ' '.join(f'{px},{py}' for px, py in pts)
        extra = ' stroke-dasharray="9 7"' if dash else ''
        ms = ' marker-start="url(#a0)"' if both else ''
        self.parts.append(f'<polyline points="{d}" fill="none" stroke="{color}" stroke-width="2.6"{extra} marker-end="url(#a)"{ms}/>')
        if label:
            (x1, y1), (x2, y2) = pts[lseg], pts[lseg+1]
            lx, ly = lpos or ((x1+x2)/2, (y1+y2)/2)
            lines = label.split('\n')
            wmax = max(len(s) for s in lines) * 9.6 + 18
            hh = 26 * len(lines) + 6
            self.parts.append(f'<rect x="{lx-wmax/2}" y="{ly-hh/2}" width="{wmax}" height="{hh}" rx="8" fill="#ffffff" stroke="#d1d5db"/>')
            for i, s in enumerate(lines):
                self.parts.append(f'<text x="{lx}" y="{ly-hh/2+22+i*26}" text-anchor="middle" font-size="17" fill="#111827">{escape(s)}</text>')

    def nota(self, x, y, texto, fs=17, color='#4b5563', anchor='start', bold=False):
        for i, s in enumerate(texto.split('\n')):
            fw = ' font-weight="700"' if bold else ''
            self.parts.append(f'<text x="{x}" y="{y+i*(fs+7)}" font-size="{fs}" fill="{color}" text-anchor="{anchor}"{fw}>{escape(s)}</text>')

    def svg(self):
        return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{self.w}" height="{self.h}" viewBox="0 0 {self.w} {self.h}" '
                f'font-family="Liberation Sans, Arial, sans-serif">'
                '<defs><marker id="a" markerUnits="userSpaceOnUse" markerWidth="16" markerHeight="16" refX="14" refY="8" orient="auto">'
                '<path d="M0,0 L16,8 L0,16 z" fill="#374151"/></marker>'
                '<marker id="a0" markerUnits="userSpaceOnUse" markerWidth="16" markerHeight="16" refX="2" refY="8" orient="auto">'
                '<path d="M16,0 L0,8 L16,16 z" fill="#374151"/></marker></defs>'
                f'<rect width="100%" height="100%" fill="#ffffff"/>' + ''.join(self.parts) + '</svg>')


def arquitectura():
    d = D(1600, 760, 'Esquema general: de dónde sale cada cosa y cómo llega a la web')
    d.box('as', 80, 90, 290, 170, 'api-sports', ['Fixtures y horarios', 'Estados y resultados', 'Formaciones y eventos', 'en vivo · Tablas'], 'ext')
    d.box('fm', 80, 300, 290, 170, 'FotMob', ['Estadísticas por jugador', 'Posiciones reales', 'en cancha · Mapas', 'de calor · Planteles'], 'ext')
    d.box('py', 450, 90, 320, 200, 'Scripts Python', ['cierre_rapido.py', 'fetch_liga_fixtures.py', 'fetch_planteles_liga.py', '*Los corre Claude', '*con las skills (a mano)'], 'py')
    d.box('da', 450, 340, 320, 200, 'Archivos data/ (JSON)', ['fixtures/liga.json, copas.json', 'partidos/{id}.json (fichas)', 'planteles/{club}.json', 'mapas/{id}.json', '+ ajustes a mano (overrides)'], 'data', fs=17)
    d.box('gh', 850, 90, 300, 170, 'GitHub · master', ['Fuente de verdad', 'Todo el código', 'y los datos', 'Actions: apagado'], 'git')
    d.box('ve', 850, 330, 300, 210, 'Vercel', ['Hosting del sitio', 'Edge functions:', 'api/apisports.js (con', 'la key) y api/fotmob.js', ''], 'ver')
    d.box('web', 1230, 90, 330, 250, 'www.tribunapp.com.ar', ['El navegador del hincha', 'Páginas HTML + JS', 'Lee los JSON de data/', 'En vivo: pide al proxy', 'cada 60 segundos'], 'web')
    d.box('sb', 1230, 420, 330, 170, 'Supabase', ['Base de datos de votos', 'formaciones', 'puntajes', '(un voto por dispositivo)'], 'sb')
    d.flecha([d.pt('as', 'r'), (450, 175)], 'datos')
    d.flecha([d.pt('fm', 'r'), (410, 385), (410, 230), (450, 230)], 'datos', lseg=0)
    d.flecha([d.pt('py', 'b'), d.pt('da', 't')], 'escriben')
    d.flecha([d.pt('da', 'r', 0.35), (810, 410), (810, 175), (850, 175)], 'commit\n+ push', lseg=1, lpos=(810, 330))
    d.flecha([d.pt('gh', 'b'), d.pt('ve', 't')], 'publica solo (~1 min)')
    d.flecha([d.pt('ve', 'r', 0.25), (1190, 382), (1190, 215), (1230, 215)], 'sirve\npáginas\ny JSON', lseg=1, lpos=(1190, 290))
    d.flecha([d.pt('web', 'b', 0.5), d.pt('sb', 't', 0.5)], 'guarda y lee votos', both=True)
    d.flecha([d.pt('ve', 'b', 0.5), (1000, 660), (40, 660), (40, 175), (80, 175)], 'EN VIVO: el proxy consulta api-sports y, si falta algo, FotMob', dash=True, lseg=1, lpos=(520, 660))
    d.flecha([(40, 385), (80, 385)], dash=True)
    d.nota(1230, 640, 'Naranja: fuentes externas · Violeta: scripts\nVerde: datos · Azul: la web · Turquesa: votos', fs=16)
    return d


def mapa_sitio():
    d = D(1600, 900, 'Mapa del sitio: páginas y cómo se navega entre ellas')
    d.box('idx', 600, 70, 400, 190, 'Inicio  /', ['EN JUEGO (partidos en vivo)', 'Posiciones por zona', 'Cuadro de playoffs', 'Copas (cruces o campeón)'], 'web')
    d.box('fx', 40, 330, 330, 190, 'Fixture', ['Por fecha (liga) y por ronda', '⓪ Armá tu formación', '① Ficha  ② Estadísticas', '③ Puntuar jugadores'], 'web', fs=18)
    d.box('tb', 410, 330, 250, 160, 'Tablas', ['Torneo actual (zonas)', 'Anual', 'Promedios'], 'web', fs=18)
    d.box('et', 700, 330, 290, 160, 'Estadísticas', ['Goleadores y asistidores', 'Los 30 clubes →', 'stats de cada club'], 'web', fs=18)
    d.box('ta', 1030, 330, 250, 160, 'TribunApp', ['Votos de la gente', 'de los 30 clubes'], 'web', fs=18)
    d.box('club', 1320, 330, 250, 240, 'Club  /boca', ['Formación', 'Puntajes', 'Estadísticas', 'Est. TribunApp', 'Ver fechas'], 'web', fs=18)
    d.box('pu', 40, 620, 330, 190, 'Landing del partido', ['/armar/boca-river', '/puntuar/boca-river', 'Elegís club → Formación', 'o Puntajes de ese club'], 'web', fs=18)
    d.box('fi', 450, 620, 320, 190, 'Ficha del partido', ['estadisticas.html?p=id', 'Estadísticas · Formaciones', '(mapa de calor por jugador)', '· Tabla de jugadores'], 'web', fs=17)
    d.box('eq', 850, 620, 300, 190, 'Stats del club', ['equipo.html', 'Tabla FotMob sumada', 'por partidos · Excel', '1 partido = su ficha'], 'web', fs=18)
    d.box('te', 1230, 650, 340, 160, 'Votos del club', ['tribunapp-equipo.html', 'Formaciones y puntajes', 'por partido y acumulado'], 'web', fs=18)
    d.nota(1010, 290, 'menú del encabezado (en todas las páginas)', fs=17)
    for k in ('fx', 'tb', 'et', 'ta'):
        x, y, w, h = d.b[k]
        d.flecha([(x + w/2, 260 + 40), (x + w/2, y)])
    d.parts.insert(len(d.parts) - 8, f'<line x1="205" y1="300" x2="1155" y2="300" stroke="#374151" stroke-width="2.6"/>')
    d.flecha([(800, 260), (800, 300)])
    d.flecha([d.pt('idx', 'r'), (1445, 165), d.pt('club', 't')], 'tocar un escudo', lseg=0)
    d.flecha([d.pt('fx', 'b', 0.5), d.pt('pu', 't', 0.5)], 'link ⓪ / ③')
    d.flecha([d.pt('fx', 'r', 0.85), (410, 491), (410, 560), (610, 560), d.pt('fi', 't')], 'ficha completa', lseg=2)
    d.flecha([d.pt('pu', 'r', 0.3), (410, 677), (410, 865), (1588, 865), (1588, 450), (1570, 450)], 'abre el club en Formación o Puntajes', lseg=2, lpos=(930, 865))
    d.flecha([(900, 490), (900, 620)])
    d.flecha([(1250, 490), (1250, 650)])
    d.flecha([(1370, 570), (1370, 595), (1050, 595), (1050, 620)], 'tile Estadísticas', lseg=1, lpos=(1150, 595))
    d.flecha([(1500, 570), (1500, 650)], 'tile Est. TribunApp', lpos=(1470, 612))
    return d


def ciclo():
    d = D(1600, 820, 'Ciclo de un partido: qué ve el hincha y qué hacemos nosotros')
    etapas = [('Días antes', ['Refrescar fixtures', '(horarios y', 'postergaciones)'], ['Arma su formación', 'para el próximo', 'partido y la vota']),
              ('Día del partido', ['Placa "partidos', 'de hoy"', ''], ['Sigue votando', 'formación y ve', 'la de la gente']),
              ('~30 min antes', ['Placa de', 'formaciones', 'confirmadas'], ['Formación cerrada', 'al empezar el', 'partido']),
              ('En juego', ['Nada: el vivo', 'es automático', '(proxy + FotMob)'], ['Marcador, cancha', 'y estadísticas', 'en vivo']),
              ('Al terminar', ['CERRAR EL', 'PARTIDO + placa', '"final"'], ['Se abren los', 'puntajes y la', 'ficha completa']),
              ('48 h después', ['Nada: los', 'puntajes se', 'cierran solos'], ['Ve promedios y', 'el acumulado', 'de la gente'])]
    x0, ancho, gap = 40, 240, 12
    d.nota(40, 120, 'Nosotros\n(Fede + Claude)', fs=19, color='#b8860b', bold=True)
    d.nota(40, 545, 'El hincha', fs=19, color='#c0392b', bold=True)
    for i, (t, op, h) in enumerate(etapas):
        x = x0 + i * (ancho + gap) + 30
        d.box(f'op{i}', x, 170, ancho - 30, 175, t, op, 'op', fs=18)
        d.box(f'h{i}', x, 590, ancho - 30, 175, t, h, 'gente', fs=18)
        cx = x + (ancho - 30) / 2
        d.parts.append(f'<circle cx="{cx}" cy="468" r="15" fill="#2563b8"/>')
        d.flecha([(cx, 345), (cx, 449)], color='#9ca3af')
        d.flecha([(cx, 487), (cx, 590)], color='#9ca3af')
    d.parts.insert(1, '<line x1="70" y1="468" x2="1560" y2="468" stroke="#2563b8" stroke-width="5"/>')
    d.parts.insert(2, '<path d="M1560,456 L1585,468 L1560,480 z" fill="#2563b8"/>')
    d.nota(1580, 445, 'tiempo', anchor='end', fs=16, color='#2563b8')
    return d


def cierre():
    d = D(1600, 1180, 'Cerrar un partido ("cerrá Boca vs River")')
    x, w = 420, 760
    pasos = [
        ('p1', '1 · ¿Hay partidos para cerrar?', ['cierre_rapido.py --check: busca partidos que arrancaron', 'hace 100 a 210 minutos y siguen sin terminar (sin API)'], 'py'),
        ('p2', '2 · Preguntar el estado a api-sports', ['cierre_rapido.py consulta el partido por su id (marca el FT al', 'instante). Si sigue en juego (penales, alargue), se espera'], 'ext'),
        ('p3', '3 · Marcar el resultado en liga.json', ['FT + goles + penales + ganador (playoffs).', 'Con esto el cuadro de playoffs y las tablas se actualizan'], 'data'),
        ('p4', '4 · Armar la ficha del partido', ['fetch_liga_partidos.py: base de api-sports (formaciones, goles,', 'cambios) + estadísticas de FotMob → data/partidos/{id}.json'], 'py'),
        ('p5', '5 · Mapas de calor y tabla xG', ['fetch_mapas.py → data/mapas/{id}.json (sale solo)', 'build_tabla_xg.py recalcula la tabla xG'], 'py'),
        ('p6', '6 · Red de seguridad', ['check_datos.py: frena si se pierde algún partido o ficha,', 'o si un JSON quedó roto. Si falla, no se publica'], 'op'),
        ('p7', '7 · Publicar', ['Commit "data: cierre …" → master (desde la nube: PR +', 'merge) → Vercel lo pone en la web en ~1 minuto'], 'git'),
        ('p8', '8 · Verificar y compartir', ['Se comprueba en la web que está la ficha y el FT.', 'Link para puntuar: tribunapp.com.ar/puntuar/boca-river'], 'web'),
    ]
    y = 70
    for i, (k, t, l, c) in enumerate(pasos):
        d.box(k, x, y, w, 115, t, l, c, fs=18)
        if i:
            d.flecha([(x + w/2, y - 22), (x + w/2, y)])
        y += 137
    d.box('r', 1230, 360, 340, 210, 'Resultado', ['Puntajes abiertos 48 h', 'Ficha completa con', 'estadísticas y mapas', 'Cuadro y tablas al día', 'Link para compartir'], 'gente', fs=18)
    d.flecha([d.pt('p8', 'r'), (1400, d.pt('p8', 'r')[1]), d.pt('r', 'b')])
    d.box('c1', 30, 210, 350, 190, 'Pasaron más de 3,5 h', ['cierre_rapido ya no lo toma:', 'fetch_liga_partidos.py', '--date AAAA-MM-DD', '+ fetch_liga_fixtures.py'], 'gris', fs=17)
    d.box('c2', 30, 430, 350, 170, 'api-sports caído', ['cerrar_partido_fotmob.py', '--api-id <id>', '(todo desde FotMob)'], 'gris', fs=17)
    d.box('c3', 30, 630, 350, 170, 'Partido de copa', ['Lo toma el mismo cierre;', 'después', 'fetch_copas_fixtures.py'], 'gris', fs=17)
    d.box('c4', 30, 830, 350, 190, 'Cruce repetido', ['Playoff con el mismo local', 'y visitante que en la fase', 'regular: la ficha va con', 'sufijo (…-cuartos)'], 'gris', fs=17)
    d.nota(205, 195, 'Casos especiales', anchor='middle', fs=19, bold=True, color='#374151')
    for k in ('c1', 'c2', 'c3', 'c4'):
        d.flecha([d.pt(k, 'r'), (420, d.pt(k, 'r')[1])], dash=True, color='#9ca3af')
    return d


def votos():
    d = D(1600, 640, 'Votos de la gente: formación y puntajes')
    d.box('h', 40, 230, 240, 150, 'Hincha', ['Sin login: cada', 'dispositivo tiene', 'su identificador'], 'gente', fs=18)
    d.box('f', 370, 90, 360, 200, 'Armá tu formación', ['Elige 11 del plantel', 'Envía a la encuesta', '1 voto por dispositivo', 'y partido'], 'web', fs=18)
    d.box('p', 370, 340, 360, 220, 'Poné tu puntaje', ['Nota 1-10 a los que', 'jugaron (S/P no cuenta)', 'Abierto 48 h desde el', 'inicio, con la ficha', 'del partido ya cargada'], 'web', fs=18)
    d.box('sb', 820, 200, 300, 230, 'Supabase', ['Tabla formaciones', 'Tabla puntajes', 'club + rival +', 'match_date (día del', 'partido en Argentina)'], 'sb', fs=18)
    d.box('r1', 1210, 70, 350, 150, 'Resultados al votar', ['% de elección por jugador', 'Equipos de la gente'], 'web', fs=18)
    d.box('r2', 1210, 250, 350, 150, 'Est. TribunApp', ['Votos por partido real', 'y acumulado del torneo'], 'web', fs=18)
    d.box('r3', 1210, 430, 350, 150, 'Landing del partido', ['Equipos y puntajes de', 'la gente de los 2 clubes'], 'web', fs=18)
    d.flecha([d.pt('h', 'r', 0.3), (325, 275), (325, 190), (370, 190)])
    d.flecha([d.pt('h', 'r', 0.7), (325, 335), (325, 450), (370, 450)])
    d.flecha([d.pt('f', 'r'), (775, 190), (775, 270), (820, 270)], 'guarda')
    d.flecha([d.pt('p', 'r'), (775, 450), (775, 370), (820, 370)], 'guarda')
    for k in ('r1', 'r2', 'r3'):
        d.flecha([d.pt('sb', 'r'), (1165, 315), (1165, d.pt(k, 'l')[1]), d.pt(k, 'l')])
    d.nota(1165, 610, 'Las páginas leen los votos directo de Supabase (no pasan por el repo)', anchor='middle', fs=17)
    return d


def publicar():
    d = D(1600, 700, 'Publicar: cómo llega un cambio a www.tribunapp.com.ar')
    d.box('pc', 40, 90, 330, 190, 'Desde la compu', ['check_datos.py (datos)', 'probar en local (código)', 'commit', 'git push origin master'], 'op', fs=18)
    d.box('nu', 40, 340, 330, 230, 'Desde la nube / celular', ['La sesión solo puede', 'subir a su rama claude/…', 'PR a master', '+ merge (en los cambios', 'chicos, enseguida)'], 'op', fs=18)
    d.box('ms', 480, 200, 300, 170, 'GitHub · master', ['Cada commit queda', 'en el historial', '(se puede revertir)'], 'git', fs=18)
    d.box('ve', 880, 200, 300, 170, 'Vercel', ['Detecta el commit', 'y despliega solo', 'en ~1 minuto'], 'ver', fs=18)
    d.box('pr', 1270, 200, 300, 170, 'Producción', ['www.tribunapp.com.ar', 'Se verifica con curl', 'o en el navegador'], 'web', fs=18)
    d.box('ot', 480, 470, 300, 170, 'Otra rama', ['pizarra, claude/…', 'Genera un preview', '(pide login de Vercel)'], 'git', fs=18)
    d.box('pv', 880, 470, 690, 170, 'Preview de la rama', ['tribunapp-git-{rama}-formaaajcions-projects.vercel.app', 'Ojo: Vercel borra los deploys viejos (error 410).', 'Se regenera con un push nuevo a esa rama'], 'gris', fs=18)
    d.flecha([d.pt('pc', 'r'), (425, 185), (425, 255), (480, 255)])
    d.flecha([d.pt('nu', 'r', 0.3), (425, 409), (425, 315), (480, 315)], 'PR + merge', lseg=1)
    d.flecha([d.pt('ms', 'r'), d.pt('ve', 'l')])
    d.flecha([d.pt('ve', 'r'), d.pt('pr', 'l')])
    d.flecha([d.pt('nu', 'r', 0.75), (425, 512), (425, 555), (480, 555)])
    d.flecha([d.pt('ot', 'r'), d.pt('pv', 'l')])
    d.nota(40, 660, 'Volver atrás: git revert + push, o "Instant Rollback" en el panel de Vercel.', fs=17)
    return d


def en_vivo():
    d = D(1600, 560, 'En vivo: de dónde sale el marcador y la ficha durante el partido')
    d.box('n', 40, 170, 300, 220, 'Navegador', ['Inicio, fixture o', 'ficha del partido', 'Pregunta cada', '60 segundos'], 'web', fs=18)
    d.box('pa', 450, 80, 340, 190, '/api/apisports (Vercel)', ['Proxy con la key', '(la key nunca llega', 'al navegador)', 'Solo permite fixtures,', 'standings, teams, players'], 'ver', fs=17)
    d.box('pf', 450, 310, 340, 190, '/api/fotmob (Vercel)', ['Respaldo: si api-sports', 'no trae formaciones o', 'estadísticas, las saca', 'de la página de FotMob'], 'ver', fs=17)
    d.box('as', 900, 80, 280, 190, 'api-sports', ['Marcador, goles,', 'tarjetas, cambios,', 'formaciones y stats'], 'ext', fs=18)
    d.box('fm', 900, 310, 280, 190, 'FotMob', ['Formación en cancha', 'y estadísticas', 'del partido'], 'ext', fs=18)
    d.box('fin', 1270, 170, 300, 220, 'Al terminar', ['La ficha pasa a salir', 'del archivo', 'data/partidos/{id}.json', '(estadísticas FotMob)'], 'data', fs=18)
    d.flecha([d.pt('n', 'r', 0.3), (395, 236), (395, 175), (450, 175)])
    d.flecha([d.pt('n', 'r', 0.7), (395, 324), (395, 405), (450, 405)], dash=True)
    d.flecha([d.pt('pa', 'r'), d.pt('as', 'l')])
    d.flecha([d.pt('pf', 'r'), d.pt('fm', 'l')])
    d.flecha([d.pt('as', 'r'), (1225, 175), (1225, 250), (1270, 250)], dash=True, color='#9ca3af')
    d.nota(800, 535, 'Regla: una sola fuente por momento. En vivo manda api-sports; terminado, la ficha con datos de FotMob.', anchor='middle', fs=17)
    return d


def render(diagramas):
    from playwright.sync_api import sync_playwright
    OUT.mkdir(parents=True, exist_ok=True)
    exe = os.environ.get('PLAYWRIGHT_CHROMIUM') or None
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
        for nombre, d in diagramas:
            pg = b.new_page(viewport={'width': d.w, 'height': d.h}, device_scale_factor=2)
            pg.set_content(f'<html><body style="margin:0">{d.svg()}</body></html>')
            pg.screenshot(path=str(OUT / f'{nombre}.png'))
            pg.close()
            print(OUT / f'{nombre}.png')
        b.close()


if __name__ == '__main__':
    render([('1-esquema-general', arquitectura()), ('2-mapa-del-sitio', mapa_sitio()),
            ('3-ciclo-de-un-partido', ciclo()), ('4-cerrar-un-partido', cierre()),
            ('5-votos-de-la-gente', votos()), ('6-publicar', publicar()), ('7-en-vivo', en_vivo())])
