import { goBackOrReplace } from '@/lib/navigation';
import { ArrowLeft, Building2, ChevronRight, MapPin, ShieldCheck, Stethoscope, Users } from 'lucide-react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors, MedosColors, Radius, Shadows } from '@/constants/theme';
import { getCabinetDetail } from '@/services/cabinet/cabinet.api';
import { useThemeStore } from '@/store/theme-store';
import type { CabinetDetail, MedecinDetail } from '@/types/cabinet';

function initials(value: string): string {
  return value
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export default function CabinetDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [cabinet, setCabinet] = useState<CabinetDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const mode = useThemeStore((state) => state.mode);
  const isDark = mode === 'dark';
  const colors = Colors[mode];

  useEffect(() => {
    if (!id) return;
    let active = true;

    getCabinetDetail(id)
      .then((data) => {
        if (active) setCabinet(data);
      })
      .catch(() => {
        if (active) setError('Impossible de charger le cabinet.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleMedecin = (medecin: MedecinDetail) => {
    router.push(`/medecin-detail?id=${medecin.id}`);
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
        <Text style={[styles.topTitle, { color: colors.text }]}>Cabinet</Text>
        <View style={styles.topSpacer} />
      </View>

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator color={MedosColors.teal} />
          <Text style={[styles.centerText, { color: colors.textSecondary }]}>
            Chargement du cabinet…
          </Text>
        </View>
      ) : error || !cabinet ? (
        <View style={styles.centerBox}>
          <Building2 size={30} color={MedosColors.teal} strokeWidth={1.8} />
          <Text style={[styles.centerText, { color: colors.textSecondary }]}>
            {error ?? 'Cabinet introuvable'}
          </Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.hero}>
            <View style={styles.heroGlow} />
            <View style={styles.heroRing} />

            <View style={styles.heroTop}>
              <View style={styles.logo}>
                <Text style={styles.logoText}>{initials(cabinet.nom)}</Text>
                <View style={styles.logoBadge}>
                  <ShieldCheck size={12} color="#FFFFFF" strokeWidth={2.4} />
                </View>
              </View>
              <View style={styles.verifiedPill}>
                <View style={styles.verifiedDot} />
                <Text style={styles.verifiedText}>Cabinet MedOS</Text>
              </View>
            </View>

            <Text style={styles.name}>{cabinet.nom}</Text>
            <Text style={styles.specialite}>{cabinet.specialite}</Text>

            <View style={styles.heroMeta}>
              <View style={styles.heroMetaItem}>
                <MapPin size={13} color="#C8E8DF" strokeWidth={2} />
                <Text style={styles.heroMetaText}>
                  {cabinet.ville ?? cabinet.localisation ?? 'Ville non renseignée'}
                </Text>
              </View>
              <View style={styles.heroMetaDivider} />
              <View style={styles.heroMetaItem}>
                <Users size={13} color="#C8E8DF" strokeWidth={2} />
                <Text style={styles.heroMetaText}>
                  {cabinet.medecins.length} médecin{cabinet.medecins.length > 1 ? 's' : ''}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.sectionHeader}>
            <View>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Notre équipe</Text>
              <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
                Choisissez un praticien pour consulter ses disponibilités.
              </Text>
            </View>
            <View style={styles.countPill}>
              <Text style={styles.countText}>{cabinet.medecins.length}</Text>
            </View>
          </View>

          {cabinet.medecins.length === 0 ? (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}>
              <Stethoscope size={26} color={MedosColors.teal} strokeWidth={1.8} />
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                Aucun médecin renseigné
              </Text>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                L’équipe de ce cabinet sera bientôt disponible.
              </Text>
            </View>
          ) : (
            <View style={styles.list}>
              {cabinet.medecins.map((medecin, index) => {
                const name = `Dr ${medecin.prenom} ${medecin.nom}`;
                return (
                  <Pressable
                    key={medecin.id}
                    onPress={() => handleMedecin(medecin)}
                    style={({ pressed }) => [
                      styles.medecinCard,
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.border,
                      },
                      !isDark && Shadows.card,
                      pressed && styles.pressed,
                    ]}>
                    <View
                      style={[
                        styles.avatar,
                        {
                          backgroundColor: isDark
                            ? colors.backgroundElement
                            : index % 2 === 0
                              ? MedosColors.mint
                              : '#EAF2FF',
                        },
                      ]}>
                      <Text
                        style={[
                          styles.avatarText,
                          { color: index % 2 === 0 ? MedosColors.tealDark : '#2F6FCC' },
                        ]}>
                        {initials(`${medecin.prenom} ${medecin.nom}`)}
                      </Text>
                    </View>

                    <View style={styles.medecinCopy}>
                      <Text style={[styles.medecinName, { color: colors.text }]} numberOfLines={1}>
                        {name}
                      </Text>
                      <Text style={styles.medecinSpec} numberOfLines={1}>
                        {medecin.specialite}
                      </Text>
                      <View style={styles.experienceRow}>
                        <Stethoscope size={11} color={colors.textSecondary} strokeWidth={2} />
                        <Text style={[styles.experience, { color: colors.textSecondary }]}>
                          {medecin.anneesExperience} ans d’expérience
                        </Text>
                      </View>
                    </View>

                    <View style={styles.bookButton}>
                      <ChevronRight size={17} color={MedosColors.teal} strokeWidth={2.3} />
                    </View>
                  </Pressable>
                );
              })}
            </View>
          )}

          <View style={styles.noteCard}>
            <ShieldCheck size={18} color={MedosColors.tealDark} strokeWidth={2} />
            <Text style={styles.noteText}>
              Les rendez-vous sont confirmés directement par le cabinet via MedOS.
            </Text>
          </View>
        </ScrollView>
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
    paddingBottom: 34,
    gap: 20,
  },
  hero: {
    backgroundColor: MedosColors.tealDark,
    borderRadius: Radius.xxl,
    padding: 18,
    overflow: 'hidden',
    ...Shadows.floating,
  },
  heroGlow: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: MedosColors.cyan,
    opacity: 0.16,
    top: -110,
    right: -50,
  },
  heroRing: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    bottom: -70,
    left: -25,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  logo: {
    width: 58,
    height: 58,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.4,
  },
  logoBadge: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: MedosColors.teal,
    borderWidth: 2,
    borderColor: MedosColors.tealDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  verifiedDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#8FF0D7',
  },
  verifiedText: {
    color: '#DDF6EF',
    fontSize: 8.5,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  name: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '800',
    letterSpacing: -0.7,
  },
  specialite: {
    color: '#C8E8DF',
    fontSize: 12.5,
    fontWeight: '600',
    marginTop: 2,
    marginBottom: 14,
  },
  heroMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: Radius.md,
    paddingHorizontal: 11,
    paddingVertical: 10,
  },
  heroMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexShrink: 1,
  },
  heroMetaText: {
    color: '#E8F8F5',
    fontSize: 10.5,
    fontWeight: '600',
  },
  heroMetaDivider: {
    width: 1,
    height: 15,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  sectionSubtitle: {
    fontSize: 10.5,
    fontWeight: '500',
    marginTop: 2,
    maxWidth: 280,
  },
  countPill: {
    minWidth: 27,
    height: 27,
    borderRadius: 9,
    backgroundColor: MedosColors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    color: MedosColors.tealDark,
    fontSize: 11,
    fontWeight: '800',
  },
  list: {
    gap: 10,
  },
  medecinCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: 13,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  medecinCopy: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  medecinName: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  medecinSpec: {
    color: MedosColors.tealDark,
    fontSize: 10.5,
    fontWeight: '700',
  },
  experienceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 1,
  },
  experience: {
    fontSize: 9.5,
    fontWeight: '500',
  },
  bookButton: {
    width: 30,
    height: 30,
    borderRadius: 11,
    backgroundColor: MedosColors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCard: {
    alignItems: 'center',
    gap: 7,
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: 28,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  emptyText: {
    fontSize: 11.5,
    fontWeight: '500',
    textAlign: 'center',
  },
  noteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    backgroundColor: MedosColors.mint,
    borderRadius: Radius.md,
    padding: 13,
  },
  noteText: {
    flex: 1,
    color: MedosColors.tealDark,
    fontSize: 10.5,
    lineHeight: 16,
    fontWeight: '600',
  },
});
