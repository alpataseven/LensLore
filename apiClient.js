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

// [Authorize] uç noktaları için giriş sonrası AsyncStorage'a yazılan JWT'yi her isteğe otomatik ekler
apiClient.interceptors.request.use(async (config) => {
    const token = await AsyncStorage.getItem('authToken');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default apiClient;