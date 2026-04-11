import AsyncStorage from '@react-native-async-storage/async-storage'; // Hafıza için
import { useFocusEffect, useRouter } from 'expo-router'; // useFocusEffect eklendi
import { collection, onSnapshot } from 'firebase/firestore';
import { Bookmark, X } from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Dimensions, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import { db } from '../../firebaseConfig';

const { width } = Dimensions.get('window'); // Ekran genişliği

interface Post {
  id: string;
  title: string;
  location?: {
    latitude: number;
    longitude: number;
  };
  imageUrl: string;
  category: string;
  city: string;
  description: string;
  photoTips?: string;
}

export default function MapScreen() {
  const router = useRouter();
  const [allPosts, setAllPosts] = useState<Post[]>([]); // Tüm veriler
  const [savedPosts, setSavedPosts] = useState<Post[]>([]); // Sadece kaydedilenler
  const [loading, setLoading] = useState(true);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);

  // Sayfa her odağa geldiğinde (tab değiştiğinde) çalışır
  useFocusEffect(
    useCallback(() => {
      // 1. Önce Firebase'den verileri dinlemeye başla
      const unsubscribe = onSnapshot(collection(db, "posts"), (snapshot) => {
        const postsData = snapshot.docs
          .map(doc => {
            const data = doc.data();
            return {
              id: doc.id,
              title: data.title || '',
              location: data.location,
              imageUrl: data.imageUrl || '',
              category: data.category || '',
              city: data.city || '',
              description: data.description || '',
              photoTips: data.photoTips || '',
            } as Post;
          })
          .filter(post => post.location && post.location.latitude);
        
        setAllPosts(postsData);
        // Veri geldiğinde hemen filtrelemeyi tetikle
        filterSavedPosts(postsData);
      });

      return () => unsubscribe();
    }, [])
  );

  // 2. Hafızadaki ID'leri al ve filtrele
  const filterSavedPosts = async (posts: Post[]) => {
    try {
      const savedList = await AsyncStorage.getItem('savedPosts');
      const savedIds = savedList ? JSON.parse(savedList) : [];
      
      // Sadece ID'si hafızada olanları filtrele
      const filtered = posts.filter(post => savedIds.includes(post.id));
      setSavedPosts(filtered);
      setLoading(false);
    } catch (error) {
      console.error("Filtreleme hatası:", error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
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
              latitude: post.location!.latitude,
              longitude: post.location!.longitude,
            }}
            pinColor={selectedPost?.id === post.id ? "red" : "#3b82f6"}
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
            <X size={20} color="#64748b" />
          </TouchableOpacity>

          <View style={styles.cardContent}>
            <Image 
              source={{ uri: selectedPost.imageUrl }} 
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
                  params: { ...selectedPost }
                })}
              >
                <Text style={styles.detailButtonText}>Detaya Git ➜</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { width: '100%', height: '100%' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0f172a' },
  
  // Boş Durum Uyarısı
  emptyWarning: {
    position: 'absolute',
    top: 50,
    alignSelf: 'center',
    backgroundColor: 'white',
    padding: 10,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    elevation: 3,
  },
  emptyText: { color: '#64748b', fontSize: 12, fontFamily: 'Outfit_600SemiBold' },

  // Alt Kart Stilleri (Öncekiyle aynı)
  bottomCard: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 10,
  },
  closeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 10,
    padding: 5,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
    marginRight: 12,
    backgroundColor: '#f1f5f9',
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 16,
    color: '#0f172a',
    marginBottom: 2,
    fontFamily: 'Outfit_700Bold',
  },
  cardCity: {
    fontSize: 13,
    color: '#64748b',
    marginBottom: 2,
    fontFamily: 'Outfit_400Regular',
  },
  cardCategory: {
    fontSize: 12,
    color: '#3b82f6',
    marginBottom: 8,
    fontFamily: 'Outfit_600SemiBold',
  },
  detailButton: {
    backgroundColor: '#3b82f6',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  detailButtonText: {
    color: 'white',
    fontSize: 12,
    fontFamily: 'Outfit_700Bold',
  },
});