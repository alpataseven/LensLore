# Backend'i ve (istenirse) Appium'u baslatir.
# Zaten calisiyorlarsa dokunmaz ve oldugu gibi kullanir; yalnizca kendi baslattiklarini
# logs\ci-pids.txt dosyasina yazar ki stop-services.ps1 sadece onlari kapatsin.
param(
    [switch]$Backend,
    [switch]$Appium
)
. "$PSScriptRoot\common.ps1"

# Jenkins, adimdan kalan surecleri build sonunda kendisi oldurmesin; kapatma stop-services.ps1'de.
$env:JENKINS_NODE_COOKIE = 'dontKillMe'
$env:BUILD_ID = 'dontKillMe'

if ($Backend) {
    if (Test-PortListening 5000) {
        Write-Host "Backend 5000 portunda zaten calisiyor, o kullanilacak."
        Write-Host "UYARI: Calisan backend bu commit'ten eski olabilir."
    } else {
        Write-Host "Backend baslatiliyor: $BackendDir"
        $p = Start-Process -FilePath 'dotnet' -ArgumentList 'run' -WorkingDirectory $BackendDir `
            -RedirectStandardOutput (Join-Path $LogsDir 'backend.log') `
            -RedirectStandardError (Join-Path $LogsDir 'backend.err.log') `
            -WindowStyle Hidden -PassThru
        Add-StartedPid $p.Id 'backend'
        Wait-HttpOk 'http://localhost:5000/api/v1/posts' 180 'Backend'
    }
}

if ($Appium) {
    if (Test-PortListening 4723) {
        Write-Host "Appium 4723 portunda zaten calisiyor, o kullanilacak."
    } else {
        $appium = Join-Path $env:APPDATA 'npm\appium.cmd'
        if (-not (Test-Path $appium)) { throw "Appium bulunamadi ($appium). Kurulum: npm install -g appium" }
        Write-Host "Appium baslatiliyor..."
        $p = Start-Process -FilePath $appium -ArgumentList '--log-no-colors' `
            -RedirectStandardOutput (Join-Path $LogsDir 'appium.log') `
            -RedirectStandardError (Join-Path $LogsDir 'appium.err.log') `
            -WindowStyle Hidden -PassThru
        Add-StartedPid $p.Id 'appium'
        Wait-HttpOk 'http://127.0.0.1:4723/status' 60 'Appium'
    }
}
