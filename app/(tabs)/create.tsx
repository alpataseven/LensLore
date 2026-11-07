import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { Aperture, Camera, Check, Focus, MapPin, Search, Stars, Sun, Timer, X } from 'lucide-react-native';
import React, { useEffect, useMemo, useState, useRef } from 'react';
import {
  ActivityIndicator, Alert, Animated,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text, TextInput, TouchableOpacity,
  View
} from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import MapView, { Region } from 'react-native-maps'; // Region tipi eklendi
import Cities from '../json/cities.json';
import Countries from '../json/countries.json';
import apiClient from '../../apiClient';
import { getCurrentUserId } from '../../utils/auth';

const CATEGORIES: string[] = ["Tarihi", "Doğa", "Sokak", "Mekan", "Mimari", "Portre"];

const DARK_MAP_STYLE = [
  // ... (Karanlık harita stili dizisi aynı kalıyor)
  { "elementType": "geometry", "stylers": [{ "color": "#242f3e" }] },
  { "elementType": "labels.text.stroke", "stylers": [{ "color": "#242f3e" }] },
  { "elementType": "labels.text.fill", "stylers": [{ "color": "#746855" }] },
  { "featureType": "administrative.locality", "elementType": "labels.text.fill", "stylers": [{ "color": "#d59563" }] },
  { "featureType": "poi", "elementType": "labels.text.fill", "stylers": [{ "color": "#d59563" }] },
  { "featureType": "poi.park", "elementType": "geometry", "stylers": [{ "color": "#263c3f" }] },
  { "featureType": "poi.park", "elementType": "labels.text.fill", "stylers": [{ "color": "#6b9a76" }] },
  { "featureType": "road", "elementType": "geometry", "stylers": [{ "color": "#38414e" }] },
  { "featureType": "road", "elementType": "geometry.stroke", "stylers": [{ "color": "#212a37" }] },
  { "featureType": "road", "elementType": "labels.text.fill", "stylers": [{ "color": "#9ca5b3" }] },
  { "featureType": "water", "elementType": "geometry", "stylers": [{ "color": "#17263c" }] },
];

// TS Arayüzleri (Interfaces)
interface DropdownItem {
  label: string;
  value: string | number;
}

interface Coordinate {
  lat: number;
  lng: number;
}

interface Badge {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export default function CreatePostScreen() {
  const router = useRouter();

  // Form State (TypeScript Tip Tanımlamaları Eklendi)
  const [image, setImage] = useState<string | null>(null);
  const [title, setTitle] = useState<string>('');
  const [selectedCountryId, setSelectedCountryId] = useState<string | number | null>(null);
  const [selectedCityIds, setSelectedCityIds] = useState<(string | number)[]>([]);
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [description, setDescription] = useState<string>('');
  const [photoTips, setPhotoTips] = useState<string>('');

  // 📸 Dinamik Cihaz State'leri
  const [deviceType, setDeviceType] = useState<string>('Telefon');
  const [cameraModel, setCameraModel] = useState<string>('');
  const [lens, setLens] = useState<string>('');
  const [aperture, setAperture] = useState<string>('');
  const [shutterSpeed, setShutterSpeed] = useState<string>('');
  const [iso, setIso] = useState<string>('');

  // Location State
  const [locationName, setLocationName] = useState<string>('');
  const [selectedCoords, setSelectedCoords] = useState<Coordinate | null>(null);
  const [modalVisible, setModalVisible] = useState<boolean>(false);

  // 🏆 Gamification
  const [earnedBadgeThisSession, setEarnedBadgeThisSession] = useState<Badge | null>(null);
  const badgeScale = useRef(new Animated.Value(0)).current;
  const badgeOpacity = useRef(new Animated.Value(0)).current;

  const [mapRegion, setMapRegion] = useState<Region>({
    latitude: 41.0082,
    longitude: 28.9784,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  });

  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        let location = await Location.getCurrentPositionAsync({});
        setMapRegion({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        });
      }
    })();
  }, []);

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.3,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setImage(result.assets[0].uri);
    }
  };

  const countriesDropdownData: DropdownItem[] = useMemo(() => {
    return Countries.map(country => ({ label: country.name, value: country.id }));
  }, []);

  const filteredCities = useMemo(() => {
    if (!selectedCountryId) return [];
    return Cities.filter(city => city.country_id === selectedCountryId);
  }, [selectedCountryId]);

  const citiesDropdownData: DropdownItem[] = useMemo(() => {
    return filteredCities.map(city => ({ label: city.name, value: city.id }));
  }, [filteredCities]);

  const handleCountryChange = (item: DropdownItem) => {
    setSelectedCountryId(item.value);
    setSelectedCityIds([]);
  };

  const handleShare = async (isDraft: boolean = false) => {
    if (!title || !selectedCountryId || selectedCityIds.length === 0 || !description) {
      return Alert.alert("Eksik Bilgi", "Lütfen başlık, ülke, şehir ve açıklama alanlarını doldurun.");
    }

    if (!isDraft && !image) {
      return Alert.alert("Eksik Fotoğraf", "Gönderiyi yayınlamak için lütfen bir fotoğraf seçin.");
    }

    setLoading(true);
    try {
      const currentUserId = (await getCurrentUserId()) || "Anonim";

      const selectedCityObj = filteredCities.find(c => c.id === selectedCityIds[0]);
      const cityName = selectedCityObj ? selectedCityObj.name : "Bilinmiyor";

      const formData = new FormData();
      formData.append('UserId', currentUserId);
      formData.append('Title', title);
      formData.append('City', cityName);
      formData.append('Category', category);
      formData.append('Location', locationName || cityName);
      formData.append('Description', description);

      if (photoTips) formData.append('PhotographerTip', photoTips);
      if (selectedCoords) {
        formData.append('Latidude', selectedCoords.lat.toString());
        formData.append('Longitude', selectedCoords.lng.toString());
      }

      formData.append('DeviceType', deviceType);
      formData.append('DeviceModel', cameraModel);

      if (deviceType === 'Kamera') {
        if (lens) formData.append('Lens', lens);
        if (aperture) formData.append('Aperture', aperture);
        if (shutterSpeed) formData.append('ShutterSpeed', shutterSpeed);
        if (iso) formData.append('Iso', iso);
      }

      formData.append('IsDraft', isDraft.toString());

      if (image) {
        const filename = image.split('/').pop() || 'photo.jpg';
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : `image/jpeg`;

        // TypeScript'te RN FormData'ya obje eklerken tip uyarısını aşmak için (as any) kullanılır
        formData.append('ImageFile', {
          uri: image,
          name: filename,
          type: type,
        } as any);
      }

      const response = await apiClient.post('/Posts/create', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // NOT: Rozet (badge) sistemi Firestore'a bağlıydı; profil artık LensLore.API'den okunduğu için
      // Firestore'a rozet yazmak anlamsız hale geldi. Rozet sistemi backend'e taşınana kadar devre dışı.
      Alert.alert("Başarılı", response.data.message || "İşlem tamamlandı!");
      router.push('/(tabs)/profile');

      // Temizle
      setTitle('');
      setSelectedCountryId(null);
      setSelectedCityIds([]);
      setLocationName('');
      setDescription('');
      setPhotoTips('');
      setImage(null);
      setSelectedCoords(null);
      setCameraModel('');
      setLens('');
      setAperture('');
      setShutterSpeed('');
      setIso('');

    } catch (error: any) {
      console.log("Paylaşım hatası:", error);
      Alert.alert("Hata", "Gönderi paylaşılamadı. Sunucu bağlantısını kontrol edin.");
    } finally {
      setLoading(false);
    }
  };

  const onRegionChangeComplete = (region: Region) => {
    setMapRegion(region);
    setSelectedCoords({ lat: region.latitude, lng: region.longitude });
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <X size={24} color="white" />
          <Text style={styles.headerTitle}>Gönderi Oluştur</Text>
          <TouchableOpacity
            style={styles.shareButton}
            onPress={() => handleShare(false)}
            disabled={loading}
          >
            {loading ? <ActivityIndicator color="white" /> : <Text style={styles.shareBtnText}>Paylaş</Text>}
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
          {image ? (
            <Image source={{ uri: image }} style={styles.previewImage} />
          ) : (
            <View style={styles.placeholder}>
              <View style={styles.photoIcon}>
                <Camera size={40} color="#ed5a16" />
              </View>
              <Text style={styles.placeholderText}>Fotoğraf Ekle</Text>
              <Text style={styles.placeholderSubText}>Fotoğraf Yüklemek İçin Dokunun</Text>
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.form}>
          <Text style={styles.label}>Başlık</Text>
          <TextInput
            placeholder="Mekana bir isim verin..."
            placeholderTextColor="#94A3B8"
            style={[styles.input, { height: 55, textAlignVertical: 'center' }]}
            value={title}
            onChangeText={setTitle}
          />

          <Text style={styles.label}>Ülke</Text>
          <Dropdown
            style={styles.dropdown}
            placeholderStyle={styles.dropdownPlaceholder}
            selectedTextStyle={styles.dropdownSelectedText}
            itemTextStyle={styles.dropdownItemText}
            itemContainerStyle={styles.dropdownItemContainer}
            containerStyle={styles.dropdownContainer}
            inputSearchStyle={styles.dropdownInputSearch}
            activeColor="#492213"
            data={countriesDropdownData}
            search
            maxHeight={300}
            labelField="label"
            valueField="value"
            placeholder="Bir ülke seçin..."
            searchPlaceholder="Ülke ara..."
            value={selectedCountryId}
            onChange={(item: DropdownItem) => handleCountryChange(item)}
          />

          {selectedCountryId && (
            <>
              <Text style={styles.label}>Ziyaret Edilen Şehir</Text>
              <Dropdown
                style={styles.dropdown}
                placeholderStyle={styles.dropdownPlaceholder}
                selectedTextStyle={styles.dropdownSelectedText}
                itemTextStyle={styles.dropdownItemText}
                itemContainerStyle={styles.dropdownItemContainer}
                containerStyle={styles.dropdownContainer}
                inputSearchStyle={styles.dropdownInputSearch}
                activeColor="#492213"
                data={citiesDropdownData}
                search
                maxHeight={300}
                labelField="label"
                valueField="value"
                placeholder="Bir şehir seçin..."
                searchPlaceholder="Şehir ara..."
                value={selectedCityIds[0]}
                onChange={(item: DropdownItem) => {
                  setSelectedCityIds([item.value]);
                }}
              />
            </>
          )}

          <Text style={styles.label}>Harita Konumu (Opsiyonel)</Text>
          <TouchableOpacity
            style={styles.locationButton}
            onPress={() => setModalVisible(true)}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <MapPin size={20} color={locationName ? "#3b82f6" : "#909091"} />
              <Text style={[
                styles.locationButtonText,
                locationName ? { color: 'white' } : { color: '#909091' }
              ]}>
                {locationName || "Haritadan İşaretle"}
              </Text>
            </View>
            {locationName ? <Check size={20} color="#3b82f6" /> : <Search size={20} color="#909091" />}
          </TouchableOpacity>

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

          <Text style={styles.label}>Mekan Hakkında</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Bu harika mekanı biraz anlatın..."
            placeholderTextColor="#909091"
            multiline
            value={description}
            onChangeText={setDescription}
          />

          <View style={styles.photoTipsContainer}>
            <View style={styles.labelContainer}>
              <Stars size={20} color="#f06418" style={{ marginRight: 4, marginBottom: 8 }} />
              <View style={styles.label}><Text style={{ color: '#f06418', fontFamily: 'Outfit_700Bold' }}>Fotoğrafçı İpucu</Text></View>
            </View>
            <TextInput
              style={styles.input}
              placeholder="En iyi ışık saatleri, ekipman önerisi..."
              placeholderTextColor="#909091"
              value={photoTips}
              onChangeText={setPhotoTips}
            />
          </View>

          {/* DİNAMİK TEKNİK BİLGİLER BÖLÜMÜ */}
          <View style={styles.techInfoContainer}>
            <Text style={styles.techInfoTitle}>Teknik Bilgiler</Text>
            <View>
              <Text style={styles.label}>Cihaz Tipi</Text>
              <Dropdown
                style={styles.dropdown}
                placeholderStyle={styles.dropdownPlaceholder}
                selectedTextStyle={styles.dropdownSelectedText}
                itemTextStyle={styles.dropdownItemText}
                itemContainerStyle={styles.dropdownItemContainer}
                containerStyle={styles.dropdownContainer}
                activeColor="#492213"
                data={[
                  { label: 'Telefon', value: 'Telefon' },
                  { label: 'Kamera', value: 'Kamera' }
                ]}
                maxHeight={200}
                labelField="label"
                valueField="value"
                placeholder="Cihaz seçin..."
                value={deviceType}
                onChange={(item: DropdownItem) => {
                  setDeviceType(item.value.toString());
                }}
              />
            </View>

            <View style={styles.techInfoRow}>
              <View style={styles.techInputWrapper}>
                <Camera size={20} color="#909091" />
                <TextInput
                  placeholder={deviceType === 'Telefon' ? 'Cihaz Modeli (Örn: iPhone 15)' : 'Kamera Gövdesi'}
                  placeholderTextColor="#909091"
                  style={styles.techInfoInput}
                  value={cameraModel}
                  onChangeText={setCameraModel}
                />
              </View>

              {deviceType === 'Kamera' && (
                <View style={styles.techInputWrapper}>
                  <Focus size={20} color="#909091" />
                  <TextInput
                    placeholder='Lens'
                    placeholderTextColor="#909091"
                    style={styles.techInfoInput}
                    value={lens}
                    onChangeText={setLens}
                  />
                </View>
              )}
            </View>

            {deviceType === 'Kamera' && (
              <>
                <View style={styles.techInfoRow}>
                  <View style={styles.techInputWrapper}>
                    <Aperture size={20} color="#909091" />
                    <TextInput
                      placeholder='f/ Diyafram'
                      placeholderTextColor="#909091"
                      style={styles.techInfoInput}
                      value={aperture}
                      onChangeText={setAperture}
                    />
                  </View>
                  <View style={styles.techInputWrapper}>
                    <Timer size={20} color="#909091" />
                    <TextInput
                      placeholder='Perde Hızı'
                      placeholderTextColor="#909091"
                      style={styles.techInfoInput}
                      value={shutterSpeed}
                      onChangeText={setShutterSpeed}
                    />
                  </View>
                </View>
                <View style={{ flexDirection: 'row', gap: 10, width: '48%' }}>
                  <View style={styles.techInputWrapper}>
                    <Sun size={20} color="#909091" />
                    <TextInput
                      placeholder='ISO'
                      placeholderTextColor="#909091"
                      style={styles.techInfoInput}
                      value={iso}
                      onChangeText={setIso}
                    />
                  </View>
                </View>
              </>
            )}
          </View>

          <TouchableOpacity
            style={styles.saveDraftButton}
            onPress={() => handleShare(true)}
            disabled={loading}
          >
            {loading ? <ActivityIndicator color="white" /> : <Text style={styles.saveDraftBtnText}>Taslağı Kaydet</Text>}
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Harita ve Rozet Modalları Aynı */}
    </KeyboardAvoidingView>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A110A', paddingTop: Platform.OS === 'ios' ? 50 : 30 },
  header: { padding: 20, paddingTop: 60, alignItems: 'center', justifyContent: 'space-between', flexDirection: 'row', borderBottomWidth: 1, borderColor: '#2A1B14', marginBottom: 20 },
  headerTitle: { fontSize: 18, color: 'white', fontFamily: 'Outfit_700Bold' },

  imagePicker: {
    width: '90%', height: 250, alignSelf: 'center',
    backgroundColor: '#2A1B14', borderRadius: 20,
    borderWidth: 2, borderColor: '#672e11', borderStyle: 'dashed',
    justifyContent: 'center', alignItems: 'center', overflow: 'hidden', marginBottom: 20
  },
  photoIcon: { backgroundColor: '#492213', height: 70, width: 70, borderRadius: 100, bottom: 0, right: 0, alignItems: 'center', justifyContent: 'center' },
  previewImage: { width: '100%', height: '100%' },
  placeholder: { alignItems: 'center' },
  placeholderText: { color: '#fff', marginTop: 10, fontFamily: 'Outfit_700Bold' },
  placeholderSubText: { color: '#909091', fontSize: 12, marginTop: 4, fontFamily: 'Outfit_400Regular' },

  form: { paddingHorizontal: 20 },
  scrollContent: { paddingBottom: 40 },
  photoTipsContainer: { marginBottom: 20, borderWidth: 1, borderColor: '#672e11', borderRadius: 12, padding: 15 },
  labelContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  label: { color: '#fff', marginBottom: 8, marginLeft: 4, fontFamily: 'Outfit_600SemiBold' },
  input: {
    backgroundColor: '#2A1B14', borderRadius: 12,
    padding: 15, color: 'white', marginBottom: 20, borderWidth: 1, borderColor: '#2A1B14', height: 100,
    fontFamily: 'Outfit_400Regular', textAlignVertical: 'top'
  },

  // --- DROPDOWN STİLLERİ ---
  dropdown: {
    backgroundColor: '#2A1B14', borderRadius: 12,
    padding: 15, marginBottom: 20, borderWidth: 1, borderColor: '#2A1B14',
    minHeight: 55,
  },
  dropdownPlaceholder: { color: '#94A3B8', fontFamily: 'Outfit_400Regular', fontSize: 14 },
  dropdownSelectedText: { color: 'white', fontFamily: 'Outfit_400Regular', fontSize: 14 },
  dropdownItemText: { color: 'white', fontFamily: 'Outfit_400Regular' },
  dropdownItemContainer: { backgroundColor: '#2A1B14', borderBottomWidth: 1, borderBottomColor: '#2A1B14' },
  dropdownContainer: { backgroundColor: '#2A1B14', borderColor: '#2A1B14', borderWidth: 1, borderRadius: 12 },
  dropdownInputSearch: { color: 'white', backgroundColor: '#1A110A', borderRadius: 8, borderColor: '#2A1B14' },
  // ---------------------------------------------

  locationButton: {
    backgroundColor: '#2A1B14', borderRadius: 12, height: 55,
    paddingHorizontal: 15, marginBottom: 20, borderWidth: 1, borderColor: '#2A1B14',
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'
  },
  locationButtonText: { fontSize: 16, marginLeft: 10, fontFamily: 'Outfit_400Regular' },

  textArea: { height: 100, textAlignVertical: 'top' },

  catScroll: { marginBottom: 20, flexDirection: 'row' },
  catChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#2A1B14', marginRight: 10, borderWidth: 1, borderColor: '#2A1B14' },
  catChipActive: { backgroundColor: '#F06418', borderColor: '#F06418' },
  catText: { color: '#909091', fontFamily: 'Outfit_400Regular' },
  catTextActive: { color: 'white', fontFamily: 'Outfit_700Bold' },

  shareButton: {
    backgroundColor: '#F06418', height: 40, width: 80, borderRadius: 30,
    alignItems: 'center', justifyContent: 'center', marginTop: 5,
    shadowColor: "#b4440d", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10
  },
  shareBtnText: { color: 'white', fontSize: 15, fontFamily: 'Outfit_700Bold' },

  modalContainer: { flex: 1, backgroundColor: '#1A110A' },
  modalHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingTop: 50, paddingHorizontal: 20, paddingBottom: 20, backgroundColor: '#1A110A'
  },
  modalTitle: { color: 'white', fontSize: 18, fontFamily: 'Outfit_700Bold' },
  closeButton: { padding: 5 },
  confirmButton: { backgroundColor: '#3b82f6', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20 },
  confirmText: { color: 'white', fontWeight: 'bold', fontFamily: 'Outfit_600SemiBold' },

  searchContainer: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#2A1B14', margin: 20, paddingHorizontal: 15, borderRadius: 12, height: 50,
    borderWidth: 1, borderColor: '#334155'
  },
  searchInput: { flex: 1, color: 'white', height: '100%', fontFamily: 'Outfit_400Regular', fontSize: 16 },

  mapContainer: { flex: 1, position: 'relative' },
  map: { width: '100%', height: '100%' },
  centerMarkerContainer: {
    position: 'absolute', top: '50%', left: '50%',
    marginTop: -40, marginLeft: -20,
    alignItems: 'center', justifyContent: 'center', pointerEvents: 'none'
  },
  mapOverlay: {
    position: 'absolute', bottom: 30, alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20
  },
  mapOverlayText: {
    color: 'white', fontSize: 12, fontFamily: 'Outfit_400Regular'
  },
  techInfoContainer: {
    marginBottom: 20,
  },
  techInfoTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 20,
    fontFamily: 'Outfit_700Bold'
  },
  techInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    gap: 10
  },
  techInputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2A1B14',
    borderRadius: 12,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#2A1B14',
    height: 55,
  },
  techInfoInput: {
    flex: 1,
    color: '#fff',
    height: '100%',
    fontFamily: 'Outfit_400Regular',
    marginLeft: 6,
    fontSize: 13
  },
  techInfoLabel: {
    color: '#909091',
    fontSize: 14,
    width: 120,
    fontFamily: 'Outfit_400Regular'
  },
  techInfoValue: {
    color: 'white',
    fontSize: 14,
    flex: 1,
    fontFamily: 'Outfit_400Regular'
  },
  saveDraftButton: {
    backgroundColor: '#ec5b13',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    width: '100%',
    height: 56,
    justifyContent: 'center',
    alignItems: 'center'
  },
  saveDraftBtnText: {
    color: 'white',
    fontFamily: 'Outfit_600SemiBold',
    textAlign: 'center'
  },

  badgeOverlayContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    zIndex: 999
  },
  badgeModalBox: {
    width: '100%',
    backgroundColor: '#1E140C',
    borderRadius: 24,
    padding: 30,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#3a291f',
    shadowColor: "#F06418",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 20,
  },
  badgeCelebrateText: {
    color: 'white',
    fontSize: 28,
    fontFamily: 'Outfit_700Bold',
    marginBottom: 5,
  },
  badgeCelebrateSub: {
    color: '#94A3B8',
    fontSize: 14,
    fontFamily: 'Outfit_400Regular',
    marginBottom: 30,
  },
  badgeCircleHuge: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 25,
  },
  badgeNameText: {
    color: 'white',
    fontSize: 22,
    fontFamily: 'Outfit_700Bold',
    letterSpacing: 1,
    marginBottom: 30,
  },
  badgeContinueBtn: {
    backgroundColor: '#F06418',
    width: '100%',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  badgeContinueText: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Outfit_700Bold',
}
});