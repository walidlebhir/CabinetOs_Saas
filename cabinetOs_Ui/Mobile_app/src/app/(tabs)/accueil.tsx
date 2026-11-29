import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowRight,
  Baby,
  Bell,
  Bone,
  Brain,
  CalendarDays,
  ChevronRight,
  Eye,
  HeartPulse,
  Search,
  Sparkles,
  Stethoscope,
  Venus,
} from 'lucide-react-native';
import Svg, { Path } from 'react-native-svg';

import { CabinetCard } from '@/components/cabinet/cabinet-card';
import { RendezvousStatusBadge } from '@/components/reservation/rendezvous-status';
import { Colors, MedosColors, Radius, Shadows } from '@/constants/theme';
import { useCabinets } from '@/hooks/use-cabinets';
import { useRendezvous } from '@/hooks/use-rendezvous';
import { useTabContentBottomPadding } from '@/hooks/use-tab-content-padding';
import { useAuthStore } from '@/store/auth-store';
import { useThemeStore } from '@/store/theme-store';
import type { CabinetHome } from '@/types/cabinet';
import type { Rendezvous } from '@/types/rendezvous';

const SPECIALTIES = [
  { query: 'Cardiologie', label: 'Cardio', icon: HeartPulse, color: '#D64545', tone: '#FDECEC' },
  { query: 'Neurologie', label: 'Neuro', icon: Brain, color: '#7C3AED', tone: '#F2ECFF' },
  { query: 'Pédiatrie', label: 'Pédiatrie', icon: Baby, color: '#B7791F', tone: '#FFF5DE' },
  { query: 'Ophtalmologie', label: 'Ophtalmo', icon: Eye, color: '#2F6FCC', tone: '#EAF2FF' },
  { query: 'Orthopédie', label: 'Ortho', icon: Bone, color: '#C2410C', tone: '#FFEFE5' },
  { query: 'Dermatologie', label: 'Dermato', icon: Sparkles, color: '#BE185D', tone: '#FDEBF3' },
  { query: 'Gynécologie', label: 'Gynéco', icon: Venus, color: '#9333EA', tone: '#F5ECFF' },
  { query: 'Généraliste', label: 'Général', icon: Stethoscope, color: '#117A65', tone: '#E8F8F5' },
];

function displayName(email: string | null): string {
  if (!email) return 'Patient';
  const raw = email.split('@')[0].replace(/[._-]+/g, ' ').trim();
  if (!raw) return 'Patient';
  return raw.charAt(0).toUpperCase() + raw.slice(1);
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

function appointmentDate(rdv: Rendezvous): Date {
  return new Date(`${rdv.dateRendezvous}T${rdv.heureDebut || '00:00'}`);
}

function formatAppointmentDay(rdv: Rendezvous): string {
  const date = appointmentDate(rdv);
  if (Number.isNaN(date.getTime())) return rdv.dateRendezvous;
  const today = new Date();
  const sameDay =
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear();
  if (sameDay) return "Aujourd'hui";
  return date.toLocaleDateString('fr-FR', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  });
}

export default function AccueilScreen() {
  const router = useRouter();
  const email = useAuthStore((state) => state.email);
  const { cabinets, loading, refreshing, error, reload } = useCabinets();
  const { rendezvous } = useRendezvous();
  const mode = useThemeStore((state) => state.mode);
  const isDark = mode === 'dark';
  const colors = Colors[mode];
  const { width } = useWindowDimensions();
  const bottomPadding = useTabContentBottomPadding();

  // Sur les écrans compacts, on réduit légèrement les marges latérales et la
  // largeur des spécialités pour éviter tout chevauchement, sans changer le design.
  const horizontalPadding = width < 360 ? 16 : 20;
  const specialtyWidth = Math.min(
    69,
    Math.max(56, Math.round((width - horizontalPadding * 2 - 33) / 3.7))
  );

  const nextAppointment = useMemo(() => {
    const now = new Date();
    return rendezvous
      .filter(
        (rdv) =>
          (rdv.status === 'CONFIRME' || rdv.status === 'EN_ATTENTE') &&
          appointmentDate(rdv).getTime() >= now.getTime()
      )
      .sort((a, b) => appointmentDate(a).getTime() - appointmentDate(b).getTime())[0];
  }, [rendezvous]);

  const name = displayName(email);

  const openSearch = (specialite?: string) => {
    if (specialite) {
      router.push({ pathname: '/search', params: { specialite } });
      return;
    }
    router.push('/search');
  };

  const handleCabinet = (cabinet: CabinetHome) => {
    router.push(`/cabinet-detail?id=${cabinet.id}`);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingHorizontal: horizontalPadding, paddingBottom: bottomPadding },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => reload(true)}
            tintColor={MedosColors.teal}
          />
        }>
        <View style={styles.header}>
          <View style={styles.identity}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials(name)}</Text>
            </View>
            <View>
              <Text style={[styles.greeting, { color: colors.textSecondary }]}>Bonjour,</Text>
              <Text style={[styles.userName, { color: colors.text }]}>{name}</Text>
            </View>
          </View>

          <Pressable
            onPress={() => router.push('/messages')}
            style={({ pressed }) => [
              styles.bellButton,
              {
                backgroundColor: isDark ? colors.backgroundElement : '#FFFFFF',
                borderColor: colors.border,
              },
              pressed && styles.pressed,
            ]}>
            <Bell size={19} color={MedosColors.teal} strokeWidth={2.1} />
            <View style={styles.bellDot} />
          </Pressable>
        </View>

        <View style={styles.hero}>
          <View style={styles.heroGlow} />
          <View style={styles.heroGlowSmall} />
          <Svg style={StyleSheet.absoluteFill} viewBox="0 0 350 190" pointerEvents="none">
            <Path
              d="M-10 140 H58 l11 -22 15 44 18 -65 16 42 h34 l10 -16 14 29 12 -13 h165"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>

          <View style={styles.heroBadge}>
            <Sparkles size={12} color="#CFF4E9" strokeWidth={2.2} />
            <Text style={styles.heroBadgeText}>Votre santé, en un geste</Text>
          </View>

          <Text style={styles.heroTitle}>
            Trouvez le bon médecin,{'\n'}au bon moment.
          </Text>

          <Pressable
            onPress={() => openSearch()}
            style={({ pressed }) => [styles.searchBar, pressed && styles.searchPressed]}>
            <View style={styles.searchIcon}>
              <Search size={18} color={MedosColors.tealDark} strokeWidth={2.3} />
            </View>
            <View style={styles.searchCopy}>
              <Text style={styles.searchTitle}>Rechercher</Text>
              <Text style={styles.searchHint}>Cabinet, spécialité ou ville</Text>
            </View>
            <View style={styles.searchArrow}>
              <ArrowRight size={17} color="#FFFFFF" strokeWidth={2.4} />
            </View>
          </Pressable>
        </View>

        <Pressable
          onPress={() => router.push('/reservation')}
          style={({ pressed }) => [
            styles.appointmentCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
            !isDark && Shadows.card,
            pressed && styles.pressed,
          ]}>
          <View style={styles.appointmentIcon}>
            <CalendarDays size={21} color={MedosColors.tealDark} strokeWidth={2} />
          </View>

          <View style={styles.appointmentCopy}>
            <Text style={[styles.appointmentEyebrow, { color: colors.textSecondary }]}>
              {nextAppointment ? 'Prochain rendez-vous' : 'Mes rendez-vous'}
            </Text>
            {nextAppointment ? (
              <>
                <Text style={[styles.appointmentDoctor, { color: colors.text }]} numberOfLines={1}>
                  {nextAppointment.nomMedecin}
                </Text>
                <Text style={styles.appointmentMeta} numberOfLines={1}>
                  {formatAppointmentDay(nextAppointment)} · {nextAppointment.heureDebut}
                  {nextAppointment.heureFin ? ` – ${nextAppointment.heureFin}` : ''}
                </Text>
              </>
            ) : (
              <>
                <Text style={[styles.appointmentDoctor, { color: colors.text }]}>
                  Planifiez votre consultation
                </Text>
                <Text style={styles.appointmentMeta}>Choisissez un cabinet et un créneau.</Text>
              </>
            )}
          </View>

          {nextAppointment ? (
            <RendezvousStatusBadge status={nextAppointment.status} />
          ) : (
            <View style={styles.appointmentArrow}>
              <ChevronRight size={17} color={MedosColors.tealDark} strokeWidth={2.3} />
            </View>
          )}
        </Pressable>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Spécialités</Text>
            <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
              Trouvez le soin adapté à votre besoin
            </Text>
          </View>
          <Pressable onPress={() => openSearch()} hitSlop={8}>
            <Text style={styles.sectionLink}>Tout voir</Text>
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.specialties}>
          {SPECIALTIES.map(({ query, label, icon: Icon, color, tone }) => (
            <Pressable
              key={query}
              onPress={() => openSearch(query)}
              style={({ pressed }) => [
                styles.specialty,
                { width: specialtyWidth },
                pressed && styles.pressed,
              ]}>
              <View
                style={[
                  styles.specialtyIcon,
                  { backgroundColor: isDark ? colors.backgroundElement : tone },
                ]}>
                <Icon size={22} color={color} strokeWidth={1.9} />
              </View>
              <Text style={[styles.specialtyLabel, { color: colors.text }]} numberOfLines={1}>
                {label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Cabinets disponibles</Text>
            <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
              Près de chez vous, sur MedOS
            </Text>
          </View>
          <Pressable onPress={() => openSearch()} hitSlop={8}>
            <Text style={styles.sectionLink}>Voir tout</Text>
          </Pressable>
        </View>

        {loading && cabinets.length === 0 ? (
          <View style={[styles.stateCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <ActivityIndicator color={MedosColors.teal} />
            <Text style={[styles.stateText, { color: colors.textSecondary }]}>
              Chargement des cabinets…
            </Text>
          </View>
        ) : error && cabinets.length === 0 ? (
          <View style={[styles.stateCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.stateText, { color: colors.textSecondary }]}>{error}</Text>
            <Pressable onPress={() => reload()} hitSlop={8}>
              <Text style={styles.retry}>Réessayer</Text>
            </Pressable>
          </View>
        ) : cabinets.length === 0 ? (
          <View style={[styles.stateCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Stethoscope size={24} color={MedosColors.teal} />
            <Text style={[styles.stateText, { color: colors.textSecondary }]}>
              Aucun cabinet disponible pour le moment.
            </Text>
          </View>
        ) : (
          <View style={styles.cabinetList}>
            {cabinets.slice(0, 4).map((cabinet) => (
              <CabinetCard key={cabinet.id} cabinet={cabinet} onPress={handleCabinet} />
            ))}
          </View>
        )}

        <Pressable
          onPress={() => openSearch()}
          style={({ pressed }) => [styles.discoverCard, pressed && styles.pressed]}>
          <View style={styles.discoverIcon}>
            <Stethoscope size={20} color={MedosColors.tealDark} strokeWidth={2} />
          </View>
          <View style={styles.discoverCopy}>
            <Text style={[styles.discoverTitle, { color: colors.text }]}>
              Explorer tout le réseau
            </Text>
            <Text style={[styles.discoverText, { color: colors.textSecondary }]}>
              Parcourez les cabinets et spécialités disponibles.
            </Text>
          </View>
          <ChevronRight size={19} color={MedosColors.teal} strokeWidth={2.2} />
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    paddingTop: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: MedosColors.mint,
    borderWidth: 1,
    borderColor: '#CFEDE5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: MedosColors.tealDark,
    fontSize: 15,
    fontWeight: '900',
  },
  greeting: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  userName: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.4,
    marginTop: 1,
    textTransform: 'capitalize',
  },
  bellButton: {
    width: 43,
    height: 43,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.card,
  },
  bellDot: {
    position: 'absolute',
    top: 11,
    right: 12,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: MedosColors.star,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  pressed: {
    opacity: 0.86,
    transform: [{ scale: 0.99 }],
  },
  hero: {
    borderRadius: Radius.xxl,
    backgroundColor: MedosColors.tealDark,
    padding: 18,
    paddingBottom: 17,
    overflow: 'hidden',
    marginBottom: 14,
    ...Shadows.floating,
  },
  heroGlow: {
    position: 'absolute',
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: MedosColors.cyan,
    opacity: 0.18,
    top: -120,
    right: -40,
  },
  heroGlowSmall: {
    position: 'absolute',
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: '#8FF0D7',
    opacity: 0.1,
    bottom: -70,
    left: -20,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    borderRadius: Radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 13,
  },
  heroBadgeText: {
    color: '#DDF6EF',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    lineHeight: 29,
    fontWeight: '800',
    letterSpacing: -0.7,
    marginBottom: 15,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.md,
    padding: 8,
    paddingRight: 8,
  },
  searchPressed: {
    opacity: 0.96,
    transform: [{ scale: 0.995 }],
  },
  searchIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: MedosColors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchCopy: {
    flex: 1,
  },
  searchTitle: {
    color: MedosColors.ink,
    fontSize: 12.5,
    fontWeight: '800',
  },
  searchHint: {
    color: MedosColors.slate,
    fontSize: 10,
    fontWeight: '500',
    marginTop: 1,
  },
  searchArrow: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: MedosColors.teal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appointmentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: 13,
    marginBottom: 24,
  },
  appointmentIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: MedosColors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appointmentCopy: {
    flex: 1,
    gap: 1,
    minWidth: 0,
  },
  appointmentEyebrow: {
    fontSize: 9.5,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  appointmentDoctor: {
    fontSize: 13,
    fontWeight: '800',
  },
  appointmentMeta: {
    color: MedosColors.tealDark,
    fontSize: 10.5,
    fontWeight: '600',
  },
  appointmentArrow: {
    width: 28,
    height: 28,
    borderRadius: 10,
    backgroundColor: MedosColors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: 13,
  },
  sectionTitle: {
    fontSize: 17.5,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  sectionSubtitle: {
    fontSize: 10.5,
    fontWeight: '500',
    marginTop: 2,
  },
  sectionLink: {
    color: MedosColors.tealDark,
    fontSize: 11,
    fontWeight: '800',
  },
  specialties: {
    gap: 11,
    paddingBottom: 24,
    paddingRight: 4,
  },
  specialty: {
    alignItems: 'center',
    gap: 7,
    flexShrink: 0,
  },
  specialtyIcon: {
    width: 55,
    height: 55,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  specialtyLabel: {
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
  },
  cabinetList: {
    gap: 11,
    marginBottom: 14,
  },
  stateCard: {
    alignItems: 'center',
    gap: 10,
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: 24,
    marginBottom: 14,
  },
  stateText: {
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
  retry: {
    color: MedosColors.tealDark,
    fontSize: 12,
    fontWeight: '800',
  },
  discoverCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: MedosColors.mint,
    borderRadius: Radius.lg,
    padding: 14,
    marginTop: 2,
  },
  discoverIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  discoverCopy: {
    flex: 1,
    gap: 1,
  },
  discoverTitle: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  discoverText: {
    fontSize: 10.5,
    fontWeight: '500',
  },
});
