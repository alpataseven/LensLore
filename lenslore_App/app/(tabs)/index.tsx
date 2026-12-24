import { useFocusEffect, useRouter } from 'expo-router';
import { Bookmark, Clock, Heart, MapPin, Mountain, Search, Sparkles, User } from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Image, Modal, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import apiClient, { getImageUrl } from '../../apiClient';
import { getCurrentUserId } from '../../utils/auth';
import { generateTravelPlan } from '../../utils/gemini';

const CATEGORIES = ["Hepsi", "Tarihi", "Doğa", "Sokak", "Mekan", "Mimari", "Portre"];

interface Post {
  id: number;
  userId: string;
  title: string;
  city: string;
  category: string;
  imageUrl: string;
  description: string;
  photographerTip?: string;
  deviceType?: string;
  deviceModel?: string;
  lens?: string;
  aperture?: string;
  shutterSpeed?: string;
  iso?: string;
  likeCount: number;
  likedByCurrentUser: boolean;
  createdAt: string;
}

export default function HomeScreen() {
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("Hepsi");
  const [searchText, setSearchText] = useState("");
  const [showAllPosts, setShowAllPosts] = useState(false);
  const [savedPostIds, setSavedPostIds] = useState<number[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  const [aiQuery, setAiQuery] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState<any>(null);
  const [aiModalVisible, setAiModalVisible] = useState(false);
  const [showRouteMap, setShowRouteMap] = useState(false);

  const [searchUserModalVisible, setSearchUserModalVisible] = useState(false);
  const [userSearchText, setUserSearchText] = useState("");
  const [userSearchResults, setUserSearchResults] = useState<any[]>([]);
  const [userSearchLoading, setUserSearchLoading] = useState(false);

  // Arama Mantığı
  useEffect(() => {
    const searchUsers = async () => {
      if (userSearchText.trim().length === 0) {
        setUserSearchResults([]);
        return;
      }
      setUserSearchLoading(true);
      try {
        const response = await apiClient.get('/users/search', { params: { q: userSearchText } });
        setUserSearchResults(response.data);
      } catch (e) {
        console.log("Kullanıcı arama hatası:", e);
      } finally {
        setUserSearchLoading(false);
      }
    };

    const delayDebounceFn = setTimeout(() => {
      searchUsers();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [userSearchText]);

  useEffect(() => {
    getCurrentUserId().then(setCurrentUserId);
  }, []);

  const fetchPosts = useCallback(async () => {
    try {
      const response = await apiClient.get('/posts');
      setPosts(response.data);
    } catch (error) {
      console.log("Gönderiler alınamadı:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchSavedPostIds = useCallback(async () => {
    try {
      const response = await apiClient.get('/savedposts');
      setSavedPostIds(response.data.map((s: any) => s.postId));
    } catch (error) {
      setSavedPostIds([]);
    }
  }, []);

  // Tab her odağa geldiğinde gönderi akışını ve kayıtlı gönderi listesini tazeler
  useFocusEffect(
    useCallback(() => {
      fetchPosts();
      fetchSavedPostIds();
    }, [fetchPosts, fetchSavedPostIds])
  );

  const toggleBookmark = async (post: Post) => {
    if (!currentUserId) {
      Alert.alert("Hata", "Kaydetmek için giriş yapmalısınız.");
      return;
    }
    const isSaved = savedPostIds.includes(post.id);

    try {
      if (isSaved) {
        await apiClient.delete(`/savedposts/${post.id}`);
        setSavedPostIds(prev => prev.filter(id => id !== post.id));
      } else {
        await apiClient.post(`/savedposts/${post.id}`);
        setSavedPostIds(prev => [...prev, post.id]);
      }
    } catch (error) {
      Alert.alert("Hata", "Kaydetme işlemi başarısız.");
    }
  }

  const toggleLike = async (post: Post) => {
    if (!currentUserId) {
      Alert.alert("Hata", "Beğenmek için giriş yapmalısınız.");
      return;
    }

    try {
      const response = await apiClient.post(`/posts/${post.id}/like`);
      const { liked, likeCount } = response.data;
      setPosts(prev => prev.map(p => p.id === post.id ? { ...p, likedByCurrentUser: liked, likeCount } : p));
    } catch (error) {
      console.log("Like işlemi başarısız:", error);
    }
  }

  // Modal tetikleyici
  const handleAskAI = () => {
    setAiModalVisible(true);
    setAiResponse(null);
    setAiQuery("");
  };

  // 🤖 AI'a Soru Sorma (Popup içinden)
  const handleGenerateRoute = async () => {
    if (!aiQuery.trim()) return Alert.alert("Hata", "Lütfen bir şeyler yaz.");

    setAiLoading(true);
    setAiResponse(null);
    setShowRouteMap(false);

    try {
      const result = await generateTravelPlan(aiQuery, "Genel", "Gezi");
      if (result) {
        setAiResponse(result);
      } else {
        Alert.alert("Hata", "AI rota oluşturamadı.");
      }
    } catch (error) {
      Alert.alert("Hata", "AI bağlantısında sorun oluştu.");
    } finally {
      setAiLoading(false);
    }
  };

  // Filtreleme ve Sıralama Mantığı
  const baseFilteredPosts = posts.filter(post => {
    const matchesCategory = selectedCategory === "Hepsi" || post.category === selectedCategory;
    const matchesSearch = post.title.toLowerCase().includes(searchText.toLowerCase()) ||
      post.city.toLowerCase().includes(searchText.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const popularPosts = [...baseFilteredPosts].sort((a, b) => (b.likeCount || 0) - (a.likeCount || 0));

  // Sadece bugün oluşturulan gönderileri (Yeni Gönderiler) filtrele
  const today = new Date();
  const recentPosts = baseFilteredPosts.filter(post => {
    if (!post.createdAt) return false;
    const postDate = new Date(post.createdAt);
    return postDate.getDate() === today.getDate() &&
      postDate.getMonth() === today.getMonth() &&
      postDate.getFullYear() === today.getFullYear();
  });

  const displayedPosts = showAllPosts ? popularPosts : popularPosts.slice(0, 3);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1A110A" />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#F06418" />
        </View>
      ) : (
        <FlatList
          data={displayedPosts}
          keyExtractor={(item) => String(item.id)}
          ListHeaderComponent={
            <View style={styles.headerContainer}>
              {/* Başlık */}
              <View style={styles.topRow}>
                <Text testID="home-app-title" style={styles.appTitle}>LensLore</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <TouchableOpacity
                    style={[styles.aiSendBtn, { marginRight: 10, backgroundColor: '#2A1B14' }]}
                    onPress={() => setSearchUserModalVisible(true)}
                  >
                    <Search size={16} color="#fff" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    testID="home-ask-ai-button"
                    style={styles.aiSendBtn}
                    onPress={handleAskAI}
                    disabled={aiLoading}
                  >
                    {aiLoading ? <ActivityIndicator size="small" color="white" /> : <Sparkles size={16} color="#fff" />}
                  </TouchableOpacity>
                </View>
              </View>

              {/* Normal Arama Çubuğu */}
              <View style={styles.searchBar}>
                <Search size={20} color="#64748b" />
                <TextInput
                  placeholder="Göz alıcı rotaları keşfet..."
                  placeholderTextColor="#94A3B8"
                  style={styles.searchInput}
                  value={searchText}
                  onChangeText={setSearchText}
                />
              </View>

              {/* Kategoriler */}
              <FlatList
                data={CATEGORIES}
                horizontal
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item) => item}
                style={styles.categoryList}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[styles.categoryChip, selectedCategory === item && styles.categoryChipActive]}
                    onPress={() => setSelectedCategory(item)}
                  >
                    <Text style={[styles.categoryText, selectedCategory === item && styles.categoryTextActive]}>{item}</Text>
                  </TouchableOpacity>
                )}
              />
              <View style={styles.sectionTitleContainer}>
                <Text style={styles.sectionTitle}>
                  {selectedCategory === "Hepsi"
                    ? (showAllPosts ? "Tüm Gönderiler" : "Popüler Gönderiler")
                    : `${selectedCategory} Keşifleri`}
                </Text>
                <TouchableOpacity onPress={() => setShowAllPosts(!showAllPosts)}>
                  <Text style={styles.viewAllText}>
                    {showAllPosts ? "Daha Az Göster" : "Tümünü Gör"}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          }
          contentContainerStyle={{ paddingBottom: 100 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => router.push({
                pathname: "/post-detail",
                params: { id: item.id }
              })}
            >
              <Image source={{ uri: getImageUrl(item.imageUrl) }} style={styles.cardImage} />

              <View style={styles.locationBadge}>
                <MapPin size={12} color="#fff" />
                <Text style={styles.locationBadgeText}>{item.city}</Text>
              </View>

              <TouchableOpacity style={styles.aiButton} onPress={() => setAiModalVisible(true)}>
                <Sparkles size={16} color="#fff" />
                <Text style={styles.userName}>AI Rehber</Text>
              </TouchableOpacity>

              <View style={styles.cardOverlay}>
                <View style={styles.cardTopRow}>
                  <View style={styles.cardInfo}>
                    <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
                    <View style={styles.userInfo}>
                      <User size={16} color="#fff" />
                      <Text style={styles.userName}>Alperen ATASEVEN</Text>
                    </View>
                  </View>
                  <View style={styles.cardActions}>
                    <TouchableOpacity style={styles.actionBtn} onPress={() => toggleLike(item)}>
                      <Heart size={20} color={item.likedByCurrentUser ? "#ef4444" : "#fff"} fill={item.likedByCurrentUser ? "#ef4444" : "none"} />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.actionBtn} onPress={() => toggleBookmark(item)}>
                      <Bookmark size={20} color={savedPostIds.includes(item.id) ? "#F06418" : "#fff"} fill={savedPostIds.includes(item.id) ? "#F06418" : "none"} />
                    </TouchableOpacity>
                  </View>
                </View>
                {item.description ? (
                  <Text style={styles.cardDescription} numberOfLines={2}>
                    {item.description}
                  </Text>
                ) : null}
              </View>
            </TouchableOpacity>
          )}

          ListEmptyComponent={
            <Text style={styles.emptyText}>Henüz gönderi yok.</Text>
          }

          ListFooterComponent={
            <>
              {recentPosts.length > 0 && (
                <View style={{ marginTop: 10 }}>
                  <Text style={styles.recentSectionHeader}>Yeni Gönderiler</Text>
                  <FlatList
                    horizontal
                    data={recentPosts}
                    keyExtractor={(item) => 'recent-' + item.id}
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.recentListContent}
                    renderItem={({ item }) => (
                      <TouchableOpacity
                        style={styles.horizontalCard}
                        onPress={() => router.push({
                          pathname: "/post-detail",
                          params: { id: item.id }
                        })}
                      >
                        <Image source={{ uri: getImageUrl(item.imageUrl) }} style={styles.cardImage} />

                        <View style={styles.smallLocationBadge}>
                          <MapPin size={10} color="#fff" />
                          <Text style={styles.smallLocationBadgeText}>{item.city}</Text>
                        </View>

                        <TouchableOpacity style={styles.smallAiButton} onPress={() => setAiModalVisible(true)}>
                          <Sparkles size={14} color="#fff" />
                          <Text style={styles.smallAiButtonText}>AI</Text>
                        </TouchableOpacity>

                        <View style={styles.horizontalCardOverlay}>
                          <View style={styles.horizontalCardTopRow}>
                            <View style={styles.horizontalCardInfo}>
                              <Text style={styles.horizontalCardTitle} numberOfLines={1}>{item.title}</Text>
                              <View style={styles.userInfo}>
                                <User size={14} color="#fff" />
                                <Text style={styles.userName}>Alperen ATASEVEN</Text>
                              </View>
                            </View>
                            <View style={styles.horizontalCardActions}>
                              <TouchableOpacity style={styles.smallActionBtn} onPress={() => toggleLike(item)}>
                                <Heart size={16} color={item.likedByCurrentUser ? "#ef4444" : "#fff"} fill={item.likedByCurrentUser ? "#ef4444" : "none"} />
                              </TouchableOpacity>
                              <TouchableOpacity style={styles.smallActionBtn} onPress={() => toggleBookmark(item)}>
                                <Bookmark size={16} color={savedPostIds.includes(item.id) ? "#F06418" : "#fff"} fill={savedPostIds.includes(item.id) ? "#F06418" : "none"} />
                              </TouchableOpacity>
                            </View>
                          </View>
                          {item.createdAt && (
                            <Text style={styles.dateText}>
                              {new Date(item.createdAt).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}
                            </Text>
                          )}
                        </View>
                      </TouchableOpacity>
                    )}
                  />
                </View>
              )}
            </>
          }
        />
      )}

      {/* 🤖 YENİ AI SONUÇ MODALI (Bottom Sheet) */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={aiModalVisible}
        onRequestClose={() => setAiModalVisible(false)}
      >
        <View style={styles.bottomSheetOverlay}>
          <View style={styles.bottomSheetContainer}>
            <View style={styles.dragHandle} />

            <View style={styles.bottomSheetHeader}>
              <Text style={styles.bottomSheetTitle}>AI Route Generator</Text>

              {/* MODAL İÇİ SEARCH */}
              <View style={styles.modalSearchRow}>
                <TextInput
                  style={styles.modalSearchInput}
                  placeholder="Nereye veya nasıl bir rota? (Örn: Kyoto)"
                  placeholderTextColor="#909091"
                  value={aiQuery}
                  onChangeText={setAiQuery}
                />
                <TouchableOpacity style={styles.modalSearchBtn} onPress={handleGenerateRoute} disabled={aiLoading}>
                  {aiLoading ? <ActivityIndicator size="small" color="white" /> : <Sparkles size={20} color="white" />}
                </TouchableOpacity>
              </View>

              {aiResponse && (
                <View style={styles.bottomSheetSubtitleRow}>
                  <MapPin size={10} color="#F06418" />
                  <Text style={styles.bottomSheetSubtitle}>{aiResponse.city || "ROTA OLUŞTURULDU"}</Text>
                </View>
              )}
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>

              {aiResponse ? (
                <>
                  <View style={styles.mockMapContainer}>
                    <Image source={{ uri: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=800&auto=format&fit=crop' }} style={styles.mockMapImage} />
                  </View>

                  <View style={styles.bsStatsRow}>
                    <View style={styles.bsStatCard}>
                      <View style={styles.bsStatIconRow}>
                        <Clock size={12} color="#F06418" /><Text style={styles.bsStatLabel}>Duration</Text>
                      </View>
                      <Text style={styles.bsStatValue}>{aiResponse.duration || "4.5"} <Text style={styles.bsStatUnit}>hours</Text></Text>
                    </View>

                    <View style={styles.bsStatCard}>
                      <View style={styles.bsStatIconRow}>
                        <MapPin size={12} color="#F06418" /><Text style={styles.bsStatLabel}>Distance</Text>
                      </View>
                      <Text style={styles.bsStatValue}>{aiResponse.distance || "12"} km</Text>
                    </View>

                    <View style={styles.bsStatCard}>
                      <View style={styles.bsStatIconRow}>
                        <Mountain size={12} color="#F06418" /><Text style={styles.bsStatLabel}>Difficulty</Text>
                      </View>
                      <Text style={styles.bsStatValue}>{aiResponse.difficulty || "Moderate"}</Text>
                    </View>
                  </View>

                  <Text style={styles.bsSectionTitle}>Route Stops ({aiResponse.stops?.length || 0})</Text>

                  {aiResponse.stops?.map((stop: any, idx: number) => (
                    <View key={idx} style={styles.bsStopCard}>
                      {/* Generative Dummy Image based on Stop Name */}
                      <Image source={{ uri: `https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=400&auto=format&fit=crop&sig=${idx}` }} style={styles.bsStopImage} />
                      <View style={styles.bsStopInfo}>
                        <Text style={styles.bsStopTitle}>{stop.name}</Text>
                        <Text style={styles.bsStopDesc}>{stop.description}</Text>
                      </View>
                    </View>
                  ))}
                  <View style={{ height: 10 }} />
                </>
              ) : (
                <View style={{ alignItems: 'center', marginVertical: 30 }}>
                  <Text style={{ color: '#909091', fontFamily: 'Outfit_400Regular' }}>Lütfen yukarıdan bir rota aratın.</Text>
                </View>
              )}

              <TouchableOpacity
                style={styles.bsCloseBtn}
                onPress={() => setAiModalVisible(false)}
              >
                <Text style={styles.bsCloseBtnText}>Kapat</Text>
              </TouchableOpacity>

            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* 🔍 KULLANICI ARAMA MODALI */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={searchUserModalVisible}
        onRequestClose={() => setSearchUserModalVisible(false)}
      >
        <View style={styles.bottomSheetOverlay}>
          <View style={[styles.bottomSheetContainer, { height: '80%' }]}>
            <View style={styles.dragHandle} />

            <View style={styles.bottomSheetHeader}>
              <Text style={styles.bottomSheetTitle}>Kullanıcı Ara</Text>
              <View style={styles.modalSearchRow}>
                <TextInput
                  style={styles.modalSearchInput}
                  placeholder="İsim veya kullanıcı adı..."
                  placeholderTextColor="#909091"
                  value={userSearchText}
                  onChangeText={setUserSearchText}
                  autoFocus
                />
                <View style={[styles.modalSearchBtn, {backgroundColor: '#2A1B14'}]}>
                  {userSearchLoading ? <ActivityIndicator size="small" color="#F06418" /> : <Search size={20} color="#F06418" />}
                </View>
              </View>
            </View>

            <FlatList
              data={userSearchResults}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.userCard}
                  onPress={() => {
                    setSearchUserModalVisible(false);
                    router.push({ pathname: '/(tabs)/profile', params: { userId: item.id } });
                  }}
                >
                  <Image source={{ uri: item.profilePhotoUrl || 'https://ui-avatars.com/api/?name=' + (item.displayName || item.username) }} style={styles.userAvatar} />
                  <View>
                    <Text style={styles.userNameText}>{item.displayName || item.username}</Text>
                    <Text style={styles.userHandleText}>@{item.username || 'user'}</Text>
                  </View>
                </TouchableOpacity>
              )}
              ListEmptyComponent={() => (
                <View style={{ alignItems: 'center', marginTop: 30 }}>
                  {userSearchText.length > 0 && !userSearchLoading ? (
                    <Text style={{ color: '#909091', fontFamily: 'Outfit_400Regular' }}>Kullanıcı bulunamadı.</Text>
                  ) : (
                    <Text style={{ color: '#909091', fontFamily: 'Outfit_400Regular' }}>Aramaya başlamak için isim yazın...</Text>
                  )}
                </View>
              )}
            />

            <TouchableOpacity
              style={[styles.bsCloseBtn, { marginBottom: 30 }]}
              onPress={() => setSearchUserModalVisible(false)}
            >
              <Text style={styles.bsCloseBtnText}>Kapat</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A110A', paddingTop: 40 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerContainer: { paddingHorizontal: 20, marginBottom: 10 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, borderBottomWidth: 1, borderBottomColor: '#2A1B14', padding: 5, paddingTop: 30, paddingBottom: 10 },
  appTitle: { fontSize: 28, color: 'white', fontFamily: 'Outfit_700Bold' },

  aiBox: {
    backgroundColor: '#1E140C',
    borderRadius: 16,
    padding: 15,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#F06418',
  },
  aiHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  aiLabel: { color: '#F06418', fontWeight: 'bold', marginLeft: 6, fontSize: 14, fontFamily: 'Outfit_700Bold' },
  aiInputRow: { flexDirection: 'row', alignItems: 'center' },
  aiInput: {
    flex: 1,
    backgroundColor: '#2A1B14',
    borderRadius: 10,
    paddingHorizontal: 10,
    height: 45,
    color: 'white',
    marginRight: 10,
    fontFamily: 'Outfit_400Regular',
  },
  aiSendBtn: {
    backgroundColor: '#672e11',
    width: 45,
    height: 45,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center'
  },

  searchBar: { flexDirection: 'row', backgroundColor: '#2A1B14', borderRadius: 12, paddingHorizontal: 15, height: 50, alignItems: 'center', marginBottom: 20 },
  searchInput: { flex: 1, marginLeft: 10, color: 'white', fontFamily: 'Outfit_400Regular' },

  categoryList: { marginBottom: 20 },
  categoryChip: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20, backgroundColor: '#2A1B14', marginRight: 10, borderWidth: 1, borderColor: '#2A1B14' },
  categoryChipActive: { backgroundColor: '#F06418' },
  categoryText: { color: '#909091', fontFamily: 'Outfit_400Regular' },
  categoryTextActive: { color: 'white', fontFamily: 'Outfit_700Bold' },

  sectionTitleContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  sectionTitle: { fontSize: 20, color: 'white', fontFamily: 'Outfit_700Bold' },
  viewAllText: { color: '#e2e8f0', fontSize: 14, fontFamily: 'Outfit_400Regular' },
  row: { justifyContent: 'space-between', paddingHorizontal: 20 },
  card: { height: 480, backgroundColor: '#1E140C', borderRadius: 15, marginBottom: 20, marginHorizontal: 20, overflow: 'hidden' },
  horizontalCard: { width: 260, height: 320, backgroundColor: '#1E140C', borderRadius: 15, marginRight: 15, overflow: 'hidden' },
  recentSectionHeader: { fontSize: 20, color: 'white', fontFamily: 'Outfit_700Bold', marginLeft: 20, marginBottom: 15 },
  recentListContent: { paddingHorizontal: 20, paddingBottom: 20 },
  cardImage: { width: '100%', height: '100%' },
  cardOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 130, backgroundColor: 'rgba(0,0,0,0.6)', padding: 15, justifyContent: 'flex-start' },
  horizontalCardOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 95, backgroundColor: 'rgba(42,27,20,0.6)', padding: 12, justifyContent: 'flex-start' },
  horizontalCardTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 2 },
  horizontalCardInfo: { flex: 1, marginRight: 5 },
  horizontalCardTitle: { color: 'white', fontSize: 14, marginBottom: 2, fontFamily: 'Outfit_700Bold' },
  horizontalCardActions: { flexDirection: 'row', gap: 10, paddingTop: 2 },
  smallActionBtn: { padding: 2 },
  dateText: { color: '#cbd5e1', fontSize: 11, fontFamily: 'Outfit_400Regular', marginTop: 4 },
  cardTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  cardInfo: { flex: 1, marginRight: 10 },
  cardActions: { flexDirection: 'row', gap: 15, paddingTop: 2 },
  actionBtn: { padding: 2 },
  cardTitle: { color: 'white', fontSize: 16, marginBottom: 4, fontFamily: 'Outfit_700Bold' },
  cardDescription: { color: '#cbd5e1', fontSize: 13, fontFamily: 'Outfit_400Regular', lineHeight: 18 },
  userInfo: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  userName: { color: 'white', fontSize: 12, marginLeft: 4, fontFamily: 'Outfit_400Regular' },
  aiButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(240,100,24, 0.8)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20, position: 'absolute', top: 12, right: 12 },
  smallAiButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(240,100,24, 0.8)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 15, position: 'absolute', top: 10, right: 10 },
  smallAiButtonText: { color: 'white', fontSize: 10, marginLeft: 4, fontFamily: 'Outfit_600SemiBold' },
  locationBadge: { position: 'absolute', top: 12, left: 12, flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20 },
  locationBadgeText: { color: '#fff', fontSize: 12, marginLeft: 4, fontFamily: 'Outfit_600SemiBold' },
  smallLocationBadge: { position: 'absolute', top: 10, left: 10, flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 15 },
  smallLocationBadgeText: { color: '#fff', fontSize: 10, marginLeft: 4, fontFamily: 'Outfit_600SemiBold' },
  emptyText: { color: '#909091', textAlign: 'center', marginTop: 20, fontFamily: 'Outfit_400Regular' },

  // --- YENİ BOTOOM SHEET MODALI STİLLERİ ---
  bottomSheetOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  bottomSheetContainer: {
    backgroundColor: '#1E140C',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingTop: 15,
    paddingHorizontal: 20,
    height: '90%',
    borderWidth: 1,
    borderColor: '#2A1B14',
  },
  dragHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#F06418',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 25,
  },
  bottomSheetHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  bottomSheetTitle: {
    color: 'white',
    fontSize: 22,
    fontFamily: 'Outfit_700Bold',
    marginBottom: 6,
  },
  bottomSheetSubtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bottomSheetSubtitle: {
    color: '#F06418',
    fontSize: 12,
    fontFamily: 'Outfit_700Bold',
    marginLeft: 6,
    letterSpacing: 1,
  },
  mockMapContainer: {
    width: '100%',
    height: 200,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 20,
  },
  mockMapImage: {
    width: '100%',
    height: '100%',
    opacity: 0.6,
  },
  bsStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 25,
  },
  bsStatCard: {
    flex: 1,
    backgroundColor: '#2A1B14',
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 5,
  },
  bsStatIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  bsStatLabel: {
    color: '#909091',
    fontSize: 10,
    fontFamily: 'Outfit_600SemiBold',
    marginLeft: 5,
  },
  bsStatValue: {
    color: 'white',
    fontSize: 18,
    fontFamily: 'Outfit_700Bold',
  },
  bsStatUnit: {
    color: 'white',
    fontSize: 12,
    fontFamily: 'Outfit_700Bold',
  },
  bsSectionTitle: {
    color: 'white',
    fontSize: 18,
    fontFamily: 'Outfit_700Bold',
    marginBottom: 15,
  },
  bsStopCard: {
    flexDirection: 'row',
    backgroundColor: '#2A1B14',
    borderRadius: 16,
    padding: 10,
    marginBottom: 15,
    alignItems: 'center',
  },
  bsStopImage: {
    width: 65,
    height: 65,
    borderRadius: 12,
    marginRight: 15,
  },
  bsStopInfo: {
    flex: 1,
  },
  bsStopTitle: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Outfit_700Bold',
    marginBottom: 4,
  },
  bsStopDesc: {
    color: '#909091',
    fontSize: 12,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 16,
  },
  bsCloseBtn: {
    backgroundColor: '#F06418',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  bsCloseBtnText: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Outfit_700Bold',
  },
  modalSearchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 15,
    width: '100%',
  },
  modalSearchInput: {
    flex: 1,
    backgroundColor: '#130C07',
    borderRadius: 12,
    paddingHorizontal: 15,
    height: 50,
    color: 'white',
    fontFamily: 'Outfit_400Regular',
    borderWidth: 1,
    borderColor: '#2A1B14',
    marginRight: 10,
  },
  modalSearchBtn: {
    width: 50,
    height: 50,
    backgroundColor: '#F06418',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#2A1B14', padding: 12, borderRadius: 12, marginBottom: 10 },
  userAvatar: { width: 40, height: 40, borderRadius: 20, marginRight: 12 },
  userNameText: { color: 'white', fontFamily: 'Outfit_700Bold', fontSize: 16 },
  userHandleText: { color: '#909091', fontFamily: 'Outfit_400Regular', fontSize: 12 },
});