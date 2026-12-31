# Ortak yardimcilar. Diger ci/*.ps1 betikleri bunu ". $PSScriptRoot\common.ps1" ile yukler.
# Not: Windows PowerShell 5.1 BOM'suz dosyalarda Turkce karakterleri bozdugu icin
# bu klasordeki mesajlar ASCII yazilmistir.

$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.Encoding]::UTF8

$AutomationDir = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$RepoDir       = (Resolve-Path (Join-Path $AutomationDir '..')).Path
$BackendDir    = Join-Path $RepoDir 'lenslore_Be\LensLore.API'
$LogsDir       = Join-Path $AutomationDir 'logs'
$PidFile       = Join-Path $LogsDir 'ci-pids.txt'
$UdidFile      = Join-Path $LogsDir 'ci-udid.txt'

New-Item -ItemType Directory -Force $LogsDir | Out-Null

function Get-GaugeExe {
    $exe = Join-Path $env:APPDATA 'npm\node_modules\@getgauge\cli\bin\gauge.exe'
    if (Test-Path $exe) { return $exe }
    $cmd = Get-Command gauge.cmd -ErrorAction SilentlyContinue
    if ($cmd) { return $cmd.Source }
    throw "Gauge bulunamadi. Kurulum: npm install -g @getgauge/cli"
}

function Get-AdbExe {
    $sdk = $env:ANDROID_HOME
    if (-not $sdk) { $sdk = [Environment]::GetEnvironmentVariable('ANDROID_HOME', 'User') }
    if (-not $sdk) { $sdk = Join-Path $env:LOCALAPPDATA 'Android\Sdk' }
    $exe = Join-Path $sdk 'platform-tools\adb.exe'
    if (Test-Path $exe) { return $exe }
    throw "adb bulunamadi ($exe). ANDROID_HOME ayarli mi?"
}

function Test-PortListening([int]$Port) {
    return [bool](Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue)
}

function Wait-HttpOk([string]$Url, [int]$TimeoutSec, [string]$Name) {
    $deadline = (Get-Date).AddSeconds($TimeoutSec)
    while ((Get-Date) -lt $deadline) {
        try {
            $r = Invoke-WebRequest -UseBasicParsing $Url -TimeoutSec 5
            if ($r.StatusCode -lt 500) { Write-Host "$Name hazir ($Url)"; return }
        } catch { }
        Start-Sleep -Seconds 2
    }
    throw "$Name $TimeoutSec sn icinde hazir olmadi ($Url)"
}

function Add-StartedPid([int]$ProcessId, [string]$Name) {
    Add-Content -Path $PidFile -Value "$ProcessId;$Name"
}
