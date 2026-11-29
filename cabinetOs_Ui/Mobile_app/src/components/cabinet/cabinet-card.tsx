import { BadgeCheck, Building2, ChevronRight, MapPin, Users } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, MedosColors, Radius, Shadows } from '@/constants/theme';
import { useThemeStore } from '@/store/theme-store';
import type { CabinetHome } from '@/types/cabinet';

type CabinetCardProps = {
  cabinet: CabinetHome;
  onPress?: (cabinet: CabinetHome) => void;
  selected?: boolean;
};

const LOGO_TONES = [
  { background: '#E8F8F5', foreground: '#117A65' },
  { background: '#EAF2FF', foreground: '#2F6FCC' },
  { background: '#FFF4DF', foreground: '#B7791F' },
  { background: '#F5ECFF', foreground: '#7C3AED' },
];

function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function CabinetCard({ cabinet, onPress, selected = false }: CabinetCardProps) {
  const mode = useThemeStore((state) => state.mode);
  const isDark = mode === 'dark';
  const colors = Colors[mode];
  const tone = LOGO_TONES[cabinet.nom.length % LOGO_TONES.length];

  const content = (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: selected ? MedosColors.teal : colors.border,
        },
        selected && styles.cardSelected,
        !isDark && Shadows.card,
      ]}>
      <View style={styles.mainRow}>
        <View style={[styles.logo, { backgroundColor: isDark ? colors.backgroundSelected : tone.background }]}>
          {cabinet.nom ? (
            <Text style={[styles.logoText, { color: isDark ? '#8FF0D7' : tone.foreground }]}>
              {initials(cabinet.nom)}
            </Text>
          ) : (
            <Building2 size={24} color={tone.foreground} />
          )}
          <View style={styles.logoBadge}>
            <BadgeCheck size={11} color="#FFFFFF" strokeWidth={2.6} />
          </View>
        </View>

        <View style={styles.body}>
          <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
            {cabinet.nom}
          </Text>
          <Text style={styles.specialite} numberOfLines={1}>
            {cabinet.specialite}
          </Text>
          <View style={styles.locationRow}>
            <MapPin size={12} color={colors.textSecondary} strokeWidth={2} />
            <Text style={[styles.location, { color: colors.textSecondary }]} numberOfLines={1}>
              {cabinet.ville ?? cabinet.localisation ?? 'Ville non renseignée'}
            </Text>
          </View>
        </View>

        {onPress ? (
          <View style={styles.chevron}>
            <ChevronRight size={17} color={MedosColors.teal} strokeWidth={2.2} />
          </View>
        ) : null}
      </View>

      <View style={[styles.footer, { borderTopColor: colors.border }]}>
        <View style={[styles.metaPill, { backgroundColor: isDark ? colors.backgroundElement : MedosColors.mist }]}>
          <Users size={12} color={MedosColors.teal} strokeWidth={2.1} />
          <Text style={[styles.metaText, { color: isDark ? '#A9C6BE' : MedosColors.tealDark }]}>
            {cabinet.nombreMedecins} médecin{cabinet.nombreMedecins > 1 ? 's' : ''}
          </Text>
        </View>

        <View style={styles.footerRight}>
          <View style={styles.statusDot} />
          <Text style={[styles.statusText, { color: colors.textSecondary }]}>Cabinet actif</Text>
        </View>
      </View>
    </View>
  );

  if (!onPress) return content;

  return (
    <Pressable
      onPress={() => onPress(cabinet)}
      style={({ pressed }) => [pressed && styles.pressed]}>
      {content}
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
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: 14,
    gap: 13,
  },
  cardSelected: {
    borderWidth: 1.5,
    backgroundColor: MedosColors.mist,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.992 }],
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logo: {
    width: 58,
    height: 58,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.4,
  },
  logoBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: MedosColors.teal,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    gap: 3,
    minWidth: 0,
  },
  name: {
    fontSize: 15.5,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  specialite: {
    fontSize: 11.5,
    fontWeight: '700',
    color: MedosColors.tealDark,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 1,
  },
  location: {
    fontSize: 11,
    fontWeight: '500',
    flex: 1,
  },
  chevron: {
    width: 30,
    height: 30,
    borderRadius: 11,
    backgroundColor: MedosColors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    paddingTop: 10,
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: Radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  metaText: {
    fontSize: 10,
    fontWeight: '700',
  },
  footerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: MedosColors.success,
  },
  statusText: {
    fontSize: 9.5,
    fontWeight: '600',
  },
});
