import { GoogleGenerativeAI } from "@google/generative-ai";

// 🚨 API KEY'İNİN DOĞRU OLDUĞUNDAN EMİN OL
const API_KEY = "AIzaSyAzPvxikcURbbdfPypxFkSHpUjvBt9Letg";

const genAI = new GoogleGenerativeAI(API_KEY);

export const generateTravelPlan = async (query: string, city: string = "", category: string = "") => {
  try {
    // ⚡️ GÜNCELLEME: "gemini-1.5-flash" kullanıyoruz (Hızlı + Yüksek Kota).
    // Ayrıca "responseMimeType: 'application/json'" ayarı ile modelin
    // kesinlikle JSON döndürmesini garanti ediyoruz.
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      generationConfig: { responseMimeType: "application/json" }
    });

    const prompt = `
      Sen profesyonel bir tur rehberisin.
      Kullanıcı şu soruyu sordu: "${query}".
      (Bağlam: Şehir: ${city}, Kategori: ${category})
      
      Lütfen cevabını şu JSON şemasına tam olarak uygun ver:
      {
        "city": "Şehir, Ülke formatında",
        "duration": "Örn: 4.5",
        "distance": "Örn: 12",
        "difficulty": "Örn: Kolay/Orta/Zor",
        "stops": [
          { "name": "Durak Adı", "description": "Harika bir açıklama (1 cümle)", "latitude": 41.0, "longitude": 28.0 }
        ]
      }
      
      Kurallar:
      1. "stops" dizisine en az 3 durak eklemeye çalış.
      2. Koordinatlar (latitude/longitude) kesinlikle sayı (number) formatında olsun.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Flash modeli ve JSON modu açıkken genelde temiz veri gelir, 
    // ama yine de garanti olsun diye basit bir parse işlemi yapıyoruz.
    return JSON.parse(text);

  } catch (error) {
    console.error("Gemini Hatası Detaylı:", error);
    return null;
  }
};

// utils/gemini.ts dosyasının en altına eklenecek:

export const generatePostCaption = async (placeName: string, userNote: string) => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
      Sen profesyonel bir seyahat blogger'ı ve sosyal medya uzmanısın. 
      Kullanıcı "${placeName}" mekanını az önce ziyaret etti ve mekan hakkında sadece şunu yazdı: "${userNote}".
      
      Bu kısa notu al ve Instagram/LensLore için samimi, havalı, etkileyici ve emojili kısa bir gönderi açıklamasına dönüştür. 
      Lütfen cevabını SADECE açıklama metni olarak ver. Başında veya sonunda tırnak işareti, "İşte açıklama:" gibi ekstra yazılar OLMASIN.
      Sadece direkt paylaşılacak metni yaz.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text().trim();

  } catch (error) {
    console.error("Caption AI Hatası:", error);
    return "Harika bir keşifti! 🌍✨"; // Hata olursa varsayılan bir metin dönsün
  }
};