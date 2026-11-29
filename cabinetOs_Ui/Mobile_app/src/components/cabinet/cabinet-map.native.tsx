import { useCallback, useEffect, useRef, useState } from 'react';
import MapView, { Marker } from 'react-native-maps';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Expand } from 'lucide-react-native';
import { Colors, MedosColors } from '@/constants/theme';
import { useThemeStore } from '@/store/theme-store';
import type { CabinetMapProps } from './cabinet-map.types';

const MAP_STYLE = [
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'water', stylers: [{ color: '#D3EAE6' }] },
  { featureType: 'landscape', stylers: [{ color: '#F3F7F5' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#FFFFFF' }] },
];

export function CabinetMap({ points, selectedId, onSelect, onReset, region }: CabinetMapProps) {
  const map = useRef<MapView>(null);
  const [ready, setReady] = useState(false);
  const mode = useThemeStore((state) => state.mode);
  const colors = Colors[mode];

  const fitPoints = useCallback(() => {
    map.current?.fitToCoordinates(
      points.map((point) => ({ latitude: point.latitude, longitude: point.longitude })),
      { edgePadding: { top: 85, right: 60, bottom: 100, left: 60 }, animated: true }
    );
  }, [points]);

  useEffect(() => {
    if (!ready) return;
    if (selectedId && points.some((point) => point.id === selectedId)) {
      map.current?.animateToRegion(region, 450);
    } else {
      fitPoints();
    }
  }, [ready, selectedId, points, region, fitPoints]);

  return (
    <View style={styles.container}>
      <MapView
        ref={map}
        style={StyleSheet.absoluteFill}
        initialRegion={region}
        onMapReady={() => setReady(true)}
        userInterfaceStyle={mode}
        customMapStyle={mode === 'light' ? MAP_STYLE : undefined}
        showsCompass
        showsPointsOfInterests={false}
        showsBuildings
        mapPadding={{ top: 50, right: 0, bottom: selectedId ? 210 : 45, left: 0 }}>
        {points.map((point) => {
          const selected = point.id === selectedId;
          return (
            <Marker
              key={point.id}
              coordinate={{ latitude: point.latitude, longitude: point.longitude }}
              title={point.nom}
              description={point.specialite}
              accessibilityLabel={point.nom}
              onPress={() => onSelect(point.id)}
              anchor={{ x: 0.5, y: 1 }}>
              <View style={styles.markerWrap}>
                <View style={[styles.marker, selected && styles.selectedMarker]}>
                  <Text style={styles.cross}>+</Text>
                </View>
                <View style={[styles.tip, selected && styles.selectedTip]} />
              </View>
            </Marker>
          );
        })}
      </MapView>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Afficher tous les cabinets sur la carte"
        onPress={() => { onReset(); fitPoints(); }}
        style={[styles.fitButton, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Expand size={17} color={colors.text} />
        <Text style={[styles.fitLabel, { color: colors.text }]}>Tout voir</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  markerWrap: { alignItems: 'center', padding: 5 },
  marker: { width: 38, height: 38, borderRadius: 14, borderWidth: 3, borderColor: '#FFFFFF', backgroundColor: MedosColors.teal, alignItems: 'center', justifyContent: 'center' },
  selectedMarker: { backgroundColor: MedosColors.navy, width: 46, height: 46, borderRadius: 17 },
  cross: { fontSize: 27, lineHeight: 30, fontWeight: '700', color: '#FFFFFF' },
  tip: { width: 0, height: 0, borderLeftWidth: 6, borderRightWidth: 6, borderTopWidth: 8, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: MedosColors.teal, marginTop: -2 },
  selectedTip: { borderTopColor: MedosColors.navy },
  fitButton: { position: 'absolute', top: 12, right: 12, flexDirection: 'row', gap: 7, alignItems: 'center', padding: 10, borderWidth: 1, borderRadius: 14, elevation: 3 },
  fitLabel: { fontSize: 12, fontWeight: '700' },
});

