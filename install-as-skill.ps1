# Install brand-promo as a Claude Code skill (copies it to %USERPROFILE%\.claude\skills\brand-promo) so it works from any folder.
$src = Join-Path $PSScriptRoot 'brand-promo'
$dst = Join-Path $env:USERPROFILE '.claude\skills\brand-promo'
New-Item -ItemType Directory -Force -Path (Split-Path $dst) | Out-Null
if (Test-Path $dst) { Write-Host "$dst already exists; files with the same name will be overwritten (back up any lessons you wrote into methods\ first)" -ForegroundColor Yellow; Read-Host 'Press Enter to continue, Ctrl+C to cancel' }
Copy-Item -Recurse -Force $src\* $dst
Write-Host "Installed: $dst" -ForegroundColor Green
Write-Host 'Claude installs the rendering tools inside engine\ the first time you make a film (about 5-10 minutes). To do it now:'
Write-Host "  powershell -ExecutionPolicy Bypass -File `"$dst\engine\install.ps1`""
