# Auth API

Tags: api, auth

Kayıt ve giriş endpointleri: /auth/register, /auth/login, /users/me.
Her senaryo kendi benzersiz kullanıcısını oluşturur, bu yüzden senaryolar
birbirinden bağımsızdır ve tekrar tekrar çalıştırılabilir.

## Yeni kullanıcı başarıyla kayıt olur
Tags: smoke

* Benzersiz bir test kullanıcısı oluşturulur
* Yanıt durum kodu "200" olmalı
* Yanıtta "message" alanı dolu olmalı

## Kullanıcı adı ile giriş yapınca token döner
Tags: smoke

* Benzersiz bir test kullanıcısı oluşturulur
* Oluşturulan kullanıcı ile giriş isteği gönderilir
* Yanıt durum kodu "200" olmalı
* Yanıt "login_response" şemasına uymalı
* Yanıt süresi "3000" ms altında olmalı

## E-posta ile giriş yapılabilir

* Benzersiz bir test kullanıcısı oluşturulur
* Oluşturulan kullanıcının e-postası ile giriş isteği gönderilir
* Yanıt durum kodu "200" olmalı
* Yanıtta "token" alanı dolu olmalı

## Aynı kullanıcı ikinci kez kayıt olamaz

* Benzersiz bir test kullanıcısı oluşturulur
* Oluşturulan kullanıcı ile tekrar kayıt isteği gönderilir
* Yanıt durum kodu "409" olmalı

## 8 karakterden kısa şifre ile kayıt olunamaz

* Kısa şifre ile kayıt isteği gönderilir
* Yanıt durum kodu "400" olmalı

## Yanlış şifre ile giriş yapılamaz

* Benzersiz bir test kullanıcısı oluşturulur
* Oluşturulan kullanıcı yanlış şifre ile giriş isteği gönderir
* Yanıt durum kodu "401" olmalı

## Giriş yapan kullanıcı kendi profilini görür

* Yeni bir kullanıcı ile API'ye giriş yapılmış olmalı
* Giriş yapan kullanıcının profili istenir
* Yanıt durum kodu "200" olmalı
* Yanıttaki kullanıcı adı oluşturulan kullanıcı ile aynı olmalı

## Token olmadan profil görüntülenemez

* Token olmadan kullanıcı profili istenir
* Yanıt durum kodu "401" olmalı
