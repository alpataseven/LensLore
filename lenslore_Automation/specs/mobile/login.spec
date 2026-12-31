# Mobil Giriş Ekranı

Tags: mobile, login

Ön koşullar:
- Appium sunucusu çalışıyor olmalı ("appium" komutu)
- Emülatör/cihaz bağlı olmalı ("adb devices" ile görünmeli)
- Uygulama cihazda kurulu olmalı veya .env'de APP_PATH verilmeli
- Backend, uygulamanın EXPO_PUBLIC_API_URL adresinden erişilebilir olmalı
- lenslore_Automation/.env içindeki TEST_USERNAME / TEST_PASSWORD backend'de kayıtlı olmalı

Alan ve butonlar testID ile yazılır. Uyarılar (Alert) testID alamadığı için başlık yazısıyla kontrol edilir.

## Kayıtlı kullanıcı başarıyla giriş yapar
Tags: login, success_login, smoke
* Giriş ekranı açılır
* "login-username-input" alanına "{TEST_USERNAME}" yazılır
* "login-password-input" alanına "{TEST_PASSWORD}" yazılır
* "login-submit-button" butonuna tıklanır
* Ana sayfa açılmalı

## Boş alanlarla giriş yapılamaz
Tags: login, empty_fields, smoke
* Giriş ekranı açılır
* "login-username-input" alanı boş bırakılır
* "login-password-input" alanına "{TEST_PASSWORD}" yazılır
* "login-submit-button" butonuna tıklanır
* "Hata" başlıklı uyarı görünmeli

## Yanlış kullanıcı bilgileri ile giriş yapılamaz
Tags: login, invalid_credentials, smoke
* Giriş ekranı açılır
* "login-username-input" alanına "yanlis_kullanici" yazılır
* "login-password-input" alanına "yanlis_sifre" yazılır
* "login-submit-button" butonuna tıklanır
* "Giriş Başarısız" başlıklı uyarı görünmeli

## Hemen Kayıt Ol Butonuna Tıklandığında Kayıt Ekranı Açılma Senaryosu
Tags: login, navigate_to_register, smoke
* Giriş ekranı açılır
* "login-register-link" butonuna tıklanır
* Kayıt ekranı açılmalı
