import { Building2, MapPin, Users } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { MedosColors } from '@/constants/theme';
import { useThemeStore } from '@/store/theme-store';
import type { CabinetHome } from '@/types/cabinet';

type CabinetCardProps = {
  cabinet: CabinetHome;
  onPress?: (cabinet: CabinetHome) => void;
  selected?: boolean;
};

export function CabinetCard({ cabinet, onPress, selected = false }: CabinetCardProps) {
  const mode = useThemeStore((state) => state.mode);
  const isDark = mode === 'dark';

  const card = (
    <View
      style={[
        styles.card,
        isDark && styles.cardDark,
        selected && (isDark ? styles.cardSelectedDark : styles.cardSelected),
      ]}>
      <View style={[styles.icon, isDark && styles.iconDark]}>
        <Building2 size={22} color={MedosColors.teal} />
      </View>
      <View style={styles.body}>
        <ThemedText style={[styles.name, isDark && styles.nameDark]}>{cabinet.nom}</ThemedText>
        <ThemedText style={styles.specialite}>{cabinet.specialite}</ThemedText>
        <View style={styles.villeRow}>
          <MapPin size={12} color={isDark ? '#8fb3c2' : MedosColors.slate} />
          <ThemedText style={styles.ville}>{cabinet.ville ?? cabinet.localisation ?? 'Ville non renseignée'}</ThemedText>
        </View>
      </View>
      <View style={styles.meta}>
        <View style={[styles.badge, isDark && styles.badgeDark]}>
          <Users size={11} color={MedosColors.teal} />
          <ThemedText style={styles.badgeText}>{cabinet.nombreMedecins}</ThemedText>
        </View>
        {hasCoords(cabinet) ? (
          <View style={[styles.badge, styles.badgeLoc, isDark && styles.badgeLocDark]}>
            <MapPin size={11} color={isDark ? '#8fb3c2' : MedosColors.slate} />
            <ThemedText style={[styles.badgeLocText, isDark && styles.badgeLocTextDark]}>Localisé</ThemedText>
          </View>
        ) : null}
      </View>
    </View>
  );

  if (!onPress) return card;

  return (
    <Pressable onPress={() => onPress(cabinet)} style={({ pressed }) => pressed && styles.pressed}>
      {card}
    </Pressable>
  );
}

export function hasCoords(
  cabinet: CabinetHome
): cabinet is CabinetHome & { latitude: number; longitude: number } {
  return (
    cabinet.latitude !== null &&
    cabinet.latitude !== undefined &&
    cabinet.longitude !== null &&
    cabinet.longitude !== undefined
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: MedosColors.line,
    padding: 16,
    shadowColor: '#063b5c',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 2,
  },
  cardDark: {
    backgroundColor: '#111111',
    borderColor: '#2a2a2a',
    shadowOpacity: 0,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  cardSelected: {
    borderColor: MedosColors.teal,
    backgroundColor: MedosColors.frost,
  },
  cardSelectedDark: {
    borderColor: MedosColors.teal,
    backgroundColor: '#1a1a1a',
  },
  icon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: MedosColors.frost,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconDark: {
    backgroundColor: '#0a0a0a',
  },
  body: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: MedosColors.navy,
  },
  nameDark: {
    color: '#ffffff',
  },
  specialite: {
    fontSize: 12,
    fontWeight: '600',
    color: MedosColors.tealDark,
  },
  villeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ville: {
    fontSize: 12,
    color: MedosColors.slate,
  },
  meta: {
    alignItems: 'flex-end',
    gap: 6,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: MedosColors.line,
    backgroundColor: MedosColors.frost,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeDark: {
    backgroundColor: '#0a0a0a',
    borderColor: '#2a2a2a',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: MedosColors.tealDark,
  },
  badgeLoc: {
    backgroundColor: '#ffffff',
    borderColor: MedosColors.line,
  },
  badgeLocDark: {
    backgroundColor: '#0a0a0a',
    borderColor: '#2a2a2a',
  },
  badgeLocText: {
    fontSize: 11,
    fontWeight: '600',
    color: MedosColors.slate,
  },
  badgeLocTextDark: {
    color: '#8fb3c2',
  },
});
