import { Tabs } from 'expo-router';
import { Bookmark, Home, Map, Plus, User } from 'lucide-react-native';
import { Platform, View } from 'react-native';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#1A110A',
          borderTopColor: '#2A1B14',
          borderTopWidth: 1,
          height: Platform.OS === 'ios' ? 85 : 65, // iOS ve Android için yükseklik ayarı
          paddingBottom: Platform.OS === 'ios' ? 30 : 10,
          paddingTop: 10,
        },
        tabBarActiveTintColor: '#F06418',
        tabBarInactiveTintColor: '#909091',
        tabBarShowLabel: false,
      }}
    >
      {/* 1. KEŞFET (SOL) */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Keşfet',
          tabBarIcon: ({ color }) => <Home size={26} color={color} />,
        }}
      />
      <Tabs.Screen
        name="save"
        options={{
          title: 'Kaydedilenler',
          tabBarIcon: ({ color }) => <Bookmark size={26} color={color} />,
        }}
      />

      {/* 2. PAYLAŞ (ORTA - ÖZEL BUTON) */}
      <Tabs.Screen
        name="create"
        options={{
          title: 'Paylaş',
          tabBarIcon: ({ focused }) => (
            <View style={{
              top: -20, // Butonu yukarı taşı
              width: 60,
              height: 60,
              borderRadius: 30,
              backgroundColor: '#F06418', // Turuncu Arkaplan
              justifyContent: 'center',
              alignItems: 'center',
              // Gölge Efekti (Shadow)
              shadowColor: "#F06418",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.5,
              shadowRadius: 5,
              elevation: 5,
              borderWidth: 4,
              borderColor: '#1A110A' // Arkaplan renginde çerçeve (Delik efekti için)
            }}>
              <Plus size={32} color="white" />
            </View>
          ),
        }}
      />

      {/* 3. HARİTA (SAĞ) */}
      <Tabs.Screen
        name="map"
        options={{
          title: 'Harita',
          tabBarIcon: ({ color }) => <Map size={26} color={color} />,
        }}
      />

      {/* 4. HESABIM (EN SAĞ) */}
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Hesabım',
          tabBarIcon: ({ color }) => <User size={26} color={color} />,
        }}
      />
    </Tabs>
  );
}