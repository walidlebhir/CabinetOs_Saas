import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MedosColors } from '@/constants/theme';
import type { CabinetMapProps } from './cabinet-map.types';

// Metro selects cabinet-map.native.tsx on iOS and Android.
export function CabinetMap({ points, selectedId, onSelect, region }: CabinetMapProps) {
  const bounds = [
    region.longitude - region.longitudeDelta / 2,
    region.latitude - region.latitudeDelta / 2,
    region.longitude + region.longitudeDelta / 2,
    region.latitude + region.latitudeDelta / 2,
  ].join(',');
  const url = 'https://www.openstreetmap.org/export/embed.html?bbox='
    + encodeURIComponent(bounds) + '&layer=mapnik&marker='
    + encodeURIComponent(region.latitude + ',' + region.longitude);
  return (
    <View style={styles.container}>
      <ScrollView horizontal style={styles.selector} contentContainerStyle={styles.points}>
        {points.map((point) => (
          <Pressable
            key={point.id}
            onPress={() => onSelect(point.id)}
            accessibilityRole="button"
            accessibilityState={{ selected: selectedId === point.id }}
            style={[styles.point, selectedId === point.id && styles.selected]}>
            <Text style={styles.label}>{point.nom}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <iframe title="Carte des cabinets médicaux" src={url}
        style={{ width: '100%', flex: 1, minHeight: 300, border: 0 }} loading="lazy" />
    </View>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1 },
  selector: { flexGrow: 0, maxHeight: 60, backgroundColor: '#FFFFFF' },
  points: { padding: 10, gap: 8 },
  point: { borderRadius: 8, borderWidth: 1, borderColor: MedosColors.line, padding: 8 },
  selected: { backgroundColor: MedosColors.mint },
  label: { fontSize: 12, color: MedosColors.ink },
});
