import { useRouter } from 'expo-router';
import { ArrowRight, ChevronLeft, Lock, Mail, User } from 'lucide-react-native';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import apiClient from '../apiClient'; // .js uzantısını TSX standardına uygun olarak kaldırdık

export default function RegisterScreen() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name || !email || !password) {
      return Alert.alert("Eksik Bilgi", "Lütfen tüm alanları doldurun.");
    }

    setLoading(true);
    try {
      const response = await apiClient.post('/Auth/register', {
        username: name,
        email: email,
        password: password
      });

      // API'den gelen başarılı mesajını göster ve Login ekranına geri dön
      Alert.alert("Başarılı!", response.data.message || "Kayıt işlemi başarıyla tamamlandı.");
      router.back(); 

    } catch (error: any) {
      console.log("Kayıt Hatası:", error);
      if (error.response && error.response.data && error.response.data.message) {
        Alert.alert("Hata", error.response.data.message);
      } else {
        Alert.alert("Hata", "Sunucuya ulaşılamadı. Lütfen daha sonra tekrar deneyin.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" />

      {/* Geri Dön Butonu */}
      <TouchableOpacity testID="register-back-button" style={styles.backButton} onPress={() => router.back()}>
        <ChevronLeft size={32} color="white" />
      </TouchableOpacity>

      {/* 1. Header */}
      <View style={styles.header}>
        <Text testID="register-title" style={styles.title}>Aramıza Katıl </Text>
        <Text testID="register-subtitle" style={styles.subtitle}>Saniyeler içinde hesabını oluştur.</Text>
      </View>

      {/* 2. Form Alanı */}
      <View style={styles.form}>

        {/* Kullanıcı Adı */}
        <View style={styles.inputContainer}>
          <User size={20} color="#64748b" style={styles.icon} />
          <TextInput
            testID="register-username-input"
            placeholder="Kullanıcı Adı"
            placeholderTextColor="#94A3B8"
            style={styles.input}
            value={name}
            onChangeText={setName}
            autoCapitalize="none"
          />
        </View>

        {/* Email */}
        <View style={styles.inputContainer}>
          <Mail size={20} color="#94a3b8" style={styles.icon} />
          <TextInput
            testID="register-email-input"
            placeholder="E-posta Adresi"
            placeholderTextColor="#94A3B8"
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
        </View>

        {/* Şifre */}
        <View style={styles.inputContainer}>
          <Lock size={20} color="#94a3b8" style={styles.icon} />
          <TextInput
            testID="register-password-input"
            placeholder="Şifre"
            placeholderTextColor="#94A3B8"
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
        </View>

        {/* Kayıt Ol Butonu */}
        <TouchableOpacity
          testID="register-submit-button"
          style={styles.registerButton}
          onPress={handleRegister}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <>
              <Text style={styles.buttonText}>Hesap Oluştur</Text>
              <ArrowRight size={20} color="white" style={{ marginLeft: 10 }} />
            </>
          )}
        </TouchableOpacity>

        {/* Zaten Üye misin? */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Zaten hesabın var mı? </Text>
          <TouchableOpacity testID="register-login-link" onPress={() => router.back()}>
            <Text style={styles.loginText}>Giriş Yap</Text>
          </TouchableOpacity>
        </View>

      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0906',
    justifyContent: 'center',
    padding: 24,
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    zIndex: 10,
  },
  header: {
    marginBottom: 40,
  },
  title: {
    fontSize: 32,
    color: 'white',
    marginBottom: 10,
    fontFamily: 'Outfit_700Bold',
  },
  subtitle: {
    fontSize: 16,
    color: '#94a3b8',
    fontFamily: 'Outfit_400Regular',
  },
  form: {
    width: '100%',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2A1B14',
    borderRadius: 12,
    paddingHorizontal: 15,
    height: 60,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  icon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    color: 'white',
    height: '100%',
    fontSize: 16,
    fontFamily: 'Outfit_400Regular',
  },
  registerButton: {
    backgroundColor: '#F06418',
    height: 60,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontFamily: 'Outfit_700Bold',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 30,
  },
  footerText: {
    color: '#94a3b8',
    fontSize: 15,
    fontFamily: 'Outfit_400Regular',
  },
  loginText: {
    color: '#F06418',
    fontSize: 14,
    fontWeight: 'bold',
    fontFamily: 'Outfit_700Bold',
  },
});