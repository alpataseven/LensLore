import apiClient from '@/apiClient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronLeft, Save } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const CATEGORIES = ["Tarihi", "Doğa", "Sokak", "Mekan", "Mimari", "Portre"];

export default function EditPostScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  const postId = Number(params.id);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [photoTips, setPhotoTips] = useState('');

  const [loadingPost, setLoadingPost] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await apiClient.get(`/posts/${postId}`);
        setTitle(response.data.title || '');
        setCategory(response.data.category || CATEGORIES[0]);
        setDescription(response.data.description || '');
        setPhotoTips(response.data.photographerTip || '');
      } catch (error) {
        console.error("Gönderi yüklenirken hata:", error);
        Alert.alert("Hata", "Gönderi bilgileri alınamadı.");
      } finally {
        setLoadingPost(false);
      }
    };
    if (postId && !Number.isNaN(postId)) fetchPost();
    else setLoadingPost(false);
  }, [postId]);

  const handleUpdate = async () => {
    if (!title.trim() || !description.trim()) {
      return Alert.alert("Hata", "Lütfen başlık ve açıklama alanlarını doldurun.");
    }

    setLoading(true);
    try {
      await apiClient.put(`/posts/${postId}`, {
        title,
        category,
        description,
        photographerTip: photoTips,
      });

      Alert.alert("Başarılı", "Gönderiniz güncellendi.");
      router.replace('/(tabs)/profile');
    } catch (error) {
      console.error("Güncelleme hatası: ", error);
      Alert.alert("Hata", "Gönderi güncellenirken bir sorun oluştu.");
    } finally {
      setLoading(false);
    }
  };

  if (loadingPost) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#F06418" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" backgroundColor="#1A110A" />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <ChevronLeft color="white" size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Gönderiyi Düzenle</Text>
        <TouchableOpacity 
          style={styles.saveBtn} 
          onPress={handleUpdate}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" size="small" />
          ) : (
            <Text style={styles.saveBtnText}>Kaydet</Text>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.formContainer} showsVerticalScrollIndicator={false}>
        
        {/* BAŞLIK */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Başlık</Text>
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholder="Gönderi başlığı..."
            placeholderTextColor="#94A3B8"
          />
        </View>

        {/* KATEGORİ */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Kategori</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity 
                key={cat} 
                style={[styles.catChip, category === cat && styles.catChipActive]} 
                onPress={() => setCategory(cat)}
              >
                <Text style={[styles.catText, category === cat && styles.catTextActive]}>{cat}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* AÇIKLAMA */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Açıklama</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={description}
            onChangeText={setDescription}
            placeholder="Mekan hakkında bilgi verin..."
            placeholderTextColor="#94A3B8"
            multiline
            textAlignVertical="top"
          />
        </View>

        {/* FOTOĞRAFÇI İPUCU */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Fotoğrafçı İpucu (İsteğe Bağlı)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={photoTips}
            onChangeText={setPhotoTips}
            placeholder="En iyi açı, ışık saatleri vb."
            placeholderTextColor="#94A3B8"
            multiline
            textAlignVertical="top"
          />
        </View>
        
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0906',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: '#1E140C',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)'
  },
  backBtn: {
    padding: 8,
    borderRadius: 12,
    backgroundColor: '#2A1B14'
  },
  headerTitle: {
    color: 'white',
    fontSize: 18,
    fontFamily: 'Outfit_700Bold'
  },
  saveBtn: {
    backgroundColor: '#F06418',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center'
  },
  saveBtnText: {
    color: 'white',
    fontFamily: 'Outfit_700Bold',
    fontSize: 14
  },
  formContainer: {
    padding: 20,
    paddingBottom: 100
  },
  inputGroup: {
    marginBottom: 25
  },
  label: {
    color: '#cbd5e1',
    fontFamily: 'Outfit_600SemiBold',
    fontSize: 14,
    marginBottom: 8,
    marginLeft: 4
  },
  input: {
    backgroundColor: '#2A1B14',
    borderColor: '#2A1B14',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 15,
    height: 55,
    color: 'white',
    fontFamily: 'Outfit_400Regular',
    fontSize: 15
  },
  textArea: {
    height: 120,
    paddingVertical: 15
  },
  catScroll: {
    flexDirection: 'row',
  },
  catChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#2A1B14',
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#2A1B14'
  },
  catChipActive: {
    backgroundColor: '#F06418',
    borderColor: '#F06418'
  },
  catText: {
    color: '#94a3b8',
    fontFamily: 'Outfit_400Regular'
  },
  catTextActive: {
    color: 'white',
    fontFamily: 'Outfit_700Bold'
  }
});
