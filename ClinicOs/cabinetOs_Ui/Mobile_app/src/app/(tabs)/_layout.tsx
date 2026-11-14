import { Tabs } from 'expo-router';

import { MedosTabBar } from '@/components/layout/medos-tab-bar';
import { Colors } from '@/constants/theme';
import { useThemeStore } from '@/store/theme-store';

export default function TabsLayout() {
  const mode = useThemeStore((state) => state.mode);

  return (
    <Tabs
      initialRouteName="accueil"
      tabBar={(props) => <MedosTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: Colors[mode].background },
      }}>
      <Tabs.Screen name="accueil" options={{ title: 'Accueil' }} />
      <Tabs.Screen name="search" options={{ title: 'Cabinets' }} />
      <Tabs.Screen name="reservation" options={{ title: 'Rendez-vous' }} />
      <Tabs.Screen name="messages" options={{ title: 'Messages' }} />
      <Tabs.Screen name="profil" options={{ title: 'Profil' }} />
      <Tabs.Screen name="settings" options={{ href: null }} />
    </Tabs>
  );
}
