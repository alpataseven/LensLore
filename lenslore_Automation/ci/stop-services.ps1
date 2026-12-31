# start-services.ps1'in baslattigi surecleri (ve alt sureclerini) kapatir.
# Elle acilmis backend/Appium'a dokunmaz.
. "$PSScriptRoot\common.ps1"
$ErrorActionPreference = 'Continue'

if (-not (Test-Path $PidFile)) {
    Write-Host "Kapatilacak surec yok."
    exit 0
}

foreach ($line in Get-Content $PidFile) {
    $parts = $line -split ';'
    $procId = [int]$parts[0]
    $name = $parts[1]
    if (Get-Process -Id $procId -ErrorAction SilentlyContinue) {
        Write-Host "Kapatiliyor: $name (PID $procId)"
        # /T: dotnet run ve appium.cmd alt surec actigi icin tum agaci kapat
        & taskkill.exe /PID $procId /T /F | Out-Null
    }
}
Remove-Item $PidFile -Force
exit 0
