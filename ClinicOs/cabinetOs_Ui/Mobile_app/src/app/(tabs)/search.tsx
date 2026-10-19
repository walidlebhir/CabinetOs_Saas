import { MapPin, Search as SearchIcon, SearchX } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Callout, Marker } from 'react-native-maps';

import { Navbar } from '@/components/navbar';
import { ThemedText } from '@/components/themed-text';
import { MedosColors } from '@/constants/theme';
import { useThemeStore } from '@/store/theme-store';
import { useCabinets } from '@/hooks/use-cabinets';
import type { CabinetHome } from '@/types/cabinet';

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function haystack(cabinet: CabinetHome): string {
  return normalizeText(
    [cabinet.nom, cabinet.specialite, cabinet.ville ?? '', cabinet.localisation ?? ''].join(' ')
  );
}

function hasCoords(
  c: CabinetHome
): c is CabinetHome & { latitude: number; longitude: number } {
  return c.latitude !== null && c.longitude !== undefined && c.longitude !== null;
}

export default function SearchScreen() {
  const { cabinets, loading, error } = useCabinets();
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const mode = useThemeStore((state) => state.mode);
  const isDark = mode === 'dark';

  const normalizedQuery = normalizeText(query.trim());

  const filtered = useMemo(() => {
    if (normalizedQuery === '') return cabinets;
    return cabinets.filter((c) => haystack(c).includes(normalizedQuery));
  }, [cabinets, normalizedQuery]);

  const locatedPoints = useMemo(() => filtered.filter(hasCoords), [filtered]);

  const handleQueryChange = (value: string) => {
    setQuery(value);
    const next = normalizeText(value.trim());
    if (next === '') {
      setSelectedId(null);
      return;
    }
    const found = cabinets.filter((c) => haystack(c).includes(next));
    const firstLocated = found.find(hasCoords);
    setSelectedId(firstLocated ? firstLocated.id : null);
  };

  const selectedPoint = locatedPoints.find((p) => p.id === selectedId);
  const region = selectedPoint
    ? {
        latitude: selectedPoint.latitude,
        longitude: selectedPoint.longitude,
        latitudeDelta: 0.06,
        longitudeDelta: 0.06,
      }
    : locatedPoints.length > 0
    ? {
        latitude: locatedPoints[0].latitude,
        longitude: locatedPoints[0].longitude,
        latitudeDelta: 0.2,
        longitudeDelta: 0.2,
      }
    : undefined;

  return (
    <SafeAreaView style={[styles.safeArea, isDark && styles.safeDark]} edges={['top', 'bottom']}>
      <Navbar />
      <View style={[styles.searchBox, isDark && styles.searchBoxDark]}>
        <SearchIcon size={18} color={MedosColors.teal} />
        <TextInput
          style={[styles.searchInput, isDark && styles.searchInputDark]}
          placeholder="Rechercher un cabinet…"
          placeholderTextColor={isDark ? '#8fb3c2' : MedosColors.slate}
          value={query}
          onChangeText={handleQueryChange}
        />
        {query ? (
          <Pressable onPress={() => handleQueryChange('')} hitSlop={10}>
            <SearchX size={18} color={isDark ? '#8fb3c2' : MedosColors.slate} />
          </Pressable>
        ) : null}
        <View style={styles.countPill}>
          <ThemedText style={styles.countText}>{locatedPoints.length}</ThemedText>
        </View>
      </View>

      {loading && cabinets.length === 0 ? (
        <View style={styles.centerBox}>
          <ThemedText style={styles.center}>Chargement…</ThemedText>
        </View>
      ) : error && cabinets.length === 0 ? (
        <View style={styles.centerBox}>
          <ThemedText style={styles.center}>{error}</ThemedText>
        </View>
      ) : (
        <View style={styles.mapContainer}>
          <MapView style={styles.map} region={region} initialRegion={region}>
            {locatedPoints.map((point) => (
              <Marker
                key={point.id}
                coordinate={{ latitude: point.latitude, longitude: point.longitude }}
                title={point.nom}
                description={point.specialite}
                onPress={() => setSelectedId(point.id)}
                pinColor={point.id === selectedId ? MedosColors.teal : MedosColors.cyan}>
                <Callout>
                  <View style={styles.callout}>
                    <ThemedText style={styles.calloutTitle}>{point.nom}</ThemedText>
                    {point.ville ? (
                      <ThemedText style={styles.calloutText}>{point.ville}</ThemedText>
                    ) : null}
                    <ThemedText style={styles.calloutText}>{point.specialite}</ThemedText>
                  </View>
                </Callout>
              </Marker>
            ))}
          </MapView>
          {locatedPoints.length === 0 ? (
            <View style={styles.overlayEmpty}>
              <MapPin size={22} color={MedosColors.teal} />
              <ThemedText style={styles.overlayEmptyText}>
                {normalizedQuery === ''
                  ? 'Aucun cabinet géolocalisé'
                  : `Aucun résultat pour « ${query.trim()} »`}
              </ThemedText>
            </View>
          ) : null}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#ffffff' },
  safeDark: { backgroundColor: '#000000' },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 20,
    marginTop: 8,
    marginBottom: 16,
    paddingHorizontal: 16,
    height: 52,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: MedosColors.line,
    backgroundColor: '#ffffff',
    shadowColor: '#063b5c',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 3,
  },
  searchBoxDark: {
    backgroundColor: '#111111',
    borderColor: '#2a2a2a',
    shadowOpacity: 0,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: MedosColors.ink,
  },
  searchInputDark: {
    color: '#ffffff',
  },
  countPill: {
    minWidth: 24,
    height: 24,
    paddingHorizontal: 7,
    borderRadius: 999,
    backgroundColor: MedosColors.frost,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    fontSize: 12,
    fontWeight: '800',
    color: MedosColors.tealDark,
  },
  mapContainer: { flex: 1, marginHorizontal: 20, marginBottom: 16, borderRadius: 20, overflow: 'hidden' },
  map: { flex: 1 },
  overlayEmpty: {
    position: 'absolute',
    top: 24,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
    shadowColor: '#063b5c',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 8,
    elevation: 3,
  },
  overlayEmptyText: {
    fontSize: 13,
    fontWeight: '600',
    color: MedosColors.ink,
  },
  callout: { minWidth: 140 },
  calloutTitle: { fontSize: 13, fontWeight: '800', color: MedosColors.navy },
  calloutText: { fontSize: 12, color: MedosColors.slate },
  centerBox: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  center: { textAlign: 'center', color: MedosColors.slate },
});
