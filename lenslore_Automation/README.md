# LensLore Test Otomasyonu

Gauge (BDD) + Python ile yazılmış test çatısı.

- **API testleri:** Playwright'ın `APIRequestContext`'i ile atılır, tarayıcı açılmaz.
- **Mobil testler:** Appium (UiAutomator2) ile Android'de çalışır.

## Kurulum (bir kez)

```powershell
cd lenslore_Automation
python -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
copy .env.example .env      # sonra .env içini doldur
```

Makinede bunlar da kurulu olmalı:

- Gauge (`npm i -g @getgauge/cli`) ve eklentileri: `gauge install python`, `gauge install html-report`
- Appium (`npm i -g appium`) ve sürücüsü: `appium driver install uiautomator2`
- JDK 17 (`JAVA_HOME`) ve Android SDK (`ANDROID_HOME`)

## Çalıştırma

```powershell
cd lenslore_Automation

gauge run specs                       # hepsi
gauge run specs/api                   # sadece API
gauge run --tags smoke specs          # sadece smoke etiketliler
gauge run --tags "api & !weather" specs
gauge run --env dev specs/api         # env/dev ayarlarıyla
gauge run -p specs/api                # paralel
```

### API testleri için

Backend çalışıyor olmalı:

```powershell
cd lenslore_Be/LensLore.API
dotnet run
```

### Mobil testler için

1. Emülatörü aç ve `adb devices` ile göründüğünü kontrol et.
2. Ayrı bir terminalde `appium` komutunu çalıştır.
3. Uygulama cihazda kurulu olmalı. Kurulu değilse `.env` içinde `APP_PATH` ile `.apk` yolunu ver.
4. `gauge run specs/mobile` komutunu çalıştır.

Rapor: `reports/html-report/index.html`

## Klasörler

| Klasör | Ne var |
|---|---|
| `specs/` | Senaryolar (`.spec`) ve tekrar kullanılan adım grupları (`concepts/*.cpt`) |
| `step_impl/` | Senaryolardaki adımları çalıştıran Python kodu, `hooks.py` |
| `services/` | Backend endpointleri. Endpoint başına bir metot. |
| `pages/` | Mobil ekranlar için Page Object'ler |
| `core/` | Çatı: ayarlar, logger, API istemcisi, Appium driver, ortak beklemeler |
| `test_data/` | Payload'lar, JSON şemaları, sabit test verileri |
| `env/` | Gauge ortam ayarları (`default`, `dev`, `test`) |

## Yeni test eklerken

1. Endpoint yoksa `services/` içine metodunu ekle.
2. Ekran yoksa `pages/` içine sayfa sınıfını ekle.
3. `step_impl/` altına adımı yaz (`@step("...")`).
4. `specs/` altına senaryoyu yaz.

Mobil senaryolar `mobile` etiketi taşımalı. Appium driver'ı yalnızca bu etiketi taşıyan senaryolarda açılır.
