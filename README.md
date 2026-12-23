# LensLore 📸

LensLore, fotoğrafçılar ve gezginler için tasarlanmış, yapay zeka destekli bir rota keşfi ve paylaşım uygulamasıdır. "Keşfet, Planla, Paylaş" felsefesiyle, en estetik fotoğraf noktalarını bulmanıza ve kendi hikayenizi yaratmanıza yardımcı olur.

![LensLore Banner](https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=1200&auto=format&fit=crop)

## 🚀 Öne Çıkan Özellikler

### 🤖 AI Destekli Rota Oluşturma
Google Gemini AI entegrasyonu sayesinde, sadece hayalinizdeki rotayı yazarak (örn: "Kyoto'da huzurlu bir sabah rotası") saniyeler içinde durakları, süreleri ve ipuçları belirlenmiş kişiselleştirilmiş rota planları oluşturun.

### 🗺️ Interaktif Keşif Haritası
Fotoğrafçıların en sevdiği noktaları harita üzerinde görün, bu noktalara nasıl gidileceğini bulun ve çevredeki diğer popüler kareleri keşfedin.

### 📸 Fotoğrafçı Köşesi (Technic Corner)
Her paylaşımda kullanılan;
- **Cihaz Modeli**
- **Lens / Odak Uzunluğu**
- **Diyafram (f/)**, **ISO**, **Perde Hızı**
gibi detaylı teknik verileri görün ve profesyonel "Pro İpucu" alanından çekim sırlarını öğrenin.

### 📅 Gelişmiş Gezi Planlayıcı
- **Hava Durumu Entegrasyonu:** OpenWeather API ile seçtiğiniz tarih için gerçek zamanlı hava durumu tahmini.
- **Check-in Sistemi:** Gezinizi tamamladığınızda tek tuşla durumunuzu güncelleyin ve profilinizde "Tamamlanan Geziler" alanında sergileyin.

### 💎 Premium Dark Tasarım
Uygulamanın tamamında hakim olan "Warm Premium" koyu tema (#0D0906 ve #F06418), kullanıcıya üst düzey ve profesyonel bir deneyim sunar.

---

## 🛠️ Teknoloji Yığını

- **Frontend:** React Native & Expo (Expo Router)
- **Backend:** ASP.NET Core Web API, JWT kimlik doğrulama (`lenslore_Be/` altında, geliştirme aşamasında)
- **Test Otomasyonu:** Gauge (BDD) + Python, Playwright (API), Appium (mobil) (`lenslore_Automation/` altında)
- **Yapay Zeka:** Google Gemini AI (Generative AI SDK)
- **Stil & İkon:** Vanilla CSS & Lucide React Native
- **Harita & Konum:** React Native Maps & Expo Location
- **Build Sistemi:** EAS (Expo Application Services)

---

## 📁 Proje Yapısı

```
lenslore/
├── lenslore_App/          # Mobil uygulama (React Native + Expo)
├── lenslore_Be/           # Backend (ASP.NET Core Web API) — kurulum: lenslore_Be/README.md
└── lenslore_Automation/   # Test otomasyonu — kurulum: lenslore_Automation/README.md
```

Aşağıdaki adımlar mobil uygulama içindir ve `lenslore_App` klasöründe çalıştırılır.

---

## 🏗️ Kurulum ve Çalıştırma

### 1. Depoyu Klonlayın
```bash
git clone https://github.com/kullanici/lenslore.git
cd lenslore/lenslore_App
```

### 2. Bağımlılıkları Yükleyin
```bash
npm install
```

### 3. API ve AI Yapılandırması
`.env.example` dosyasını `.env` adıyla kopyalayın ve `EXPO_PUBLIC_API_URL` değerine API adresinizi girin (örn. `http://<LAN-IP>:5000/api/v1`). Google Gemini API anahtarınızı `utils/gemini.ts` içine ekleyin.

### 4. Uygulamayı Başlatın
```bash
# Geliştirme sunucusunu başlatın
npx expo start

# Android için APK Build (EAS üzerinden)
eas build -p android --profile preview
```

---

## 📈 Proje Durumu
- [x] Kullanıcı Kayıt & Giriş Sistemi
- [x] Ana Sayfa Kategoriler & Keşif
- [x] AI Rota Üretici (Gemini)
- [x] Harita Modülü
- [x] Gezi Planlayıcı & Hava Durumu
- [x] Premium Tasarım Birliği

---

## 🤝 Katkıda Bulunma
Projeye katkıda bulunmak isterseniz lütfen bir "Pull Request" açın veya geri bildirimlerinizi iletin.

**LensLore** - Fotoğrafçılığın Geleceğini Keşfet.
