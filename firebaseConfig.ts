import AsyncStorage from '@react-native-async-storage/async-storage';
import { FirebaseApp, getApp, getApps, initializeApp } from "firebase/app";
import { Auth, getAuth, getReactNativePersistence, initializeAuth } from 'firebase/auth';
import { getFirestore } from "firebase/firestore";

// Senin Firebase Config bilgilerin (Burayı kendi bilgilerinle doldurmaya devam et)
const firebaseConfig = {
  apiKey: "AIzaSyBQPGF-SRzIJbtC85qL70CMdNJ0XgPFZOk",
  authDomain: "lenslore-4275a.firebaseapp.com",
  projectId: "lenslore-4275a",
  storageBucket: "lenslore-4275a.firebasestorage.app",
  messagingSenderId: "872189742366",
  appId: "1:872189742366:web:72f5af0d089d38fb570d0f"
};


let app: FirebaseApp;
let auth: Auth;

// 🛑 KONTROL NOKTASI: Uygulama daha önce başlatıldı mı?
if (getApps().length === 0) {
  // Hayır, ilk kez başlatılıyor -> Yeni oluştur ve Persistence ayarını yap
  app = initializeApp(firebaseConfig);
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage)
  });
} else {
  // Evet, zaten var -> Var olanı kullan (Hata vermez)
  app = getApp();
  auth = getAuth(app);
}

export const db = getFirestore(app);
export { auth };
