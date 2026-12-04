#!/bin/bash
# Baja imágenes de plantillas de kits de Wikimedia con pausas y reintentos (Wikimedia corta con 429 si se
# piden seguidas). Uso: scripts/kits/bajar-plantillas.sh urls.txt [carpeta]   (una URL por línea; la salida
# de plantillas-wikipedia.py trae la URL de cada parte). Carpeta por defecto: scripts/kits/img (no se commitea).
# Correrlo en segundo plano: con varias imágenes tarda minutos.
dest="${2:-$(dirname "$0")/img}"; mkdir -p "$dest"
get() { # url archivo
  [ -s "$2" ] && { echo "ya está $2"; return 0; }
  for i in 1 2 3 4 5; do
    code=$(curl -s -A "TribunApp-kit-research/1.0" --max-time 30 -o "$2" -w "%{http_code}" "$1")
    if [ "$code" = "200" ]; then echo "ok $2"; sleep 8; return 0; fi
    echo "reintento $i ($code) $2"; sleep $((30 * i))
  done
  echo "FALLÓ $2"; rm -f "$2"
}
while read -r u; do
  [ -n "$u" ] && get "$u" "$dest/$(python3 -c 'import sys,urllib.parse;print(urllib.parse.unquote(sys.argv[1].rsplit("/",1)[-1]))' "$u")"
done < "$1"
echo LISTO
