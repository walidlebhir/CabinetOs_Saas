import { goBackOrReplace } from '@/lib/navigation';
import { ArrowLeft, CalendarDays, Check, Clock, ShieldCheck, Stethoscope } from 'lucide-react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MedosButton } from '@/components/medos-button';
import { MedosTextInput } from '@/components/medos-text-input';
import { Colors, MedosColors, Radius, Shadows } from '@/constants/theme';
import { getApiErrorMessage } from '@/lib/api';
import { getMedecinProfil } from '@/services/medecin/medecin.api';
import { getMyPatientInfo } from '@/services/patient/patient.api';
import { createRendezvous } from '@/services/rendezvous/rendezvous.api';
import { useThemeStore } from '@/store/theme-store';
import type { MedecinProfilDetail } from '@/types/cabinet';

type Slot = {
  start: string;
  end: string;
};

const WEEKDAYS = ['DIMANCHE', 'LUNDI', 'MARDI', 'MERCREDI', 'JEUDI', 'VENDREDI', 'SAMEDI'];
const PERIODS = [
  { key: 'morning', label: 'Matin' },
  { key: 'afternoon', label: 'Après-midi' },
  { key: 'evening', label: 'Soir' },
] as const;

function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseMinutes(value: string | null): number | null {
  if (!value) return null;
  const match = value.match(/^(\d{1,2}):(\d{2})/);
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

function toTime(minutes: number): string {
  const hours = `${Math.floor(minutes / 60)}`.padStart(2, '0');
  const mins = `${minutes % 60}`.padStart(2, '0');
  return `${hours}:${mins}`;
}

function hasAvailabilityForDay(medecin: MedecinProfilDetail, date: Date): boolean {
  const day = WEEKDAYS[date.getDay()];
  return medecin.disponibilites.some(
    (dispo) => dispo.joursemaine === day && dispo.actif !== false
  );
}

function buildSlots(medecin: MedecinProfilDetail, date: Date): Slot[] {
  const day = WEEKDAYS[date.getDay()];
  const matching = medecin.disponibilites.filter(
    (dispo) => dispo.joursemaine === day && dispo.actif !== false
  );

  const slots: Slot[] = [];
  matching.forEach((dispo) => {
    const start = parseMinutes(dispo.heurDebut);
    const end = parseMinutes(dispo.heurFin);
    if (start === null || end === null) return;

    const duration = dispo.dureCreneau > 0 ? dispo.dureCreneau : 30;
    const pauseStart = parseMinutes(dispo.pauseDebut);
    const pauseEnd = parseMinutes(dispo.pauseFin);

    for (let cursor = start; cursor + duration <= end; cursor += duration) {
      const overlapsPause =
        pauseStart !== null &&
        pauseEnd !== null &&
        cursor < pauseEnd &&
        cursor + duration > pauseStart;
      if (!overlapsPause) {
        slots.push({ start: toTime(cursor), end: toTime(cursor + duration) });
      }
    }
  });

  return Array.from(new Map(slots.map((slot) => [slot.start, slot])).values()).sort((a, b) =>
    a.start.localeCompare(b.start)
  );
}

function periodOf(slot: Slot): (typeof PERIODS)[number]['key'] {
  const hour = Number(slot.start.slice(0, 2));
  if (hour < 12) return 'morning';
  if (hour < 17) return 'afternoon';
  return 'evening';
}

function initials(value: string): string {
  return value
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function prettyDate(value: string): string {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

export default function MedecinDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [medecin, setMedecin] = useState<MedecinProfilDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState(() => toISODate(new Date()));
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [motif, setMotif] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const mode = useThemeStore((state) => state.mode);
  const isDark = mode === 'dark';
  const colors = Colors[mode];

  useEffect(() => {
    if (!id) return;
    let active = true;

    getMedecinProfil(id)
      .then((data) => {
        if (active) setMedecin(data);
      })
      .catch(() => {
        if (active) setError('Impossible de charger le médecin.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const days = useMemo(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    return Array.from({ length: 14 }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      return date;
    });
  }, []);

  const selectedDateObject = useMemo(
    () => new Date(`${selectedDate}T00:00:00`),
    [selectedDate]
  );

  const slots = useMemo(
    () => (medecin ? buildSlots(medecin, selectedDateObject) : []),
    [medecin, selectedDateObject]
  );

  const slotsByPeriod = useMemo(
    () =>
      PERIODS.map((period) => ({
        ...period,
        slots: slots.filter((slot) => periodOf(slot) === period.key),
      })).filter((group) => group.slots.length > 0),
    [slots]
  );

  const handleDate = (date: Date) => {
    setSelectedDate(toISODate(date));
    setSelectedSlot(null);
  };

  const handleBook = async () => {
    if (!medecin) return;
    if (!selectedSlot) {
      Alert.alert('Créneau requis', 'Choisissez une date et une heure de consultation.');
      return;
    }
    setSubmitting(true);
    try {
      const patient = await getMyPatientInfo();
      await createRendezvous({
        id_patient: patient.id,
        id_medecin: medecin.id,
        date_rendezvous: selectedDate,
        heur_debut: selectedSlot.start,
        heur_fin: selectedSlot.end,
        motif: motif.trim() || undefined,
      });
      Alert.alert('Rendez-vous réservé', 'Votre demande a bien été transmise au cabinet.', [
        { text: 'Voir mes rendez-vous', onPress: () => router.replace('/reservation') },
      ]);
    } catch (e) {
      Alert.alert('Réservation impossible', getApiErrorMessage(e));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      <View style={[styles.topBar, { borderBottomColor: colors.border }]}>
        <Pressable
          onPress={() => goBackOrReplace('/search')}
          style={({ pressed }) => [
            styles.back,
            { backgroundColor: isDark ? colors.backgroundElement : MedosColors.mint },
            pressed && styles.pressed,
          ]}
          hitSlop={8}>
          <ArrowLeft size={20} color={colors.text} strokeWidth={2.2} />
        </Pressable>
        <Text style={[styles.topTitle, { color: colors.text }]}>Prendre rendez-vous</Text>
        <View style={styles.topSpacer} />
      </View>

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator color={MedosColors.teal} />
          <Text style={[styles.centerText, { color: colors.textSecondary }]}>
            Chargement des disponibilités…
          </Text>
        </View>
      ) : error || !medecin ? (
        <View style={styles.centerBox}>
          <Stethoscope size={30} color={MedosColors.teal} strokeWidth={1.8} />
          <Text style={[styles.centerText, { color: colors.textSecondary }]}>
            {error ?? 'Médecin introuvable'}
          </Text>
        </View>
      ) : (
        <>
          <ScrollView
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled">
            <View style={styles.hero}>
              <View style={styles.heroGlow} />
              <View style={styles.doctorTop}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {initials(`${medecin.prenom} ${medecin.nom}`)}
                  </Text>
                </View>
                <View style={styles.doctorCopy}>
                  <Text style={styles.doctorName} numberOfLines={1}>
                    Dr {medecin.prenom} {medecin.nom}
                  </Text>
                  <Text style={styles.specialty}>{medecin.specialite}</Text>
                  <View style={styles.experiencePill}>
                    <Stethoscope size={10} color="#DDF6EF" strokeWidth={2.2} />
                    <Text style={styles.experienceText}>
                      {medecin.anneesExperience} ans d’expérience
                    </Text>
                  </View>
                </View>
              </View>

              {medecin.biographie ? (
                <View style={styles.bioBox}>
                  <Text style={styles.bioLabel}>À propos du praticien</Text>
                  <Text style={styles.bioText} numberOfLines={4}>
                    {medecin.biographie}
                  </Text>
                </View>
              ) : null}
            </View>

            <View>
              <View style={styles.sectionHeader}>
                <View>
                  <Text style={[styles.sectionTitle, { color: colors.text }]}>
                    Choisir une date
                  </Text>
                  <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
                    Disponibilités sur les 14 prochains jours
                  </Text>
                </View>
                <CalendarDays size={19} color={MedosColors.teal} strokeWidth={2} />
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.days}>
                {days.map((date) => {
                  const iso = toISODate(date);
                  const active = iso === selectedDate;
                  const available = hasAvailabilityForDay(medecin, date);
                  const isToday = iso === toISODate(new Date());
                  return (
                    <Pressable
                      key={iso}
                      onPress={() => handleDate(date)}
                      style={[
                        styles.day,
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
                          styles.dayWeek,
                          { color: active ? '#DDF6EF' : colors.textSecondary },
                        ]}>
                        {isToday
                          ? 'Auj.'
                          : date
                              .toLocaleDateString('fr-FR', { weekday: 'short' })
                              .replace('.', '')}
                      </Text>
                      <Text style={[styles.dayNumber, { color: active ? '#FFFFFF' : colors.text }]}>
                        {date.getDate()}
                      </Text>
                      <Text
                        style={[
                          styles.dayMonth,
                          { color: active ? '#DDF6EF' : colors.textSecondary },
                        ]}>
                        {date
                          .toLocaleDateString('fr-FR', { month: 'short' })
                          .replace('.', '')}
                      </Text>
                      <View
                        style={[
                          styles.availabilityDot,
                          {
                            backgroundColor: active
                              ? '#8FF0D7'
                              : available
                                ? MedosColors.teal
                                : 'transparent',
                          },
                        ]}
                      />
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            <View>
              <View style={styles.sectionHeader}>
                <View>
                  <Text style={[styles.sectionTitle, { color: colors.text }]}>
                    Créneaux disponibles
                  </Text>
                  <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
                    {prettyDate(selectedDate)}
                  </Text>
                </View>
                <Clock size={19} color={MedosColors.teal} strokeWidth={2} />
              </View>

              {slots.length === 0 ? (
                <View
                  style={[
                    styles.noSlots,
                    { backgroundColor: colors.card, borderColor: colors.border },
                  ]}>
                  <CalendarDays size={22} color={MedosColors.teal} strokeWidth={1.8} />
                  <Text style={[styles.noSlotsTitle, { color: colors.text }]}>
                    Aucun créneau ce jour
                  </Text>
                  <Text style={[styles.noSlotsText, { color: colors.textSecondary }]}>
                    Sélectionnez une autre date pour consulter les disponibilités du
                    praticien.
                  </Text>
                </View>
              ) : (
                <View style={styles.periods}>
                  {slotsByPeriod.map((period) => (
                    <View key={period.key} style={styles.period}>
                      <Text style={[styles.periodTitle, { color: colors.textSecondary }]}>
                        {period.label}
                      </Text>
                      <View style={styles.slotList}>
                        {period.slots.map((slot) => {
                          const active = selectedSlot?.start === slot.start;
                          return (
                            <Pressable
                              key={slot.start}
                              onPress={() => setSelectedSlot(slot)}
                              style={[
                                styles.slot,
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
                                  styles.slotText,
                                  { color: active ? '#FFFFFF' : colors.text },
                                ]}>
                                {slot.start}
                              </Text>
                              {active ? (
                                <Check size={12} color="#FFFFFF" strokeWidth={2.8} />
                              ) : null}
                            </Pressable>
                          );
                        })}
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </View>

            <View
              style={[
                styles.formCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Motif de consultation
              </Text>
              <MedosTextInput
                placeholder="Ex. consultation générale, suivi…"
                value={motif}
                onChangeText={setMotif}
              />
            </View>

            <View style={styles.securityRow}>
              <ShieldCheck size={15} color={MedosColors.tealDark} strokeWidth={2} />
              <Text style={[styles.securityText, { color: colors.textSecondary }]}>
                Votre demande est transmise de façon sécurisée au cabinet.
              </Text>
            </View>
          </ScrollView>

          <View
            style={[
              styles.bottomBar,
              {
                backgroundColor: colors.card,
                borderTopColor: colors.border,
              },
            ]}>
            <View style={styles.bottomCopy}>
              <Text style={[styles.bottomLabel, { color: colors.textSecondary }]}>
                {selectedSlot ? 'Créneau sélectionné' : 'Aucun créneau sélectionné'}
              </Text>
              <Text style={[styles.bottomValue, { color: colors.text }]} numberOfLines={1}>
                {selectedSlot
                  ? `${prettyDate(selectedDate)} · ${selectedSlot.start}`
                  : 'Choisissez une date et une heure'}
              </Text>
            </View>
            <MedosButton
              title="Confirmer"
              size="small"
              onPress={handleBook}
              loading={submitting}
              disabled={!selectedSlot}
              style={styles.confirmButton}
            />
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  back: {
    width: 39,
    height: 39,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  topSpacer: {
    width: 39,
  },
  pressed: {
    opacity: 0.86,
    transform: [{ scale: 0.985 }],
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 30,
  },
  centerText: {
    fontSize: 12.5,
    fontWeight: '500',
    textAlign: 'center',
  },
  content: {
    padding: 20,
    paddingBottom: 24,
    gap: 22,
  },
  hero: {
    backgroundColor: MedosColors.tealDark,
    borderRadius: Radius.xxl,
    padding: 17,
    overflow: 'hidden',
    ...Shadows.floating,
  },
  heroGlow: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: MedosColors.cyan,
    opacity: 0.16,
    top: -105,
    right: -45,
  },
  doctorTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
  },
  avatar: {
    width: 62,
    height: 62,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.24)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.4,
  },
  doctorCopy: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  doctorName: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  specialty: {
    color: '#C8E8DF',
    fontSize: 11.5,
    fontWeight: '600',
  },
  experiencePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: Radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginTop: 3,
  },
  experienceText: {
    color: '#DDF6EF',
    fontSize: 8.5,
    fontWeight: '700',
  },
  bioBox: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.14)',
    gap: 3,
  },
  bioLabel: {
    color: '#8FF0D7',
    fontSize: 8.5,
    fontWeight: '800',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  bioText: {
    color: '#DDF6EF',
    fontSize: 10.5,
    lineHeight: 16,
    fontWeight: '500',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16.5,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  sectionSubtitle: {
    fontSize: 10.5,
    fontWeight: '500',
    marginTop: 2,
  },
  days: {
    gap: 8,
    paddingRight: 4,
  },
  day: {
    width: 58,
    height: 74,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
    paddingTop: 5,
  },
  dayWeek: {
    fontSize: 8.5,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  dayNumber: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  dayMonth: {
    fontSize: 8,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  availabilityDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 2,
  },
  periods: {
    gap: 14,
  },
  period: {
    gap: 8,
  },
  periodTitle: {
    fontSize: 9.5,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  slotList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  slot: {
    minWidth: 74,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  slotText: {
    fontSize: 11,
    fontWeight: '700',
  },
  noSlots: {
    alignItems: 'center',
    gap: 6,
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: 22,
  },
  noSlotsTitle: {
    fontSize: 13,
    fontWeight: '800',
    marginTop: 2,
  },
  noSlotsText: {
    fontSize: 10.5,
    lineHeight: 16,
    fontWeight: '500',
    textAlign: 'center',
    maxWidth: 260,
  },
  formCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: 15,
    gap: 11,
  },
  securityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  securityText: {
    fontSize: 10,
    lineHeight: 15,
    fontWeight: '500',
    flex: 1,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 10,
    borderTopWidth: 1,
  },
  bottomCopy: {
    flex: 1,
    gap: 1,
    minWidth: 0,
  },
  bottomLabel: {
    fontSize: 8.5,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  bottomValue: {
    fontSize: 11.5,
    fontWeight: '800',
    textTransform: 'capitalize',
  },
  confirmButton: {
    minWidth: 130,
  },
});
