# Renders the Holy Land Pilgrimage 2027 flyer (portrait + square) to PNG with headless Chrome.
# Usage: pwsh scripts/flyer/render.ps1 [-OutDir <dir>]
param([string]$OutDir = "$PSScriptRoot\out")
$chrome = @("C:\Program Files\Google\Chrome\Application\chrome.exe","C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
New-Item -ItemType Directory -Force $OutDir | Out-Null
$html = (Resolve-Path "$PSScriptRoot\pilgrimage-2027.html").Path -replace '\\','/'
$jobs = @(@{ n='portrait'; q=''; w=1080; h=1350 }, @{ n='square'; q='?sq'; w=1080; h=1080 })
foreach ($j in $jobs) {
  $png = Join-Path $OutDir "pilgrimage-2027-$($j.n).png"
  & $chrome --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 `
    --window-size="$($j.w),$($j.h)" --virtual-time-budget=15000 --screenshot="$png" "file:///$html$($j.q)" | Out-Null
  Write-Host "wrote $png"
}
