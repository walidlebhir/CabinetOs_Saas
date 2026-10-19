import { Calendar, Home, Search, User } from 'lucide-react-native';
import { Tabs } from 'expo-router';

import { Colors, MedosColors } from '@/constants/theme';
import { useThemeStore } from '@/store/theme-store';

export default function TabsLayout() {
  const mode = useThemeStore((state) => state.mode);
  const colors = Colors[mode];

  return (
    <Tabs
      initialRouteName="accueil"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: MedosColors.teal,
        tabBarInactiveTintColor: mode === 'dark' ? '#8fb3c2' : MedosColors.slate,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: mode === 'dark' ? '#1f1f1f' : MedosColors.line,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}>
      <Tabs.Screen
        name="accueil"
        options={{
          title: 'Accueil',
          tabBarIcon: ({ color, size }) => <Home color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          title: 'Recherche',
          tabBarIcon: ({ color, size }) => <Search color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="reservation"
        options={{
          title: 'Réservation',
          tabBarIcon: ({ color, size }) => <Calendar color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="profil"
        options={{
          title: 'Profil',
          tabBarIcon: ({ color, size }) => <User color={color} size={size} />,
        }}
      />
      <Tabs.Screen name="settings" options={{ href: null }} />
    </Tabs>
  );
}
