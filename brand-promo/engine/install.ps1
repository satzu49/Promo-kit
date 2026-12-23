# Promo engine · one-step install for Windows (no administrator needed). Right-click this file in the engine folder and choose "Run with PowerShell", or:
#   powershell -ExecutionPolicy Bypass -File .\install.ps1
$ErrorActionPreference = 'Continue'
Set-Location $PSScriptRoot
$env:NODE_OPTIONS = '--use-system-ca'          # certificates on corporate / proxy networks (Node 22+)
function Step($m) { Write-Host "`n== $m" -ForegroundColor Cyan }

Step '1/5 Checking Node.js'
$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) {
  Write-Host 'Node.js not found. Install it first: winget install OpenJS.NodeJS.LTS   (or download the LTS installer from https://nodejs.org), then reopen PowerShell and run this again.' -ForegroundColor Yellow
  exit 1
}
node --version

Step '2/5 Installing npm dependencies (puppeteer / yauzl / ffmpeg-static)'
# skip puppeteer's automatic download of full Chrome (~170 MB); only the headless shell is needed (step 3)
$env:PUPPETEER_SKIP_DOWNLOAD = 'true'
npm install --no-fund --no-audit
if ($LASTEXITCODE -ne 0) { Write-Host 'The default registry failed, trying a mirror...'; npm install --no-fund --no-audit --registry=https://registry.npmmirror.com }

# ffmpeg: ffmpeg-static downloads its binary from GitHub during npm install; if that failed (npm silently drops a failed optional dependency), retry via a mirror
if (-not (Test-Path 'node_modules\ffmpeg-static\ffmpeg.exe') -and -not (Get-Command ffmpeg -ErrorAction SilentlyContinue)) {
  Write-Host 'ffmpeg download failed, retrying via a mirror...'
  $env:FFMPEG_BINARIES_URL = 'https://cdn.npmmirror.com/binaries/ffmpeg-static'
  npm install ffmpeg-static --no-save --no-fund --no-audit
  if (-not (Test-Path 'node_modules\ffmpeg-static\ffmpeg.exe')) { Write-Host 'ffmpeg not installed: winget install Gyan.FFmpeg, or set $env:FFMPEG=<path>' -ForegroundColor Yellow }
}

Remove-Item Env:PUPPETEER_SKIP_DOWNLOAD -ErrorAction SilentlyContinue

Step '3/5 Downloading headless Chrome (into engine\.browser; does not affect other programs)'
npx puppeteer browsers install chrome-headless-shell
if ($LASTEXITCODE -ne 0) { Write-Host 'The default download failed, trying a mirror...'; npx puppeteer browsers install chrome-headless-shell --base-url https://cdn.npmmirror.com/binaries/chrome-for-testing }

Step '4/5 Checking Python (only needed to synthesize music)'
$py = $null
if ($env:PYTHON) { $py = $env:PYTHON }
if (-not $py) { foreach ($c in @('py', 'python', 'python3')) { if (Get-Command $c -ErrorAction SilentlyContinue) { & $c -c "import sys; print(sys.version)" 2>$null; if ($LASTEXITCODE -eq 0) { $py = $c; break } } } }
if ($py) {
  & $py -c "import numpy, scipy" 2>$null
  if ($LASTEXITCODE -ne 0) { & $py -m pip install --user numpy scipy; if ($LASTEXITCODE -ne 0) { & $py -m pip install --user numpy scipy -i https://pypi.tuna.tsinghua.edu.cn/simple } }
} else { Write-Host 'Python not found: to synthesize music install one: winget install Python.Python.3.12 (not needed when using your own track)' -ForegroundColor Yellow }

Step '5/5 Health check'
node tools/capture.mjs doctor
Write-Host "`nAll OK means you are ready. For anything that failed, paste the output above to Claude and ask it to fix it." -ForegroundColor Green
