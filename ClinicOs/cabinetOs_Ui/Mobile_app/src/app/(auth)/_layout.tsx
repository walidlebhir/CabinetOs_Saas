import { Stack } from 'expo-router';

import { useThemeStore } from '@/store/theme-store';

export default function AuthLayout() {
  const mode = useThemeStore((state) => state.mode);
  const isDark = mode === 'dark';

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: isDark ? '#000000' : '#ffffff' },
      }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
    </Stack>
  );
}
