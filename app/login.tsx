import { auth } from "@/firebaseConfig";
import { useRouter } from 'expo-router';
import { signInWithEmailAndPassword } from "firebase/auth";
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

export default function LoginScreen() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if(!email || !password) return Alert.alert("Error", "Please enter both email and password.");
        setLoading(true);

        try {
            await signInWithEmailAndPassword(auth, email, password);
            router.replace("/(tabs)");
        } catch (error: any) {
            console.log("Login error:", error);
            let message = "An unexpected error occurred. Please try again.";
            if (error.code === 'auth/invalid-email') {
                message = "The email address is badly formatted.";
            } else if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
                message = "Invalid email or password.";
            }
            Alert.alert("Error", message);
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
            <Camera size={40} color="#3b82f6" />
        </View>
        <Text style={styles.title}>Tekrar Hoşgeldin!</Text>
        <Text style={styles.subtitle}>LensLore ile keşfetmeye devam et.</Text>
      </View>

      {/* 2. Form Alanı */}
      <View style={styles.form}>
        
        {/* Email Input */}
        <View style={styles.inputContainer}>
          <Mail size={20} color="#64748b" style={styles.icon} />
          <TextInput 
            placeholder="E-posta Adresi" 
            placeholderTextColor="#64748b" 
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
        </View>

        {/* Password Input */}
        <View style={styles.inputContainer}>
          <Lock size={20} color="#64748b" style={styles.icon} />
          <TextInput 
            placeholder="Şifre" 
            placeholderTextColor="#64748b" 
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            {showPassword ? <EyeOff size={20} color="#64748b" /> : <Eye size={20} color="#64748b" />}
          </TouchableOpacity>
        </View>

        {/* Giriş Butonu */}
        <TouchableOpacity 
          style={styles.loginButton} 
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <>
                <Text style={styles.loginButtonText}>Giriş Yap</Text>
                <ArrowRight size={20} color="white" style={{marginLeft: 10}} />
            </>
          )}
        </TouchableOpacity>

        {/* Kayıt Ol Linki */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Hesabın yok mu? </Text>
          <TouchableOpacity onPress={() => router.push('/register')}>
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
    backgroundColor: '#0f172a',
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
    backgroundColor: '#1e293b',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#334155',
  },
  title: {
    fontSize: 28,
    // fontWeight: 'bold', // 👈 Bunu sil veya yorum satırı yap (Fontun kendi ağırlığını kullanacağız)
    fontFamily: 'Outfit_700Bold', // 🔥 YENİ FONT
    color: 'white',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'Outfit_400Regular', // 🔥 YENİ FONT
    color: '#94a3b8',
  },
  input: {
    flex: 1,
    color: 'white',
    height: '100%',
    fontSize: 16,
    fontFamily: 'Outfit_400Regular', // 🔥 YENİ FONT
  },
  loginButtonText: {
    color: 'white',
    fontSize: 18,
    fontFamily: 'Outfit_600SemiBold', // 🔥 YENİ FONT
  },
  form: {
    width: '100%',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    borderRadius: 12,
    paddingHorizontal: 15,
    height: 60,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#334155',
  },
  icon: {
    marginRight: 12,
  },
  loginButton: {
    backgroundColor: '#3b82f6',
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
    color: '#3b82f6',
    fontSize: 14,
    fontWeight: 'bold',
    fontFamily: 'Outfit_700Bold',
  },
});