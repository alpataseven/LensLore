# Mobil testler icin cihazi hazirlar.
#   - Udid verilmisse onu, verilmemisse "adb devices" listesindeki ilk cihazi secer
#   - Telefondaki localhost:5000'i bilgisayardaki backend'e yonlendirir (adb reverse)
#   - ApkPath verilmisse APK'yi kurar
# Cikis kodlari: 0 hazir, 2 cihaz yok (Jenkins mobil asamayi atlar), digerleri hata.
param(
    [string]$Udid = $env:ANDROID_UDID,
    [string]$ApkPath = $env:APK_PATH
)
. "$PSScriptRoot\common.ps1"

$adb = Get-AdbExe
$devices = & $adb devices | Select-String '\sdevice$' | ForEach-Object { ($_.Line -split '\s+')[0] }

if (-not $devices) {
    Write-Host "Bagli Android cihaz yok. 'adb devices' ciktisi:"
    & $adb devices
    exit 2
}

if ($Udid) {
    if ($devices -notcontains $Udid) {
        Write-Host "Istenen cihaz ($Udid) bagli degil. Bagli cihazlar: $($devices -join ', ')"
        exit 2
    }
} else {
    $Udid = @($devices)[0]
}
Write-Host "Kullanilacak cihaz: $Udid"
Set-Content -Path $UdidFile -Value $Udid -NoNewline

& $adb -s $Udid reverse tcp:5000 tcp:5000 | Out-Null
if ($LASTEXITCODE -ne 0) { Write-Host "adb reverse basarisiz"; exit 1 }
Write-Host "Yonlendirme: $(& $adb -s $Udid reverse --list)"

if ($ApkPath) {
    if (-not (Test-Path $ApkPath)) { Write-Host "APK bulunamadi: $ApkPath"; exit 1 }
    Write-Host "APK kuruluyor: $ApkPath"
    & $adb -s $Udid install -r $ApkPath
    if ($LASTEXITCODE -ne 0) { Write-Host "APK kurulamadi"; exit 1 }
}
exit 0
