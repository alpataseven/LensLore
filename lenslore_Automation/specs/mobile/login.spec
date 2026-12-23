# Mobil Giriş Ekranı

Tags: mobile, login

Ön koşullar:
- Appium sunucusu çalışıyor olmalı ("appium" komutu)
- Emülatör/cihaz bağlı olmalı ("adb devices" ile görünmeli)
- Uygulama cihazda kurulu olmalı veya .env'de APP_PATH verilmeli
- Backend, uygulamanın EXPO_PUBLIC_API_URL adresinden erişilebilir olmalı
- lenslore_Automation/.env içindeki TEST_USERNAME / TEST_PASSWORD backend'de kayıtlı olmalı

## Kayıtlı kullanıcı başarıyla giriş yapar
Tags: smoke

* Giriş ekranı açık olmalı
* Test kullanıcısı ile mobil uygulamaya giriş yapılır
* Ana sayfa sekmeleri görünmeli

## Boş alanlarla giriş yapılamaz

* Giriş ekranı açık olmalı
* Giriş butonuna boş alanlarla basılır
* "Hata" başlıklı uyarı görünmeli

## Yanlış şifre ile giriş yapılamaz

* Giriş ekranı açık olmalı
* Mobil uygulamaya "testuser1" ve "YanlisSifre123" bilgileriyle giriş yapılır
* "Giriş Başarısız" başlıklı uyarı görünmeli
