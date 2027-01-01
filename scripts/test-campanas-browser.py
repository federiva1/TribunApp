"""Pruebas de las campañas sin tráfico externo. Requiere Playwright y Chrome locales."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from functools import partial
from urllib.parse import parse_qs, urlsplit
import json

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parent.parent


class Handler(SimpleHTTPRequestHandler):
    def copyfile(self, source, outputfile):
        try:
            super().copyfile(source, outputfile)
        except (ConnectionAbortedError, ConnectionResetError, BrokenPipeError):
            # Al navegar a otra pantalla, Chrome cancela las imágenes pendientes.
            pass

    def log_message(self, *args):
        pass


def pagina(browser, ancho, url):
    page = browser.new_page(viewport={"width": ancho, "height": 812})
    page.set_default_timeout(15000)
    page.route("**/*", lambda r: r.continue_() if r.request.url.startswith(url) else r.abort())
    page.on("pageerror", lambda error: errores.append(str(error)))
    return page


def entrar(p, demo=False):
    if demo:
        p.click('[data-modo="demo"]')
    p.fill('#ch-apodo', 'Hincha 10')
    p.click('#ch-acceso .ch-jugar')


def verificar_fecha(p, fecha, faltan=None):
    assert parse_qs(urlsplit(p.url).query).get('partido') == [f'2001-racingclub-{fecha}'], p.url
    if faltan is not None:
        assert p.locator('[data-select]').count() == faltan, (fecha, faltan, p.locator('.consigna').all_text_contents())


def revelar_once(p):
    for _ in range(2):
        p.click('[data-action=give-up]')


def probar_panel(p, total):
    p.wait_for_selector('#ranking .ch-propio')
    assert not p.locator('.hist-nav [href="#ranking"], .hist-nav [data-action=previa-inicio]').count()
    assert 'Arrancá donde quieras' not in p.locator('main').inner_text()
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
    cabecera, tabla, partidos = [p.locator(sel).bounding_box() for sel in ('.clubtop', '#ranking', '.partidos')]
    if p.viewport_size['width'] == 1366:
        assert tabla['x'] >= cabecera['x'] + cabecera['width']
        assert tabla['y'] < cabecera['y'] + cabecera['height']
    else:
        assert cabecera['y'] + cabecera['height'] <= partidos['y']
        assert partidos['y'] + partidos['height'] <= tabla['y']
        assert p.locator('.partidos .rowgame').count() == 19
    ayuda = p.locator('.hist-reglas summary')
    assert 'cómo sumar puntos' in ayuda.inner_text().lower()
    for abierta in (True, False):
        ayuda.click()
        assert ayuda.evaluate("e => e.closest('details').open") == abierta
    for pestana, puntos in [('last', 1000), ('first', total)]:
        p.click(f'#ranking .ch-tabs button:{pestana}-child')
        assert str(puntos) in p.locator('#ranking .ch-propio').inner_text().replace('.', '')
    p.click('.hist-nav a[href="campanas.html"]')
    p.wait_for_url(base + 'campanas.html')
    p.wait_for_selector('#mis-campanas a')


def campana(p, nombre, club, equipo):
    p.goto(base + nombre + '.html?equipo=' + club)
    entrar(p, True)
    p.click('[data-previa-todo]')
    d = json.loads((ROOT / 'data/campanas' / (nombre + '.json')).read_text(encoding='utf8'))
    partidos = [m for m in d['matches'] if (m['previa'].get('grupo') == club if nombre == 'previa-racing'
                 else equipo in (m['awaySlug'], m['homeSlug']))]
    assert len(partidos) == 19
    total, prev = 0, set()
    for i, m in enumerate(partidos, 1):
        side = 'home' if m['homeSlug'] == equipo else 'away'
        xi = m[side + 'XI']
        faltan = [j['name'] for j in xi if i in (1, 10, 19) or j['playerId'] not in prev]
        prev = {j['playerId'] for j in xi}
        total += len(faltan) + 4 + min(len(m['scorers']), 4)
        assert p.locator('[data-select]').count() == len(faltan), (nombre, m['id'], errores, p.locator('main').inner_text()[:160])
        p.evaluate("""([m, faltan]) => {
          const el = s => document.querySelector(s) || (() => {throw Error(m.id+' falta '+s+' '+document.querySelector('main').innerText.slice(0,180))})()
          const click = s => el(s).click()
          if (faltan.length) {
            click('.bar-search-btn')
            for (const name of faltan) {
              el('#guess-input').value = name
              el('#guess-form').requestSubmit()
            }
            click('[data-bonus=result]')
          }
          for (const k of ['home','away']) el('[name='+k+']').value = m[k+'Goals']
          el('#result-form').requestSubmit()
          if (m.scorers.length) {
            click('[data-bonus=scorers]')
            m.scorers.forEach((n,i) => click('[data-goal="'+m.scorerTeams[i]+'|'+n+'"]'))
            click('[data-action=confirm-scorers]')
            if (!el('.completion').innerText.includes('Acertaste '+m.scorers.length+' de '+m.scorers.length)) throw Error(m.id)
          }
          click('.previa-onward')
        }""", [m, faltan])
        assert not errores, errores
    end = p.locator('.previa-end h2').inner_text()
    print(nombre, club, end, flush=True)
    assert end.startswith(f'{total} puntos de {total} posibles')
    p.reload()
    p.click('[data-action=previa-end]')
    assert p.locator('.previa-end h2').inner_text() == end
    p.wait_for_selector('#ranking .ch-propio')
    assert str(total) in p.locator('#ranking .ch-propio').inner_text()
    p.click('#ranking .ch-tabs button:last-child')
    p.wait_for_selector('#ranking .ch-propio')
    assert '1000 pts' in p.locator('#ranking .ch-propio').inner_text().replace('.', '')
    p.click('[data-action=previa-reset]')
    assert p.locator('[data-select]').count() == 11
    p.click('[data-action=home]')
    assert '19 de 19' in p.locator('.clubtop').inner_text()
    assert str(total) in p.locator('.clubtop').inner_text()
    if nombre == 'previa-racing':
        probar_panel(p, total)
    else:
        p.click('[data-action=previa-inicio]')
        assert p.locator('.equipos [data-previa-hincha]').count() == 20
    p.close()


def probar_coleccion(p):
    # Salir del álbum al partido y volver por el especial o el torneo comparte las mismas marcas.
    p.goto(base + 'campanas.html#coleccion')
    p.wait_for_selector('.alb-panel[open]')
    assert p.locator('.alb-ficha').count() == 90
    p.select_option('.alb-elegir [name=club]', 'argentinosjuniors')
    assert p.locator('.alb-ficha').count() == 2
    roja = '.alb-ficha[data-ficha="argentinosjuniors-2001"]'
    blanca = '.alb-ficha[data-ficha="argentinosjuniors-2001-blanca"]'
    p.click(roja)
    p.click('.alb-reto[href$="2001-racingclub-1"]')
    entrar(p)
    p.wait_for_selector('.bar-search-btn')
    partido = json.loads((ROOT / 'data/campanas/apertura-2001.json').read_text(encoding='utf8'))['matches'][0]
    p.evaluate("""xs => {
      document.querySelector('.bar-search-btn').click()
      for (const x of xs) {
        document.querySelector('#guess-input').value = x.name
        document.querySelector('#guess-form').requestSubmit()
      }
      document.querySelector('[data-bonus=result]').click()
      document.querySelector('#result-form [name=home]').value = 2
      document.querySelector('#result-form [name=away]').value = 1
      document.querySelector('#result-form').requestSubmit()
    }""", partido['homeXI'])
    p.wait_for_selector('.alb-nueva [data-ficha="argentinosjuniors-2001"]')
    p.click('.alb-premio [data-album]')
    expect(p.locator('.alb-cabeza')).to_contain_text('1 de 90')
    assert p.locator('.alb-ficha.obtenida').count() == 1
    p.wait_for_selector(roja + ' .kit-figura')
    assert p.locator(blanca + ' .alb-candado').count() == 1
    p.keyboard.press('Escape')
    p.goto(base + 'apertura-2001.html?equipo=racingclub')
    p.click('.hist-nav [data-album]')
    p.click('[data-filtro=ganadas]')
    assert p.locator('.alb-ficha').count() == 1
    p.click(roja)
    expect(p.locator('.alb-detalle')).to_contain_text('Tu marca 15')
    p.keyboard.press('Escape')
    p.click('[data-filtro=pendientes]')
    p.click(blanca)
    p.click('.alb-reto[href$="2001-colon-15"]')
    p.wait_for_selector('.bar-search-btn')
    assert '2001-colon-15' in p.url
    p.click('[data-action=home]')
    p.click('.hist-nav [data-album]')

    selector = '.alb-elegir [name=torneo]'
    assert p.locator(selector + ' option').evaluate_all('(opts) => opts.map(o => o.value)') == [
        '', 'apertura-2001', 'transicion-2014']
    for torneo, total in [('apertura-2001', 39), ('transicion-2014', 51)]:
        p.select_option(selector, torneo)
        assert p.locator('.alb-ficha').count() == total
    p.click('[data-filtro=especiales]')
    p.click('.alb-ficha[data-ficha="racing-2014-suplente-1967"]')
    assert p.locator('.alb-detalle .alb-reto[href*="partido=2014-"]').count() == 1
    assert p.locator('.alb-detalle').evaluate("el => el.scrollWidth <= el.clientWidth")
    p.close()
    print('Álbum de dos torneos, titular, suplente y camiseta especial OK', flush=True)


def probar_sesion(p):
    # El navegador ya tenía un invitado guardado antes de iniciar sesión.
    p.add_init_script("""
        localStorage.setItem('tribunapp.campanas.v1.perfil',
            JSON.stringify({modo: 'invitado', alias: 'Previo'}));
    """)
    simulada = """
        (() => {
            const caso = 'CASO';
            const c = window.TA_CUENTA = {
                habilitado: true, url: location.origin, estadoListo: false,
                user: null, perfil: null, perfilCompleto: () => !!c.perfil?.username,
                firmaVoto: async () => ({headers: {}, extra: {user_id: c.user.id}}),
                cabecerasPublicas: () => ({})
            };
            c.listo = new Promise(ok => setTimeout(() => {
                c.estadoListo = caso !== 'fallo';
                c.user = c.estadoListo ? {id: 'prueba-local'} : null;
                c.perfil = caso === 'lenta' ? {username: 'CuentaLenta'} : null;
                ok(c);
            }, caso === 'lenta' ? 6800 : 0));
        })();
    """
    consultas = []

    def rpc(r):
        nombre = r.request.url.rsplit('/', 1)[-1]
        consultas.append(nombre)
        if nombre == 'campanas_posiciones' and r.request.post_data_json.get('campana') is None:
            r.fulfill(json=[dict(alias='CuentaLenta', puntos=84, puesto=1, partidos=1, propio=True)])
        else:
            r.fulfill(json=[])

    caso = 'lenta'
    p.route(base + 'js/cuenta.js', lambda r: r.fulfill(
        content_type='application/javascript', body=simulada.replace('CASO', caso)))
    p.route(base + 'rest/v1/rpc/*', rpc)
    ruta = 'previa-racing.html?equipo=2001'
    p.goto(base + ruta)
    identidad = p.wait_for_selector('#ranking .ch-identidad strong', timeout=13000)
    assert identidad.text_content() == 'CuentaLenta'
    assert not p.locator('#ch-acceso').count()
    assert 'campanas_mios' in consultas, consultas
    # La cuenta tiene una marca en otro torneo, pero todavía no jugó esta campaña.
    aviso = p.locator('#ranking .ch-identidad p')
    expect(p.locator('#ranking .ch-cuerpo')).to_have_text('Todavía no hay participantes.')
    expect(aviso).to_contain_text('Cuando termines tu primer once')
    p.click('#ranking .ch-tabs button:last-child')
    expect(p.locator('#ranking .ch-propio')).to_contain_text('84 pts')
    expect(aviso).to_have_text('Progreso sincronizado.')
    p.click('#ranking .ch-tabs button:first-child')
    expect(aviso).to_contain_text('Cuando termines tu primer once')

    ruta += '&partido=2001-racingclub-3'
    for caso, texto in [('fallo', 'Ingresá con tu cuenta'), ('incompleto', 'Completá tu perfil')]:
        p.goto(base + ruta)
        p.wait_for_selector('#ch-acceso[open]')
        assert p.input_value('#ch-apodo') == ''
        enlace = p.locator('#ch-acceso a.ch-link')
        assert enlace.text_content() == texto
        destino = urlsplit(enlace.get_attribute('href'))
        assert destino.path == 'cuenta.html' and parse_qs(destino.query)['volver'] == [ruta], destino
    assert not errores, errores
    print('Cuenta lenta, sesión sin verificar, perfil incompleto y regreso al partido OK', flush=True)
    p.close()


def probar_invitado_preview(p):
    p.goto(base + 'previa-racing.html?equipo=2001&partido=2001-racingclub-1')
    entrar(p)
    revelar_once(p)
    p.goto(base + 'previa-racing.html?equipo=2001')
    expect(p.locator('.ch-propio .ch-invitado')).to_have_text('Invitado')
    expect(p.locator('.ch-propio .ch-fechas')).to_have_text('1 partido')
    p.click('#ranking .ch-tabs button:last-child')
    expect(p.locator('.ch-propio .ch-invitado')).to_have_text('Invitado')
    assert not errores, errores
    p.close()
    print('Ranking local del preview con invitado en la campaña y la general OK', flush=True)


def probar_invitados(p):
    llamadas = []
    sin_red = True
    def servicio(r):
        datos = r.request.post_data_json
        if r.request.url.endswith('/campanas_invitado'):
            llamadas.append(datos)
            if sin_red:
                r.abort()
            else:
                r.fulfill(json=len(datos['partidos']))
        else:
            assert r.request.url.endswith('/campanas_posiciones')
            filas = []
            if llamadas and not sin_red:
                filas = [dict(alias='Hincha 10', propio=datos['clave'] == llamadas[-1]['clave'],
                              invitado=True, puesto=1, puntos=8, partidos=1)]
            r.fulfill(json=filas)

    p.route(base + 'rest/v1/rpc/*', servicio)
    p.route(base + 'js/cuenta.js', lambda r: r.fulfill(content_type='application/javascript', body="""
        window.TA_CUENTA = {habilitado:true, url:location.origin, estadoListo:true,
            perfilCompleto:()=>false, cabecerasPublicas:()=>({})};
    """))
    ruta = base + 'previa-racing.html?equipo=2001'
    p.goto(ruta)
    p.fill('#ch-apodo', 'Hincha 10')
    p.click('#ch-acceso form .ch-volver')
    p.wait_for_selector('.ch-alta')
    p.evaluate("""() => {
        const row = {collectionId:'historicas-v1',matchId:'2001-racingclub-1'};
        localStorage.setItem('tribunapp.historicas.v1.invitado.hincha 10',JSON.stringify([
          {...row,mode:'formation',bestScore:2,solved:['1','2']},
          {...row,mode:'result',bestScore:4,detail:'exacto'},
          {...row,mode:'scorers',bestScore:2,detail:'3/3'}
        ]));
    }""")
    p.reload()
    p.wait_for_selector('.ch-alta')
    assert not llamadas
    p.click('.ch-alta button')
    expect(p.locator('.ch-identidad')).to_contain_text('Falta actualizar')
    sin_red = False
    p.reload()
    expect(p.locator('.ch-propio .ch-invitado')).to_have_text('Invitado')
    assert len(llamadas) == 2 and llamadas[0] == llamadas[1]
    assert llamadas[0]['partidos'] == [dict(partido='2001-racingclub-1', titulares=['1','2'],
                                            resultado='exacto',goleadores='3/3',ayudas=1)]
    for ancho in [320, 375, 1366]:
        p.set_viewport_size({'width':ancho,'height':740})
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
    p.goto(base + 'campanas.html')
    expect(p.locator('.ch-propio')).to_contain_text('Hincha 10')
    assert len(llamadas) == 2
    p.click('.ch-identidad button')
    p.fill('#ch-apodo','Otro hincha')
    p.click('#ch-acceso .ch-jugar')
    expect(p.locator('.ch-identidad strong')).to_have_text('Otro hincha')
    expect(p.locator('.ch-propio')).to_have_count(0)
    p.goto(ruta + '&partido=2001-racingclub-1')
    with p.expect_response('**/rpc/campanas_invitado'):
        revelar_once(p)
    assert len(llamadas) == 3 and llamadas[-1]['clave'] != llamadas[0]['clave']
    assert llamadas[-1]['partidos'] == [dict(partido='2001-racingclub-1', titulares=[])]
    assert not errores, errores
    p.close()
    print('Invitado privado, importación voluntaria, reintento, cambio de apodo y primer once OK', flush=True)


def probar_cancha_movil(p):
    for ancho, alto in [(390, 676), (320, 568), (393, 812)]:
        p.set_viewport_size({"width": ancho, "height": alto})
        p.goto(base + 'previa-racing.html?equipo=2001&partido=2001-racingclub-1')
        if ancho == 390:
            entrar(p)
        p.wait_for_selector('[data-select]')
        p.evaluate("document.fonts.ready")
        cancha = p.locator('.pitch').bounding_box()
        barra = p.locator('.play-bar').bounding_box()
        assert cancha['y'] >= 0 and cancha['y'] + cancha['height'] <= barra['y'], (ancho, cancha, barra)
        assert barra['y'] + barra['height'] <= alto
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
        if ancho == 390:
            assert cancha['width'] >= 315, cancha
        if ancho == 393:
            assert cancha['width'] >= 350, cancha
        expect(p.locator('.consigna-equipo')).to_have_text('Racing')
        expect(p.locator('.team-pitch.play .fig-num:visible')).to_have_count(11)
        expect(p.locator('.team-pitch.play .pitch-head')).to_be_hidden()
        p.click('[data-action=toggle-rival]')
        expect(p.locator('.pitch')).to_have_count(2)
        expect(p.locator('.team-pitch.reference .pitch-head')).to_be_visible()
        expect(p.locator('.team-pitch.reference .fig-num:visible')).to_have_count(11)
        p.click('[data-action=toggle-rival]')
        p.click('[data-select="home-0"]')
        expect(p.locator('.fig-pop #guess-input')).to_be_visible()
    p.goto(base + 'apertura-2001.html?equipo=argentinosjuniors&partido=2001-argentinosjuniors-1')
    p.wait_for_selector('[data-select]')
    expect(p.locator('.team-pitch.play .fig-num:visible')).to_have_count(11)
    print('Cancha en celular, dorsales con Racing y Argentinos, rival y selección del arquero OK', flush=True)
    p.close()


def probar_marcador(p):
    p.goto(base + 'previa-racing.html?equipo=2001')
    entrar(p)
    casos = [
        (1, ['Racing', 'Argentinos'], ('2', '1'), '2 — 1', '¡Resultado exacto!', 'Sumaste 4 puntos'),
        (2, ['Independiente', 'Racing'], ('0', '0'), '1 — 1', 'Acertaste el empate', 'Sumaste 1 punto'),
        (3, ['Rosario Central', 'Racing'], ('0', '2'), '0 — 1', 'Acertaste el ganador', 'Sumaste 1 punto'),
        (6, ['Racing', 'Belgrano'], ('2', '1'), '0 — 0', 'Esta vez no', 'No sumaste puntos'),
        (7, ['Huracán', 'Racing'], None, '0 — 1', 'Así terminó', 'Los puntos del 11 quedan'),
    ]
    for fecha, equipos, pronostico, marcador, titulo, puntos in casos:
        p.click(f'[data-previa-play="2001-racingclub-{fecha}"]')
        revelar_once(p)
        if pronostico:
            p.click('[data-bonus=result]')
            p.fill('[name=home]', pronostico[0])
            p.fill('[name=away]', pronostico[1])
            boton = p.locator('#result-form .primary')
        else:
            boton = p.locator('.completion [data-action=skip-result]')
        assert p.locator('.score-value').inner_text() == '? — ?'
        # Confirmar desde abajo, con el marcador fuera de la pantalla.
        boton.evaluate("b => b.scrollIntoView({block:'start', behavior:'instant'})")
        boton.click()

        expect(p.locator('.completion')).to_be_focused()
        expect(p.locator('.score-value')).to_have_text(marcador)
        expect(p.locator('.score-team span')).to_have_text(equipos)
        expect(p.locator('.completion h2')).to_have_text(titulo)
        expect(p.locator('.previa-sumaste')).to_contain_text(puntos)
        for selector in ['.scoreboard', '.completion h2', '.previa-sumaste']:
            expect(p.locator(selector)).to_be_in_viewport(ratio=1)
        assert p.locator('[data-bonus=scorers]').count() == (0 if marcador == '0 — 0' else 1)
        p.click('[data-action=home]')
    print('Marcador visible al acertar, empatar, errar y saltear', p.viewport_size['width'], flush=True)
    p.close()


def probar_flujos(p):
    p.goto(base + "previa-racing.html?equipo=2001")
    entrar(p)
    p.click('[data-previa-todo]')
    p.click('[data-select="home-0"]')
    p.click('.fig-pop [data-action=hint]')
    p.fill('#guess-input','Pezzuti')
    p.press('#guess-input','Enter')
    p.reload()
    p.wait_for_selector('.fig-name.ok')
    assert p.locator('[data-select]').count() == 10
    for _ in range(2):
        p.click('[data-action=give-up]')
    p.click('[data-bonus=result]')
    p.fill('[name=home]','2')
    p.reload()
    assert p.input_value('[name=home]') == '2'
    p.fill('[name=away]','1')
    p.click('#result-form .primary')
    p.click('[data-bonus=scorers]')
    p.click('[data-action=scorer-hint]')
    p.click('[data-goal="Racing|Arano"]')
    p.click('[data-goal="Argentinos|Insúa"]')
    p.goto(base + 'apertura-2001.html?equipo=racingclub')
    p.click('[data-previa-todo]')
    p.wait_for_selector('[data-undo="Argentinos Juniors|Insúa"]')
    p.locator('[data-undo]').first.click()
    p.click('[data-action=home]')
    p.goto(base + 'apertura-2001.html?equipo=racingclub')
    assert '5 pts' in p.locator('.clubtop').inner_text()
    p.click('[data-previa-todo]')
    p.wait_for_selector('[data-goal]')
    p.click('[data-action=home]')
    p.click('[data-previa-replay]')
    assert p.locator('.score-value').inner_text() == '? — ?'
    p.click('[data-action=home]')
    assert '5 pts' in p.locator('.clubtop').inner_text()
    p.click('[data-practica="2001-racingclub-2"]')
    assert p.locator('[data-select]').count() == 11
    for _ in range(2):
        p.click('[data-action=give-up]')
    p.click('.completion [data-action=home]')
    assert '1 de 19' in p.locator('.clubtop').inner_text()
    p.click('[data-action=rapida]')
    for fecha, n in [(2, 11), (3, 3), (4, 2)]:
        verificar_fecha(p, fecha, n)
        revelar_once(p)
        p.click('.previa-onward')
    assert '4 de 19' in p.locator('.previa-end').inner_text()
    p.click('[data-action=home]')
    p.click('[data-previa-play="2001-racingclub-5"]')
    verificar_fecha(p, 5, 11)
    revelar_once(p)
    p.click('[data-bonus=result]')
    p.wait_for_selector('#result-form')
    p.click('[data-action=skip-result]')
    p.click('[data-action=home]')
    assert '5 de 19' in p.locator('.clubtop').inner_text()
    p.goto(base+'campanas.html')
    p.wait_for_selector('#mis-campanas a')
    assert '5 de 19' in p.locator('#mis-campanas').inner_text()
    p.click('#ranking .ch-link')
    entrar(p, True)
    p.wait_for_selector('#ch-acceso',state='detached')
    p.wait_for_selector('.ch-identidad')
    p.goto(base + 'previa-racing.html?equipo=2001')
    assert '0 de 19' in p.locator('.clubtop').inner_text()
    assert not errores, errores
    p.goto(base + 'previa.html')
    p.locator('[data-previa-hincha]').first.click()
    p.click('[data-previa-todo]')
    assert p.locator('[data-select]').count() == 11
    assert p.locator('#ch-acceso').count() == 0
    for _ in range(2):
        p.click('[data-action=give-up]')
    p.click('[data-action=skip-result]')
    p.wait_for_selector('.completion')
    print('Progreso, bonus, revancha, práctica, rápida y perfiles OK',flush=True)
    p.close()


def probar_recorrido(p):
    # Un enlace directo también inicia con el equipo tapado. Dejamos la F4 ya jugada.
    p.goto(base + 'previa-racing.html?equipo=2001&partido=2001-racingclub-4')
    entrar(p)
    p.wait_for_selector('[data-select]')
    verificar_fecha(p, 4, 11)
    revelar_once(p)
    p.click('[data-action=home]')
    p.click('[data-previa-play="2001-racingclub-3"]')
    verificar_fecha(p, 3, 11)
    assert p.locator('.fig-name.repite').count() == 0
    p.click('.bar-search-btn')
    for nombre in ['Bastía', 'Chatruc', 'Bedoya', 'Estévez']:
        p.fill('#guess-input', nombre)
        p.press('#guess-input', 'Enter')
    p.reload()
    p.wait_for_selector('.fig-name.ok')
    verificar_fecha(p, 3, 7)
    assert p.locator('.game-top .points').inner_text() == '3 pts'
    assert 'TERMINAR' in p.locator('[data-action=give-up]').inner_text().upper()
    revelar_once(p)
    p.click('[data-action=home]')
    assert p.locator('[data-previa-todo]').get_attribute('data-previa-todo') == '2001-racingclub-5'
    p.click('[data-previa-todo]')
    # La F5 repitió el once de F4, pero hubo dos altas respecto de F3.
    verificar_fecha(p, 5, 2)
    p.reload()
    p.wait_for_selector('[data-select]')
    verificar_fecha(p, 5, 2)
    p.click('.bar-search-btn')
    for nombre in ['Arano', 'Maceratesi']:
        p.fill('#guess-input', nombre)
        p.press('#guess-input', 'Enter')
    p.wait_for_selector('[data-bonus=result]')
    p.click('[data-action=home]')
    assert '3 de 19' in p.locator('.clubtop').inner_text()
    assert '3 pts' in p.locator('.clubtop').inner_text()

    # Al elegir otra fecha se reinicia la ayuda. El recorrido sigue el orden real de juego.
    p.click('[data-previa-play="2001-racingclub-6"]')
    verificar_fecha(p, 6, 11)
    for fecha in [6, 7, 8, 9, 10, 11, 15, 12, 13, 14, 16, 17, 18, 19]:
        verificar_fecha(p, fecha)
        if p.locator('#result-form').count():
            p.click('[data-action=skip-result]')
        else:
            revelar_once(p)
        p.click('.previa-onward')
    # El final de esta tanda vuelve a la lista, sin abrir la F1 automáticamente.
    assert '17 de 19' in p.locator('.clubtop').inner_text()
    p.click('[data-action=rapida]')
    for fecha, n in [(1, 11), (2, 1)]:
        verificar_fecha(p, fecha, n)
        revelar_once(p)
        p.click('.previa-onward')
    p.wait_for_selector('.previa-end')
    p.click('[data-action=home]')
    assert '19 de 19' in p.locator('.clubtop').inner_text()
    assert p.locator('[data-action=rapida]').count() == 0
    assert not errores, errores
    print('Inicio libre, salto de jugados, regreso a la lista y rápida de dos OK', flush=True)
    p.close()


if __name__ == '__main__':
    errores = []
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(ROOT))) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        base = f'http://127.0.0.1:{server.server_port}/'
        with sync_playwright() as pw:
            browser = pw.chromium.launch(channel='chrome', headless=True, args=[
                '--disable-gpu', '--disable-features=CalculateNativeWinOcclusion',
                '--disable-background-timer-throttling', '--disable-renderer-backgrounding'])
            probar_invitados(pagina(browser, 375, base))
            probar_invitado_preview(pagina(browser, 375, base))
            probar_cancha_movil(pagina(browser, 390, base))
            probar_coleccion(pagina(browser, 375, base))
            probar_sesion(pagina(browser, 375, base))
            for ancho in [375, 1366]:
                probar_marcador(pagina(browser, ancho, base))
            probar_flujos(pagina(browser, 375, base))
            probar_recorrido(pagina(browser, 375, base))
            for pagina_id, club_id, width in [('previa-racing', '2001', 375), ('previa-racing', '2014', 1366),
                                              ('apertura-2001', 'racingclub', 1366), ('transicion-2014', 'racingclub', 375),
                                              ('transicion-2014', 'estudiantes', 375)]:
                campana(pagina(browser, width, base), pagina_id, club_id, 'racingclub' if club_id.isdigit() else club_id)
            browser.close()
            assert not errores, errores
        server.shutdown()
