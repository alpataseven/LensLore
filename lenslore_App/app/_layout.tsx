import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// 👇 1. FONT IMPORTLARI
import { Outfit_400Regular, Outfit_600SemiBold, Outfit_700Bold, useFonts } from '@expo-google-fonts/outfit';

// Splash Screen'in otomatik gizlenmesini engelle
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  // JWT token'ın var olup olmadığını tutan state
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const router = useRouter();
  const segments = useSegments();

  // 👇 2. FONTLARI YÜKLE
  const [fontsLoaded] = useFonts({
    Outfit_400Regular,
    Outfit_600SemiBold,
    Outfit_700Bold,
  });

  // 👇 3. FİREBASE YERİNE ASYNCSTORAGE (TOKEN) KONTROLÜ
  useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        const token = await AsyncStorage.getItem('authToken');
        // Eğer token varsa true, yoksa false yap
        setIsAuthenticated(!!token); 
      } catch (error) {
        console.log("Token kontrol hatası:", error);
        setIsAuthenticated(false);
      }
    };
    
    checkAuthStatus();
  }, []);

  // 👇 4. YÖNLENDİRME (GUARD) MANTIĞI
  useEffect(() => {
    // Hem fontların yüklenmesini hem de token kontrolünün bitmesini bekle
    if (isAuthenticated === null || !fontsLoaded) return; 

    SplashScreen.hideAsync();

    const inAuthGroup = segments[0] === 'login' || segments[0] === 'register';
    
    // Uygulama açılışında token yoksa ve Auth sayfalarında değilse Login'e at
    if (!isAuthenticated && !inAuthGroup) {
      router.replace('/login');
    } 
    // Uygulama açılışında token varsa ve Login'deyse içeri (Ana Sayfaya) al
    else if (isAuthenticated && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [isAuthenticated, fontsLoaded]); // 🔥 KRİTİK: 'segments' bağımlılığını sildik!

  // Bekleme Ekranı (Temaya uygun hale getirildi)
  if (isAuthenticated === null || !fontsLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0D0906' }}>
        <ActivityIndicator size="large" color="#F06418" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
      <Stack.Screen name="post-detail" options={{ presentation: 'modal' }} />
    </Stack>
  );
}