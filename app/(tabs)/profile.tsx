import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { Camera, ChevronLeft, Crown, Heart, Leaf, Lock, MapPin, MessageSquare, MoreVertical, Stars, Timer } from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Image, Platform, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import apiClient, { getImageUrl } from '../../apiClient';
import { getCurrentUserId } from '../../utils/auth';

export default function ProfileScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'photos' | 'trips' | 'badges'>('photos');
  const [posts, setPosts] = useState<any[]>([]);
  const [completedTrips, setCompletedTrips] = useState<any[]>([]);
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [followLoading, setFollowLoading] = useState(false);

  const params = useLocalSearchParams();
  const routeUserId = params?.userId as string | undefined;

  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const targetUserId = routeUserId || currentUserId || undefined;
  const isOwnProfile = !!currentUserId && currentUserId === targetUserId;

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;

      (async () => {
        const myId = await getCurrentUserId();
        if (cancelled) return;
        setCurrentUserId(myId);

        const idToLoad = routeUserId || myId;
        if (!idToLoad) {
          setLoading(false);
          return;
        }

        try {
          const [userRes, postsRes] = await Promise.all([
            apiClient.get(`/users/${idToLoad}`),
            apiClient.get(`/posts/user/${idToLoad}`),
          ]);
          if (cancelled) return;
          setUserData(userRes.data);
          setPosts(postsRes.data);

          // "Seyahatler" (tamamlanan) sekmesi yalnızca kendi profilinde görüntülenebilir;
          // /savedposts uç noktası her zaman giriş yapmış kullanıcının kayıtlarını döner.
          if (myId && idToLoad === myId) {
            const tripsRes = await apiClient.get('/savedposts', { params: { tag: 'TAMAMLANDI' } });
            if (!cancelled) setCompletedTrips(tripsRes.data);
          } else {
            setCompletedTrips([]);
          }
        } catch (error) {
          console.log("Profil verileri alınamadı:", error);
        } finally {
          if (!cancelled) setLoading(false);
        }
      })();

      return () => { cancelled = true; };
    }, [routeUserId])
  );

  const handleToggleFollow = async () => {
    if (!currentUserId) {
      Alert.alert("Giriş Gerekli", "Bir kullanıcıyı takip etmek için giriş yapmalısınız.");
      return;
    }
    if (!targetUserId || followLoading) return;

    setFollowLoading(true);
    try {
      const response = await apiClient.post(`/users/${targetUserId}/follow`);
      setUserData((prev: any) => ({
        ...prev,
        isFollowedByCurrentUser: response.data.following,
        followerCount: response.data.followerCount,
      }));
    } catch (error) {
      console.log("Takip işlemi başarısız:", error);
      Alert.alert("Hata", "Takip işlemi gerçekleştirilemedi. Lütfen tekrar deneyin.");
    } finally {
      setFollowLoading(false);
    }
  };

  const photosCount = posts.length;

  const placesCount = React.useMemo(() => {
    const places = new Set();
    posts.forEach(post => {
      if (post.placeName) places.add(post.placeName);
      else if (post.title) places.add(post.title);
    });
    return places.size;
  }, [posts]);

  const renderPostCard = ({ item }: { item: any }) => (
    <TouchableOpacity style={styles.postCard} onPress={() => router.push({ pathname: '/post-detail', params: { ...item } })}>
      <View style={styles.postImageContainer}>
        <Image source={{ uri: getImageUrl(item.imageUrl) }} style={styles.postImage} />
      </View>
      <View style={styles.postContentBox}>
        <Text style={styles.postTitle} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.postTip} numberOfLines={2}>
          {item.photographerTip ? `Pro Tip: ${item.photographerTip}` : (item.description || "Harika bir keşif noktası!")}
        </Text>
        <View style={styles.postStatsRow}>
          <View style={styles.statIconRow}>
            <Heart size={14} color="#94A3B8" />
            <Text style={styles.postSubStatText}>{item.likeCount || 0}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderTripCard = ({ item }: { item: any }) => (
    <TouchableOpacity style={styles.postCard} onPress={() => router.push({ pathname: '/post-detail', params: { id: item.postId } })}>
      <View style={styles.postImageContainer}>
        <Image source={{ uri: getImageUrl(item.imageUrl) }} style={styles.postImage} />
        <View style={[styles.aiRouteBadge, { backgroundColor: '#10b981', borderColor: '#064e3b' }]}>
          <Text style={styles.aiRouteText}>TAMAMLANDI</Text>
        </View>
      </View>
      <View style={styles.postContentBox}>
        <Text style={styles.postTitle} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.postTip} numberOfLines={2}>{item.city || "Şehir belirtilmemiş"}</Text>
      </View>
    </TouchableOpacity>
  );

  const renderCurrentItem = ({ item }: { item: any }) => {
    if (activeTab === 'trips') return renderTripCard({ item });
    return renderPostCard({ item });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      <FlatList
        data={activeTab === 'photos' ? posts : (activeTab === 'trips' ? completedTrips : [])}
        keyExtractor={(item) => String(item.id ?? item.postId)}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
        ListEmptyComponent={() => {
          if (activeTab === 'badges') return null;
          return (
            <View style={{ padding: 40, alignItems: 'center' }}>
              {(loading && activeTab === 'photos') ? <ActivityIndicator color="#F06418" /> : <Text style={{ color: '#94A3B8', fontFamily: 'Outfit_400Regular' }}>{activeTab === 'trips' ? "Henüz tamamlanmış bir seyahat yok." : "Buralar henüz ıssız..."}</Text>}
            </View>
          );
        }}
        ListFooterComponent={() => {
          if (activeTab === 'badges') {
            const userBadges = userData?.badges || [];

            const checkBadge = (id: string, iconComponent: any, title: string, color: string) => {
              const hasBadge = userBadges.includes(id);
              if (hasBadge) {
                return (
                  <View style={styles.badgeItem}>
                    <View style={[styles.badgeCircle, { backgroundColor: color + '15', borderColor: color + '40' }]}>
                      {iconComponent}
                    </View>
                    <Text style={styles.badgeTitle}>{title}</Text>
                  </View>
                );
              } else {
                return (
                  <View style={[styles.badgeItem, styles.lockedBadge]}>
                    <View style={styles.lockedBadgeCircle}>
                      <Lock size={24} color="#94A3B8" />
                    </View>
                    <Text style={styles.badgeTitle}>{title}</Text>
                  </View>
                );
              }
            };

            return (
              <View style={styles.badgesGrid}>
                {checkBadge("ZIRVE_KRALI", <Crown size={32} color="#eab308" />, "ZİRVE KRALI", "#eab308")}
                {checkBadge("DOGA_MUHAFIZI", <Leaf size={32} color="#10b981" />, "DOĞA MUHAFIZI", "#10b981")}
                {checkBadge("LENS_USTADI", <Camera size={32} color="#F06418" />, "LENS ÜSTADI", "#F06418")}
                {checkBadge("GECE_KUSU", <Stars size={32} color="#8b5cf6" />, "GECE KUŞU", "#8b5cf6")}
                {checkBadge("ZAMAN_YOLCUSU", <Timer size={32} color="#3b82f6" />, "ZAMAN YOLCUSU", "#3b82f6")}
                {checkBadge("GURME", <MapPin size={32} color="#ef4444" />, "GURME", "#ef4444")}
              </View>
            );
          }
          return null;
        }}
        ListHeaderComponent={(
          <View>
            {/* Kapak Fotoğrafı ve Header */}
            <View style={styles.coverContainer}>
              <Image
                source={{ uri: userData?.coverPhotoUrl || 'https://images.unsplash.com/photo-1559586616-361e18714958?q=80&w=800&auto=format&fit=crop' }}
                style={styles.coverImage}
              />
              <View style={styles.topActions}>
                <TouchableOpacity style={styles.iconBtn} onPress={() => router.back()}>
                  <ChevronLeft color="#fff" size={24} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.iconBtn} onPress={() => router.push('/settings')}>
                  <MoreVertical color="#fff" size={24} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Profil İçeriği (Cover üzerine biniyor) */}
            <View style={styles.profileDetailsContainer}>
              <View style={styles.avatarRow}>
                <View style={styles.avatarWrapper}>
                  <Image
                    source={{ uri: userData?.profilePhotoUrl || 'https://ui-avatars.com/api/?name=Misafir+Gezgin&background=F06418&color=fff&size=200' }}
                    style={styles.avatar}
                  />
                </View>

                {/* Sağ Butonlar */}
                <View style={styles.actionRow}>
                  {!isOwnProfile && (
                    <TouchableOpacity
                      style={[styles.followBtn, userData?.isFollowedByCurrentUser && styles.followingBtn]}
                      onPress={handleToggleFollow}
                      disabled={followLoading}
                    >
                      {followLoading ? (
                        <ActivityIndicator size="small" color={userData?.isFollowedByCurrentUser ? "#F06418" : "#fff"} />
                      ) : (
                        <Text style={[styles.followBtnText, userData?.isFollowedByCurrentUser && styles.followingBtnText]}>
                          {userData?.isFollowedByCurrentUser ? "Takip Ediliyor" : "Takip Et"}
                        </Text>
                      )}
                    </TouchableOpacity>
                  )}
                </View>
              </View>

              <Text style={styles.userName}>{userData?.displayName || userData?.username || "Misafir Gezgin"}</Text>

              <View style={styles.locationRow}>
                <MapPin color="#F06418" size={12} fill="#F06418" />
                <Text style={styles.locationText}>{userData?.location || "Konum belirtilmedi"}</Text>
              </View>

              <Text style={styles.bioText}>
                {userData?.bio || "Henüz bir biyografi eklenmedi."}
              </Text>

              {/* İstatistikler */}
              <View style={styles.statsContainer}>
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>{userData?.followerCount ?? 0}</Text>
                  <Text style={styles.statLabel}>TAKİPÇİ</Text>
                </View>
                <View style={[styles.statItem, styles.statItemBorder]}>
                  <Text style={styles.statNumber}>{photosCount}</Text>
                  <Text style={styles.statLabel}>FOTOĞRAFLAR</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>{placesCount}</Text>
                  <Text style={styles.statLabel}>GEZİLEN YER</Text>
                </View>
              </View>

              {/* Sekmeler */}
              <View style={styles.tabsRow}>
                <TouchableOpacity onPress={() => setActiveTab('photos')} style={[styles.tabBtn, activeTab === 'photos' && styles.activeTabBtn]}>
                  <Text style={[styles.tabText, activeTab === 'photos' && styles.activeTabText]}>Fotoğraflar</Text>
                  {activeTab === 'photos' && <View style={styles.activeTabIndicator} />}
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setActiveTab('trips')} style={[styles.tabBtn, activeTab === 'trips' && styles.activeTabBtn]}>
                  <Text style={[styles.tabText, activeTab === 'trips' && styles.activeTabText]}>Seyahatler</Text>
                  {activeTab === 'trips' && <View style={styles.activeTabIndicator} />}
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setActiveTab('badges')} style={[styles.tabBtn, activeTab === 'badges' && styles.activeTabBtn]}>
                  <Text style={[styles.tabText, activeTab === 'badges' && styles.activeTabText]}>Rozetlerim</Text>
                  {activeTab === 'badges' && <View style={styles.activeTabIndicator} />}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
        renderItem={renderCurrentItem}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0906',
    paddingTop: Platform.OS === 'ios' ? 50 : 30
  },
  coverContainer: {
    height: 260,
    width: '100%',
    position: 'relative',
    backgroundColor: '#0D0906',
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  topActions: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 50 : 35,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileDetailsContainer: {
    paddingHorizontal: 20,
    marginTop: -45,
  },
  avatarRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 15,
  },
  avatarWrapper: {
    position: 'relative',
    zIndex: 20,
  },
  avatar: {
    width: 110,
    height: 110,
    borderRadius: 50,
    borderWidth: 4,
    borderColor: '#0D0906',
    backgroundColor: '#2A1B14',
  },
  avatarLabel: {
    color: '#000',
    fontSize: 8,
    fontFamily: 'Outfit_700Bold',
    letterSpacing: 0.5,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    marginTop: 15,
    position: 'relative',
  },
  followBtn: {
    backgroundColor: '#F06418',
    paddingHorizontal: 50,
    paddingVertical: 12,
    borderRadius: 12,
  },
  followBtnText: {
    color: 'white',
    fontSize: 14,
    fontFamily: 'Outfit_700Bold',
  },
  followingBtn: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: '#F06418',
  },
  followingBtnText: {
    color: '#F06418',
  },
  chatBtn: {
    backgroundColor: '#2A1B14',
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: {
    color: 'white',
    fontSize: 24,
    fontFamily: 'Outfit_700Bold',
    marginBottom: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  locationText: {
    color: '#94A3B8',
    fontSize: 13,
    fontFamily: 'Outfit_400Regular',
    marginLeft: 4,
  },
  bioText: {
    color: '#cbd5e1',
    fontSize: 13,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 20,
    marginBottom: 25,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: '#0D0906',
    borderRadius: 16,
    paddingVertical: 20,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statItemBorder: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  statNumber: {
    color: 'white',
    fontSize: 20,
    fontFamily: 'Outfit_700Bold',
    marginBottom: 4,
  },
  statLabel: {
    color: '#94A3B8',
    fontSize: 10,
    fontFamily: 'Outfit_600SemiBold',
    letterSpacing: 1,
  },
  tabsRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
    marginBottom: 20,
    gap: 25,
  },
  tabBtn: {
    paddingBottom: 15,
    position: 'relative',
  },
  activeTabBtn: {
  },
  tabText: {
    color: '#94A3B8',
    fontSize: 15,
    fontFamily: 'Outfit_600SemiBold',
  },
  activeTabText: {
    color: 'white',
    fontFamily: 'Outfit_700Bold',
  },
  activeTabIndicator: {
    position: 'absolute',
    bottom: -1,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: '#F06418',
  },
  postCard: {
    marginBottom: 25,
    paddingHorizontal: 20,
  },
  postImageContainer: {
    width: '100%',
    height: 220,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 12,
  },
  postImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#2A1B14'
  },
  aiRouteBadge: {
    position: 'absolute',
    bottom: 15,
    right: 15,
    backgroundColor: '#F06418',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 3,
  },
  aiRouteText: {
    color: 'white',
    fontSize: 10,
    fontFamily: 'Outfit_700Bold',
    letterSpacing: 0.5,
  },
  postContentBox: {
    paddingHorizontal: 5,
  },
  postTitle: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Outfit_700Bold',
    marginBottom: 6,
  },
  postTip: {
    color: '#94A3B8',
    fontSize: 13,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 18,
    marginBottom: 10,
  },
  postStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  postSubStatText: {
    color: '#94A3B8',
    fontSize: 12,
    fontFamily: 'Outfit_600SemiBold',
  },
  badgesGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 10 },
  badgeItem: { width: '30%', alignItems: 'center', marginBottom: 25 },
  badgeCircle: { width: 70, height: 70, borderRadius: 35, borderWidth: 1, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  badgeTitle: { color: '#94A3B8', fontSize: 10, fontFamily: 'Outfit_700Bold', textAlign: 'center', letterSpacing: 0.5 },
  lockedBadge: { opacity: 0.4 },
  lockedBadgeCircle: { width: 70, height: 70, borderRadius: 35, backgroundColor: 'rgba(255,255,255,0.02)', borderWidth: 1, borderColor: 'rgba(148, 163, 184, 0.3)', borderStyle: 'dashed', justifyContent: 'center', alignItems: 'center', marginBottom: 10 }
});