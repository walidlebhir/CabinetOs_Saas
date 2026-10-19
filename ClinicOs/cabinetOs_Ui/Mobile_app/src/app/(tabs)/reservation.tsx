import { Calendar } from 'lucide-react-native';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RendezvousStatusBadge } from '@/components/reservation/rendezvous-status';
import { Navbar } from '@/components/navbar';
import { ThemedText } from '@/components/themed-text';
import { MedosColors } from '@/constants/theme';
import { useThemeStore } from '@/store/theme-store';
import { useRendezvous } from '@/hooks/use-rendezvous';
import type { Rendezvous } from '@/types/rendezvous';

function formatDate(value: string): string {
  if (!value) return '—';
  const m = value.match(/^\d{4}-\d{2}-\d{2}/);
  if (!m) return value;
  const [y, mo, d] = m[0].split('-');
  return `${d}/${mo}/${y}`;
}

export default function ReservationScreen() {
  const { rendezvous, loading, refreshing, error, reload } = useRendezvous();
  const mode = useThemeStore((state) => state.mode);
  const isDark = mode === 'dark';

  return (
    <SafeAreaView style={[styles.safeArea, isDark && styles.safeDark]} edges={['top', 'bottom']}>
      <Navbar />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => reload(true)}
            tintColor={isDark ? '#19b8c5' : MedosColors.teal}
          />
        }>
        <View style={styles.header}>
          <ThemedText style={[styles.title, isDark && styles.titleDark]}>Mes rendez-vous</ThemedText>
          <ThemedText style={[styles.subtitle, isDark && styles.subtitleDark]}>Tableau de vos consultations</ThemedText>
        </View>

        {loading && rendezvous.length === 0 ? (
          <ThemedText style={styles.stateText}>Chargement…</ThemedText>
        ) : error && rendezvous.length === 0 ? (
          <ThemedText style={styles.stateText}>{error}</ThemedText>
        ) : rendezvous.length === 0 ? (
          <View style={styles.empty}>
            <View style={[styles.emptyIcon, isDark && styles.emptyIconDark]}>
              <Calendar size={28} color={MedosColors.teal} />
            </View>
            <ThemedText style={styles.emptyTitle}>Aucun rendez-vous</ThemedText>
            <ThemedText style={styles.emptyText}>
              Réservez une consultation auprès de votre médecin.
            </ThemedText>
          </View>
        ) : (
          <View style={[styles.table, isDark && styles.tableDark]}>
            <View style={styles.thead}>
              <ThemedText style={[styles.th, styles.colMedecin]}>Médecin</ThemedText>
              <ThemedText style={[styles.th, styles.colDate]}>Date</ThemedText>
              <ThemedText style={[styles.th, styles.colTime]}>Heure</ThemedText>
              <ThemedText style={[styles.th, styles.colStatus]}>Statut</ThemedText>
            </View>
            {rendezvous.map((rdv: Rendezvous, index) => {
              const striped = index % 2 === 1;
              return (
                <View
                  key={rdv.id}
                  style={[styles.tr, isDark && styles.trDark, striped && (isDark ? styles.trStripedDark : styles.trStriped)]}>
                  <View style={styles.colMedecin}>
                    <ThemedText style={[styles.tdMedecin, isDark && styles.tdMedecinDark]}>
                      {rdv.nomMedecin}
                    </ThemedText>
                    {rdv.motif ? (
                      <ThemedText style={styles.tdMotif} numberOfLines={1}>
                        {rdv.motif}
                      </ThemedText>
                    ) : null}
                  </View>
                  <ThemedText style={[styles.colDate, styles.tdText, isDark && styles.tdTextDark]}>
                    {formatDate(rdv.dateRendezvous)}
                  </ThemedText>
                  <ThemedText style={[styles.colTime, styles.tdTime, isDark && styles.tdTimeDark]}>
                    {rdv.heureDebut} – {rdv.heureFin}
                  </ThemedText>
                  <View style={styles.colStatus}>
                    <RendezvousStatusBadge status={rdv.status} />
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#ffffff' },
  safeDark: { backgroundColor: '#000000' },
  scroll: { flex: 1 },
  content: { padding: 20, paddingTop: 8, paddingBottom: 40 },
  header: { gap: 2, marginBottom: 16, paddingHorizontal: 4 },
  title: { fontSize: 24, fontWeight: '800', color: MedosColors.navy },
  titleDark: { color: '#ffffff' },
  subtitle: { fontSize: 14, color: MedosColors.slate },
  subtitleDark: { color: '#8fb3c2' },
  stateText: { textAlign: 'center', color: MedosColors.slate, marginTop: 40 },
  empty: { alignItems: 'center', gap: 10, marginTop: 40, paddingHorizontal: 20 },
  emptyIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: MedosColors.frost,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyIconDark: { backgroundColor: '#1a1a1a' },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: MedosColors.navy },
  emptyText: { fontSize: 14, color: MedosColors.slate, textAlign: 'center' },
  table: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: MedosColors.line,
    overflow: 'hidden',
    backgroundColor: '#ffffff',
  },
  tableDark: { backgroundColor: '#111111', borderColor: '#2a2a2a' },
  thead: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: MedosColors.navy,
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  th: {
    fontSize: 11,
    fontWeight: '800',
    color: '#ffffff',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  tr: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: MedosColors.line,
  },
  trDark: { borderBottomColor: '#2a2a2a' },
  trStriped: { backgroundColor: MedosColors.mist },
  trStripedDark: { backgroundColor: '#1a1a1a' },
  tdText: { fontSize: 13, fontWeight: '600', color: MedosColors.ink },
  tdTextDark: { color: '#ffffff' },
  tdTime: { fontSize: 12, color: MedosColors.tealDark, fontWeight: '600' },
  tdTimeDark: { color: '#19b8c5' },
  tdMedecin: { fontSize: 13, fontWeight: '700', color: MedosColors.navy },
  tdMedecinDark: { color: '#ffffff' },
  tdMotif: { fontSize: 11, color: MedosColors.slate, marginTop: 2 },
  colMedecin: { flex: 1.4, paddingRight: 8 },
  colDate: { flex: 1, paddingRight: 8 },
  colTime: { flex: 1.2, paddingRight: 8 },
  colStatus: { flex: 1, alignItems: 'flex-end' },
});
