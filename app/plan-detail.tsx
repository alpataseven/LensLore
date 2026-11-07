import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ArrowLeft,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  MapPin, Navigation, Sparkles
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Linking, Platform, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import apiClient, { getImageUrl } from '../apiClient';
import { getCurrentUserId } from '../utils/auth';

export default function PlanDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  // Parametreler
  const { id, title, city, imageUrl, photoTips, tag } = params;
  const cleanParam = (val: any) => (!val || val === 'undefined' || val === 'null' || val === '') ? null : val as string;

  const planId = cleanParam(id) || '';
  const planTitle = cleanParam(title) || 'İsimsiz Rota';
  const planCity = cleanParam(city) || 'Bilinmiyor';
  const planImage = getImageUrl(cleanParam(imageUrl)) || 'https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=800&auto=format&fit=crop';
  const initialTag = cleanParam(tag) || 'PLANLANAN';

  // State
  const [tasks, setTasks] = useState([
    { id: 1, text: "Geniş açılı manzara lensini unutma", completed: false },
    { id: 2, text: "Altın saat (Golden Hour) ışığını değerlendir", completed: false },
    { id: 3, text: cleanParam(photoTips) || "Sığ alan derinliğiyle farklı kompozisyonlar dene", completed: false }
  ]);

  const [dateInput, setDateInput] = useState('');
  const [parsedDate, setParsedDate] = useState<Date | null>(null);
  const [weatherData, setWeatherData] = useState<any>(null);
  const [isLoadingWeather, setIsLoadingWeather] = useState(false);
  const [tripStatus, setTripStatus] = useState(initialTag);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Tarihleri GG.AA.YYYY yapma util'i
  const formatAsDDMMYYYY = (d: Date) => {
    return `${d.getDate().toString().padStart(2, '0')}.${(d.getMonth() + 1).toString().padStart(2, '0')}.${d.getFullYear()}`;
  };

  const setQuickDate = (type: 'tomorrow' | 'weekend') => {
    const d = new Date();
    if (type === 'tomorrow') {
      d.setDate(d.getDate() + 1);
    } else if (type === 'weekend') {
      const daysUntilSaturday = (6 - d.getDay() + 7) % 7 || 7;
      d.setDate(d.getDate() + daysUntilSaturday);
    }
    setDateInput(formatAsDDMMYYYY(d));
    setParsedDate(d);
  };

  const handleDateInputChange = (text: string) => {
    setDateInput(text);
    const parts = text.split(/[\.\-\/]/); // . veya - veya / ile ayrılmış
    if (parts.length === 3 && parts[2].length === 4) {
      const d = new Date(`${parts[2]}-${parts[1]}-${parts[0]}T12:00:00Z`);
      if (!isNaN(d.getTime())) {
        setParsedDate(d);
        return;
      }
    }
    setParsedDate(null);
  };

  // Hava durumunu OpenWeatherMap'ten çekme
  useEffect(() => {
    if (!parsedDate || !planCity) return;

    const fetchWeather = async () => {
      setIsLoadingWeather(true);
      try {
        // 1. Şehri Enlem Boylama çevir (Open-Meteo Geocoding tamamen ücretsiz olduğu için kalabilir)
        const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(planCity)}&count=1`);
        const geoData = await geoRes.json();

        if (geoData.results && geoData.results.length > 0) {
          const lat = geoData.results[0].latitude;
          const lon = geoData.results[0].longitude;

          // OpenWeatherMap tarih araması
          const targetStr = `${parsedDate.getFullYear()}-${(parsedDate.getMonth() + 1).toString().padStart(2, '0')}-${parsedDate.getDate().toString().padStart(2, '0')}`;

          // UYARI: KULLANICI BURAYA KENDİ API KEY'İNİ GİRMELİDİR
          const OPENWEATHER_API_KEY = "00589bc158e6254153905d3d5020f489";

          const weatherRes = await fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${OPENWEATHER_API_KEY}&units=metric&lang=tr`);
          const wData = await weatherRes.json();

          if (wData.list) {
            // İlgili tarih için gün ortası tahminini al (12:00:00) veya listeden ilk eşleşeni bul
            const dayForecasts = wData.list.filter((item: any) => item.dt_txt.includes(targetStr));

            if (dayForecasts.length > 0) {
              const noonForecast = dayForecasts.find((item: any) => item.dt_txt.includes("12:00:00")) || dayForecasts[0];
              const desc = noonForecast.weather[0].description;
              const mainWeather = noonForecast.weather[0].main;
              const iconCode = noonForecast.weather[0].icon;

              setWeatherData({
                temp: Math.round(noonForecast.main.temp),
                feelsLike: Math.round(noonForecast.main.feels_like),
                humidity: noonForecast.main.humidity,
                description: desc,
                iconUrl: `https://openweathermap.org/img/wn/${iconCode}@2x.png`,
                isBadWeather: ['Rain', 'Snow', 'Thunderstorm', 'Drizzle', 'Extreme'].includes(mainWeather),
              });
            } else {
              setWeatherData("NO_DATA");
            }
          } else {
            setWeatherData("NO_DATA");
          }
        }
      } catch (error) {
        console.log(error);
      } finally {
        setIsLoadingWeather(false);
      }
    };

    fetchWeather();
  }, [parsedDate]);

  // "Tamamlandı" işaretleme
  const handleMarkAsCompleted = async () => {
    const userId = await getCurrentUserId();
    if (!userId || !planId) return;
    setIsUpdatingStatus(true);

    try {
      await apiClient.patch(`/savedposts/${planId}`, { tag: 'TAMAMLANDI' });
      setTripStatus('TAMAMLANDI');
    } catch (e) {
      Alert.alert("Hata", "Durum güncellenirken bir sorun oluştu.");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const toggleTask = (id: number) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const startNavigation = () => {
    const destinationName = encodeURIComponent(`${planTitle} ${planCity}`);
    const scheme = Platform.select({ ios: `maps:0,0?q=${destinationName}`, android: `geo:0,0?q=${destinationName}` });
    const universalLink = `https://www.google.com/maps/search/?api=1&query=${destinationName}`;

    if (scheme) {
      Linking.canOpenURL(scheme).then(supported => {
        if (supported) {
          Linking.openURL(scheme);
        } else {
          Linking.openURL(universalLink);
        }
      });
    }
  };

  // Tamamlama ve Gönderi Oluşturmaya Yönlendirme (Paylaşma)
  const handleCompleteAndShare = async () => {
    // Tamamlanmadıysa önce arka planda backend'de TAMAMLANDI'ya çek
    if (tripStatus !== 'TAMAMLANDI') {
      await handleMarkAsCompleted();
    }

    // Gönderi oluşturma sayfasına (create.tsx) rotadan gelindiğini hissettirerek geçir
    router.push({
      pathname: '/(tabs)/create',
      params: {
        isFromPlan: 'true',
        planTitle: planTitle,
        planCity: planCity
      }
    });
  };

  // Zaman kontrolü: Seçilen tarih, bugünden küçük / eşitse form çıksın
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const isTripDayArrived = parsedDate && (parsedDate <= today);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      {/* 1. HERO MAP */}
      <View style={styles.heroContainer}>
        <Image source={{ uri: planImage }} style={styles.heroImage} />
        <View style={styles.heroOverlay}>
          <View style={styles.topHeader}>
            <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
              <ArrowLeft color="white" size={24} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Plan Detayı</Text>
            <View style={{ width: 40 }} />
          </View>
          <View style={styles.centerPinContainer}>
            <View style={styles.pulseRing} />
            <View style={styles.glowingPin}>
              <MapPin size={28} color="white" fill="#F06418" />
            </View>
            <Text style={styles.heroDestTitle}>{planTitle}</Text>
            <Text style={styles.heroDestCity}>{planCity}</Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.scrollArea} contentContainerStyle={{ paddingBottom: 150, paddingTop: 20 }} showsVerticalScrollIndicator={false}>

        {/* YENİ: TARİH SEÇİMİ */}
        <View style={styles.sectionPadding}>
          <View style={styles.sectionTitleRow}>
            <Calendar size={18} color="#F06418" />
            <Text style={styles.sectionTitle}>Ne Zaman Gidiyoruz?</Text>
          </View>

          {/* Hızlı Butonlar */}
          <View style={{ flexDirection: 'row', gap: 10, marginBottom: 15 }}>
            <TouchableOpacity style={styles.quickDateBtn} onPress={() => setQuickDate('tomorrow')}>
              <Text style={styles.quickDateText}>Yarın</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickDateBtn} onPress={() => setQuickDate('weekend')}>
              <Text style={styles.quickDateText}>Hafta Sonu</Text>
            </TouchableOpacity>
          </View>

          {/* Özel Tarih Input'u */}
          <View style={styles.dateInputContainer}>
            <TextInput
              style={styles.dateInput}
              placeholder="Örn: 24.11.2026"
              placeholderTextColor="#94A3B8"
              value={dateInput}
              onChangeText={handleDateInputChange}
              keyboardType="numbers-and-punctuation"
              maxLength={10}
            />
            {parsedDate ? <Check size={20} color="#10b981" /> : <Text style={{ color: '#64748b', fontSize: 12 }}>GG.AA.YYYY</Text>}
          </View>
        </View>

        {/* 2. HAVA DURUMU WIDGET (OPENWEATHER) */}
        <View style={styles.weatherGlassCard}>
          {isLoadingWeather ? (
            <ActivityIndicator size="small" color="#F06418" />
          ) : weatherData && weatherData !== "NO_DATA" ? (
            <View style={styles.owmContainer}>
              <View style={styles.owmMainInfo}>
                <Image source={{ uri: weatherData.iconUrl }} style={styles.owmIcon} />
                <View>
                  <Text style={styles.owmTemp}>{weatherData.temp}°C</Text>
                  <Text style={styles.owmDesc}>{weatherData.description.charAt(0).toUpperCase() + weatherData.description.slice(1)}</Text>
                </View>
              </View>

              <View style={styles.weatherDivider} />

              <View style={styles.owmDetails}>
                <View style={styles.owmDetailRow}>
                  <Text style={styles.owmDetailLabel}>Hissedilen:</Text>
                  <Text style={styles.owmDetailValue}>{weatherData.feelsLike}°C</Text>
                </View>
                <View style={styles.owmDetailRow}>
                  <Text style={styles.owmDetailLabel}>Yüzde Nem:</Text>
                  <Text style={styles.owmDetailValue}>%{weatherData.humidity}</Text>
                </View>
              </View>
            </View>
          ) : (
            <Text style={{ color: '#94A3B8', fontFamily: 'Outfit_400Regular', fontSize: 13, textAlign: 'center' }}>
              {dateInput ? "Seçilen tarih çok uzak (Max 5 Gün), veri bulunamadı." : "Tarih seçtiğinde hava durumu güncellenecektir."}
            </Text>
          )}
        </View>

        {weatherData && weatherData !== "NO_DATA" && weatherData.isBadWeather && (
          <View style={styles.badWeatherAlert}>
            <Text style={styles.badWeatherTitle}>⚠️ Bugün Gezmek İçin Uygun Değil</Text>
            <Text style={styles.badWeatherText}>
              Seçtiğin tarihte hava {weatherData.description}. Dış mekan çekimleri veya gezi planını revize etmek isteyebilirsin.
            </Text>
          </View>
        )}

        {/* 3. YAPAY ZEKA ZAMAN ÇİZELGESİ (TIMELINE) */}
        <View style={styles.sectionPadding}>
          <View style={styles.sectionTitleRow}>
            <Sparkles size={18} color="#F06418" />
            <Text style={styles.sectionTitle}>AI Önerilen Çizelge</Text>
          </View>

          <View style={styles.timelineContainer}>
            <View style={styles.timelineLine} />
            <View style={styles.timelineItem}>
              <View style={styles.timelineDot} />
              <Text style={styles.timelineTime}>09:00</Text>
              <View style={styles.timelineContent}>
                <Text style={styles.timelineTitle}>Bölgeye Varış</Text>
                <Text style={styles.timelineDesc}>Keşif yürüyüşü ve en iyi açıları tespit etmek için alanı tarama.</Text>
              </View>
            </View>
            <View style={styles.timelineItem}>
              <View style={styles.timelineDotActive}><View style={styles.timelineDotInner} /></View>
              <Text style={[styles.timelineTime, { color: '#F06418' }]}>10:30</Text>
              <View style={[styles.timelineContent, styles.timelineContentActive]}>
                <Text style={[styles.timelineTitle, { color: 'white' }]}>Altın Saat Çekimi</Text>
                <Text style={styles.timelineDesc}>Tripod kurulumu ve düşük ISO ile ışık oyunlarının kayda alınması.</Text>
              </View>
            </View>
          </View>
        </View>

        {/* 4. FOTOĞRAFÇI GÖREVLERİ (CHECKLIST) */}
        <View style={styles.sectionPadding}>
          <View style={styles.sectionTitleRow}>
            <Camera size={18} color="#F06418" />
            <Text style={styles.sectionTitle}>Fotoğraf Çekimi Öncesi</Text>
          </View>

          <View style={styles.checklistContainer}>
            {tasks.map(task => (
              <TouchableOpacity
                key={task.id}
                style={styles.taskRow}
                activeOpacity={0.7}
                onPress={() => toggleTask(task.id)}
              >
                <View style={[styles.checkbox, task.completed && styles.checkboxActive]}>
                  {task.completed && <Check size={14} color="white" />}
                </View>
                <Text style={[styles.taskText, task.completed && styles.taskTextCompleted]}>{task.text}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* 5. TARİHİ GELDİ Mİ KONTROLÜ (GİDİLDİ Mİ?) */}
        {(isTripDayArrived || tripStatus === 'TAMAMLANDI') && (
          <View style={styles.checkoutContainer}>
            {tripStatus === 'TAMAMLANDI' ? (
              <View style={styles.completedBox}>
                <CheckCircle2 size={32} color="#10b981" />
                <Text style={styles.completedTitle}>Harika! Bu rotayı keşfettin.</Text>
                <Text style={styles.completedSub}>Anıların Ayak İzlerim paneline eklendi.</Text>
              </View>
            ) : (
              <View style={styles.checkinBox}>
                <Text style={styles.checkinTitle}>Büyük Gün Geldi! 🎒</Text>
                <Text style={styles.checkinSub}>Bu lokasyona gittin mi? Hedef tamamlandıysa ayak izlerine ekleyelim.</Text>
                <TextInput
                  style={styles.checkinExtraInput}
                  placeholder="Nasıl geçtiğini kısaca not düşebilirsin..."
                  placeholderTextColor="#94A3B8"
                />
                <TouchableOpacity
                  style={styles.checkinButton}
                  onPress={handleMarkAsCompleted}
                  disabled={isUpdatingStatus}
                >
                  {isUpdatingStatus ? <ActivityIndicator size="small" color="white" /> : (
                    <>
                      <Check size={18} color="white" style={{ marginRight: 8 }} />
                      <Text style={styles.checkinButtonText}>Evet, Gittim!</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

      </ScrollView>

      {/* AŞAĞI SABİT NAVİGASYON BOTONU */}
      <View style={styles.bottomNavContainer}>
        {tripStatus !== 'TAMAMLANDI' && (
          <TouchableOpacity style={styles.navButton} onPress={startNavigation}>
            <Navigation size={22} color="white" fill="white" style={{ marginRight: 10 }} />
            <Text style={styles.navButtonText}>Navigasyonu Başlat</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[styles.navButton, { backgroundColor: '#10b981' }, tripStatus !== 'TAMAMLANDI' && { marginTop: 12 }]}
          onPress={handleCompleteAndShare}
          disabled={isUpdatingStatus}
        >
          {isUpdatingStatus ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <>
              {tripStatus === 'TAMAMLANDI' ? (
                <Sparkles size={22} color="white" style={{ marginRight: 10 }} />
              ) : (
                <CheckCircle2 size={22} color="white" style={{ marginRight: 10 }} />
              )}
              <Text style={styles.navButtonText}>
                {tripStatus === 'TAMAMLANDI' ? "Keşfini Paylaş" : "Geziyi Tamamla & Paylaş"}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0906' },
  heroContainer: { width: '100%', height: 320, position: 'relative' },
  heroImage: { width: '100%', height: '100%' },
  heroOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(19, 12, 7, 0.7)', paddingTop: Platform.OS === 'ios' ? 50 : 35 },
  topHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20 },
  iconBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.1)', justifyContent: 'center', alignItems: 'center' },
  headerTitle: { color: 'white', fontSize: 16, fontFamily: 'Outfit_700Bold', letterSpacing: 0.5 },
  centerPinContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: -20 },
  pulseRing: { position: 'absolute', width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(240, 100, 24, 0.2)', top: '30%' },
  glowingPin: { width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(240, 100, 24, 0.2)', justifyContent: 'center', alignItems: 'center', marginBottom: 15, borderWidth: 1, borderColor: 'rgba(240, 100, 24, 0.4)' },
  heroDestTitle: { color: 'white', fontSize: 26, fontFamily: 'Outfit_800ExtraBold', textAlign: 'center', paddingHorizontal: 20 },
  heroDestCity: { color: '#F06418', fontSize: 14, fontFamily: 'Outfit_600SemiBold', marginTop: 4, letterSpacing: 1, textTransform: 'uppercase' },
  scrollArea: { flex: 1, marginTop: -20 },

  // DATE INPUT STYLES
  quickDateBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12, backgroundColor: '#2A1B14', borderWidth: 1, borderColor: '#2A1B14' },
  quickDateText: { color: 'white', fontFamily: 'Outfit_600SemiBold', fontSize: 13 },
  dateInputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#2A1B14', borderRadius: 12, paddingHorizontal: 15, height: 55, borderWidth: 1, borderColor: '#2A1B14' },
  dateInput: { flex: 1, color: 'white', fontFamily: 'Outfit_600SemiBold', fontSize: 16 },

  weatherGlassCard: { marginHorizontal: 20, backgroundColor: '#1E140C', borderRadius: 20, paddingHorizontal: 20, justifyContent: 'center', paddingVertical: 15, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)', marginBottom: 20 },
  owmContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  owmMainInfo: { flexDirection: 'row', alignItems: 'center', flex: 1.2 },
  owmIcon: { width: 60, height: 60, marginRight: 10 },
  owmTemp: { color: 'white', fontSize: 24, fontFamily: 'Outfit_800ExtraBold', letterSpacing: -1 },
  owmDesc: { color: '#F06418', fontSize: 13, fontFamily: 'Outfit_600SemiBold', textTransform: 'capitalize' },
  weatherDivider: { width: 1, height: 40, backgroundColor: 'rgba(255, 255, 255, 0.1)', marginHorizontal: 15 },
  owmDetails: { flex: 1, gap: 4 },
  owmDetailRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  owmDetailLabel: { color: '#94A3B8', fontSize: 12, fontFamily: 'Outfit_400Regular' },
  owmDetailValue: { color: 'white', fontSize: 12, fontFamily: 'Outfit_700Bold' },

  badWeatherAlert: { marginHorizontal: 20, backgroundColor: 'rgba(239, 68, 68, 0.1)', padding: 15, borderRadius: 12, borderWidth: 1, borderLeftWidth: 4, borderColor: '#ef4444', marginBottom: 35 },
  badWeatherTitle: { color: '#ef4444', fontSize: 14, fontFamily: 'Outfit_700Bold', marginBottom: 4 },
  badWeatherText: { color: '#f87171', fontSize: 12, fontFamily: 'Outfit_500Medium', lineHeight: 18 },

  sectionPadding: { paddingHorizontal: 20, marginBottom: 35 },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  sectionTitle: { color: 'white', fontSize: 18, fontFamily: 'Outfit_700Bold', marginLeft: 8 },

  timelineContainer: { paddingLeft: 10 },
  timelineLine: { position: 'absolute', left: 14, top: 5, bottom: 20, width: 2, backgroundColor: '#1A110A' },
  timelineItem: { flexDirection: 'row', marginBottom: 25 },
  timelineDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#2A1B14', marginTop: 4 },
  timelineDotActive: { width: 14, height: 14, borderRadius: 7, backgroundColor: 'rgba(240, 100, 24, 0.3)', justifyContent: 'center', alignItems: 'center', marginLeft: -2, marginTop: 2 },
  timelineDotInner: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#F06418' },
  timelineTime: { width: 50, color: '#94A3B8', fontSize: 12, fontFamily: 'Outfit_700Bold', marginLeft: 15, marginTop: 1 },
  timelineContent: { flex: 1, paddingLeft: 5 },
  timelineContentActive: { backgroundColor: 'rgba(240, 100, 24, 0.05)', padding: 12, borderRadius: 12, marginTop: -8, borderWidth: 1, borderColor: 'rgba(240, 100, 24, 0.2)' },
  timelineTitle: { color: '#cbd5e1', fontSize: 15, fontFamily: 'Outfit_700Bold', marginBottom: 4 },
  timelineDesc: { color: '#64748b', fontSize: 12, fontFamily: 'Outfit_400Regular', lineHeight: 18 },

  checklistContainer: { backgroundColor: '#1E140C', borderRadius: 16, padding: 5, borderWidth: 1, borderColor: '#2A1B14' },
  taskRow: { flexDirection: 'row', alignItems: 'center', padding: 15 },
  checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: '#475569', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  checkboxActive: { backgroundColor: '#F06418', borderColor: '#F06418' },
  taskText: { flex: 1, color: '#cbd5e1', fontSize: 14, fontFamily: 'Outfit_500Medium', lineHeight: 20 },
  taskTextCompleted: { color: '#475569', textDecorationLine: 'line-through' },

  // CHECK-IN AREA
  checkoutContainer: { paddingHorizontal: 20, marginBottom: 40 },
  checkinBox: { backgroundColor: 'rgba(240, 100, 24, 0.1)', padding: 20, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(240, 100, 24, 0.3)' },
  checkinTitle: { color: 'white', fontSize: 18, fontFamily: 'Outfit_700Bold', marginBottom: 6 },
  checkinSub: { color: '#cbd5e1', fontSize: 13, fontFamily: 'Outfit_400Regular', marginBottom: 15, lineHeight: 18 },
  checkinExtraInput: { backgroundColor: '#130C07', height: 45, borderRadius: 10, paddingHorizontal: 15, color: 'white', fontFamily: 'Outfit_400Regular', marginBottom: 15, borderWidth: 1, borderColor: '#2A1B14' },
  checkinButton: { flexDirection: 'row', backgroundColor: '#F06418', height: 50, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  checkinButtonText: { color: 'white', fontSize: 15, fontFamily: 'Outfit_700Bold' },

  completedBox: { backgroundColor: 'rgba(16, 185, 129, 0.1)', padding: 25, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(16, 185, 129, 0.3)', alignItems: 'center' },
  completedTitle: { color: 'white', fontSize: 18, fontFamily: 'Outfit_700Bold', marginTop: 10, marginBottom: 4 },
  completedSub: { color: '#10b981', fontSize: 13, fontFamily: 'Outfit_500Medium' },

  bottomNavContainer: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 20, paddingBottom: Platform.OS === 'ios' ? 35 : 20, paddingTop: 15, backgroundColor: 'rgba(19, 12, 7, 0.9)', borderTopWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  navButton: { flexDirection: 'row', backgroundColor: '#F06418', height: 55, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  navButtonText: { color: 'white', fontSize: 16, fontFamily: 'Outfit_700Bold', letterSpacing: 0.5 }
});
