import { useRouter } from 'expo-router';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CabinetCard } from '@/components/cabinet/cabinet-card';
import { Navbar } from '@/components/navbar';
import { ThemedText } from '@/components/themed-text';
import { useCabinets } from '@/hooks/use-cabinets';
import { MedosColors } from '@/constants/theme';
import { useThemeStore } from '@/store/theme-store';
import type { CabinetHome } from '@/types/cabinet';

export default function AccueilScreen() {
  const router = useRouter();
  const { cabinets, loading, refreshing, error, reload } = useCabinets();
  const mode = useThemeStore((state) => state.mode);
  const isDark = mode === 'dark';

  const handlePress = (cabinet: CabinetHome) => {
    router.push(`/cabinet-detail?id=${cabinet.id}`);
  };

  const handleNotification = () => {
    router.push('/settings');
  };

  return (
    <SafeAreaView style={[styles.safeArea, isDark && styles.safeDark]} edges={['top', 'bottom']}>
      <Navbar onNotification={handleNotification} />
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              reload(true);
            }}
            tintColor={isDark ? '#19b8c5' : MedosColors.teal}
          />
        }>
        <View style={styles.hero}>
          <ThemedText style={styles.heroTitle}>Cabinets médicaux</ThemedText>
          <ThemedText style={styles.heroSubtitle}>
            Explorez les cabinets disponibles près de chez vous
          </ThemedText>
        </View>

        {loading && cabinets.length === 0 ? (
          <View style={styles.stateBox}>
            <ThemedText style={styles.stateText}>Chargement…</ThemedText>
          </View>
        ) : error && cabinets.length === 0 ? (
          <View style={styles.stateBox}>
            <ThemedText style={styles.stateText}>{error}</ThemedText>
          </View>
        ) : (
          <View style={styles.list}>
            {cabinets.map((cabinet) => (
              <View key={cabinet.id}>
                <CabinetCard cabinet={cabinet} onPress={handlePress} />
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#ffffff' },
  safeDark: { backgroundColor: '#000000' },
  content: {
    padding: 20,
    gap: 14,
    paddingBottom: 40,
  },
  hero: {
    gap: 4,
    paddingHorizontal: 4,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: MedosColors.navy,
  },
  heroSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: MedosColors.slate,
  },
  stateBox: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  stateText: {
    textAlign: 'center',
    color: MedosColors.slate,
  },
  list: {
    gap: 12,
  },
});
