# Bir test grubunu calistirir: -Suite api | mobile
# Her grubun raporu ayri klasore yazilir: reports\<suite>\html-report, reports\<suite>\xml-report
param(
    [Parameter(Mandatory = $true)][ValidateSet('api', 'mobile')][string]$Suite,
    [string]$Tags = ''
)
. "$PSScriptRoot\common.ps1"
$ErrorActionPreference = 'Continue'

Set-Location $AutomationDir
$env:gauge_reports_dir = "reports\$Suite"
$env:gauge_screenshots_dir = "reports\$Suite\screenshots"

if ($Suite -eq 'mobile' -and (Test-Path $UdidFile)) {
    $env:ANDROID_UDID = (Get-Content $UdidFile -Raw).Trim()
    Write-Host "Cihaz: $env:ANDROID_UDID"
}

$gaugeArgs = @('run', "specs/$Suite", '--simple-console')
if ($Tags) { $gaugeArgs += @('--tags', $Tags) }

$gauge = Get-GaugeExe
Write-Host "gauge $($gaugeArgs -join ' ')"
& $gauge @gaugeArgs
exit $LASTEXITCODE
