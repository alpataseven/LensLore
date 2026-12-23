import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL;

if (!BASE_URL) {
    throw new Error(
        'EXPO_PUBLIC_API_URL tanımlı değil. Proje kökünde .env dosyası oluşturup ' +
        '(.env.example dosyasına bakın) bilgisayarınızın güncel LAN IP adresini girin, ' +
        'ardından Metro sunucusunu yeniden başlatın.'
    );
}

const apiClient = axios.create({
    baseURL: BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
})

// API sunucu kökü (örn. http://192.168.1.58:5000), /uploads gibi statik dosyaları
// tam URL'e çevirmek için EXPO_PUBLIC_API_URL'in sonundaki /api/v1 kısmı atılır
const API_ORIGIN = BASE_URL.replace(/\/api\/v1\/?$/, '');

// Sunucunun döndürdüğü göreli görsel yollarını (örn. "/uploads/x.png") <Image>
// bileşeninin yükleyebileceği tam bir URL'e çevirir; zaten tam URL ise (Unsplash vb.) olduğu gibi bırakır
export const getImageUrl = (path) => {
    if (!path) return undefined;
    if (/^https?:\/\//i.test(path)) return path;
    return `${API_ORIGIN}${path}`;
};

// [Authorize] uç noktaları için giriş sonrası AsyncStorage'a yazılan JWT'yi her isteğe otomatik ekler
apiClient.interceptors.request.use(async (config) => {
    const token = await AsyncStorage.getItem('authToken');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default apiClient;