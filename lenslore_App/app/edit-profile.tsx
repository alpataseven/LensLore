import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import {
  AtSign,
  Camera,
  InstagramIcon,
  Link as LinkIcon,
  LogOut,
  MapPin,
  Pencil,
  Twitter,
  X
} from 'lucide-react-native';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import apiClient from '../apiClient';

export default function EditProfileScreen() {
  const router = useRouter();

  // Form State'leri
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [website, setWebsite] = useState('');
  const [location, setLocation] = useState('');
  const [instagram, setInstagram] = useState('');
  const [twitter, setTwitter] = useState('');
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
  const [coverPhoto, setCoverPhoto] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  React.useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await apiClient.get('/users/me');
        const data = response.data;
        setName(data.displayName || '');
        setUsername(data.username || '');
        setBio(data.bio || '');
        setWebsite(data.website || '');
        setLocation(data.location || '');
        setInstagram(data.instagram || '');
        setTwitter(data.twitter || '');
        setProfilePhoto(data.profilePhotoUrl || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=200&auto=format&fit=crop');
        setCoverPhoto(data.coverPhotoUrl || 'https://images.unsplash.com/photo-1558904541-efba8f71297e?q=80&w=800&auto=format&fit=crop');
      } catch (error) {
        console.error("Profil yüklenirken hata oluştu:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchUserData();
  }, []);

  const pickProfilePhoto = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });
    if (!result.canceled) {
      setProfilePhoto(result.assets[0].uri);
    }
  };

  const pickCoverPhoto = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.5,
    });
    if (!result.canceled) {
      setCoverPhoto(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await apiClient.put('/users/me', {
        displayName: name,
        username,
        bio,
        website,
        location,
        instagram,
        twitter,
        profilePhotoUrl: profilePhoto,
        coverPhotoUrl: coverPhoto
      });

      Alert.alert("Başarılı", "Profilin başarıyla güncellendi.", [
        { text: "Tamam", onPress: () => router.back() }
      ]);
    } catch (error: any) {
      console.error("Profil güncellenirken hata:", error);
      const message = error?.response?.data?.message || "Profil güncellenemedi.";
      Alert.alert("Hata", message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1A110A" />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
          <X size={24} color="#94A3B8" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profil Düzenle</Text>
        <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={isSaving}>
          {isSaving ? <ActivityIndicator size="small" color="white" /> : <Text style={styles.saveButtonText}>Kaydet</Text>}
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#F06418" />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

          {/* FOTOĞRAFLAR ALANI */}
          <View style={styles.photoSection}>
            {/* Kapak Fotoğrafı */}
            <View style={styles.coverPhotoContainer}>
              <Image
                source={{ uri: coverPhoto }}
                style={styles.coverPhoto}
              />
              <View style={styles.coverOverlay}>
                <TouchableOpacity style={styles.cameraIconBtn} onPress={pickCoverPhoto}>
                  <Camera size={20} color="white" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Profil Fotoğrafı */}
            <View style={styles.profilePhotoContainer}>
              <Image
                source={{ uri: profilePhoto }}
                style={styles.profilePhoto}
              />
              <TouchableOpacity style={styles.editProfilePicBtn} onPress={pickProfilePhoto}>
                <Pencil size={12} color="white" />
              </TouchableOpacity>
            </View>
          </View>

          {/* BİLGİ FORMLARI */}
          <View style={styles.formSection}>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Adın Soyadın</Text>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.inputElement}
                  value={name}
                  onChangeText={setName}
                  placeholder="Adın Soyadın"
                  placeholderTextColor="#94A3B8"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Kullanıcı Adı</Text>
              <View style={[styles.inputContainer, styles.inputWithIcon]}>
                <AtSign size={16} color="#F06418" style={styles.inputIcon} />
                <TextInput
                  style={styles.inputElement}
                  value={username}
                  onChangeText={setUsername}
                  placeholder="kullaniciadi"
                  placeholderTextColor="#94A3B8"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Biyografi</Text>
              <View style={[styles.inputContainer, styles.textAreaContainer]}>
                <TextInput
                  style={[styles.inputElement, styles.textAreaElement]}
                  value={bio}
                  onChangeText={setBio}
                  multiline={true}
                  textAlignVertical="top"
                  placeholder="Bize kendinden bahset..."
                  placeholderTextColor="#94A3B8"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>İnternet Sitesi</Text>
              <View style={[styles.inputContainer, styles.inputWithIcon]}>
                <LinkIcon size={16} color="#94A3B8" style={styles.inputIcon} />
                <TextInput
                  style={styles.inputElement}
                  value={website}
                  onChangeText={setWebsite}
                  placeholder="www.orneksite.com"
                  placeholderTextColor="#94A3B8"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Konum</Text>
              <View style={[styles.inputContainer, styles.inputWithIcon]}>
                <MapPin size={16} color="#94A3B8" style={styles.inputIcon} />
                <TextInput
                  style={styles.inputElement}
                  value={location}
                  onChangeText={setLocation}
                  placeholder="İstanbul, Türkiye"
                  placeholderTextColor="#94A3B8"
                />
              </View>
            </View>
          </View>

          {/* SOSYAL MEDYA */}
          <View style={styles.socialMediaSection}>
            <Text style={styles.sectionHeaderTitle}>SOSYAL MEDYA</Text>

            {/* INSTAGRAM */}
            <View style={styles.socialGroup}>
              <View style={[styles.inputContainer, styles.socialInputContainer]}>
                <InstagramIcon size={22} color="#94A3B8" style={styles.socialIcon} />
                <View style={styles.socialInputTextWrap}>
                  <Text style={styles.socialLabel}>INSTAGRAM</Text>
                  <TextInput
                    style={styles.socialInputElement}
                    value={instagram}
                    onChangeText={setInstagram}
                    placeholder="@kullanici_adi"
                    placeholderTextColor="#94A3B8"
                  />
                </View>
              </View>
            </View>

            {/* TWITTER (X) */}
            <View style={styles.socialGroup}>
              <View style={[styles.inputContainer, styles.socialInputContainer]}>
                <Twitter size={22} color="#94A3B8" style={styles.socialIcon} />
                <View style={styles.socialInputTextWrap}>
                  <Text style={styles.socialLabel}>X (TWITTER)</Text>
                  <TextInput
                    style={styles.socialInputElement}
                    value={twitter}
                    onChangeText={setTwitter}
                    placeholder="@kullanici_adi"
                    placeholderTextColor="#94A3B8"
                  />
                </View>
              </View>
            </View>
          </View>

          {/* HESAP DONDUR */}
          <TouchableOpacity style={styles.freezeButton}>
            <LogOut size={16} color="#ef4444" style={styles.freezeIcon} />
            <Text style={styles.freezeText}>Hesabı Dondur</Text>
          </TouchableOpacity>

        </ScrollView>
      )}
    </View>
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
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 15,
    backgroundColor: '#0D0906',
    borderBottomWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  closeButton: {
    padding: 5,
  },
  headerTitle: {
    flex: 1,
    color: 'white',
    fontSize: 16,
    fontFamily: 'Outfit_700Bold',
    marginLeft: 15,
  },
  saveButton: {
    backgroundColor: '#F06418',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 12,
    fontFamily: 'Outfit_700Bold',
  },
  scrollContent: {
    paddingBottom: 50,
  },
  photoSection: {
    position: 'relative',
    marginBottom: 60, // kapak fotoğrafı profil fotoğrafı çakışması için boşluk
  },
  coverPhotoContainer: {
    width: '100%',
    height: 180,
    position: 'relative',
  },
  coverPhoto: {
    width: '100%',
    height: '100%',
    opacity: 0.8,
  },
  coverOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraIconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profilePhotoContainer: {
    position: 'absolute',
    bottom: -45,
    left: 20,
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    borderColor: '#0D0906',
    backgroundColor: '#2A1B14'
  },
  profilePhoto: {
    width: '100%',
    height: '100%',
    borderRadius: 50,
  },
  editProfilePicBtn: {
    position: 'absolute',
    bottom: 5,
    right: -5,
    backgroundColor: '#F06418',
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#0D0906',
  },
  formSection: {
    paddingHorizontal: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    color: '#94A3B8',
    fontSize: 12,
    fontFamily: 'Outfit_700Bold',
    marginBottom: 8,
    marginLeft: 4,
  },
  inputContainer: {
    backgroundColor: '#2A1B14',
    borderRadius: 12,
    height: 55,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
  },
  inputWithIcon: {
    paddingHorizontal: 15,
  },
  inputIcon: {
    marginRight: 10,
  },
  inputElement: {
    flex: 1,
    color: 'white',
    fontSize: 14,
    fontFamily: 'Outfit_600SemiBold',
    height: '100%',
  },
  textAreaContainer: {
    height: 100,
    alignItems: 'flex-start',
    paddingVertical: 15,
  },
  textAreaElement: {
    lineHeight: 22,
  },
  socialMediaSection: {
    paddingHorizontal: 20,
    marginTop: 10,
    marginBottom: 40,
  },
  sectionHeaderTitle: {
    color: '#F06418',
    fontSize: 12,
    fontFamily: 'Outfit_800ExtraBold',
    letterSpacing: 1.5,
    marginBottom: 15,
    marginLeft: 4,
  },
  socialGroup: {
    marginBottom: 15,
  },
  socialInputContainer: {
    height: 65,
  },
  socialIcon: {
    marginRight: 15,
  },
  socialInputTextWrap: {
    flex: 1,
    justifyContent: 'center',
  },
  socialLabel: {
    color: '#94A3B8',
    fontSize: 10,
    fontFamily: 'Outfit_400Regular',
    marginBottom: 2,
  },
  socialInputElement: {
    color: 'white',
    fontSize: 14,
    fontFamily: 'Outfit_600SemiBold',
    padding: 0,
    margin: 0,
    height: 20,
  },
  freezeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
  },
  freezeIcon: {
    marginRight: 8,
  },
  freezeText: {
    color: '#ef4444',
    fontSize: 14,
    fontFamily: 'Outfit_700Bold',
  }
});
