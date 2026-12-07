# Ejecuta los tests en Chrome sin interfaz y muestra el resultado.
# Requiere el servidor local:  python -m http.server 5174   (desde la carpeta web/)
param([string]$Url = "http://localhost:5174/tests/index.html")

$chrome = @(
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1

if (-not $chrome) { Write-Error "No se encontro Chrome ni Edge."; exit 2 }

$dom = & $chrome --headless=new --disable-gpu --virtual-time-budget=5000 --dump-dom $Url 2>$null | Out-String
$summary = [regex]::Match($dom, 'data-summary="([^"]+)"').Groups[1].Value
if (-not $summary) { Write-Error "No se pudo leer el resultado. Esta corriendo el servidor"; exit 2 }

[regex]::Matches($dom, '<li class="fail">(.*?)</li>', 'Singleline') | ForEach-Object {
  Write-Host ("FALLO: " + ($_.Groups[1].Value -replace '<[^>]+>', ' ')) -ForegroundColor Red
}
Write-Host $summary
if ($summary -like "OK*") { exit 0 } else { exit 1 }
