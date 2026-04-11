import { useRouter } from 'expo-router';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { ArrowRight, ChevronLeft, Lock, Mail, User } from 'lucide-react-native';
import React, { useState } from 'react';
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
import { auth, db } from '../firebaseConfig'; // Config dosyanın doğru olduğundan emin ol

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
      // 1. Kullanıcıyı oluştur (Auth)
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 2. Kullanıcının ismini güncelle (Auth Profiline yaz)
      await updateProfile(user, {
        displayName: name,
        photoURL: "https://ui-avatars.com/api/?name=" + name + "&background=random" // Varsayılan avatar
      });

      // 3. Kullanıcıyı Firestore veritabanına da kaydet (İleride profil sayfası için lazım olacak)
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        name: name,
        email: email,
        createdAt: serverTimestamp(),
        bio: "Henüz bir biyografi eklenmedi.",
        role: "explorer"
      });

      Alert.alert("Tebrikler! 🎉", "Hesabın başarıyla oluşturuldu.");
      
      // Kayıt başarılı, Ana Sayfaya yönlendir
      router.replace('/(tabs)'); 

    } catch (error: any) {
      console.log("Kayıt Hatası:", error);
      let msg = "Kayıt oluşturulamadı.";
      if (error.code === 'auth/email-already-in-use') msg = "Bu e-posta adresi zaten kullanılıyor.";
      if (error.code === 'auth/weak-password') msg = "Şifre en az 6 karakter olmalı.";
      if (error.code === 'auth/invalid-email') msg = "Geçersiz e-posta formatı.";
      Alert.alert("Hata", msg);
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
      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <ChevronLeft size={32} color="white" />
      </TouchableOpacity>

      {/* 1. Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Aramıza Katıl 🚀</Text>
        <Text style={styles.subtitle}>Saniyeler içinde hesabını oluştur.</Text>
      </View>

      {/* 2. Form Alanı */}
      <View style={styles.form}>
        
        {/* İsim Soyisim */}
        <View style={styles.inputContainer}>
          <User size={20} color="#64748b" style={styles.icon} />
          <TextInput 
            placeholder="Adın Soyadın" 
            placeholderTextColor="#64748b" 
            style={styles.input}
            value={name}
            onChangeText={setName}
          />
        </View>

        {/* Email */}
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

        {/* Şifre */}
        <View style={styles.inputContainer}>
          <Lock size={20} color="#64748b" style={styles.icon} />
          <TextInput 
            placeholder="Şifre (En az 6 karakter)" 
            placeholderTextColor="#64748b" 
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
        </View>

        {/* Kayıt Ol Butonu */}
        <TouchableOpacity 
          style={styles.registerButton} 
          onPress={handleRegister}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <>
                <Text style={styles.buttonText}>Hesap Oluştur</Text>
                <ArrowRight size={20} color="white" style={{marginLeft: 10}} />
            </>
          )}
        </TouchableOpacity>

        {/* Zaten Üye misin? */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Zaten hesabın var mı? </Text>
          <TouchableOpacity onPress={() => router.back()}>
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
    backgroundColor: '#0f172a',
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
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 60,
    marginBottom: 16,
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
    backgroundColor: '#3b82f6',
    height: 60,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    shadowColor: "#3b82f6",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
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
    color: '#3b82f6',
    fontSize: 15,
    fontFamily: 'Outfit_700Bold',
  },
});