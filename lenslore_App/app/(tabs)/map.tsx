import { useFocusEffect, useRouter } from 'expo-router';
import { Bookmark, ChevronLeft, X } from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Dimensions, Image, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import apiClient, { getImageUrl } from '../../apiClient';
import { getCurrentUserId } from '../../utils/auth';

const { width } = Dimensions.get('window'); // Ekran genişliği

interface Post {
  id: number;
  title: string;
  latitude?: number | null;
  longitude?: number | null;
  imageUrl: string;
  category: string;
  city: string;
  description: string;
  photographerTip?: string;
}

export default function MapScreen() {
  const router = useRouter();
  const [savedPosts, setSavedPosts] = useState<Post[]>([]); // Sadece kaydedilenler (haritada bunlar gösterilir)
  const [loading, setLoading] = useState(true);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);

  // Sayfa her odağa geldiğinde (tab değiştiğinde) kayıtlı gönderileri LensLore.API'den tazeler
  useFocusEffect(
    useCallback(() => {
      let cancelled = false;

      (async () => {
        const userId = await getCurrentUserId();
        if (!userId) {
          if (!cancelled) { setSavedPosts([]); setLoading(false); }
          return;
        }

        try {
          const savedRes = await apiClient.get('/savedposts');
          const postIds: number[] = savedRes.data.map((s: any) => s.postId);
          if (postIds.length === 0) {
            if (!cancelled) { setSavedPosts([]); setLoading(false); }
            return;
          }

          const postsRes = await apiClient.get('/posts');
          const withLocation = postsRes.data
            .filter((p: any) => postIds.includes(p.id) && p.latitude != null && p.longitude != null);

          if (!cancelled) setSavedPosts(withLocation);
        } catch (error) {
          console.log("Harita verileri alınamadı:", error);
        } finally {
          if (!cancelled) setLoading(false);
        }
      })();

      return () => { cancelled = true; };
    }, [])
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#F06418" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* BAŞLIK (HEADER) KISMI */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerBackButton}>
          <ChevronLeft size={28} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Rota Haritam</Text>
        <View style={{ width: 28 }} />
      </View>

      <MapView
        style={styles.map}
        provider={PROVIDER_DEFAULT}
        initialRegion={{
          latitude: 41.0082,
          longitude: 28.9784,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        }}
        onPress={() => setSelectedPost(null)}
      >
        {/* Sadece savedPosts (Kaydedilenleri) haritalıyoruz */}
        {savedPosts.map((post) => (
          <Marker
            key={post.id}
            coordinate={{
              latitude: post.latitude!,
              longitude: post.longitude!,
            }}
            pinColor={selectedPost?.id === post.id ? "#ef4444" : "#F06418"}
            onPress={() => setSelectedPost(post)}
          />
        ))}
      </MapView>

      {/* Kayıtlı Mekan Yoksa Bilgi Göster */}
      {savedPosts.length === 0 && !loading && (
        <View style={styles.emptyWarning}>
          <Bookmark size={20} color="#64748b" />
          <Text style={styles.emptyText}>Henüz haritaya eklediğin bir yer yok.</Text>
        </View>
      )}

      {/* ALT BİLGİ KARTI */}
      {selectedPost && (
        <View style={styles.bottomCard}>
          <TouchableOpacity 
            style={styles.closeButton} 
            onPress={() => setSelectedPost(null)}
          >
            <X size={20} color="#94A3B8" />
          </TouchableOpacity>

          <View style={styles.cardContent}>
            <Image 
              source={{ uri: getImageUrl(selectedPost.imageUrl) }}
              style={styles.cardImage} 
            />
            
            <View style={styles.textContainer}>
              <Text style={styles.cardTitle}>{selectedPost.title}</Text>
              <Text style={styles.cardCity}>{selectedPost.city}</Text>
              <Text style={styles.cardCategory}>{selectedPost.category}</Text>
              
              <TouchableOpacity 
                style={styles.detailButton}
                onPress={() => router.push({
                  pathname: "/post-detail",
                  params: { id: selectedPost.id }
                })}
              >
                <Text style={styles.detailButtonText}>Mekanı İncele</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0906', paddingTop: Platform.OS === 'ios' ? 50 : 30 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 15,
  },
  headerBackButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  headerTitle: {
    fontSize: 18,
    color: 'white',
    fontFamily: 'Outfit_700Bold',
  },
  map: { flex: 1, width: '100%' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0D0906' },
  
  // Boş Durum Uyarısı
  emptyWarning: {
    position: 'absolute',
    top: 100,
    alignSelf: 'center',
    backgroundColor: '#1E140C',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: '#2A1B14',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    elevation: 5,
  },
  emptyText: { color: '#94A3B8', fontSize: 13, fontFamily: 'Outfit_600SemiBold' },

  // Alt Kart Stilleri
  bottomCard: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
    backgroundColor: '#1E140C',
    borderRadius: 20,
    padding: 15,
    borderWidth: 1,
    borderColor: '#2A1B14',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 15,
    elevation: 20,
  },
  closeButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    zIndex: 10,
    padding: 5,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 15,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardImage: {
    width: 90,
    height: 90,
    borderRadius: 15,
    marginRight: 15,
    backgroundColor: '#2A1B14',
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 18,
    color: 'white',
    marginBottom: 4,
    fontFamily: 'Outfit_700Bold',
  },
  cardCity: {
    fontSize: 13,
    color: '#94A3B8',
    marginBottom: 4,
    fontFamily: 'Outfit_400Regular',
  },
  cardCategory: {
    fontSize: 11,
    color: '#F06418',
    marginBottom: 10,
    fontFamily: 'Outfit_800ExtraBold',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  detailButton: {
    backgroundColor: '#F06418',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  detailButtonText: {
    color: 'white',
    fontSize: 13,
    fontFamily: 'Outfit_700Bold',
  },
});
