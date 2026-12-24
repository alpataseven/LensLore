import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { ArrowRight, Camera, Eye, EyeOff, Lock, Mail } from 'lucide-react-native';
import { useState } from "react";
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
import apiClient from '../apiClient.js';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    // Form kontrolü
    if (!email || !password) return Alert.alert("Hata", "Lütfen tüm alanları doldurun.");
    
    setLoading(true);

    try {
      const response = await apiClient.post('/Auth/login', {
        UsernameOrEmail: email,
        password: password
      });

      const token = response.data.token;
      await AsyncStorage.setItem('authToken', token);
      
      console.log("Giriş Başarılı!");
      
      router.replace('/(tabs)'); 

    } catch (error: any) {
      console.log("Login error:", error);
      
      if (error.response && error.response.data && error.response.data.message) {
        Alert.alert("Giriş Başarısız", error.response.data.message);
      } else {
        Alert.alert("Hata", "Sunucuya ulaşılamadı. Lütfen daha sonra tekrar deneyin.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" />

      {/* 1. Header & Logo */}
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <Camera size={40} color="#F06418" />
        </View>
        <Text testID="login-title" style={styles.title}>Tekrar Hoşgeldin!</Text>
        <Text style={styles.subtitle}>LensLore ile keşfetmeye devam et.</Text>
      </View>

      {/* 2. Form Alanı */}
      <View style={styles.form}>

        {/* Email/Username Input */}
        <View style={styles.inputContainer}>
          <Mail size={20} color="#64748b" style={styles.icon} />
          <TextInput
            testID="login-username-input"
            placeholder="E-posta veya Kullanıcı Adı"
            placeholderTextColor="#94A3B8"
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
          />
        </View>

        {/* Password Input */}
        <View style={styles.inputContainer}>
          <Lock size={20} color="#64748b" style={styles.icon} />
          <TextInput
            testID="login-password-input"
            placeholder="Şifre"
            placeholderTextColor="#94A3B8"
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
          />
          <TouchableOpacity testID="login-password-toggle" onPress={() => setShowPassword(!showPassword)}>
            {showPassword ? <EyeOff size={20} color="#64748b" /> : <Eye size={20} color="#64748b" />}
          </TouchableOpacity>
        </View>

        {/* Giriş Butonu */}
        <TouchableOpacity
          testID="login-submit-button"
          style={styles.loginButton}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <>
              <Text style={styles.loginButtonText}>Giriş Yap</Text>
              <ArrowRight size={20} color="white" style={{ marginLeft: 10 }} />
            </>
          )}
        </TouchableOpacity>

        {/* Kayıt Ol Linki */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Hesabın yok mu? </Text>
          <TouchableOpacity testID="login-register-link" onPress={() => router.push('/register')}>
            <Text style={styles.signupText}>Hemen Kayıt Ol</Text>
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
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoContainer: {
    width: 80,
    height: 80,
    backgroundColor: '#1E140C',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  title: {
    fontSize: 28,
    fontFamily: 'Outfit_700Bold', 
    color: 'white',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'Outfit_400Regular', 
    color: '#94a3b8',
  },
  input: {
    flex: 1,
    color: 'white',
    height: '100%',
    fontSize: 16,
    fontFamily: 'Outfit_400Regular', 
  },
  loginButtonText: {
    color: 'white',
    fontSize: 18,
    fontFamily: 'Outfit_600SemiBold', 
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
  loginButton: {
    backgroundColor: '#F06418',
    height: 60,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 25,
  },
  footerText: {
    color: '#94a3b8',
    fontSize: 14,
    fontFamily: 'Outfit_400Regular',
  },
  signupText: {
    color: '#F06418',
    fontSize: 14,
    fontWeight: 'bold',
    fontFamily: 'Outfit_700Bold',
  },
});