import { Redirect } from 'expo-router';

import { useAuthStore } from '@/store/auth-store';
import { useIntroStore } from '@/store/intro-store';

export default function IndexScreen() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hasHydrated = useAuthStore((state) => state._hasHydrated);
  const introSeen = useIntroStore((state) => state.seen);
  const introHydrated = useIntroStore((state) => state._hasHydrated);

  if (!hasHydrated || !introHydrated) return null;

  if (isAuthenticated) return <Redirect href="/(tabs)/accueil" />;
  return <Redirect href={introSeen ? '/(auth)/welcome' : '/(auth)/intro'} />;
}
