import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { MedosColors } from '@/constants/theme';
import type { RendezvousStatus } from '@/types/rendezvous';

const LABELS: Record<RendezvousStatus, string> = {
  EN_ATTENTE: 'En attente',
  CONFIRME: 'Confirmé',
  TERMINE: 'Terminé',
  ANNULE: 'Annulé',
  ABSENT: 'Absent',
};

const COLORS: Record<RendezvousStatus, { bg: string; text: string; dot: string }> = {
  EN_ATTENTE: { bg: '#FFF6DC', text: '#8A5A00', dot: '#D69E00' },
  CONFIRME: { bg: MedosColors.mint, text: MedosColors.tealDark, dot: MedosColors.teal },
  TERMINE: { bg: '#E7F7EC', text: '#176B3A', dot: '#2E9B5B' },
  ANNULE: { bg: '#FDECEC', text: '#9B2C2C', dot: '#D14343' },
  ABSENT: { bg: '#EEF2F4', text: '#52616B', dot: '#7F8C8D' },
};

export function RendezvousStatusBadge({
  status,
}: {
  status: RendezvousStatus;
}) {
  const palette = COLORS[status] ?? COLORS.EN_ATTENTE;
  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }]}>
      <View style={[styles.dot, { backgroundColor: palette.dot }]} />
      <ThemedText style={[styles.text, { color: palette.text }]}>
        {LABELS[status] ?? status}
      </ThemedText>
    </View>
  );
}

export function formatDate(value: string): string {
  const d = new Date(value + 'T00:00:00');
  if (isNaN(d.getTime())) return value;
  return d.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  text: {
    fontSize: 9.5,
    fontWeight: '800',
  },
});
