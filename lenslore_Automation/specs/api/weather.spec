# Hava Durumu API

Tags: api, weather

/weather?cityName=...&date=... endpointi. Veri Open-Meteo'dan geldiği için
değerler değil, yanıtın yapısı ve kuralları kontrol edilir.
Tarih: bugün ile 15 gün sonrası arası (UTC) geçerlidir.

## Geçerli şehir ve tarih için hava durumu döner
Tags: smoke

* Yeni bir kullanıcı ile API'ye giriş yapılmış olmalı
* "Antalya" için "1" gün sonrasının hava durumu istenir
* Yanıt durum kodu "200" olmalı
* Yanıt "weather_response" şemasına uymalı
* Yanıttaki "cityName" alanı "Antalya" olmalı
* Yanıttaki tarih "1" gün sonrası olmalı

## Farklı şehirler için hava durumu döner

* Yeni bir kullanıcı ile API'ye giriş yapılmış olmalı
* Şehir ve gün listesindeki her satır için hava durumu 200 dönmeli

   |şehir   |gün|
   |--------|---|
   |İstanbul|0  |
   |Ankara  |7  |
   |İzmir   |15 |

## 15 günden ileri tarih için hata döner

* Yeni bir kullanıcı ile API'ye giriş yapılmış olmalı
* "Antalya" için "16" gün sonrasının hava durumu istenir
* Yanıt durum kodu "400" olmalı

## Geçmiş tarih için hata döner

* Yeni bir kullanıcı ile API'ye giriş yapılmış olmalı
* "Antalya" için "-1" gün sonrasının hava durumu istenir
* Yanıt durum kodu "400" olmalı

## Token olmadan hava durumu alınamaz

* "Antalya" için "1" gün sonrasının hava durumu token olmadan istenir
* Yanıt durum kodu "401" olmalı
