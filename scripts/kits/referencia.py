# Arma la imagen de referencia de un kit con las plantillas de Wikipedia (como se ve en la página), para
# compararla con nuestro dibujo en comparar.cjs. Cada parte = color de fondo + imagen de la plantilla encima.
# Uso: python3 scripts/kits/referencia.py salida.png leftarm=#hex:archivo body=#hex:archivo shorts=#hex:archivo socks=#hex:archivo [rightarm=#hex:archivo]
#   (archivo = nombre de la imagen en scripts/kits/img o en las carpetas de KIT_IMG, separadas por ':';
#    sin rightarm se usa el brazo izquierdo espejado). Los colores de fondo salen de plantillas-wikipedia.py.
#   Para sacar los colores exactos de una plantilla: python3 scripts/kits/referencia.py --colores archivo.png
import os, sys
from collections import Counter
from PIL import Image
D = [d for d in os.environ.get('KIT_IMG', '').split(':') if d] + [os.path.join(os.path.dirname(__file__), 'img')]
def find(f):
    for d in D:
        p = os.path.join(d, f)
        if os.path.exists(p) and os.path.getsize(p) > 0: return p
if sys.argv[1] == '--colores':
    for f in sys.argv[2:]:
        im = Image.open(find(f) or f).convert('RGBA'); c = Counter(im.getdata()); tot = im.width * im.height
        print(f, [('#%02x%02x%02x' % p[:3], round(n / tot * 100)) for p, n in c.most_common(8) if n / tot > 0.01 and p[3] > 0])
    sys.exit()
parts = dict(a.split('=', 1) for a in sys.argv[2:])
W = Image.new('RGBA', (100, 130), (29, 107, 58, 255))
def piece(name, box, flip=False):
    if name not in parts: return
    col, f = (parts[name].split(':', 1) + [''])[:2]
    w, h = box[2] - box[0], box[3] - box[1]; bg = Image.new('RGBA', (w, h), col)
    p = find(f) if f else None
    if f and not p: print('falta', f, file=sys.stderr)
    if p:
        im = Image.open(p).convert('RGBA').resize((w, h))
        if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)
        bg.alpha_composite(im)
    W.paste(bg, box[:2])
piece('leftarm', (0, 0, 31, 59)); piece('body', (31, 0, 69, 59)); piece('leftarm', (69, 0, 100, 59), True)
if 'rightarm' in parts: piece('rightarm', (69, 0, 100, 59))
piece('shorts', (0, 62, 100, 98)); piece('socks', (0, 102, 100, 127))
W.resize((200, 260), Image.NEAREST).save(sys.argv[1])
