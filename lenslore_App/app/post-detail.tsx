import apiClient, { getImageUrl } from '@/apiClient';
import { getCurrentUserId } from '@/utils/auth';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { Aperture, ArrowLeft, Bookmark, Camera, Clock, Focus, Gauge, Heart, MapPin, Pencil, Sun, Tag, Timer, Trash2, Zap } from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Image, Platform, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function PostDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const postId = Number(params.id);

  // Expo Router tanımlı olmayan alanları url parametresinde "undefined" stringi olarak gönderir, bunu temizliyoruz.
  const cleanParam = (val: any) => (!val || val === 'undefined' || val === 'null' || val === '') ? null : val as string;

  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [post, setPost] = useState<any | null>(null);
  const [loadingPost, setLoadingPost] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [communityShots, setCommunityShots] = useState<any[]>([]);

  const isOwner = !!currentUserId && post?.userId === currentUserId;

  const title = post?.title;
  const city = post?.city;
  const category = post?.category;
  const imageUrl = post?.imageUrl;
  const description = post?.description;
  const safePhotoTips = cleanParam(post?.photographerTip);
  const safeDeviceType = cleanParam(post?.deviceType);
  const safeCameraModel = cleanParam(post?.deviceModel);
  const safeLens = cleanParam(post?.lens);
  const safeAperture = cleanParam(post?.aperture);
  const safeShutterSpeed = cleanParam(post?.shutterSpeed);
  const safeIso = cleanParam(post?.iso);
  const isLiked = !!post?.likedByCurrentUser;
  const likeCount = post?.likeCount || 0;

  // --- AYNI LOKASYONDAN DİĞER GÖNDERİLER ---
  const fetchCommunityShots = async (currentPost: any) => {
    const targetCity = cleanParam(currentPost?.city);
    const targetCategory = cleanParam(currentPost?.category);

    if (!targetCity && !targetCategory) return;

    try {
      let response = targetCity
        ? await apiClient.get('/posts', { params: { city: targetCity, excludeId: postId } })
        : { data: [] as any[] };

      if (response.data.length === 0 && targetCategory) {
        response = await apiClient.get('/posts', { params: { category: targetCategory, excludeId: postId } });
      }

      setCommunityShots(response.data.slice(0, 6));
    } catch (error) {
      console.log("Community shots çekilirken hata:", error);
    }
  };

  const fetchPost = useCallback(async () => {
    if (!postId || Number.isNaN(postId)) { setLoadingPost(false); return; }
    try {
      const response = await apiClient.get(`/posts/${postId}`);
      setPost(response.data);
      fetchCommunityShots(response.data);
    } catch (error) {
      console.log("Gönderi alınamadı:", error);
    } finally {
      setLoadingPost(false);
    }
  }, [postId]);

  const checkBookmarkStatus = useCallback(async () => {
    try {
      const response = await apiClient.get('/savedposts');
      setIsSaved(response.data.some((s: any) => s.postId === postId));
    } catch (error) {
      setIsSaved(false);
    }
  }, [postId]);

  useFocusEffect(
    useCallback(() => {
      getCurrentUserId().then(setCurrentUserId);
      fetchPost();
      checkBookmarkStatus();
    }, [fetchPost, checkBookmarkStatus])
  );

  const handleDelete = () => {
    Alert.alert(
      "Gönderiyi Sil",
      "Bu gönderiyi kalıcı olarak silmek istediğinden emin misin?",
      [
        { text: "Vazgeç", style: "cancel" },
        {
          text: "Sil",
          style: "destructive",
          onPress: async () => {
            try {
              await apiClient.delete(`/posts/${postId}`);
              router.replace('/(tabs)/profile');
            } catch (error) {
              Alert.alert("Hata", "Gönderi silinirken hata oluştu.");
            }
          }
        }
      ]
    );
  };

  const handleEdit = () => {
    router.push({ pathname: '/edit-post', params: { id: postId } });
  };

  const toggleLike = async () => {
    if (!currentUserId) return Alert.alert("Hata", "Beğenmek için giriş yapmalısın.");

    try {
      const response = await apiClient.post(`/posts/${postId}/like`);
      setPost((prev: any) => prev ? { ...prev, likedByCurrentUser: response.data.liked, likeCount: response.data.likeCount } : prev);
    } catch (error) {
      console.log("Like işlemi başarısız:", error);
    }
  };

  const toggleSave = async () => {
    if (!currentUserId) return Alert.alert("Hata", "Kaydetmek için giriş yapmalısın.");

    try {
      if (isSaved) {
        await apiClient.delete(`/savedposts/${postId}`);
        setIsSaved(false);
      } else {
        await apiClient.post(`/savedposts/${postId}`);
        setIsSaved(true);
      }
    } catch (error) {
      console.log("Kaydetme hatası:", error);
    }
  };

  // Kamera verilerinden herhangi biri var mı?
  const hasTechData = safeDeviceType || safeCameraModel || safeLens || safeAperture || safeShutterSpeed || safeIso;

  if (loadingPost) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#F06418" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      {/* 1. Kapak Fotoğrafı */}
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: getImageUrl(imageUrl as string) || 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=800&auto=format&fit=crop' }}
          style={styles.image}
          resizeMode="cover"
        />

        {/* TOP HEADER */}
        <View style={styles.fixedHeader}>
          <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
            <ArrowLeft color="white" size={24} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { flex: 1, textAlign: 'center', marginHorizontal: 10 }]} numberOfLines={1}>
            {cleanParam(title) || "Bilinmeyen Mekan"}
          </Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {isOwner && (
              <>
                <TouchableOpacity onPress={handleEdit} style={styles.iconBtn}>
                  <Pencil color="white" size={20} />
                </TouchableOpacity>
                <TouchableOpacity onPress={handleDelete} style={styles.iconBtn}>
                  <Trash2 color="#ef4444" size={20} />
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </View>

      {/* 2. İçerik Alanı */}
      <ScrollView style={styles.scrollArea} contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>

        {/* STATS ROW (Dinamik Verilerle) */}
        <View style={styles.statsContainer}>
          <View style={[styles.statBox, { borderColor: 'rgba(255,255,255,0.05)', borderWidth: 1 }]}>
            <Tag size={18} color="#F06418" />
            <Text style={styles.statLabel}>KATEGORİ</Text>
            <Text style={styles.statValue} numberOfLines={1}>{cleanParam(category) || "Bilinmiyor"}</Text>
          </View>
          <View style={styles.statBox}>
            <MapPin size={18} color="#F06418" />
            <Text style={styles.statLabel}>ŞEHİR</Text>
            <Text style={styles.statValue} numberOfLines={1}>{cleanParam(city) || "Bilinmiyor"}</Text>
          </View>
          <View style={styles.statBox}>
            <Clock size={18} color="#F06418" />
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
                    <View style={{ flex: 1, paddingRight: 10 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                        <Focus size={14} color="#F06418" style={{ marginRight: 4 }} />
                        <Text style={styles.pcLabel}>LENS / ODAK</Text>
                      </View>
                      <Text style={styles.pcText}>{safeLens ? safeLens : 'Bilinmiyor'}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                        <Aperture size={14} color="#F06418" style={{ marginRight: 4 }} />
                        <Text style={styles.pcLabel}>DİYAFRAM</Text>
                      </View>
                      <Text style={styles.pcText}>{safeAperture ? `f/${safeAperture}` : 'Bilinmiyor'}</Text>
                    </View>
                  </View>

                  <View style={styles.pcRow}>
                    <View style={{ flex: 1, paddingRight: 10 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                        <Timer size={14} color="#F06418" style={{ marginRight: 4 }} />
                        <Text style={styles.pcLabel}>PERDE HIZI</Text>
                      </View>
                      <Text style={styles.pcText}>{safeShutterSpeed ? `${safeShutterSpeed}s` : 'Bilinmiyor'}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                        <Zap size={14} color="#F06418" style={{ marginRight: 4 }} />
                        <Text style={styles.pcLabel}>ISO</Text>
                      </View>
                      <Text style={styles.pcText}>{safeIso ? safeIso : 'Bilinmiyor'}</Text>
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
          <View style={[styles.contentPadding, { marginTop: 30 }]}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>Benzer Paylaşımlar</Text>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 15, marginHorizontal: -20, paddingHorizontal: 20 }}>
              {communityShots.map(shot => (
                <TouchableOpacity
                  key={shot.id}
                  onPress={() => router.push({ pathname: "/post-detail", params: { id: shot.id } })}
                >
                  <Image source={{ uri: getImageUrl(shot.imageUrl) }} style={styles.communityImage} />
                </TouchableOpacity>
              ))}
              <View style={{ width: 30 }} />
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
    backgroundColor: '#1E140C',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  statLabel: {
    color: '#94A3B8',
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
    color: '#94A3B8',
    fontSize: 14,
    lineHeight: 22,
    fontFamily: 'Outfit_400Regular',
  },
  photoCornerCard: {
    backgroundColor: '#1E140C',
    borderRadius: 20,
    padding: 20,
    marginTop: 25,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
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
