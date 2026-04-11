import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { ArrowLeft, BadgeCheck, Bookmark, Camera, CheckCircle2, Crown, Image as ImageIcon, Leaf, Lock, Map as MapIcon, MapPin, Settings, Sparkles } from 'lucide-react-native';
import React, { useRef, useState } from 'react';
import { ActivityIndicator, Alert, Animated, Image, Modal, Platform, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { generatePostCaption } from '../../utils/gemini'; // 🔥 YENİ AI FONKSİYONUMUZ

// 📌 MOCK VERİLER
const INITIAL_FOOTPRINTS = [
  { id: '1', title: 'Galata Kulesi', city: 'İstanbul', imageUrl: 'https://images.unsplash.com/photo-1541432901042-2d8bd64b4a9b?q=80&w=500&auto=format&fit=crop', lat: 41.0256, lng: 28.9741 },
];

const INITIAL_ROUTE = [
  { id: '5', title: 'Ayasofya', city: 'İstanbul', imageUrl: 'https://images.unsplash.com/photo-1546412414-e1885259563a?q=80&w=500&auto=format&fit=crop', lat: 41.0082, lng: 28.9784 },
  { id: '6', title: 'Salda Gölü', city: 'Burdur', imageUrl: 'https://images.unsplash.com/photo-1632059341857-c81b29a27db3?q=80&w=500&auto=format&fit=crop', lat: 37.5503, lng: 29.6300 },
];

const getDistanceInKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
};

export default function ProfileScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'footprints' | 'route' | 'badges'>('route');

  const [footprints, setFootprints] = useState(INITIAL_FOOTPRINTS);
  const [routes, setRoutes] = useState(INITIAL_ROUTE);

  // 🔥 OYUNLAŞTIRMA & AI STATE'LERİ
  const [xp, setXp] = useState(7420); // Başlangıç XP'si
  const [completedPlace, setCompletedPlace] = useState<any>(null); // Tamamlanan mekanı tutar
  const [aiModalVisible, setAiModalVisible] = useState(false);
  const [userNote, setUserNote] = useState("");
  const [aiCaption, setAiCaption] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  // Animasyon & Yükleme State'leri
  const [stampingId, setStampingId] = useState<string | null>(null);
  const [isCheckingIn, setIsCheckingIn] = useState<string | null>(null);
  const stampScale = useRef(new Animated.Value(3)).current;
  const stampOpacity = useRef(new Animated.Value(0)).current;

  // 🎯 Check-in Fonksiyonu
  const handleCheckIn = async (item: any) => {
    setIsCheckingIn(item.id);

    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert("İzin Gerekli", "Check-in yapabilmek için konum izni vermen gerekiyor 🗺️");
        setIsCheckingIn(null);
        return;
      }

      let location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const distance = getDistanceInKm(location.coords.latitude, location.coords.longitude, item.lat, item.lng);

      if (distance > 10) {
        Alert.alert("Çok Uzaksın! 🛑", `Görünüşe göre ${item.title}'ne henüz ulaşmamışsın.\nMesafe: ${Math.round(distance)} km`);
        setIsCheckingIn(null);
        return;
      }

      // ✅ BAŞARILI: Animasyonu Başlat
      setIsCheckingIn(null);
      setStampingId(item.id);

      Animated.parallel([
        Animated.spring(stampScale, { toValue: 1, friction: 5, tension: 100, useNativeDriver: true }),
        Animated.timing(stampOpacity, { toValue: 1, duration: 200, useNativeDriver: true })
      ]).start(() => {

        setTimeout(() => {
          // Animasyon bitti! Modalı aç, XP ver
          setXp(prev => prev + 100); // 100 XP kazandı!
          setCompletedPlace(item);
          setAiModalVisible(true); // AI Anı Asistanını Aç

          setStampingId(null);
          stampScale.setValue(3);
          stampOpacity.setValue(0);
        }, 1000);
      });

    } catch (error) {
      Alert.alert("Hata", "Konum alınamadı.");
      setIsCheckingIn(null);
    }
  };

  // 🤖 AI Açıklama Oluşturucu
  const handleGenerateCaption = async () => {
    if (!userNote.trim()) return Alert.alert("Hey!", "Kısaca nasıl geçtiğini yazmalısın.");
    setIsGenerating(true);
    const caption = await generatePostCaption(completedPlace.title, userNote);
    setAiCaption(caption);
    setIsGenerating(false);
  };

  // ✅ Modalı Kapat ve Mekanı Taşı
  const finalizeCheckIn = () => {
    // Burada ileride Firebase'e kaydetme işlemi de yapılabilir (örn: aiCaption'ı açıklama olarak kaydet)
    setRoutes(prev => prev.filter(r => r.id !== completedPlace.id));
    setFootprints(prev => [completedPlace, ...prev]);

    setAiModalVisible(false);
    setUserNote("");
    setAiCaption("");
    setCompletedPlace(null);
    setActiveTab('footprints'); // Ayak izlerine gönder
  };

  const renderPostGrid = (data: any[], type: 'footprints' | 'route') => {
    if (data.length === 0) return (
      <View style={styles.emptyState}>
        <ImageIcon size={48} color="rgba(255,255,255,0.1)" />
        <Text style={styles.emptyStateText}>{type === 'route' ? "Planlanmış rotan bomboş." : "Henüz bir ayak izin yok."}</Text>
      </View>
    );

    return (
      <View style={styles.postGrid}>
        {data.map((item) => (
          <View key={item.id} style={[styles.postCard, type === 'route' && { height: 240 }]}>
            <Image source={{ uri: item.imageUrl }} style={styles.postImage} />
            <View style={styles.postBadge}>
              {type === 'footprints' ? <CheckCircle2 size={14} color="#F06418" /> : <Bookmark size={14} color="#3b82f6" />}
            </View>

            {stampingId === item.id && (
              <Animated.View style={[styles.stampContainer, { opacity: stampOpacity, transform: [{ scale: stampScale }, { rotate: '-15deg' }] }]}>
                <View style={styles.stampBorder}><Text style={styles.stampText}>KEŞFEDİLDİ</Text></View>
              </Animated.View>
            )}

            <View style={styles.postOverlay}>
              {type === 'route' && (
                <View style={styles.questStatusRow}>
                  <View style={styles.questDot} />
                  <Text style={styles.questStatusText}>GÖREV BEKLİYOR</Text>
                </View>
              )}
              <Text style={styles.postTitle} numberOfLines={1}>{item.title}</Text>
              <View style={styles.postLocationRow}>
                <MapPin size={10} color="#94A3B8" />
                <Text style={styles.postLocationText}>{item.city}</Text>
              </View>

              {type === 'route' && (
                <TouchableOpacity
                  style={styles.checkInBtn}
                  onPress={() => handleCheckIn(item)}
                  disabled={stampingId !== null || isCheckingIn === item.id}
                >
                  {isCheckingIn === item.id ? <ActivityIndicator size="small" color="#F06418" /> : (
                    <><MapIcon size={12} color="#F06418" /><Text style={styles.checkInBtnText}>Buradayım</Text></>
                  )}
                </TouchableOpacity>
              )}
            </View>
          </View>
        ))}
      </View>
    );
  };

  // XP Bar Yüzdesini Hesapla
  const xpPercentage = Math.min((xp / 10000) * 100, 100);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1A110A" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconButton} onPress={() => router.back()}><ArrowLeft size={24} color="white" /></TouchableOpacity>
        <Text style={styles.headerTitle}>Gezgin Profili</Text>
        <TouchableOpacity style={styles.iconButton}><Settings size={24} color="white" /></TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Profile Info */}
        <View style={styles.profileSection}>
          <View style={styles.avatarWrapper}>
            <View style={styles.avatarGradient}>
              <Image source={{ uri: 'https://ui-avatars.com/api/?name=Can+Mert&background=F06418&color=fff&size=200' }} style={styles.avatar} />
            </View>
            <View style={styles.verifiedBadge}><BadgeCheck size={16} color="white" fill="#F06418" /></View>
          </View>
          <View style={styles.infoContainer}>
            <Text style={styles.name}>Can Mert</Text>
            <View style={styles.titleBadgeContainer}>
              <Text style={styles.titleBadgeText}>MASTER EXPLORER 🚀</Text>
            </View>
            {/* Dinamik XP Barı */}
            <View style={styles.xpBarBg}>
              <View style={[styles.xpBarFill, { width: `${xpPercentage}%` }]} />
            </View>
            <Text style={styles.xpText}>{xp} / 10,000 XP (Seviye 43)</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsCard}>
          <View style={styles.statItem}><Text style={styles.statLabel}>Ziyaret</Text><Text style={styles.statValue}>{footprints.length}</Text><Text style={styles.statSubText}>ŞEHİR</Text></View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}><Text style={styles.statLabel}>Hedef</Text><Text style={styles.statValue}>{routes.length}</Text><Text style={styles.statSubText}>PLAN</Text></View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}><Text style={styles.statLabel}>Kazanılan</Text><Text style={styles.statValue}>8</Text><Text style={styles.statSubText}>ROZET</Text></View>
        </View>

        {/* Tabs */}
        <View style={styles.tabsContainer}>
          <TouchableOpacity style={[styles.tabBtn, activeTab === 'footprints' && styles.activeTabBtn]} onPress={() => setActiveTab('footprints')}><Text style={[styles.tabText, activeTab === 'footprints' && styles.activeTabText]}>Ayak İzlerim</Text>{activeTab === 'footprints' && <View style={styles.activeTabIndicator} />}</TouchableOpacity>
          <TouchableOpacity style={[styles.tabBtn, activeTab === 'route' && styles.activeTabBtn]} onPress={() => setActiveTab('route')}><Text style={[styles.tabText, activeTab === 'route' && styles.activeTabText]}>Rotam</Text>{activeTab === 'route' && <View style={styles.activeTabIndicator} />}</TouchableOpacity>
          <TouchableOpacity style={[styles.tabBtn, activeTab === 'badges' && styles.activeTabBtn]} onPress={() => setActiveTab('badges')}><Text style={[styles.tabText, activeTab === 'badges' && styles.activeTabText]}>Rozetlerim</Text>{activeTab === 'badges' && <View style={styles.activeTabIndicator} />}</TouchableOpacity>
        </View>

        {/* Tab Content */}
        {activeTab === 'footprints' && renderPostGrid(footprints, 'footprints')}
        {activeTab === 'route' && renderPostGrid(routes, 'route')}

        {activeTab === 'badges' && (
          <View style={styles.badgesGrid}>
            <View style={styles.badgeItem}><View style={[styles.badgeCircle, { backgroundColor: 'rgba(234, 179, 8, 0.1)', borderColor: 'rgba(234, 179, 8, 0.3)' }]}><Crown size={32} color="#eab308" /></View><Text style={styles.badgeTitle}>ZİRVE KRALI</Text></View>
            <View style={styles.badgeItem}><View style={[styles.badgeCircle, { backgroundColor: 'rgba(16, 185, 129, 0.1)', borderColor: 'rgba(16, 185, 129, 0.3)' }]}><Leaf size={32} color="#10b981" /></View><Text style={styles.badgeTitle}>DOĞA MUHAFIZI</Text></View>
            <View style={styles.badgeItem}><View style={[styles.badgeCircle, { backgroundColor: 'rgba(240, 100, 24, 0.1)', borderColor: 'rgba(240, 100, 24, 0.3)' }]}><Camera size={32} color="#F06418" /></View><Text style={styles.badgeTitle}>LENS ÜSTADI</Text></View>
            <View style={[styles.badgeItem, styles.lockedBadge]}><View style={styles.lockedBadgeCircle}><Lock size={24} color="#94A3B8" /></View><Text style={styles.badgeTitle}>GECE KUŞU</Text></View>
            <View style={[styles.badgeItem, styles.lockedBadge]}><View style={styles.lockedBadgeCircle}><Lock size={24} color="#94A3B8" /></View><Text style={styles.badgeTitle}>ZAMAN YOLCUSU</Text></View>
            <View style={[styles.badgeItem, styles.lockedBadge]}><View style={styles.lockedBadgeCircle}><Lock size={24} color="#94A3B8" /></View><Text style={styles.badgeTitle}>GURME</Text></View>
          </View>
        )}
      </ScrollView>

      {/* 🤖 YENİ: AI ANI ASİSTANI MODALI */}
      <Modal animationType="fade" transparent={true} visible={aiModalVisible}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>

            {/* Görev Başarılı Afişi */}
            <View style={styles.successBanner}>
              <View style={styles.xpCircle}>
                <Text style={styles.xpCircleText}>+100</Text>
                <Text style={{ fontSize: 8, color: 'white', fontFamily: 'Outfit_700Bold' }}>XP</Text>
              </View>
              <View>
                <Text style={styles.successTitle}>Görev Tamamlandı!</Text>
                <Text style={styles.successSub}>"{completedPlace?.title}" keşfedildi.</Text>
              </View>
            </View>

            {/* AI Asistan Alanı */}
            <View style={styles.aiHelperArea}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
                <Sparkles size={16} color="#F06418" />
                <Text style={styles.aiHelperTitle}>Yapay Zeka Anı Asistanı</Text>
              </View>

              <Text style={styles.aiPromptText}>Burayı iki kelimeyle anlat, senin için mükemmel bir açıklama yazayım:</Text>

              <View style={styles.aiInputRow}>
                <TextInput
                  style={styles.aiInput}
                  placeholder="Örn: Manzara harikaydı..."
                  placeholderTextColor="#94A3B8"
                  value={userNote}
                  onChangeText={setUserNote}
                />
                <TouchableOpacity style={styles.aiGenerateBtn} onPress={handleGenerateCaption} disabled={isGenerating}>
                  {isGenerating ? <ActivityIndicator size="small" color="white" /> : <Sparkles size={18} color="white" />}
                </TouchableOpacity>
              </View>

              {/* AI Sonucu */}
              {aiCaption ? (
                <View style={styles.aiResultBox}>
                  <Text style={styles.aiResultText}>{aiCaption}</Text>
                </View>
              ) : null}
            </View>

            {/* Aksiyon Butonları */}
            <View style={{ gap: 10 }}>
              <TouchableOpacity style={styles.primaryBtn} onPress={finalizeCheckIn}>
                <Text style={styles.primaryBtnText}>Anıyı Kaydet & Tamamla</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.secondaryBtn} onPress={finalizeCheckIn}>
                <Text style={styles.secondaryBtnText}>Boş Bırak ve Geç</Text>
              </TouchableOpacity>
            </View>

          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  // --- Önceki stiller aynen kalıyor ---
  container: { flex: 1, backgroundColor: '#1A110A', paddingTop: Platform.OS === 'ios' ? 50 : 30 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 15 },
  iconButton: { padding: 8, backgroundColor: '#2A1B14', borderRadius: 20 },
  headerTitle: { color: 'white', fontSize: 20, fontFamily: 'Outfit_700Bold' },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 100 },
  profileSection: { flexDirection: 'row', alignItems: 'center', marginTop: 10, marginBottom: 30 },
  avatarWrapper: { position: 'relative', marginRight: 20 },
  avatarGradient: { padding: 3, backgroundColor: '#F06418', borderRadius: 50, shadowColor: "#F06418", shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.4, shadowRadius: 15, elevation: 5 },
  avatar: { width: 80, height: 80, borderRadius: 40, borderWidth: 3, borderColor: '#1A110A' },
  verifiedBadge: { position: 'absolute', bottom: -2, right: -2, backgroundColor: '#1A110A', borderRadius: 15, padding: 2 },
  infoContainer: { flex: 1 },
  name: { color: 'white', fontSize: 24, fontFamily: 'Outfit_700Bold', marginBottom: 4 },
  titleBadgeContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  titleBadgeText: { color: '#F06418', fontSize: 12, fontFamily: 'Outfit_700Bold', letterSpacing: 1, textTransform: 'uppercase' },
  xpBarBg: { width: '100%', maxWidth: 160, height: 6, backgroundColor: '#2A1B14', borderRadius: 10, overflow: 'hidden', marginBottom: 6 },
  xpBarFill: { height: '100%', backgroundColor: '#F06418', borderRadius: 10 },
  xpText: { color: '#94A3B8', fontSize: 10, fontFamily: 'Outfit_600SemiBold', textTransform: 'uppercase', letterSpacing: 0.5 },
  statsCard: { flexDirection: 'row', backgroundColor: '#2A1B14', borderRadius: 16, padding: 20, marginBottom: 30, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)', shadowColor: "#F06418", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 20, elevation: 5 },
  statItem: { flex: 1, alignItems: 'center' },
  statLabel: { color: '#94A3B8', fontSize: 10, fontFamily: 'Outfit_700Bold', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 },
  statValue: { color: 'white', fontSize: 28, fontFamily: 'Outfit_700Bold' },
  statSubText: { color: '#F06418', fontSize: 9, fontFamily: 'Outfit_600SemiBold' },
  statDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.1)', marginHorizontal: 10 },
  tabsContainer: { flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)', marginBottom: 20 },
  tabBtn: { paddingBottom: 15, paddingHorizontal: 8, position: 'relative' },
  activeTabBtn: {},
  tabText: { color: '#94A3B8', fontSize: 14, fontFamily: 'Outfit_700Bold' },
  activeTabText: { color: '#F06418' },
  activeTabIndicator: { position: 'absolute', bottom: -1, left: 0, right: 0, height: 2, backgroundColor: '#F06418', shadowColor: "#F06418", shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 5 },
  postGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  postCard: { width: '48%', height: 200, backgroundColor: '#2A1B14', borderRadius: 16, marginBottom: 15, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  postImage: { width: '100%', height: '100%' },
  postBadge: { position: 'absolute', top: 8, right: 8, backgroundColor: 'rgba(26,17,10,0.7)', padding: 6, borderRadius: 12, zIndex: 10 },
  postOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 12, paddingTop: 30, backgroundColor: 'rgba(26,17,10,0.85)' },
  postTitle: { color: 'white', fontSize: 13, fontFamily: 'Outfit_700Bold', marginBottom: 4 },
  postLocationRow: { flexDirection: 'row', alignItems: 'center' },
  postLocationText: { color: '#94A3B8', fontSize: 10, fontFamily: 'Outfit_600SemiBold', marginLeft: 4 },
  emptyState: { alignItems: 'center', justifyContent: 'center', paddingVertical: 50 },
  emptyStateText: { color: '#94A3B8', marginTop: 15, fontFamily: 'Outfit_400Regular', fontSize: 14, textAlign: 'center' },
  badgesGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', paddingTop: 10 },
  badgeItem: { width: '30%', alignItems: 'center', marginBottom: 25 },
  badgeCircle: { width: 70, height: 70, borderRadius: 35, borderWidth: 1, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  badgeTitle: { color: '#94A3B8', fontSize: 10, fontFamily: 'Outfit_700Bold', textAlign: 'center', letterSpacing: 0.5 },
  lockedBadge: { opacity: 0.4 },
  lockedBadgeCircle: { width: 70, height: 70, borderRadius: 35, backgroundColor: 'rgba(255,255,255,0.02)', borderWidth: 1, borderColor: 'rgba(148, 163, 184, 0.3)', borderStyle: 'dashed', justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  questStatusRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  questDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#eab308', marginRight: 4 },
  questStatusText: { color: '#eab308', fontSize: 8, fontFamily: 'Outfit_700Bold', letterSpacing: 1 },
  checkInBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(240, 100, 24, 0.2)', borderWidth: 1, borderColor: '#F06418', paddingVertical: 8, borderRadius: 10, marginTop: 10 },
  checkInBtnText: { color: '#F06418', fontSize: 10, fontFamily: 'Outfit_700Bold', marginLeft: 4 },
  stampContainer: { position: 'absolute', top: '20%', left: '10%', right: '10%', zIndex: 20, alignItems: 'center', justifyContent: 'center' },
  stampBorder: { borderWidth: 3, borderColor: '#F06418', borderRadius: 8, paddingHorizontal: 15, paddingVertical: 8, backgroundColor: 'rgba(240, 100, 24, 0.1)' },
  stampText: { color: '#F06418', fontSize: 16, fontFamily: 'Outfit_700Bold', letterSpacing: 2, textShadowColor: 'rgba(0,0,0,0.5)', textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 2 },

  // 🔥 YENİ: MODAL STİLLERİ
  modalOverlay: { flex: 1, backgroundColor: 'rgba(26, 17, 10, 0.9)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalContent: { backgroundColor: '#2A1B14', borderRadius: 24, width: '100%', padding: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)', shadowColor: "#F06418", shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.2, shadowRadius: 30, elevation: 10 },

  successBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(16, 185, 129, 0.1)', padding: 15, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(16, 185, 129, 0.3)', marginBottom: 20 },
  xpCircle: { width: 46, height: 46, borderRadius: 23, backgroundColor: '#10b981', justifyContent: 'center', alignItems: 'center', marginRight: 15, shadowColor: "#10b981", shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.5, shadowRadius: 10 },
  xpCircleText: { color: 'white', fontSize: 16, fontFamily: 'Outfit_700Bold', marginTop: 2 },
  successTitle: { color: 'white', fontSize: 18, fontFamily: 'Outfit_700Bold', marginBottom: 2 },
  successSub: { color: '#10b981', fontSize: 12, fontFamily: 'Outfit_600SemiBold' },

  aiHelperArea: { backgroundColor: '#1A110A', borderRadius: 16, padding: 15, marginBottom: 20, borderWidth: 1, borderColor: 'rgba(240, 100, 24, 0.2)' },
  aiHelperTitle: { color: '#F06418', fontSize: 14, fontFamily: 'Outfit_700Bold', marginLeft: 6 },
  aiPromptText: { color: '#94A3B8', fontSize: 12, fontFamily: 'Outfit_400Regular', marginBottom: 15, lineHeight: 18 },
  aiInputRow: { flexDirection: 'row', alignItems: 'center' },
  aiInput: { flex: 1, backgroundColor: '#2A1B14', borderRadius: 12, paddingHorizontal: 15, height: 50, color: 'white', fontFamily: 'Outfit_400Regular', marginRight: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  aiGenerateBtn: { backgroundColor: '#F06418', width: 50, height: 50, borderRadius: 12, alignItems: 'center', justifyContent: 'center', shadowColor: "#F06418", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.4, shadowRadius: 5 },

  aiResultBox: { marginTop: 15, padding: 15, backgroundColor: 'rgba(240, 100, 24, 0.05)', borderRadius: 12, borderLeftWidth: 3, borderLeftColor: '#F06418' },
  aiResultText: { color: 'white', fontSize: 14, fontFamily: 'Outfit_400Regular', lineHeight: 22 },

  primaryBtn: { backgroundColor: '#F06418', paddingVertical: 15, borderRadius: 16, alignItems: 'center', shadowColor: "#F06418", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10 },
  primaryBtnText: { color: 'white', fontSize: 16, fontFamily: 'Outfit_700Bold' },
  secondaryBtn: { backgroundColor: 'transparent', paddingVertical: 15, borderRadius: 16, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  secondaryBtnText: { color: '#94A3B8', fontSize: 14, fontFamily: 'Outfit_600SemiBold' },
});