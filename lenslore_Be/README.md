# LensLore.API

ASP.NET Core (.NET 10) Web API, EF Core ve MSSQL.

## Kurulum

Gerekenler: .NET 10 SDK ve SQL Server (Express veya Developer).

`lenslore_Be/LensLore.API` klasöründe, PowerShell ile:

```powershell
# EF Core aracı (bir kez)
dotnet tool install --global dotnet-ef --version "10.*"

# Rastgele JWT anahtarı üret ve repo dışında sakla
$b = New-Object byte[] 48
[Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b)
dotnet user-secrets set "Jwt:Key" ([Convert]::ToBase64String($b))

# Veritabanını oluştur
dotnet ef database update

dotnet run
```

API `http://<LAN-IP>:5000/api/v1` adresinde çalışır. Bu adresi proje kökündeki
`.env` dosyasında `EXPO_PUBLIC_API_URL` olarak girin.

Varsayılan bağlantı `appsettings.json` içindedir (`localhost`, Windows kimlik doğrulaması).
SQL Express için, veritabanını oluşturmadan önce sunucuyu değiştirin:

```powershell
dotnet user-secrets set "ConnectionStrings:Default" "Server=localhost\SQLEXPRESS;Database=LensLore;Trusted_Connection=True;TrustServerCertificate=True"
```
