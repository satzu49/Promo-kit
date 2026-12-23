#!/usr/bin/env bash
# Promo engine · one-step install for macOS / Linux / WSL (no sudo needed):  bash install.sh
cd "$(dirname "$0")"
export NODE_OPTIONS=--use-system-ca            # certificates on corporate / proxy networks (Node 22+)
step(){ printf '\n== %s\n' "$1"; }

step '1/5 Checking Node.js'
command -v node >/dev/null || { echo 'Node.js not found: on macOS run "brew install node"; on Linux install an LTS version with nvm or your distro packages, then run this again.'; exit 1; }
node --version

step '2/5 Installing npm dependencies (puppeteer / yauzl / ffmpeg-static)'
# skip puppeteer's automatic download of full Chrome (~170 MB); only the headless shell is needed (step 3)
export PUPPETEER_SKIP_DOWNLOAD=true
npm install --no-fund --no-audit || npm install --no-fund --no-audit --registry=https://registry.npmmirror.com
unset PUPPETEER_SKIP_DOWNLOAD

# ffmpeg: ffmpeg-static downloads its binary from GitHub during npm install; if that failed (npm silently drops a failed optional dependency), retry via a mirror
if [ ! -f node_modules/ffmpeg-static/ffmpeg ] && ! command -v ffmpeg >/dev/null; then
  echo 'ffmpeg download failed, retrying via a mirror...'
  FFMPEG_BINARIES_URL=https://cdn.npmmirror.com/binaries/ffmpeg-static npm install ffmpeg-static --no-save --no-fund --no-audit
  [ -f node_modules/ffmpeg-static/ffmpeg ] || echo 'ffmpeg not installed: install a system ffmpeg, or set FFMPEG=<path>'
fi

step '3/5 Downloading headless Chrome (into engine/.browser)'
npx puppeteer browsers install chrome-headless-shell || npx puppeteer browsers install chrome-headless-shell --base-url https://cdn.npmmirror.com/binaries/chrome-for-testing

step '4/5 Checking Python (only needed to synthesize music; to use a specific Python, export PYTHON=<that python> before running this)'
PY="${PYTHON:-}"
for c in python3 python; do [ -z "$PY" ] && command -v $c >/dev/null && PY=$c; done
if [ -n "$PY" ]; then
  $PY -c 'import numpy, scipy' 2>/dev/null || $PY -m pip install --user numpy scipy || $PY -m pip install --user numpy scipy -i https://pypi.tuna.tsinghua.edu.cn/simple \
    || echo 'Could not install numpy/scipy: create a virtual environment with uv (uv venv; uv pip install numpy scipy), then set PYTHON=<the python in it>'
else echo 'Python not found: install one if you want to synthesize music (not needed when using your own track)'; fi

step '5/5 Health check'
node tools/capture.mjs doctor
echo; echo 'All OK means you are ready. For anything that failed, paste the output to Claude and ask it to fix it.'
