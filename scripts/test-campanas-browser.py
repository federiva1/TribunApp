"""Pruebas de las campañas sin tráfico externo. Requiere Playwright y Chrome locales."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from functools import partial
import json

from playwright.sync_api import sync_playwright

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
    page.set_default_timeout(5000)
    page.route("**/*", lambda r: r.continue_() if r.request.url.startswith(url) else r.abort())
    page.on("pageerror", lambda error: errores.append(str(error)))
    return page


def entrar(p, demo=False):
    if demo:
        p.click('[data-modo="demo"]')
    p.fill('#ch-apodo', 'Hincha 10')
    p.click('#ch-acceso button[type=submit]')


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
    for n in (1,3,2):
        assert p.locator('[data-select]').count() == n
        for _ in range(2):
            p.click('[data-action=give-up]')
        p.click('.previa-onward')
    assert '4 de 19' in p.locator('.previa-end').inner_text()
    p.click('[data-action=home]')
    p.click('[data-previa-play="2001-racingclub-5"]')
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


if __name__ == '__main__':
    errores = []
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(ROOT))) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        base = f'http://127.0.0.1:{server.server_port}/'
        with sync_playwright() as pw:
            browser = pw.chromium.launch(channel='chrome', headless=True)
            probar_flujos(pagina(browser, 375, base))
            for pagina_id, club_id, width in [('previa-racing', '2001', 375), ('previa-racing', '2014', 1366),
                                              ('apertura-2001', 'racingclub', 1366), ('transicion-2014', 'racingclub', 375),
                                              ('transicion-2014', 'estudiantes', 375)]:
                campana(pagina(browser, width, base), pagina_id, club_id, 'racingclub' if club_id.isdigit() else club_id)
            browser.close()
            assert not errores, errores
        server.shutdown()
