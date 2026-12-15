#!/bin/bash
# setup.sh <project dir>: copies the kit into a fresh project, installs three r160, links Playwright, starts the local web server.
set -e
KIT="$(cd "$(dirname "$0")/.." && pwd)"; DST="$1"; mkdir -p "$DST"/{in,work,stills,frames,out}
cp -r "$KIT/web" "$KIT/tools" "$KIT/render.mjs" "$DST/"
cd "$DST"; [ -f package.json ] || npm init -y >/dev/null
[ -d node_modules/three ] || npm i three@0.160.0 >/dev/null 2>&1
ln -sfn ../node_modules/three web/three
[ -e node_modules/playwright ] || ln -s "$(npm root -g)/playwright" node_modules/playwright
python3 -c "import cairocffi" 2>/dev/null || pip install --break-system-packages -q cairocffi
(curl -s localhost:8765 >/dev/null) || (cd web && setsid nohup python3 -m http.server 8765 >/dev/null 2>&1 < /dev/null &)
echo "ready: $DST"
