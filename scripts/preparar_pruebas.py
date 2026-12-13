"""Genera un sitio de pruebas aislado. No contacta servicios ni despliega."""
import argparse
import os
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]
PRODUCCION = 'https://ieujdkthaoujtnndkiqo.supabase.co'
ANALYTICS = re.compile(
    r'<script[^>]*src="https://www.googletagmanager.com/gtag/[^"]+"[^>]*></script>\s*<script>[^<]*</script>'
)


def validar(url, clave, origen):
    if url == 'http://127.0.0.1:54321':
        if origen != 'http://127.0.0.1:3031':
            raise ValueError('La base local solo se usa con la web de prueba en http://127.0.0.1:3031')
    elif url == PRODUCCION or not re.fullmatch(r'https://[a-z0-9]{20}\.supabase\.co', url):
        raise ValueError('Se necesita la URL de un proyecto de pruebas distinto del de producción')
    if not re.fullmatch(r'sb_publishable_[A-Za-z0-9_-]{16,128}', clave):
        raise ValueError('Usá solamente una clave pública sb_publishable_ del proyecto de pruebas')
    local = re.fullmatch(r'http://(?:localhost|127\.0\.0\.1):([1-9]\d{3,4})', origen)
    if local and 1024 <= int(local[1]) <= 65535:
        return
    if not re.fullmatch(r'https://[a-z0-9][a-z0-9-]{1,61}[a-z0-9]\.vercel\.app', origen):
        raise ValueError('Indicá un origen local con puerto o una URL exacta de vista previa')


def recurso(path):
    if path.is_absolute() or '..' in path.parts:
        return False
    if len(path.parts) == 1:
        return (path.suffix in {'.html', '.png', '.ico', '.webmanifest'} or
                path.name in {'dorsales_reales.json', 'vercel.json'})
    return (path.parts[0] in {'js', 'lib', 'data', 'css', 'escudos', 'fonts', 'img'}
            and path.parts[:2] != ('data', 'social')
            and path.suffix in {'.js', '.json', '.css', '.svg', '.jpg', '.png', '.woff2'})


def generar(destino, url, clave, origen):
    validar(url, clave, origen)
    destino = destino.resolve()
    if destino == ROOT or ROOT in destino.parents or destino.exists():
        raise ValueError('Usá una carpeta nueva fuera del repositorio')
    nombres = subprocess.check_output(['git', 'ls-files', '-z'], cwd=ROOT).decode('utf8').split('\0')
    archivos = [Path(p) for p in nombres if p and recurso(Path(p))]
    for nombre in ['cuenta.html', 'auth-retorno.html', 'js/config.js', 'js/cuenta.js',
                   'js/pagina-cuenta.js', 'vercel.json', 'privacidad.html', 'condiciones.html', 'baja.html']:
        if Path(nombre) not in archivos:
            raise ValueError('La rama debe incluir ' + nombre)
    destino.mkdir()
    for ruta in archivos:
        fuente = ROOT / ruta
        if fuente.is_symlink() or ROOT not in fuente.resolve().parents:
            raise ValueError('Ruta inesperada en el sitio')
        salida = destino / ruta
        salida.parent.mkdir(parents=True, exist_ok=True)
        if ruta.as_posix() == 'js/config.js':
            # Escribir de cero para no copiar claves ni comentarios de producción.
            texto = (f"const _SUPABASE_URL = '{url}', _SUPABASE_KEY = '{clave}';\n"
                     "var currentUser = null;\n"
                     "const SUPABASE_URL = _SUPABASE_URL, SUPABASE_KEY = _SUPABASE_KEY;\n"
                     f"window.TA_ORIGEN_PRUEBAS = '{origen}';\n")
        elif ruta.suffix == '.html' or ruta.name == 'vercel.json':
            texto = ANALYTICS.sub('', fuente.read_text('utf8')).replace(PRODUCCION, url)
            if ruta.suffix == '.html' and 'googletagmanager.com' in texto:
                raise ValueError(f'No se pudo excluir Analytics de {ruta}')
        else:
            salida.write_bytes(fuente.read_bytes())
            continue
        salida.write_text(texto, encoding='utf8')
    print('Copia lista. Retorno que debe estar autorizado en las pruebas:', origen + '/auth-retorno.html')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('destino', type=Path)
    args = parser.parse_args()
    try:
        generar(args.destino, *(os.getenv('TRIBUNAPP_PRUEBAS_' + k, '')
                                for k in ('URL', 'CLAVE', 'ORIGEN')))
    except (OSError, ValueError) as err:
        parser.error(str(err))
