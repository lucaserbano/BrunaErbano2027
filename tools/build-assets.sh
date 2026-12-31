#!/bin/bash
# Gera public/ a partir dos originais. Pode rodar quantas vezes quiser.
#   ./tools/build-assets.sh           só o que falta
#   FORCE=1 ./tools/build-assets.sh   refaz tudo
# Requer: cwebp (brew install webp), python3 com Pillow, Google Chrome (favicon e OG).
set -euo pipefail
cd "$(dirname "$0")/.."
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
precisa() { [ -n "${FORCE:-}" ] || [ ! -f "$1" ]; }

# 1. Fotos da Dra. Bruna: três larguras em WebP, sem metadados.
for f in fotos/*.jpg; do
  [ -f "$f" ] || continue
  # nome sem espaço, acento ou parêntese: o srcset não aceita
  n=$(python3 -c 'import re,sys,unicodedata as u; print(re.sub(r"[^A-Za-z0-9]+","-","".join(c for c in u.normalize("NFD",sys.argv[1]) if not u.combining(c))).strip("-"))' "$(basename "$f" .jpg)")
  for w in 640 1080 1600; do
    s="public/fotos/$n-$w.webp"
    precisa "$s" && cwebp -quiet -q 80 -m 6 -metadata none -resize "$w" 0 "$f" -o "$s"
  done
done

# 2. Logos das instituições.
python3 - <<'PY'
from PIL import Image
import glob, os
for f in glob.glob('originais/instituicoes/*'):
    s = 'public/instituicoes/' + os.path.splitext(os.path.basename(f))[0] + '.webp'
    if os.path.exists(s) and not os.environ.get('FORCE'): continue
    im = Image.open(f).convert('RGBA')
    im.thumbnail((420, 260), Image.LANCZOS)
    im.save(s, 'WEBP', quality=88, method=6)
PY

# 3. Logos da marca nas duas cores permitidas pelo manual.
for f in originais/logos/*.svg; do
  n=$(basename "$f" .svg)
  sed 's/<svg /<svg fill="#F4F4F0" /' "$f" > "public/logos/$n-claro.svg"
  sed 's/<svg /<svg fill="#16243D" /' "$f" > "public/logos/$n-escuro.svg"
done

# 4. Favicon, ícone de atalho e imagem de compartilhamento.
if [ -x "$CHROME" ]; then
  foto() { "$CHROME" --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files \
    --virtual-time-budget=6000 --window-size="$2" --screenshot="$PWD/$3" "file://$PWD/tools/$1" >/dev/null 2>&1; }
  precisa public/icone-180.png && foto icone.html 180,180 public/icone-180.png
  if precisa public/og.jpg; then
    foto og.html 1200,630 public/og.png
    python3 -c "from PIL import Image; Image.open('public/og.png').convert('RGB').save('public/og.jpg', quality=86)"
    rm public/og.png
  fi
fi
echo "public/ pronto: $(du -sh public | cut -f1)"
