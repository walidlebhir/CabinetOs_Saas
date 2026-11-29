import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CalendarDays, CalendarX2, Clock, Search } from 'lucide-react-native';

import { MedosButton } from '@/components/medos-button';
import { RendezvousStatusBadge } from '@/components/reservation/rendezvous-status';
import { Colors, MedosColors, Radius, Shadows } from '@/constants/theme';
import { useRendezvous } from '@/hooks/use-rendezvous';
import { useTabContentBottomPadding } from '@/hooks/use-tab-content-padding';
import { useThemeStore } from '@/store/theme-store';
import type { Rendezvous } from '@/types/rendezvous';

type TabKey = 'upcoming' | 'past' | 'cancelled';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'upcoming', label: 'À venir' },
  { key: 'past', label: 'Passés' },
  { key: 'cancelled', label: 'Annulés' },
];

function parseDate(rdv: Rendezvous): Date {
  const value = rdv.dateRendezvous?.match(/^\d{4}-\d{2}-\d{2}/)?.[0] ?? rdv.dateRendezvous;
  return new Date(`${value}T${rdv.heureDebut || '00:00'}`);
}

function startOfToday(): Date {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
}

function groupLabel(value: string): string {
  const date = new Date(
    `${value.match(/^\d{4}-\d{2}-\d{2}/)?.[0] ?? value}T00:00:00`
  );
  if (Number.isNaN(date.getTime())) return value;

  const today = startOfToday();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  if (date.getTime() === today.getTime()) return "Aujourd'hui";
  if (date.getTime() === tomorrow.getTime()) return 'Demain';

  return date.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

function shortDateParts(value: string): { day: string; month: string } {
  const date = new Date(
    `${value.match(/^\d{4}-\d{2}-\d{2}/)?.[0] ?? value}T00:00:00`
  );
  if (Number.isNaN(date.getTime())) return { day: '--', month: '' };
  return {
    day: date.toLocaleDateString('fr-FR', { day: '2-digit' }),
    month: date.toLocaleDateString('fr-FR', { month: 'short' }).replace('.', ''),
  };
}

export default function ReservationScreen() {
  const router = useRouter();
  const { rendezvous, loading, refreshing, error, reload } = useRendezvous();
  const [activeTab, setActiveTab] = useState<TabKey>('upcoming');
  const mode = useThemeStore((state) => state.mode);
  const isDark = mode === 'dark';
  const colors = Colors[mode];
  const bottomPadding = useTabContentBottomPadding();

  const grouped = useMemo(() => {
    const today = startOfToday().getTime();

    const buckets: Record<TabKey, Rendezvous[]> = {
      upcoming: [],
      past: [],
      cancelled: [],
    };

    rendezvous.forEach((rdv) => {
      if (rdv.status === 'ANNULE') {
        buckets.cancelled.push(rdv);
        return;
      }
      if (rdv.status === 'TERMINE' || rdv.status === 'ABSENT' || parseDate(rdv).getTime() < today) {
        buckets.past.push(rdv);
        return;
      }
      buckets.upcoming.push(rdv);
    });

    buckets.upcoming.sort((a, b) => parseDate(a).getTime() - parseDate(b).getTime());
    buckets.past.sort((a, b) => parseDate(b).getTime() - parseDate(a).getTime());
    buckets.cancelled.sort((a, b) => parseDate(b).getTime() - parseDate(a).getTime());

    const visible = buckets[activeTab];
    const map = new Map<string, Rendezvous[]>();

    visible.forEach((rdv) => {
      const key = rdv.dateRendezvous?.match(/^\d{4}-\d{2}-\d{2}/)?.[0] ?? rdv.dateRendezvous;
      const group = map.get(key) ?? [];
      group.push(rdv);
      map.set(key, group);
    });

    return {
      buckets,
      sections: Array.from(map.entries()),
    };
  }, [rendezvous, activeTab]);

  const activeItems = grouped.buckets[activeTab];

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Mes rendez-vous</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Suivez vos consultations passées et à venir.
        </Text>
      </View>

      <View
        style={[
          styles.tabs,
          { backgroundColor: isDark ? colors.backgroundElement : MedosColors.cloud },
        ]}>
        {TABS.map((tab) => {
          const active = tab.key === activeTab;
          return (
            <Pressable
              key={tab.key}
              onPress={() => setActiveTab(tab.key)}
              style={[styles.tab, active && styles.tabActive]}>
              <Text style={[styles.tabText, { color: active ? colors.text : colors.textSecondary }]}>
                {tab.label}
              </Text>
              <View
                style={[
                  styles.tabCount,
                  {
                    backgroundColor: active ? MedosColors.mint : 'transparent',
                  },
                ]}>
                <Text
                  style={[
                    styles.tabCountText,
                    { color: active ? MedosColors.tealDark : colors.textSecondary },
                  ]}>
                  {grouped.buckets[tab.key].length}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: bottomPadding }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => reload(true)}
            tintColor={MedosColors.teal}
          />
        }>
        {loading && rendezvous.length === 0 ? (
          <View style={styles.centerBox}>
            <ActivityIndicator color={MedosColors.teal} />
            <Text style={[styles.centerText, { color: colors.textSecondary }]}>
              Chargement de vos rendez-vous…
            </Text>
          </View>
        ) : error && rendezvous.length === 0 ? (
          <View style={styles.centerBox}>
            <CalendarX2 size={28} color={MedosColors.teal} strokeWidth={1.8} />
            <Text style={[styles.centerText, { color: colors.textSecondary }]}>{error}</Text>
          </View>
        ) : activeItems.length === 0 ? (
          <View style={styles.emptyBox}>
            <View style={[styles.emptyIcon, { backgroundColor: colors.backgroundElement }]}>
              <CalendarDays size={28} color={MedosColors.teal} strokeWidth={1.8} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              {activeTab === 'upcoming'
                ? 'Aucun rendez-vous à venir'
                : activeTab === 'past'
                  ? 'Aucun rendez-vous passé'
                  : 'Aucun rendez-vous annulé'}
            </Text>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              {activeTab === 'upcoming'
                ? 'Prenez rendez-vous auprès d’un cabinet pour planifier votre prochaine consultation.'
                : 'Les rendez-vous de cette catégorie apparaîtront ici.'}
            </Text>
            {activeTab === 'upcoming' ? (
              <MedosButton
                title="Trouver un cabinet"
                variant="soft"
                size="small"
                onPress={() => router.push('/search')}
                icon={<Search size={16} color={MedosColors.tealDark} strokeWidth={2.2} />}
                style={styles.emptyButton}
              />
            ) : null}
          </View>
        ) : (
          grouped.sections.map(([date, items]) => (
            <View key={date} style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  {groupLabel(date)}
                </Text>
                <View style={styles.sectionLine} />
              </View>

              <View style={styles.sectionList}>
                {items.map((rdv) => {
                  const parts = shortDateParts(rdv.dateRendezvous);
                  return (
                    <View
                      key={rdv.id}
                      style={[
                        styles.card,
                        {
                          backgroundColor: colors.card,
                          borderColor: colors.border,
                        },
                        !isDark && Shadows.card,
                      ]}>
                      <View
                        style={[
                          styles.dateTile,
                          {
                            backgroundColor:
                              activeTab === 'cancelled'
                                ? isDark
                                  ? colors.backgroundElement
                                  : '#F3F4F4'
                                : MedosColors.mint,
                          },
                        ]}>
                        <Text
                          style={[
                            styles.dateDay,
                            {
                              color:
                                activeTab === 'cancelled'
                                  ? colors.textSecondary
                                  : MedosColors.tealDark,
                            },
                          ]}>
                          {parts.day}
                        </Text>
                        <Text
                          style={[
                            styles.dateMonth,
                            {
                              color:
                                activeTab === 'cancelled'
                                  ? colors.textSecondary
                                  : MedosColors.tealDark,
                            },
                          ]}>
                          {parts.month}
                        </Text>
                      </View>

                      <View style={styles.cardBody}>
                        <View style={styles.cardTop}>
                          <Text
                            style={[styles.doctor, { color: colors.text }]}
                            numberOfLines={1}>
                            {rdv.nomMedecin}
                          </Text>
                          <RendezvousStatusBadge status={rdv.status} />
                        </View>
                        <Text style={styles.motif} numberOfLines={1}>
                          {rdv.motif || 'Consultation médicale'}
                        </Text>
                        <View style={styles.timeRow}>
                          <Clock size={12} color={colors.textSecondary} strokeWidth={2} />
                          <Text style={[styles.time, { color: colors.textSecondary }]}>
                            {rdv.heureDebut}
                            {rdv.heureFin ? ` – ${rdv.heureFin}` : ''}
                          </Text>
                        </View>
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}


// style


const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 15,
    gap: 3,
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
  tabs: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 18,
    padding: 4,
    borderRadius: Radius.md,
  },
  tab: {
    flex: 1,
    height: 38,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderRadius: 12,
  },
  tabActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: MedosColors.tealDark,
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 2,
  },
  tabText: {
    fontSize: 11,
    fontWeight: '700',
  },
  tabCount: {
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabCountText: {
    fontSize: 9,
    fontWeight: '800',
  },
  content: {
    paddingHorizontal: 20,
    flexGrow: 1,
  },
  centerBox: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingTop: 60,
    paddingHorizontal: 24,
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
    paddingHorizontal: 20,
    gap: 9,
  },
  emptyIcon: {
    width: 68,
    height: 68,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.3,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 12.5,
    lineHeight: 19,
    fontWeight: '500',
    textAlign: 'center',
    maxWidth: 300,
    marginBottom: 8,
  },
  emptyButton: {
    minWidth: 170,
  },
  section: {
    marginBottom: 18,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'capitalize',
  },
  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: MedosColors.line,
  },
  sectionList: {
    gap: 9,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: 12,
  },
  dateTile: {
    width: 52,
    height: 58,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
  },
  dateDay: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  dateMonth: {
    fontSize: 9,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  cardBody: {
    flex: 1,
    gap: 3,
    minWidth: 0,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  doctor: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '800',
  },
  motif: {
    color: MedosColors.tealDark,
    fontSize: 10.5,
    fontWeight: '600',
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 1,
  },
  time: {
    fontSize: 10.5,
    fontWeight: '600',
  },
});
