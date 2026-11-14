import { useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Callout, Marker } from 'react-native-maps';
import { List, Map, MapPin, Search as SearchIcon, SearchX } from 'lucide-react-native';

import { CabinetCard } from '@/components/cabinet/cabinet-card';
import { Colors, MedosColors, Radius, Shadows } from '@/constants/theme';
import { useCabinets } from '@/hooks/use-cabinets';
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
    cabinet.latitude !== null &&
    cabinet.latitude !== undefined &&
    cabinet.longitude !== null &&
    cabinet.longitude !== undefined
  );
}

export default function SearchScreen() {
  const params = useLocalSearchParams<{ specialite?: string | string[] }>();
  const initialSpecialty = Array.isArray(params.specialite)
    ? params.specialite[0]
    : params.specialite;
  const { cabinets, loading, error } = useCabinets();
  const [query, setQuery] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState(initialSpecialty ?? 'Tous');
  const [view, setView] = useState<'list' | 'map'>('list');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const mode = useThemeStore((state) => state.mode);
  const isDark = mode === 'dark';
  const colors = Colors[mode];

  useEffect(() => {
    if (initialSpecialty) {
      // Keep the filter in sync when the user arrives with a specialty from home.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelectedSpecialty(initialSpecialty);
    }
  }, [initialSpecialty]);

  const specialties = useMemo(() => {
    const set = new Set<string>();
    cabinets.forEach((cabinet) => {
      if (cabinet.specialite) set.add(cabinet.specialite);
    });
    if (initialSpecialty) set.add(initialSpecialty);
    return ['Tous', ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [cabinets, initialSpecialty]);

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
          latitudeDelta: 0.18,
          longitudeDelta: 0.18,
        }
      : undefined;

  const toggleView = () => setView((current) => (current === 'list' ? 'map' : 'list'));

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerCopy}>
          <Text style={[styles.title, { color: colors.text }]}>Trouver un cabinet</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {filtered.length} cabinet{filtered.length > 1 ? 's' : ''} correspondant
            {filtered.length > 1 ? 's' : ''}
          </Text>
        </View>
        <Pressable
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
            <Text style={styles.countText}>{filtered.length}</Text>
          </View>
        )}
      </View>

      <ScrollView
        horizontal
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
        </View>
      ) : view === 'map' ? (
        <View style={styles.mapContainer}>
          {region ? (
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
                      <Text style={styles.calloutTitle}>{point.nom}</Text>
                      {point.ville ? (
                        <Text style={styles.calloutText}>{point.ville}</Text>
                      ) : null}
                      <Text style={styles.calloutText}>{point.specialite}</Text>
                    </View>
                  </Callout>
                </Marker>
              ))}
            </MapView>
          ) : (
            <View style={[styles.mapEmpty, { backgroundColor: colors.backgroundElement }]}>
              <MapPin size={25} color={MedosColors.teal} strokeWidth={1.9} />
              <Text style={[styles.centerText, { color: colors.textSecondary }]}>
                Aucun cabinet géolocalisé pour cette recherche.
              </Text>
            </View>
          )}

          {filtered.length > 0 ? (
            <View style={[styles.mapCount, { backgroundColor: colors.card }]}>
              <Text style={[styles.mapCountText, { color: colors.text }]}>
                {locatedPoints.length} cabinet{locatedPoints.length > 1 ? 's' : ''} sur la carte
              </Text>
            </View>
          ) : null}
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          {filtered.length === 0 ? (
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
          ) : (
            <View style={styles.list}>
              {filtered.map((cabinet) => (
                <CabinetCard key={cabinet.id} cabinet={cabinet} />
              ))}
            </View>
          )}
        </ScrollView>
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
    paddingBottom: 26,
  },
  list: {
    gap: 11,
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
  map: {
    flex: 1,
  },
  mapEmpty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 30,
  },
  mapCount: {
    position: 'absolute',
    bottom: 14,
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
  callout: {
    minWidth: 140,
    padding: 4,
  },
  calloutTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: MedosColors.ink,
  },
  calloutText: {
    fontSize: 10.5,
    color: MedosColors.slate,
    marginTop: 1,
  },
});
