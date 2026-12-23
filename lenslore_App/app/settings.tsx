import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Bell,
  Eye,
  FileText,
  Globe,
  HelpCircle,
  Info,
  Lock,
  LogOut,
  Mail,
  Moon,
  User,
  Ban,
  ChevronRight
} from 'lucide-react-native';
import React, { useState } from 'react';
import { logout } from '../utils/auth';
import {
  Platform, 
  ScrollView, 
  StatusBar, 
  StyleSheet, 
  Switch, 
  Text, 
  TouchableOpacity, 
  View 
} from 'react-native';

export default function SettingsScreen() {
  const router = useRouter();
  
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkThemeEnabled, setDarkThemeEnabled] = useState(true);

  // Ortak Liste Elemanı Bileşeni
  const SettingsItem = ({ 
    icon: Icon, 
    title, 
    subtitle, 
    rightElement, 
    onPress, 
    valueText 
  }: any) => (
    <TouchableOpacity 
      style={styles.settingsItem} 
      onPress={onPress} 
      disabled={!onPress}
      activeOpacity={0.7}
    >
      <View style={styles.iconContainer}>
        <Icon size={20} color="#F06418" />
      </View>
      
      <View style={styles.itemContent}>
        <Text style={styles.itemTitle}>{title}</Text>
        {subtitle && <Text style={styles.itemSubtitle}>{subtitle}</Text>}
      </View>

      <View style={styles.itemRight}>
        {valueText && <Text style={styles.valueText}>{valueText}</Text>}
        {rightElement ? rightElement : <ChevronRight size={18} color="#94A3B8" />}
      </View>
    </TouchableOpacity>
  );

  const SettingsSection = ({ title, children }: any) => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionBody}>
        {children}
      </View>
    </View>
  );

  const handleLogout = async () => {
    try {
      await logout();
      router.replace('/login');
    } catch (error) {
      console.error("Çıkış yapılırken hata oluştu:", error);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1A110A" />

      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft size={24} color="#F06418" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Ayarlar</Text>
        </View>
        <View style={styles.profileBadge}>
          <Text style={styles.profileBadgeText}>♬</Text> 
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <SettingsSection title="HESAP">
          <SettingsItem 
            icon={User} 
            title="Profil" 
            subtitle="Kişisel bilgileri düzenle" 
            onPress={() => router.push('/edit-profile')} 
          />
          <SettingsItem 
            icon={Mail} 
            title="E-posta" 
            subtitle="lenslore@example.com" 
            onPress={() => {}} 
          />
          <SettingsItem 
            icon={Lock} 
            title="Şifre" 
            subtitle="Son güncelleme: 3 ay önce" 
            onPress={() => {}} 
          />
        </SettingsSection>

        <SettingsSection title="TERCİHLER">
          <SettingsItem 
            icon={Bell} 
            title="Bildirimler" 
            rightElement={
              <Switch 
                value={notificationsEnabled} 
                onValueChange={setNotificationsEnabled} 
                trackColor={{ false: '#2A1B14', true: 'rgba(240, 100, 24, 0.5)' }}
                thumbColor={notificationsEnabled ? '#F06418' : '#94A3B8'}
              />
            }
          />
          <SettingsItem 
            icon={Moon} 
            title="Koyu Tema" 
            rightElement={
              <Switch 
                value={darkThemeEnabled} 
                onValueChange={setDarkThemeEnabled} 
                trackColor={{ false: '#2A1B14', true: 'rgba(240, 100, 24, 0.5)' }}
                thumbColor={darkThemeEnabled ? '#F06418' : '#94A3B8'}
              />
            }
          />
          <SettingsItem 
            icon={Globe} 
            title="Dil" 
            valueText="TÜRKÇE"
            onPress={() => {}} 
          />
        </SettingsSection>

        <SettingsSection title="İÇERİK VE GİZLİLİK">
          <SettingsItem 
            icon={Eye} 
            title="Görünürlük" 
            subtitle="Profilleri kimler görebilir" 
            onPress={() => {}} 
          />
          <SettingsItem 
            icon={Ban} 
            title="Engellenen Kullanıcılar" 
            onPress={() => {}} 
          />
        </SettingsSection>

        <SettingsSection title="DESTEK VE HAKKINDA">
          <SettingsItem 
            icon={HelpCircle} 
            title="Yardım Merkezi" 
            onPress={() => {}} 
          />
          <SettingsItem 
            icon={FileText} 
            title="Hizmet Şartları" 
            onPress={() => {}} 
          />
          <SettingsItem 
            icon={Info} 
            title="Lenslore Hakkında" 
            onPress={() => {}} 
          />
        </SettingsSection>

        {/* LOGOUT BUTTON */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <LogOut size={20} color="#ef4444" />
          <Text style={styles.logoutText}>Oturumu Kapat</Text>
        </TouchableOpacity>

        {/* VERSION */}
        <Text style={styles.versionText}>Lenslore v2.4.1 (Build 2023)</Text>

      </ScrollView>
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
    paddingBottom: 20,
    backgroundColor: '#0D0906',
    borderBottomWidth: 1,
    borderColor: '#2A1B14',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 15,
  },
  headerTitle: {
    color: 'white',
    fontSize: 18,
    fontFamily: 'Outfit_700Bold',
  },
  profileBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F06418',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileBadgeText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 50,
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    color: '#94A3B8',
    fontSize: 11,
    fontFamily: 'Outfit_700Bold',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 10,
    marginLeft: 5,
  },
  sectionBody: {
    // Kapsayıcı arka planı falan istenmiyorsa burası boş kalabilir
  },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 5,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(240, 100, 24, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  itemContent: {
    flex: 1,
    justifyContent: 'center',
  },
  itemTitle: {
    color: 'white',
    fontSize: 15,
    fontFamily: 'Outfit_600SemiBold',
    marginBottom: 2,
  },
  itemSubtitle: {
    color: '#94A3B8',
    fontSize: 12,
    fontFamily: 'Outfit_400Regular',
  },
  itemRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  valueText: {
    color: '#94A3B8',
    fontSize: 12,
    fontFamily: 'Outfit_600SemiBold',
    marginRight: 8,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.1)', // Koyu kırmızımsı arkaplan
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: 10,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.2)',
  },
  logoutText: {
    color: '#ef4444',
    fontSize: 16,
    fontFamily: 'Outfit_700Bold',
    marginLeft: 10,
  },
  versionText: {
    color: '#475569',
    fontSize: 12,
    fontFamily: 'Outfit_400Regular',
    textAlign: 'center',
    marginBottom: 20,
  }
});
