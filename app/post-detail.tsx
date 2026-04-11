import { auth, db } from '@/firebaseConfig';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { doc, getDoc, collection, query, where, getDocs, limit, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { ArrowLeft, Share2, Clock, Sun, Accessibility, Camera, Navigation, Plus, Heart, Bookmark } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Image, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View, Platform } from 'react-native';

export default function PostDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  // Parametreleri al (Görseldeki boş kısımları doldurmak için)
  const { 
    id, title, city, category, imageUrl, description, photoTips,
    deviceType, cameraModel, lens, aperture, shutterSpeed, iso
  } = params;
  const postId = id as string;

  // Expo Router tanımlı olmayan alanları url parametresinde "undefined" stringi olarak gönderir, bunu temizliyoruz.
  const cleanParam = (val: any) => (!val || val === 'undefined' || val === 'null' || val === '') ? null : val as string;

  const safePhotoTips = cleanParam(photoTips);
  const safeDeviceType = cleanParam(deviceType);
  const safeCameraModel = cleanParam(cameraModel);
  const safeLens = cleanParam(lens);
  const safeAperture = cleanParam(aperture);
  const safeShutterSpeed = cleanParam(shutterSpeed);
  const safeIso = cleanParam(iso);

  const [isSaved, setIsSaved] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [communityShots, setCommunityShots] = useState<any[]>([]);

  useEffect(() => {
    checkIfSaved();
    checkLikeStatus();
    fetchCommunityShots();
  }, []);

  // --- GÜVENLİ LIKE KONTROLÜ ---
  const checkLikeStatus = async () => {
    try {
      const docRef = doc(db, "posts", postId);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        const data = docSnap.data();
        const likes = (data && Array.isArray(data.likes)) ? data.likes : [];
        setLikeCount(likes.length);
        
        const myId = auth.currentUser?.uid;
        if (myId && likes.includes(myId)) {
          setIsLiked(true);
        }
      }
    } catch (error) {
      console.log("Like kontrol hatası:", error);
    }
  };

  const toggleLike = async () => {
    const user = auth.currentUser;
    if (!user) return alert("Beğenmek için giriş yapmalısın."); // Alert importunu atlamamak için alert() kullandık

    const newIsLiked = !isLiked;
    setIsLiked(newIsLiked);
    setLikeCount(prev => newIsLiked ? prev + 1 : prev - 1);

    try {
      const postRef = doc(db, "posts", postId);
      if (newIsLiked) {
        await updateDoc(postRef, { likes: arrayUnion(user.uid) });
      } else {
        await updateDoc(postRef, { likes: arrayRemove(user.uid) });
      }
    } catch (error) {
      console.log("Like işlemi başarısız:", error);
      setIsLiked(!newIsLiked);
      setLikeCount(prev => newIsLiked ? prev - 1 : prev + 1);
    }
  };

  // --- AYNI LOKASYONDAN DİĞER GÖNDERİLER ---
  const fetchCommunityShots = async () => {
    const targetCity = cleanParam(city);
    const targetCategory = cleanParam(category);
    
    if (!targetCity && !targetCategory) return;

    try {
      // Önce aynı lokasyondaki/şehirdeki diğer paylaşımlar
      let q = query(
        collection(db, "posts"), 
        where("city", "==", targetCity || "unknown"), 
        limit(6)
      );

      let querySnapshot = await getDocs(q);
      
      // Eğer aynı şehirden çok az veya hiç gönderi yoksa, aynı kategoriden getir
      if (querySnapshot.empty && targetCategory) {
         q = query(
           collection(db, "posts"), 
           where("category", "==", targetCategory), 
           limit(6)
         );
         querySnapshot = await getDocs(q);
      }

      const shots: any[] = [];
      querySnapshot.forEach((docSnap) => {
        if (docSnap.id !== postId) {
          const data = docSnap.data();
          if (data.imageUrl) {
            shots.push({
               id: docSnap.id,
               imageUrl: data.imageUrl,
               title: data.title,
               city: data.city,
               description: data.description,
               category: data.category,
               photoTips: data.photoTips,
               deviceType: data.deviceType,
               cameraModel: data.cameraModel,
               lens: data.lens,
               aperture: data.aperture,
               shutterSpeed: data.shutterSpeed,
               iso: data.iso,
               likes: data.likes
            });
          }
        }
      });
      
      setCommunityShots(shots);
    } catch (error) {
      console.log("Community shots çekilirken hata:", error);
    }
  };

  // --- KAYDETME SİSTEMİ (Add to Trip) ---
  const checkIfSaved = async () => {
    try {
      const savedList = await AsyncStorage.getItem('savedPosts');
      if (savedList) {
        const parsedList = JSON.parse(savedList);
        if (parsedList.includes(postId)) setIsSaved(true);
      }
    } catch (error) {
      console.log("Kontrol hatası:", error);
    }
  };

  const toggleSave = async () => {
    try {
      const savedList = await AsyncStorage.getItem('savedPosts');
      let parsedList: string[] = savedList ? JSON.parse(savedList) : [];

      if (isSaved) {
        parsedList = parsedList.filter(item => item !== postId);
      } else {
        parsedList.push(postId);
      }

      await AsyncStorage.setItem('savedPosts', JSON.stringify(parsedList));
      setIsSaved(!isSaved);
    } catch (error) {
      console.log("Kaydetme hatası:", error);
    }
  };

  // Kamera verilerinden herhangi biri var mı?
  const hasTechData = safeDeviceType || safeCameraModel || safeLens || safeAperture || safeShutterSpeed || safeIso;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      
      {/* 1. Kapak Fotoğrafı */}
      <View style={styles.imageContainer}>
        <Image 
          source={{ uri: (imageUrl as string) || 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=800&auto=format&fit=crop' }} 
          style={styles.image} 
          resizeMode="cover" 
        />
        
        {/* TOP HEADER */}
        <View style={styles.fixedHeader}>
          <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
            <ArrowLeft color="white" size={24} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{cleanParam(title) || "Bilinmeyen Mekan"}</Text>
          <TouchableOpacity style={styles.iconBtn}>
            <Share2 color="white" size={20} />
          </TouchableOpacity>
        </View>
      </View>

      {/* 2. İçerik Alanı */}
      <ScrollView style={styles.scrollArea} contentContainerStyle={{paddingBottom: 120}} showsVerticalScrollIndicator={false}>
        
        {/* STATS ROW (Dinamik Verilerle) */}
        <View style={styles.statsContainer}>
          <View style={[styles.statBox, { borderColor: 'rgba(255,255,255,0.05)', borderWidth: 1 }]}>
            <Clock size={18} color="#F06418" />
            <Text style={styles.statLabel}>KATEGORİ</Text>
            <Text style={styles.statValue} numberOfLines={1}>{cleanParam(category) || "Bilinmiyor"}</Text>
          </View>
          <View style={styles.statBox}>
            <Accessibility size={18} color="#F06418" />
            <Text style={styles.statLabel}>ŞEHİR</Text>
            <Text style={styles.statValue} numberOfLines={1}>{cleanParam(city) || "Bilinmiyor"}</Text>
          </View>
          <View style={styles.statBox}>
            <Sun size={18} color="#F06418" />
            <Text style={styles.statLabel}>PAYLAŞIM</Text>
            <Text style={styles.statValue} numberOfLines={1}>Yeni</Text>
          </View>
        </View>

        {/* ABOUT (Dinamik Veri) */}
        {cleanParam(description) ? (
          <View style={styles.contentPadding}>
            <Text style={styles.sectionTitle}>Mekan Hakkında</Text>
            <Text style={styles.descriptionText}>
              {cleanParam(description)}
            </Text>
          </View>
        ) : null}

        {/* PHOTOGRAPHER'S CORNER (Eğer photoTips VEYA teknik veri varsa gösterir) */}
        {(safePhotoTips || hasTechData) ? (
          <View style={styles.contentPadding}>
            <View style={styles.photoCornerCard}>
              <View style={styles.photoCornerHeader}>
                <Camera size={20} color="#F06418" />
                <Text style={styles.photoCornerTitle}>FOTOĞRAFÇI KÖŞESİ</Text>
              </View>
              
              {hasTechData && (
                <>
                  <Text style={styles.pcLabel}>KULLANILAN CİHAZ</Text>
                  <Text style={styles.pcText}>
                    {safeCameraModel ? safeCameraModel : (safeDeviceType || "Belirtilmedi")}
                  </Text>
                  
                  <View style={styles.pcRow}>
                    <View style={{flex: 1, paddingRight: 10}}>
                      <Text style={styles.pcLabel}>LENS / ODAK</Text>
                      <Text style={styles.pcText}>{safeLens ? safeLens : 'Bilinmiyor'}</Text>
                    </View>
                    <View style={{flex: 1}}>
                      <Text style={styles.pcLabel}>AYARLAR</Text>
                      <Text style={styles.pcText}>
                        {[safeAperture ? `f/${safeAperture}` : null, safeIso ? `ISO ${safeIso}` : null, safeShutterSpeed ? `${safeShutterSpeed}s` : null]
                          .filter(Boolean).join(' • ') || 'Bilinmiyor'}
                      </Text>
                    </View>
                  </View>
                </>
              )}

              {safePhotoTips ? (
                <View style={[styles.quoteBox, !hasTechData && { marginTop: 0 }]}>
                  <Text style={styles.quoteText}>"{safePhotoTips}"</Text>
                </View>
              ) : null}

            </View>
          </View>
        ) : null}

        {/* COMMUNITY SHOTS (Benzer Mekanlardan/Kategorilerden) */}
        {communityShots.length > 0 && (
          <View style={[styles.contentPadding, {marginTop: 30}]}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>Benzer Paylaşımlar</Text>
            </View>
            
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginTop: 15, marginHorizontal: -20, paddingHorizontal: 20}}>
              {communityShots.map(shot => (
                 <TouchableOpacity 
                    key={shot.id} 
                    onPress={() => router.push({ pathname: "/post-detail", params: { ...shot } })}
                 >
                   <Image source={{uri: shot.imageUrl}} style={styles.communityImage} />
                 </TouchableOpacity>
              ))}
              <View style={{width: 30}} />
            </ScrollView>
          </View>
        )}
      </ScrollView>

      {/* BOTTOM ACTIONS */}
      <View style={styles.bottomBar}>
        <TouchableOpacity 
          style={[styles.directionsBtn, isLiked && { borderColor: '#ef4444', backgroundColor: 'rgba(239, 68, 68, 0.1)' }]} 
          onPress={toggleLike}
        >
          <Heart size={22} color={isLiked ? "#ef4444" : "white"} fill={isLiked ? "#ef4444" : "transparent"} />
          <Text style={[styles.directionsText, isLiked && { color: '#ef4444' }]}>
            {isLiked ? `Beğenildi (${likeCount})` : `Beğen (${likeCount})`}
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.addTripBtn, isSaved && { backgroundColor: '#3b82f6' }]} 
          onPress={toggleSave}
        >
          <Bookmark size={20} color="white" fill={isSaved ? "white" : "transparent"} />
          <Text style={styles.addTripText}>{isSaved ? "Kaydedildi" : "Kaydet"}</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#0D0906' 
  },
  imageContainer: {
    width: '100%',
    height: 380,
    backgroundColor: '#1E140C',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  fixedHeader: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    zIndex: 10,
  },
  iconBtn: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    color: 'white',
    fontSize: 18,
    fontFamily: 'Outfit_700Bold',
  },
  scrollArea: {
    flex: 1,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginTop: 20,
    gap: 12,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#1A110A',
    padding: 16,
    borderRadius: 12,
  },
  statLabel: {
    color: '#909091',
    fontSize: 10,
    fontFamily: 'Outfit_600SemiBold',
    marginTop: 10,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  statValue: {
    color: 'white',
    fontSize: 14,
    fontFamily: 'Outfit_700Bold',
  },
  contentPadding: {
    paddingHorizontal: 20,
    marginTop: 30,
  },
  sectionTitle: {
    color: 'white',
    fontSize: 20,
    fontFamily: 'Outfit_700Bold',
    marginBottom: 12,
  },
  descriptionText: {
    color: '#909091',
    fontSize: 14,
    lineHeight: 22,
    fontFamily: 'Outfit_400Regular',
  },
  photoCornerCard: {
    backgroundColor: '#0A0A0A',
    borderLeftWidth: 4,
    borderLeftColor: '#F06418',
    borderRadius: 12,
    padding: 20,
    marginTop: 5,
  },
  photoCornerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  photoCornerTitle: {
    color: 'white',
    fontSize: 14,
    fontFamily: 'Outfit_700Bold',
    marginLeft: 8,
    letterSpacing: 1,
  },
  pcLabel: {
    color: '#F06418',
    fontSize: 10,
    fontFamily: 'Outfit_700Bold',
    marginBottom: 6,
  },
  pcText: {
    color: '#cfcfcf',
    fontSize: 13,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 18,
    marginBottom: 20,
  },
  pcRow: {
    flexDirection: 'row',
  },
  quoteBox: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 15,
    borderRadius: 8,
    marginTop: 5,
  },
  quoteText: {
    color: '#b0b0b0',
    fontStyle: 'italic',
    fontSize: 13,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 20,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  viewAllText: {
    color: '#F06418',
    fontSize: 13,
    fontFamily: 'Outfit_600SemiBold',
  },
  communityImage: {
    width: 105,
    height: 105,
    borderRadius: 12,
    marginRight: 12,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#0D0906',
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: Platform.OS === 'ios' ? 30 : 20,
    borderTopWidth: 1,
    borderTopColor: '#1A110A',
    gap: 15,
  },
  directionsBtn: {
    flex: 1,
    height: 54,
    borderRadius: 14,
    backgroundColor: '#1A110A',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2A1B14'
  },
  directionsText: {
    color: 'white',
    fontSize: 15,
    fontFamily: 'Outfit_700Bold',
    marginLeft: 8,
  },
  addTripBtn: {
    flex: 1,
    height: 54,
    borderRadius: 14,
    backgroundColor: '#F06418',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addTripText: {
    color: 'white',
    fontSize: 15,
    fontFamily: 'Outfit_700Bold',
    marginLeft: 8,
  }
});