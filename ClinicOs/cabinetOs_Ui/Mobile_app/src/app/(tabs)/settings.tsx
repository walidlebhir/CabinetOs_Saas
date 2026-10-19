import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Bell,
  ChevronRight,
  ClipboardList,
  FileText,
  Moon,
  PencilLine,
  Sun,
  UserRound,
} from 'lucide-react-native';

import { MedosTextInput } from '@/components/medos-text-input';
import { MedosButton } from '@/components/medos-button';
import { ThemedText } from '@/components/themed-text';
import { MedosColors } from '@/constants/theme';
import { getApiErrorMessage } from '@/lib/api';
import { useThemeStore } from '@/store/theme-store';
import { addPatientInfo, updatePatientInfo } from '@/services/patient/patient.api';
import type { Sex } from '@/types/patient';

export default function SettingsScreen() {
  const router = useRouter();
  const mode = useThemeStore((state) => state.mode);
  const setMode = useThemeStore((state) => state.setMode);
  const isDark = mode === 'dark';

  const [editMode, setEditMode] = useState(false);
  const [sex, setSex] = useState('');
  const [naissance, setNaissance] = useState('');
  const [groupe, setGroupe] = useState('');
  const [ville, setVille] = useState('');
  const [adresse, setAdresse] = useState('');
  const [saving, setSaving] = useState(false);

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
      await updatePatientInfo({
        date_naissance: naissance.trim(),
        sex: sexValue,
        groupe_sanguin: groupe.trim(),
        ville: ville.trim(),
        adresse: adresse.trim(),
      });
      Alert.alert('Enregistré', 'Vos informations ont été mises à jour.');
      setEditMode(false);
    } catch {
      try {
        await addPatientInfo({
          date_naissance: naissance.trim(),
          sex: sexValue,
          groupe_sanguin: groupe.trim(),
          ville: ville.trim(),
          adresse: adresse.trim(),
        });
        Alert.alert('Enregistré', 'Vos informations ont été ajoutées.');
        setEditMode(false);
      } catch (err) {
        Alert.alert('Erreur', getApiErrorMessage(err));
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, isDark && styles.safeDark]} edges={['top', 'bottom']}>
      <View style={[styles.topBar, isDark && styles.topBarDark]}>
        <Pressable onPress={() => router.back()} style={styles.backButton} hitSlop={10}>
          <ArrowLeft size={22} color={isDark ? '#ffffff' : MedosColors.navy} />
        </Pressable>
        <ThemedText style={[styles.topBarTitle, isDark && styles.textLight]}>Paramètres</ThemedText>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <SectionTitle isDark={isDark}>Préférences</SectionTitle>
        <View style={[styles.card, isDark && styles.cardDark]}>
          <SettingRow
            isDark={isDark}
            icon={isDark ? <Moon size={18} color="#19b8c5" /> : <Sun size={18} color={MedosColors.teal} />}
            label="Mode sombre"
            right={
              <Switch
                value={isDark}
                onValueChange={(v) => setMode(v ? 'dark' : 'light')}
                trackColor={{ false: '#dcecef', true: MedosColors.teal }}
                thumbColor="#ffffff"
              />
            }
          />
        </View>

        <SectionTitle isDark={isDark}>Informations personnelles</SectionTitle>
        <View style={[styles.card, isDark && styles.cardDark]}>
          <SettingRow
            isDark={isDark}
            icon={<UserRound size={18} color={MedosColors.teal} />}
            label="Modifier mes informations"
            onPress={() => setEditMode((v) => !v)}
            right={<ChevronRight size={18} color={isDark ? '#8fb3c2' : MedosColors.slate} />}
          />
        </View>

        {editMode ? (
          <View style={[styles.card, styles.editCard, isDark && styles.cardDark]}>
            <MedosTextInput label="Sexe (HOMME / FEMME)" placeholder="HOMME" value={sex} onChangeText={setSex} />
            <MedosTextInput label="Date de naissance (AAAA-MM-JJ)" placeholder="1990-01-01" value={naissance} onChangeText={setNaissance} />
            <MedosTextInput label="Groupe sanguin" placeholder="A+" value={groupe} onChangeText={setGroupe} />
            <MedosTextInput label="Ville" placeholder="Paris" value={ville} onChangeText={setVille} />
            <MedosTextInput label="Adresse" placeholder="7 rue de la Paix" value={adresse} onChangeText={setAdresse} />
            <MedosButton title="Enregistrer les modifications" onPress={handleSave} loading={saving} />
          </View>
        ) : null}

        <SectionTitle isDark={isDark}>Mes services</SectionTitle>
        <View style={[styles.card, isDark && styles.cardDark]}>
          <SettingRow
            isDark={isDark}
            icon={<ClipboardList size={18} color={MedosColors.teal} />}
            label="Mes rendez-vous"
            onPress={() => router.push('/reservation')}
            right={<ChevronRight size={18} color={isDark ? '#8fb3c2' : MedosColors.slate} />}
          />
          <SettingRow
            isDark={isDark}
            icon={<FileText size={18} color={MedosColors.teal} />}
            label="Dossier médical"
            onPress={() => Alert.alert('Bientôt disponible', 'Votre dossier médical sera consultable ici prochainement.')}
            right={<ChevronRight size={18} color={isDark ? '#8fb3c2' : MedosColors.slate} />}
          />
          <SettingRow
            isDark={isDark}
            icon={<PencilLine size={18} color={MedosColors.teal} />}
            label="Ordonnances"
            onPress={() => Alert.alert('Bientôt disponible', 'Vos ordonnances seront consultables ici prochainement.')}
            right={<ChevronRight size={18} color={isDark ? '#8fb3c2' : MedosColors.slate} />}
          />
          <SettingRow
            isDark={isDark}
            icon={<Bell size={18} color={MedosColors.teal} />}
            label="Notifications"
            onPress={() => Alert.alert('Bientôt disponible', 'Vos notifications apparaîtront ici prochainement.')}
            right={<ChevronRight size={18} color={isDark ? '#8fb3c2' : MedosColors.slate} />}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function SectionTitle({ children, isDark }: { children: string; isDark: boolean }) {
  return (
    <ThemedText style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>
      {children}
    </ThemedText>
  );
}

function SettingRow({
  icon,
  label,
  onPress,
  right,
  isDark,
  last = false,
}: {
  icon: React.ReactNode;
  label: string;
  onPress?: () => void;
  right?: React.ReactNode;
  isDark: boolean;
  last?: boolean;
}) {
  const content = (
    <>
      <View style={[styles.settingsIcon, isDark && styles.settingsIconDark]}>{icon}</View>
      <ThemedText style={[styles.settingsLabel, isDark && styles.textLight]}>{label}</ThemedText>
      {right ? <View style={styles.settingsRight}>{right}</View> : null}
    </>
  );

  if (!onPress) {
    return <View style={[styles.settingsRow, isDark && styles.settingsRowDark, last && styles.rowLast]}>{content}</View>;
  }

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.settingsRow,
        isDark && styles.settingsRowDark,
        last && styles.rowLast,
        pressed && { opacity: 0.85 },
      ]}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#ffffff' },
  safeDark: { backgroundColor: '#000000' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#dcecef',
    backgroundColor: '#ffffff',
  },
  topBarDark: { backgroundColor: '#000000', borderBottomColor: '#1f1f1f' },
  backButton: { padding: 4 },
  topBarTitle: { fontSize: 20, fontWeight: '800', color: MedosColors.navy },
  content: { padding: 20, paddingBottom: 40, gap: 10 },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    color: MedosColors.tealDark,
    marginTop: 8,
  },
  sectionTitleDark: { color: '#19b8c5' },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: MedosColors.line,
    overflow: 'hidden',
  },
  cardDark: { backgroundColor: '#111111', borderColor: '#2a2a2a' },
  editCard: { padding: 16, gap: 12, marginTop: 4 },
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: MedosColors.line,
  },
  settingsRowDark: { borderBottomColor: '#2a2a2a' },
  rowLast: { borderBottomWidth: 0 },
  settingsIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: MedosColors.frost,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsIconDark: { backgroundColor: '#0a0a0a' },
  settingsLabel: { flex: 1, fontSize: 15, fontWeight: '600', color: MedosColors.ink },
  settingsRight: { alignItems: 'flex-end' },
  textLight: { color: '#ffffff' },
});
