# Lista los dibujos de kits de una página de Wikipedia, con el color de fondo y la imagen de cada parte
# (brazo izq., cuerpo, brazo der., pantalón, medias). Es la fuente principal de las camisetas de Futbolero
# (ver AGENTS.md, "Cómo se hacen las camisetas").
#
# Uso:
#   python3 scripts/kits/plantillas-wikipedia.py es "Historia del uniforme del Club Atlético Boca Juniors" 2007
#   python3 scripts/kits/plantillas-wikipedia.py en "2015 Copa Libertadores finals"
#   (el tercer argumento filtra por texto en el título del kit o en la sección: un año, "suplente"…)
# Lee los dos formatos: los cuadros "template-uniform" de es.wikipedia (HTML) y las plantillas
# {{Football kit |pattern_b = ... |body = ...}} de en.wikipedia (wikitexto; las páginas de finales y de
# grupos del Mundial traen la ropa de cada partido).
# Salida: JSON por línea {seccion, titulo, partes:[{parte, fondo, archivo, url}]}. Las imágenes se bajan con
# bajar-plantillas.sh (Wikimedia corta con 429 si se piden seguidas: respetar las pausas).
import hashlib, html, json, re, sys, time, urllib.error, urllib.parse, urllib.request

UA = 'TribunApp-kit-research/1.0'
PARTES = [('leftarm', 'la', 'Kit_left_arm'), ('body', 'b', 'Kit_body'), ('rightarm', 'ra', 'Kit_right_arm'),
          ('shorts', 'sh', 'Kit_shorts'), ('socks', 'so', 'Kit_socks')]

def api(lang, **params):
    url = f'https://{lang}.wikipedia.org/w/api.php?' + urllib.parse.urlencode(dict(params, format='json', formatversion=2))
    for intento in range(5):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=60))
        except urllib.error.HTTPError as e:
            if e.code != 429 or intento == 4:
                raise
            time.sleep(30 * (intento + 1))

def url_commons(archivo):
    nombre = archivo.replace(' ', '_')
    h = hashlib.md5(nombre.encode('utf-8')).hexdigest()
    return f'https://upload.wikimedia.org/wikipedia/commons/{h[0]}/{h[:2]}/{urllib.parse.quote(nombre)}'

def limpio(s):
    return re.sub(r'\s+', ' ', html.unescape(re.sub('<[^>]+>', '', s))).strip()

def desde_html(t):
    for m in re.finditer(r'<div class="template-uniform">(.*?)<div class="title">(.*?)</div>', t, re.S):
        hs = re.findall(r'<h[234][^>]*>(.*?)</h[234]>', t[:m.start()], re.S)
        partes = []
        for pm in re.finditer(r'<div class="(leftarm|body|rightarm|shorts|socks)" style="[^"]*background-color:(#[0-9A-Fa-f]{6})[^"]*">(.*?)</div>', m.group(1), re.S):
            img = re.search(r'src="(//upload[^"?]+)', pm.group(3))
            src = re.sub(r'/thumb(/[0-9a-f]/[0-9a-f]{2}/[^/]+)/[^/]+$', r'\1', img.group(1)) if img else ''
            partes.append({'parte': pm.group(1), 'fondo': pm.group(2),
                           'archivo': urllib.parse.unquote(src.rsplit('/', 1)[-1]) if src else '',
                           'url': ('https:' + src) if src else ''})
        yield limpio(hs[-1]) if hs else '', limpio(m.group(2)), partes

def desde_wikitexto(w):
    seccion = ''
    for m in re.finditer(r'^(=+)\s*(.*?)\s*\1\s*$|\{\{\s*Football kit(.*?)\}\}', w, re.S | re.M | re.I):
        if m.group(2) is not None:
            seccion = m.group(2)
            continue
        p = dict((k.strip().lower(), v.strip()) for k, v in re.findall(r'\|\s*([\w ]+?)\s*=\s*([^|]*)', m.group(3)))
        partes = []
        for parte, suf, prefijo in PARTES:
            pat = p.get('pattern_' + suf, '')
            archivo = f'{prefijo}{pat}.png' if pat else ''
            partes.append({'parte': parte, 'fondo': '#' + p.get(parte, '').lstrip('#').upper(),
                           'archivo': archivo, 'url': url_commons(archivo) if archivo else ''})
        yield seccion, re.sub(r'\[\[|\]\]', '', p.get('title', '')), partes

def main():
    if len(sys.argv) < 3:
        sys.exit('uso: plantillas-wikipedia.py <es|en> "<página>" [filtro]')
    lang, page = sys.argv[1], sys.argv[2]
    filtro = sys.argv[3].lower() if len(sys.argv) > 3 else ''
    kits = list(desde_html(api(lang, action='parse', page=page, prop='text')['parse']['text']))
    if not kits:
        kits = list(desde_wikitexto(api(lang, action='parse', page=page, prop='wikitext')['parse']['wikitext']))
    for seccion, titulo, partes in kits:
        if filtro and filtro not in (titulo + ' ' + seccion).lower():
            continue
        print(json.dumps({'seccion': seccion, 'titulo': titulo, 'partes': partes}, ensure_ascii=False))

if __name__ == '__main__':
    main()
