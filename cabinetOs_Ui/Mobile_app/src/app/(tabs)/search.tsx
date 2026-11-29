import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Linking,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CabinetMap } from '@/components/cabinet/cabinet-map';
import { List, Map, MapPin, Search as SearchIcon, SearchX } from 'lucide-react-native';

import { MedosButton } from '@/components/medos-button';
import { CabinetCard } from '@/components/cabinet/cabinet-card';
import { Colors, MedosColors, Radius, Shadows } from '@/constants/theme';
import { usePaginatedCabinets } from '@/hooks/use-paginated-cabinets';
import { useTabContentBottomPadding } from '@/hooks/use-tab-content-padding';
import { useThemeStore } from '@/store/theme-store';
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
  cabinet: CabinetHome
): cabinet is CabinetHome & { latitude: number; longitude: number } {
  return (
    typeof cabinet.latitude === 'number' &&
    Number.isFinite(cabinet.latitude) &&
    cabinet.latitude >= -90 && cabinet.latitude <= 90 &&
    typeof cabinet.longitude === 'number' &&
    Number.isFinite(cabinet.longitude) &&
    cabinet.longitude >= -180 && cabinet.longitude <= 180
  );
}

export default function SearchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ specialite?: string | string[] }>();
  const initialSpecialty = Array.isArray(params.specialite)
    ? params.specialite[0]
    : params.specialite;
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState(initialSpecialty ?? 'Tous');
  const [view, setView] = useState<'list' | 'map'>('map');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const mode = useThemeStore((state) => state.mode);
  const isDark = mode === 'dark';
  const colors = Colors[mode];
  const { height } = useWindowDimensions();
  const bottomPadding = useTabContentBottomPadding();
  const mapMinHeight = Math.min(350, Math.max(180, Math.round(height - 260)));

  useEffect(() => {
    if (initialSpecialty) {
      // Keep the filter in sync when the user arrives with a specialty from home.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelectedSpecialty(initialSpecialty);
    }
  }, [initialSpecialty]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => clearTimeout(timer);
  }, [query]);

  const {
    cabinets,
    specialties: apiSpecialties,
    loading,
    refreshing,
    error,
    loadingMore,
    hasMore,
    total,
    reload,
    loadMore,
  } = usePaginatedCabinets({
    recherche: debouncedQuery,
    specialite: selectedSpecialty === 'Tous' ? undefined : selectedSpecialty,
  });

  const specialties = useMemo(() => {
    const set = new Set<string>(apiSpecialties);
    cabinets.forEach((cabinet) => {
      if (cabinet.specialite) set.add(cabinet.specialite);
    });
    if (initialSpecialty) set.add(initialSpecialty);
    return ['Tous', ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [apiSpecialties, cabinets, initialSpecialty]);

  const filtered = useMemo(() => {
    const normalizedQuery = normalizeText(query.trim());
    const normalizedSpecialty = normalizeText(selectedSpecialty);

    return cabinets.filter((cabinet) => {
      const matchesQuery = normalizedQuery === '' || haystack(cabinet).includes(normalizedQuery);
      const matchesSpecialty =
        selectedSpecialty === 'Tous' ||
        normalizeText(cabinet.specialite).includes(normalizedSpecialty);
      return matchesQuery && matchesSpecialty;
    });
  }, [cabinets, query, selectedSpecialty]);

  const locatedPoints = useMemo(() => filtered.filter(hasCoords), [filtered]);

  const selectedPoint = locatedPoints.find((point) => point.id === selectedId);
  const region = useMemo(() => {
    if (selectedPoint) {
      return { latitude: selectedPoint.latitude, longitude: selectedPoint.longitude,
        latitudeDelta: 0.04, longitudeDelta: 0.04 };
    }
    if (locatedPoints.length === 0) return undefined;
    const latitudes = locatedPoints.map((point) => point.latitude);
    const longitudes = locatedPoints.map((point) => point.longitude);
    const minLat = Math.min(...latitudes);
    const maxLat = Math.max(...latitudes);
    const minLng = Math.min(...longitudes);
    const maxLng = Math.max(...longitudes);
    return {
      latitude: (minLat + maxLat) / 2,
      longitude: (minLng + maxLng) / 2,
      latitudeDelta: Math.min(180, Math.max(0.04, (maxLat - minLat) * 1.35)),
      longitudeDelta: Math.min(360, Math.max(0.04, (maxLng - minLng) * 1.35)),
    };
  }, [selectedPoint, locatedPoints]);

  const resultCount = total || filtered.length;

  async function ouvrirItineraire() {


    if (!selectedPoint) return;

    try {


      await Linking.openURL('https://www.google.com/maps/dir/?api=1&destination='
        + encodeURIComponent(selectedPoint.latitude + ',' + selectedPoint.longitude));



    } catch {

      Alert.alert('Itinéraire indisponible', 'Impossible d’ouvrir l’application de navigation.');
    }
  }

  const toggleView = () => setView((current) => (current === 'list' ? 'map' : 'list'));

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerCopy}>
          <Text style={[styles.title, { color: colors.text }]}>Trouver un cabinet</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {resultCount} cabinet{resultCount > 1 ? 's' : ''} correspondant
            {resultCount > 1 ? 's' : ''}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={view === 'map' ? 'Afficher la liste des cabinets' : 'Afficher la carte des cabinets'}
          onPress={toggleView}
          style={({ pressed }) => [
            styles.viewButton,
            {
              backgroundColor: isDark ? colors.backgroundElement : '#FFFFFF',
              borderColor: colors.border,
            },
            pressed && styles.pressed,
          ]}>
          {view === 'list' ? (
            <Map size={19} color={MedosColors.teal} strokeWidth={2} />
          ) : (
            <List size={19} color={MedosColors.teal} strokeWidth={2} />
          )}
        </Pressable>
      </View>

      <View
        style={[
          styles.searchBox,
          {
            backgroundColor: isDark ? colors.backgroundElement : '#FFFFFF',
            borderColor: colors.border,
          },
          !isDark && Shadows.card,
        ]}>
        <SearchIcon size={18} color={MedosColors.teal} strokeWidth={2.2} />
        <TextInput
          style={[styles.searchInput, { color: colors.text }]}
          placeholder="Cabinet, spécialité ou ville…"
          placeholderTextColor={colors.textSecondary}
          value={query}
          onChangeText={setQuery}
          returnKeyType="search"
        />
        {query ? (
          <Pressable onPress={() => setQuery('')} hitSlop={10}>
            <SearchX size={17} color={colors.textSecondary} strokeWidth={2} />
          </Pressable>
        ) : (
          <View style={styles.countPill}>
            <Text style={styles.countText}>{resultCount}</Text>
          </View>
        )}
      </View>

      <ScrollView
        horizontal
        style={{ flexGrow: 0 }}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filters}>
        {specialties.map((specialty) => {
          const active = selectedSpecialty === specialty;
          return (
            <Pressable
              key={specialty}
              onPress={() => setSelectedSpecialty(specialty)}
              style={[
                styles.chip,
                {
                  backgroundColor: active
                    ? MedosColors.teal
                    : isDark
                      ? colors.backgroundElement
                      : '#FFFFFF',
                  borderColor: active ? MedosColors.teal : colors.border,
                },
              ]}>
              <Text
                style={[
                  styles.chipText,
                  { color: active ? '#FFFFFF' : colors.textSecondary },
                ]}
                numberOfLines={1}>
                {specialty}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {loading && cabinets.length === 0 ? (
        <View style={styles.centerBox}>
          <ActivityIndicator color={MedosColors.teal} />
          <Text style={[styles.centerText, { color: colors.textSecondary }]}>
            Recherche des cabinets…
          </Text>
        </View>
      ) : error && cabinets.length === 0 ? (
        <View style={styles.centerBox}>
          <View style={[styles.emptyIcon, { backgroundColor: colors.backgroundElement }]}>
            <MapPin size={26} color={MedosColors.teal} strokeWidth={1.9} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            Cabinets indisponibles
          </Text>
          <Text style={[styles.centerText, { color: colors.textSecondary }]}>{error}</Text>
          <Pressable onPress={() => void reload(true)} style={styles.resetButton}>
            <Text style={styles.resetText}>Réessayer</Text>
          </Pressable>
        </View>
      ) : view === 'map' ? (
        <View style={[styles.mapContainer, { minHeight: mapMinHeight }]}>
          {region ? (
            <CabinetMap
              points={locatedPoints}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onReset={() => setSelectedId(null)}
              region={region}
            />
          ) : (
            <View style={[styles.mapEmpty, { backgroundColor: colors.backgroundElement }]}>
              <MapPin size={25} color={MedosColors.teal} strokeWidth={1.9} />
              <Text style={[styles.centerText, { color: colors.textSecondary }]}>
                Aucun cabinet géolocalisé pour cette recherche.
              </Text>
            </View>
          )}

          {selectedPoint && (
            <View style={[styles.selectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.selectionName, { color: colors.text }]} numberOfLines={1}>{selectedPoint.nom}</Text>
              <Text style={{ color: colors.textSecondary }} numberOfLines={1}>{selectedPoint.specialite}</Text>
              <Text style={[styles.selectionAddress, { color: colors.textSecondary }]} numberOfLines={2}>
                {[selectedPoint.localisation, selectedPoint.ville].filter(Boolean).join(' · ') || 'Adresse non renseignée'}
              </Text>
              <View style={styles.selectionActions}>
                <MedosButton title="Voir le cabinet" size="small" style={{ flex: 1 }}
                  onPress={() => router.push({ pathname: '/cabinet-detail', params: { id: selectedPoint.id } })} />
                <MedosButton title="Itinéraire" size="small" variant="outline" style={{ flex: 1 }}
                  onPress={() => void ouvrirItineraire()} />
              </View>
            </View>
          )}

          {filtered.length > 0 ? (
            <View style={[styles.mapCount, { backgroundColor: colors.card }]}>
              <Text style={[styles.mapCountText, { color: colors.text }]}>
                {locatedPoints.length} / {resultCount} géolocalisés
              </Text>
            </View>
          ) : null}
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(cabinet) => cabinet.id}
          renderItem={({ item }) => <CabinetCard cabinet={item} />}
          ItemSeparatorComponent={() => <View style={styles.listSeparator} />}
          contentContainerStyle={[styles.listContent, { paddingBottom: bottomPadding }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => void reload(true)}
              tintColor={MedosColors.teal}
            />
          }
          onEndReached={() => void loadMore()}
          onEndReachedThreshold={0.4}
          ListFooterComponent={
            loadingMore ? (
              <View style={styles.footerLoader}>
                <ActivityIndicator size="small" color={MedosColors.teal} />
                <Text style={[styles.centerText, { color: colors.textSecondary }]}>
                  Chargement d’autres cabinets…
                </Text>
              </View>
            ) : !hasMore && filtered.length > 0 ? (
              <Text style={[styles.endText, { color: colors.textSecondary }]}>
                Tous les cabinets ont été affichés.
              </Text>
            ) : undefined
          }
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <View style={[styles.emptyIcon, { backgroundColor: colors.backgroundElement }]}>
                <SearchX size={26} color={MedosColors.teal} strokeWidth={1.8} />
              </View>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                Aucun résultat
              </Text>
              <Text style={[styles.centerText, { color: colors.textSecondary }]}>
                Essayez une autre spécialité ou modifiez votre recherche.
              </Text>
              <Pressable
                onPress={() => {
                  setQuery('');
                  setSelectedSpecialty('Tous');
                }}
                style={styles.resetButton}>
                <Text style={styles.resetText}>Réinitialiser les filtres</Text>
              </Pressable>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 14,
  },
  headerCopy: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 27,
    fontWeight: '800',
    letterSpacing: -0.7,
  },
  subtitle: {
    fontSize: 11.5,
    fontWeight: '500',
  },
  viewButton: {
    width: 43,
    height: 43,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.card,
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.97 }],
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 20,
    paddingHorizontal: 15,
    height: 52,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    paddingVertical: 0,
  },
  countPill: {
    minWidth: 24,
    height: 24,
    paddingHorizontal: 7,
    borderRadius: 8,
    backgroundColor: MedosColors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: MedosColors.tealDark,
  },
  filters: {
    gap: 8,
    paddingHorizontal: 20,
    paddingTop: 13,
    paddingBottom: 14,
  },
  chip: {
    height: 36,
    borderRadius: Radius.pill,
    borderWidth: 1,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: {
    fontSize: 11,
    fontWeight: '700',
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 36,
    gap: 10,
    paddingBottom: 60,
  },
  centerText: {
    fontSize: 12.5,
    lineHeight: 19,
    fontWeight: '500',
    textAlign: 'center',
  },
  emptyBox: {
    alignItems: 'center',
    paddingTop: 42,
    paddingHorizontal: 24,
    gap: 9,
  },
  emptyIcon: {
    width: 66,
    height: 66,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 3,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  resetButton: {
    marginTop: 8,
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: Radius.pill,
    backgroundColor: MedosColors.mint,
  },
  resetText: {
    color: MedosColors.tealDark,
    fontSize: 11,
    fontWeight: '800',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 2,
  },
  listSeparator: {
    height: 11,
  },
  footerLoader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 18,
  },
  endText: {
    textAlign: 'center',
    fontSize: 10.5,
    fontWeight: '600',
    paddingVertical: 18,
  },
  mapContainer: {
    flex: 1,
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: MedosColors.line,
  },
  mapEmpty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 30,
  },
  selectionCard: { position: 'absolute', bottom: 12, left: 12, right: 12, borderWidth: 1, borderRadius: 18, padding: 16, gap: 7, ...Shadows.card },
  selectionName: { fontSize: 17, fontWeight: '800' },
  selectionAddress: { fontSize: 12, lineHeight: 17 },
  selectionActions: { flexDirection: 'row', gap: 10, marginTop: 5 },
  mapCount: {
    position: 'absolute',
    top: 14,
    left: 12,
    maxWidth: '55%',
    alignSelf: 'center',
    borderRadius: Radius.pill,
    paddingHorizontal: 13,
    paddingVertical: 7,
    ...Shadows.card,
  },
  mapCountText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
});
