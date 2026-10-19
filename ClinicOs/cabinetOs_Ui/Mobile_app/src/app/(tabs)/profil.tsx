import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Calendar,
  ChevronRight,
  Droplets,
  LogOut,
  MapPin,
  Settings as SettingsIcon,
  Venus,
} from 'lucide-react-native';

import { MedosButton } from '@/components/medos-button';
import { MedosTextInput } from '@/components/medos-text-input';
import { Navbar } from '@/components/navbar';
import { ThemedText } from '@/components/themed-text';
import { MedosColors } from '@/constants/theme';
import { useThemeStore } from '@/store/theme-store';
import { getApiErrorMessage } from '@/lib/api';
import { addPatientInfo, getMyPatientInfo } from '@/services/patient/patient.api';
import { useAuthStore } from '@/store/auth-store';
import type { Sex } from '@/types/patient';

export default function ProfilScreen() {
  const router = useRouter();
  const email = useAuthStore((state) => state.email);
  const logout = useAuthStore((state) => state.logout);
  const mode = useThemeStore((state) => state.mode);
  const isDark = mode === 'dark';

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

  const [sex, setSex] = useState('');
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
      setPatient({
        name: info.name,
        date_naissance: info.date_naissance,
        sex: info.sex,
        groupe_sanguin: info.groupe_sanguin,
        ville: info.ville,
        adresse: info.adresse,
      });
    } catch (e) {
      setError((e as Error).message ?? null);
      setPatient(null);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async () => {
    if (!sex.trim() || !naissance.trim() || !groupe.trim() || !ville.trim() || !adresse.trim()) {
      Alert.alert('Champs requis', 'Renseignez sexe, date de naissance, groupe sanguin, ville et adresse.');
      return;
    }
    const sexValue = sex.trim().toUpperCase() as Sex;
    if (sexValue !== 'HOMME' && sexValue !== 'FEMME') {
      Alert.alert('Erreur', 'Le sexe doit être HOMME ou FEMME.');
      return;
    }
    setSaving(true);
    try {
      await addPatientInfo({
        date_naissance: naissance.trim(),
        sex: sexValue,
        groupe_sanguin: groupe.trim(),
        ville: ville.trim(),
        adresse: adresse.trim(),
      });
      Alert.alert('Enregistré', 'Votre profil a été complété.');
      load();
    } catch (e) {
      Alert.alert('Erreur', getApiErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/');
  };

  const initials = patient
    ? patient.name
        .split(' ')
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : email
    ? email[0].toUpperCase()
    : 'U';

  return (
    <SafeAreaView style={[styles.safeArea, isDark && styles.safeDark]} edges={['top', 'bottom']}>
      <Navbar />
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => load(true)}
            tintColor={isDark ? '#19b8c5' : MedosColors.teal}
          />
        }>
        <PressableRow
          isDark={isDark}
          icon={<SettingsIcon size={18} color={MedosColors.teal} />}
          label="Paramètres"
          onPress={() => router.push('/settings')}
        />

        {loading ? (
          <ThemedText style={styles.center}>Chargement…</ThemedText>
        ) : patient ? (
          <>
            <View style={[styles.headerCard, isDark && styles.cardBgDark]}>
              <View style={styles.avatar}>
                <ThemedText style={styles.avatarText}>{initials}</ThemedText>
              </View>
              <View style={styles.headerInfo}>
                <ThemedText style={[styles.name, isDark && styles.textLight]}>{patient.name}</ThemedText>
                <ThemedText style={styles.email}>{email ?? ''}</ThemedText>
              </View>
            </View>

            <View style={[styles.card, isDark && styles.cardDark]}>
              <ThemedText style={[styles.cardTitle, isDark && styles.textLight]}>
                Informations médicales
              </ThemedText>
              <InfoRow isDark={isDark} icon={<Calendar size={15} color={MedosColors.teal} />} label="Date de naissance" value={patient.date_naissance ?? '—'} />
              <InfoRow isDark={isDark} icon={<Venus size={15} color={MedosColors.teal} />} label="Sexe" value={patient.sex ?? '—'} />
              <InfoRow isDark={isDark} icon={<Droplets size={15} color={MedosColors.teal} />} label="Groupe sanguin" value={patient.groupe_sanguin ?? '—'} />
              <InfoRow isDark={isDark} icon={<MapPin size={15} color={MedosColors.teal} />} label="Ville" value={patient.ville ?? '—'} />
              <InfoRow isDark={isDark} icon={<MapPin size={15} color={MedosColors.teal} />} label="Adresse" value={patient.adresse ?? '—'} />
              <View style={styles.editHint}>
                <ThemedText style={styles.editHintText}>
                  Pour modifier vos informations, ouvrez les Paramètres.
                </ThemedText>
              </View>
            </View>

            <View style={styles.logoutWrap}>
              <Pressable
                onPress={handleLogout}
                style={({ pressed }) => [styles.logoutButton, pressed && styles.logoutButtonPressed]}>
                <LogOut size={18} color="#ffffff" />
                <ThemedText style={styles.logoutText}>Se déconnecter</ThemedText>
              </Pressable>
            </View>
          </>
        ) : (
          <View style={styles.completeForm}>
            <View style={[styles.formHeader, isDark && styles.cardBgDark]}>
              <View style={styles.avatar}>
                <ThemedText style={styles.avatarText}>{initials}</ThemedText>
              </View>
              <View style={styles.headerInfo}>
                <ThemedText style={[styles.name, isDark && styles.textLight]}>{email ?? 'Patient'}</ThemedText>
                <ThemedText style={styles.email}>
                  {error ? 'Complétez votre profil' : 'Votre profil est incomplet'}
                </ThemedText>
              </View>
            </View>
            <ThemedText style={styles.formHint}>
              Renseignez ces informations médicales pour finaliser votre compte patient.
            </ThemedText>
            <MedosTextInput label="Sexe (HOMME / FEMME)" placeholder="HOMME" value={sex} onChangeText={setSex} />
            <MedosTextInput label="Date de naissance (AAAA-MM-JJ)" placeholder="1990-01-01" value={naissance} onChangeText={setNaissance} />
            <MedosTextInput label="Groupe sanguin" placeholder="A+" value={groupe} onChangeText={setGroupe} />
            <MedosTextInput label="Ville" placeholder="Paris" value={ville} onChangeText={setVille} />
            <MedosTextInput label="Adresse" placeholder="7 rue de la Paix" value={adresse} onChangeText={setAdresse} />
            <MedosButton title="Enregistrer mon profil" onPress={handleSave} loading={saving} />
            {error ? <ThemedText style={styles.errorText}>{error}</ThemedText> : null}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function PressableRow({
  icon,
  label,
  onPress,
  isDark,
}: {
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
  isDark: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.settingsRow,
        isDark && styles.settingsRowDark,
        pressed && { opacity: 0.85 },
      ]}>
      <View style={styles.settingsLeft}>
        <View style={[styles.settingsIcon, isDark && styles.settingsIconDark]}>{icon}</View>
        <ThemedText style={[styles.settingsText, isDark && styles.textLight]}>{label}</ThemedText>
      </View>
      <ChevronRight size={18} color={isDark ? '#8fb3c2' : MedosColors.slate} />
    </Pressable>
  );
}

function InfoRow({
  icon,
  label,
  value,
  isDark,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  isDark: boolean;
}) {
  return (
    <View style={[styles.infoRow, isDark && styles.infoRowDark]}>
      <View style={[styles.infoIcon, isDark && styles.infoIconDark]}>{icon}</View>
      <View style={styles.infoText}>
        <ThemedText style={styles.infoLabel}>{label}</ThemedText>
        <ThemedText style={[styles.infoValue, isDark && styles.infoValueDark]}>{value}</ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#ffffff' },
  safeDark: { backgroundColor: '#000000' },
  content: { padding: 20, gap: 14, paddingBottom: 40 },
  center: { textAlign: 'center', color: MedosColors.slate, marginTop: 40 },
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: MedosColors.line,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  settingsRowDark: { backgroundColor: '#111111', borderColor: '#2a2a2a' },
  settingsLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  settingsIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: MedosColors.frost,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsIconDark: { backgroundColor: '#0a0a0a' },
  settingsText: { fontSize: 15, fontWeight: '700' },
  headerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: MedosColors.frost,
    borderRadius: 20,
    padding: 20,
  },
  cardBgDark: { backgroundColor: '#1a1a1a' },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: MedosColors.teal,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: MedosColors.teal,
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 3,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '800',
    color: '#ffffff',
  },
  headerInfo: { flex: 1, gap: 2 },
  name: { fontSize: 20, fontWeight: '800', color: MedosColors.navy },
  textLight: { color: '#ffffff' },
  email: { fontSize: 13, color: MedosColors.tealDark, fontWeight: '600' },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: MedosColors.line,
    padding: 20,
    gap: 4,
  },
  cardDark: { backgroundColor: '#111111', borderColor: '#2a2a2a' },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: MedosColors.navy,
    marginBottom: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: MedosColors.line,
  },
  infoRowDark: { borderBottomColor: '#2a2a2a' },
  infoIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: MedosColors.frost,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoIconDark: { backgroundColor: '#0a0a0a' },
  infoText: { flex: 1 },
  infoLabel: { fontSize: 12, color: MedosColors.slate },
  infoValue: { fontSize: 15, fontWeight: '600', color: MedosColors.ink, marginTop: 1 },
  infoValueDark: { color: '#ffffff' },
  editHint: { marginTop: 8 },
  editHintText: { fontSize: 12, color: MedosColors.tealDark },
  logoutWrap: { marginTop: 8 },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#dc2626',
    borderRadius: 14,
    paddingVertical: 14,
    shadowColor: '#dc2626',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 3,
  },
  logoutButtonPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
  logoutText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  formHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: MedosColors.frost,
    borderRadius: 20,
    padding: 20,
  },
  completeForm: { gap: 12 },
  formHint: { fontSize: 13, color: MedosColors.slate, marginTop: 4 },
  errorText: { fontSize: 12, color: '#991b1b', textAlign: 'center' },
});
