import { SexSelector } from '@/components/sex-selector';
import { useRouter } from 'expo-router';
import { ScreenStatusBar } from '@/components/screen-status-bar';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Cake,
  ChevronRight,
  Droplets,
  FileHeart,
  LogOut,
  MapPin,
  Settings as SettingsIcon,
  ShieldCheck,
  UserPlus,
  Users,
  Venus,
} from 'lucide-react-native';

import { MedosButton } from '@/components/medos-button';
import { MedosTextInput } from '@/components/medos-text-input';
import { Colors, MedosColors, Radius, Shadows, type ThemePalette } from '@/constants/theme';
import { useTabContentBottomPadding } from '@/hooks/use-tab-content-padding';
import { getApiErrorMessage } from '@/lib/api';
import { addPatientInfo, getMyPatientInfo } from '@/services/patient/patient.api';
import { useAuthStore } from '@/store/auth-store';
import { useThemeStore } from '@/store/theme-store';
import { SEX_LABELS, type PatientResponse, type Sex } from '@/types/patient';

function toPatient(info: PatientResponse) {
  return {
    name: info.name,
    date_naissance: info.date_naissance,
    sex: info.sex,
    groupe_sanguin: info.groupe_sanguin,
    ville: info.ville,
    adresse: info.adresse,
  };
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

function computeAge(value: string | null): string {
  if (!value) return '—';
  const birth = new Date(`${value.match(/^\d{4}-\d{2}-\d{2}/)?.[0] ?? value}T00:00:00`);
  if (Number.isNaN(birth.getTime())) return '—';
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const beforeBirthday =
    today.getMonth() < birth.getMonth() ||
    (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate());
  if (beforeBirthday) age -= 1;
  return `${age} ans`;
}

export default function ProfilScreen() {
  const router = useRouter();
  const email = useAuthStore((state) => state.email);
  const logout = useAuthStore((state) => state.logout);
  const mode = useThemeStore((state) => state.mode);
  const isDark = mode === 'dark';
  const colors = Colors[mode];
  const bottomPadding = useTabContentBottomPadding();

  const [patient, setPatient] = useState<{
    name: string;
    date_naissance: string | null;
    sex: Sex | null;
    groupe_sanguin: string | null;
    ville: string | null;
    adresse: string | null;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [sex, setSex] = useState<Sex | ''>('');
  const [naissance, setNaissance] = useState('');
  const [groupe, setGroupe] = useState('');
  const [ville, setVille] = useState('');
  const [adresse, setAdresse] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async (refresh = false) => {
    if (refresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const info = await getMyPatientInfo();
      setPatient(toPatient(info));
    } catch (e) {
      setError((e as Error).message ?? null);
      setPatient(null);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    let active = true;

    getMyPatientInfo()
      .then((info) => {
        if (active) setPatient(toPatient(info));
      })
      .catch((e: unknown) => {
        if (!active) return;
        setError(e instanceof Error ? e.message : null);
        setPatient(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSave = async () => {
    if (!sex.trim() || !naissance.trim() || !groupe.trim() || !ville.trim() || !adresse.trim()) {
      Alert.alert('Champs requis', 'Renseignez toutes les informations médicales.');
      return;
    }
    if (sex !== 'HOME' && sex !== 'FEM') {
      Alert.alert('Sexe requis', 'Sélectionnez Homme ou Femme.');
      return;
    }
    const sexValue = sex;
    setSaving(true);
    try {
      await addPatientInfo({
        date_naissance: naissance.trim(),
        sex: sexValue,
        groupe_sanguin: groupe.trim(),
        ville: ville.trim(),
        adresse: adresse.trim(),
      });
      Alert.alert('Profil complété', 'Vos informations de santé ont bien été enregistrées.');
      load();
    } catch (e) {
      Alert.alert('Erreur', getApiErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
  };

  const displayName = patient?.name ?? email?.split('@')[0] ?? 'Patient';
  const userInitials = initials(displayName);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenStatusBar style="light" />
      <ScrollView
        style={{ backgroundColor: colors.background }}
        contentContainerStyle={[styles.content, { paddingBottom: bottomPadding }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="always"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => load(true)}
            tintColor={MedosColors.teal}
          />
        }>
        <View style={styles.hero}>
          <View style={styles.heroGlow} />
          <View style={styles.heroRing} />

          <View style={styles.heroTop}>
            <Text style={styles.heroTitle}>Mon profil</Text>
            <Pressable
              onPress={() => router.push('/settings')}
              style={({ pressed }) => [styles.settingsButton, pressed && styles.pressed]}
              hitSlop={8}>
              <SettingsIcon size={19} color="#FFFFFF" strokeWidth={2} />
            </Pressable>
          </View>

          <View style={styles.identity}>
            <View style={styles.avatarFrame}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{userInitials || 'P'}</Text>
              </View>
              <View style={styles.verifiedBadge}>
                <ShieldCheck size={12} color="#FFFFFF" strokeWidth={2.4} />
              </View>
            </View>

            <View style={styles.identityCopy}>
              <Text style={styles.name} numberOfLines={1}>
                {displayName}
              </Text>
              <Text style={styles.email} numberOfLines={1}>
                {email ?? 'Espace patient MedOS'}
              </Text>
              <View style={styles.memberPill}>
                <View style={styles.memberDot} />
                <Text style={styles.memberText}>Patient MedOS</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.body}>
          <View
            style={[
              styles.statsCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
              !isDark && Shadows.card,
            ]}>
            <Stat icon={<Cake size={17} color={MedosColors.teal} />} label="Âge" value={computeAge(patient?.date_naissance ?? null)} colors={colors} divider={false} />
            <Stat icon={<Droplets size={17} color={MedosColors.teal} />} label="Groupe" value={patient?.groupe_sanguin ?? '—'} colors={colors} />
            <Stat icon={<Venus size={17} color={MedosColors.teal} />} label="Sexe" value={patient?.sex ? SEX_LABELS[patient.sex] : '—'} colors={colors} />
            <Stat icon={<MapPin size={17} color={MedosColors.teal} />} label="Ville" value={patient?.ville ?? '—'} colors={colors} />
          </View>

          {loading ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color={MedosColors.teal} />
              <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
                Chargement du profil…
              </Text>
            </View>
          ) : patient ? (
            <>
              <View
                style={[
                  styles.card,
                  { backgroundColor: colors.card, borderColor: colors.border },
                  !isDark && Shadows.card,
                ]}>
                <View style={styles.cardHeader}>
                  <View>
                    <Text style={[styles.cardTitle, { color: colors.text }]}>À propos</Text>
                    <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>
                      Informations de santé personnelles
                    </Text>
                  </View>
                  <Pressable onPress={() => router.push('/settings')} hitSlop={8}>
                    <Text style={styles.editLink}>Modifier</Text>
                  </Pressable>
                </View>

                <View style={styles.infoList}>
                  <InfoLine
                    icon={<MapPin size={15} color={MedosColors.teal} />}
                    label="Adresse"
                    value={patient.adresse ?? 'Non renseignée'}
                    colors={colors}
                    isDark={isDark}
                  />
                  <InfoLine
                    icon={<Cake size={15} color={MedosColors.teal} />}
                    label="Date de naissance"
                    value={patient.date_naissance ?? 'Non renseignée'}
                    colors={colors}
                    isDark={isDark}
                    last
                  />
                </View>
              </View>

              <View
                style={[
                  styles.familyCard,
                  { backgroundColor: isDark ? colors.backgroundElement : MedosColors.mint },
                ]}>
                <View style={styles.familyIcon}>
                  <Users size={20} color={MedosColors.tealDark} strokeWidth={1.9} />
                </View>
                <View style={styles.familyCopy}>
                  <Text style={[styles.familyTitle, { color: colors.text }]}>
                    Ma famille
                  </Text>
                  <Text style={[styles.familyText, { color: colors.textSecondary }]}>
                    Rattachez un proche pour réserver ses rendez-vous.
                  </Text>
                </View>
                <Pressable
                  onPress={() =>
                    Alert.alert(
                      'Bientôt disponible',
                      'Le rattachement d’un membre de votre famille sera disponible prochainement.'
                    )
                  }
                  style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}>
                  <UserPlus size={17} color={MedosColors.tealDark} strokeWidth={2.1} />
                </Pressable>
              </View>

              <Pressable
                onPress={() => router.push('/reservation')}
                style={({ pressed }) => [
                  styles.menuRow,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                  },
                  pressed && styles.pressed,
                ]}>
                <View style={styles.menuLeft}>
                  <View style={styles.menuIcon}>
                    <ChevronRight size={17} color={MedosColors.teal} strokeWidth={2.2} />
                  </View>
                  <Text style={[styles.menuLabel, { color: colors.text }]}>
                    Mes rendez-vous
                  </Text>
                </View>
                <Text style={[styles.menuCount, { color: colors.textSecondary }]}>
                  Consulter
                </Text>
              </Pressable>

              <Pressable
                onPress={() => router.push('/dossiers-medicaux')}
                style={({ pressed }) => [
                  styles.menuRow,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                  },
                  pressed && styles.pressed,
                ]}>
                <View style={styles.menuLeft}>
                  <View style={styles.menuIcon}>
                    <FileHeart size={17} color={MedosColors.teal} strokeWidth={2.1} />
                  </View>
                  <Text style={[styles.menuLabel, { color: colors.text }]}>
                    Mes dossiers médicaux
                  </Text>
                </View>
                <Text style={[styles.menuCount, { color: colors.textSecondary }]}>
                  Consulter
                </Text>
              </Pressable>
            </>
          ) : (
            <View
              style={[
                styles.formCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}>
              <View style={styles.formHeader}>
                <View style={styles.formIcon}>
                  <ShieldCheck size={21} color={MedosColors.tealDark} strokeWidth={2} />
                </View>
                <View style={styles.formHeaderCopy}>
                  <Text style={[styles.cardTitle, { color: colors.text }]}>
                    Complétez votre profil
                  </Text>
                  <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>
                    Ces informations sécurisent votre suivi médical.
                  </Text>
                </View>
              </View>

              {error ? (
                <Text style={styles.errorText}>
                  Profil incomplet. Renseignez vos informations pour continuer.
                </Text>
              ) : null}

              <SexSelector value={sex} onChange={setSex} disabled={saving} />
              <MedosTextInput
                label="Date de naissance (AAAA-MM-JJ)"
                placeholder="1990-01-01"
                value={naissance}
                onChangeText={setNaissance}
              />
              <MedosTextInput
                label="Groupe sanguin"
                placeholder="A+"
                value={groupe}
                onChangeText={setGroupe}
              />
              <MedosTextInput
                label="Ville"
                placeholder="Paris"
                value={ville}
                onChangeText={setVille}
              />
              <MedosTextInput
                label="Adresse"
                placeholder="7 rue de la Paix"
                value={adresse}
                onChangeText={setAdresse}
              />
              <MedosButton
                title="Enregistrer mon profil"
                onPress={handleSave}
                loading={saving}
              />
            </View>
          )}

          <Pressable
            onPress={handleLogout}
            style={({ pressed }) => [styles.logoutButton, pressed && styles.pressed]}>
            <LogOut size={17} color={MedosColors.danger} strokeWidth={2.1} />
            <Text style={styles.logoutText}>Se déconnecter</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Stat({
  icon,
  label,
  value,
  colors,
  divider = true,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  colors: ThemePalette;
  divider?: boolean;
}) {
  return (
    <View style={[styles.stat, divider && { borderLeftWidth: 1, borderLeftColor: colors.border }]}>
      <View style={styles.statIcon}>{icon}</View>
      <Text style={[styles.statValue, { color: colors.text }]} numberOfLines={1}>
        {value}
      </Text>
      <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{label}</Text>
    </View>
  );
}




function InfoLine({
  icon,
  label,
  value,
  colors,
  isDark,
  last = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  colors: ThemePalette;
  isDark: boolean;
  last?: boolean;
}) {


  return (
    <View
      style={[
        styles.infoLine,
        { borderBottomColor: colors.border },
        last && styles.infoLineLast,
      ]}>
      <View
        style={[
          styles.infoIcon,
          { backgroundColor: isDark ? colors.backgroundElement : MedosColors.mint },
        ]}>
        {icon}
      </View>
      <View style={styles.infoCopy}>
        <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>{label}</Text>
        <Text style={[styles.infoValue, { color: colors.text }]}>{value}</Text>
      </View>
    </View>
  );
}




// style des composant mobil

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: MedosColors.tealDark,
  },
  content: {
    flexGrow: 1,
  },
  hero: {
    backgroundColor: MedosColors.tealDark,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 64,
    overflow: 'hidden',
  },
  heroGlow: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: MedosColors.cyan,
    opacity: 0.16,
    top: -120,
    right: -80,
  },
  heroRing: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    bottom: -70,
    left: -30,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 22,
  },
  heroTitle: {
    color: '#E8F8F5',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  settingsButton: {
    width: 39,
    height: 39,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.13)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.97 }],
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatarFrame: {
    width: 78,
    height: 78,
  },
  avatar: {
    width: 74,
    height: 74,
    borderRadius: 26,
    backgroundColor: '#FFFFFF',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.36)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: MedosColors.tealDark,
    fontSize: 25,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  verifiedBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 23,
    height: 23,
    borderRadius: 12,
    backgroundColor: MedosColors.teal,
    borderWidth: 2.5,
    borderColor: MedosColors.tealDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  identityCopy: {
    flex: 1,
    gap: 3,
    minWidth: 0,
  },
  name: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: '800',
    letterSpacing: -0.6,
    textTransform: 'capitalize',
  },
  email: {
    color: '#C8E8DF',
    fontSize: 11.5,
    fontWeight: '500',
  },
  memberPill: {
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
  memberDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#8FF0D7',
  },
  memberText: {
    color: '#DDF6EF',
    fontSize: 9,
    fontWeight: '700',
  },
  body: {
    flex: 1,
    backgroundColor: 'transparent',
    paddingHorizontal: 20,
    marginTop: -44,
    paddingBottom: 26,
    gap: 13,
  },
  statsCard: {
    flexDirection: 'row',
    borderRadius: Radius.lg,
    borderWidth: 1,
    paddingVertical: 14,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 4,
  },
  statIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: MedosColors.mint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  statValue: {
    fontSize: 11.5,
    fontWeight: '800',
    textAlign: 'center',
  },
  statLabel: {
    fontSize: 8.5,
    fontWeight: '600',
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 36,
  },
  loadingText: {
    fontSize: 12,
    fontWeight: '500',
  },
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  cardSubtitle: {
    fontSize: 10.5,
    fontWeight: '500',
    marginTop: 2,
  },
  editLink: {
    color: MedosColors.tealDark,
    fontSize: 10.5,
    fontWeight: '800',
    paddingTop: 2,
  },
  infoList: {
    gap: 0,
  },
  infoLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderBottomWidth: 1,
    paddingVertical: 10,
  },
  infoLineLast: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  infoIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoCopy: {
    flex: 1,
    gap: 1,
  },
  infoLabel: {
    fontSize: 9.5,
    fontWeight: '600',
  },
  infoValue: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  familyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderRadius: Radius.lg,
    padding: 14,
  },
  familyIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  familyCopy: {
    flex: 1,
    gap: 1,
  },
  familyTitle: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  familyText: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: '500',
  },
  addButton: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  menuIcon: {
    width: 31,
    height: 31,
    borderRadius: 10,
    backgroundColor: MedosColors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  menuCount: {
    fontSize: 10,
    fontWeight: '600',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 13,
    marginTop: 2,
  },
  logoutText: {
    color: MedosColors.danger,
    fontSize: 12,
    fontWeight: '800',
  },
  formCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: 16,
    gap: 13,
  },
  formHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 2,
  },
  formIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: MedosColors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  formHeaderCopy: {
    flex: 1,
  },
  errorText: {
    color: MedosColors.danger,
    fontSize: 10.5,
    fontWeight: '600',
    lineHeight: 15,
  },
});
