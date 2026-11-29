import { StatusBar } from 'expo-status-bar';
import { Stack } from 'expo-router';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { useThemeStore } from '@/store/theme-store';
import { useAuthStore } from '@/store/auth-store';

export const unstable_settings = { anchor: 'index' };

export default function RootLayout() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hasHydrated = useAuthStore((state) => state._hasHydrated);
  const mode = useThemeStore((state) => state.mode);

  const isDark = mode === 'dark';

  return (
    <>
      <StatusBar hidden={false} style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          statusBarHidden: false,
          contentStyle: { backgroundColor: isDark ? '#000000' : '#ffffff' },
        }}>
        <Stack.Screen name="index" />
        <Stack.Protected guard={hasHydrated && isAuthenticated}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="settings" />
          <Stack.Screen name="dossiers-medicaux" />
          <Stack.Screen name="cabinet-detail" />
          <Stack.Screen name="medecin-detail" />
        </Stack.Protected>
        <Stack.Protected guard={hasHydrated && !isAuthenticated}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
      </Stack>
      <AnimatedSplashOverlay />
    </>
  );
}
