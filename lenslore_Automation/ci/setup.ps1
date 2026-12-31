# Python sanal ortamini ve Gauge eklentilerini hazirlar. Tekrar calistirmak guvenlidir.
. "$PSScriptRoot\common.ps1"

Set-Location $AutomationDir

$venvPython = Join-Path $AutomationDir '.venv\Scripts\python.exe'
if (-not (Test-Path $venvPython)) {
    Write-Host "Sanal ortam olusturuluyor..."
    & python -m venv .venv
    if ($LASTEXITCODE -ne 0) { throw "venv olusturulamadi. Python 3.12 PATH'te mi?" }
}

Write-Host "Python paketleri kuruluyor..."
& $venvPython -m pip install --disable-pip-version-check -q -r requirements.txt
if ($LASTEXITCODE -ne 0) { throw "pip install basarisiz" }

Write-Host "Gauge eklentileri kontrol ediliyor (manifest.json)..."
$gauge = Get-GaugeExe
& $gauge install
if ($LASTEXITCODE -ne 0) { throw "gauge install basarisiz" }

& $gauge version
& $venvPython --version
