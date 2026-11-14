import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Bell,
  ChevronRight,
  ClipboardList,
  FileText,
  LockKeyhole,
  Moon,
  PencilLine,
  ShieldCheck,
  Sun,
  UserRound,
} from 'lucide-react-native';

import { MedosButton } from '@/components/medos-button';
import { MedosTextInput } from '@/components/medos-text-input';
import { Colors, MedosColors, Radius, Shadows } from '@/constants/theme';
import { getApiErrorMessage } from '@/lib/api';
import { addPatientInfo, updatePatientInfo } from '@/services/patient/patient.api';
import { useThemeStore } from '@/store/theme-store';
import type { Sex } from '@/types/patient';

type SettingRowProps = {
  icon: ReactNode;
  label: string;
  description?: string;
  onPress?: () => void;
  right?: ReactNode;
  colors: (typeof Colors)['light'];
  last?: boolean;
};

function SettingRow({
  icon,
  label,
  description,
  onPress,
  right,
  colors,
  last = false,
}: SettingRowProps) {
  const content = (
    <>
      <View style={[styles.rowIcon, { backgroundColor: colors.backgroundElement }]}>
        {icon}
      </View>
      <View style={styles.rowCopy}>
        <Text style={[styles.rowLabel, { color: colors.text }]}>{label}</Text>
        {description ? (
          <Text style={[styles.rowDescription, { color: colors.textSecondary }]}>
            {description}
          </Text>
        ) : null}
      </View>
      {right ? <View style={styles.rowRight}>{right}</View> : null}
    </>
  );

  if (!onPress) {
    return (
      <View style={[styles.row, !last && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
        {content}
      </View>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        !last && { borderBottomWidth: 1, borderBottomColor: colors.border },
        pressed && styles.pressed,
      ]}>
      {content}
    </Pressable>
  );
}

export default function SettingsScreen() {
  const router = useRouter();
  const mode = useThemeStore((state) => state.mode);
  const setMode = useThemeStore((state) => state.setMode);
  const isDark = mode === 'dark';
  const colors = Colors[mode];

  const [editMode, setEditMode] = useState(false);
  const [sex, setSex] = useState('');
  const [naissance, setNaissance] = useState('');
  const [groupe, setGroupe] = useState('');
  const [ville, setVille] = useState('');
  const [adresse, setAdresse] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!sex.trim() || !naissance.trim() || !groupe.trim() || !ville.trim() || !adresse.trim()) {
      Alert.alert(
        'Champs requis',
        'Renseignez sexe, date de naissance, groupe sanguin, ville et adresse.'
      );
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
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['top', 'bottom']}>
      <View style={[styles.topBar, { borderBottomColor: colors.border }]}>
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [
            styles.back,
            {
              backgroundColor: isDark ? colors.backgroundElement : MedosColors.mint,
            },
            pressed && styles.pressed,
          ]}
          hitSlop={8}>
          <ArrowLeft size={20} color={colors.text} strokeWidth={2.2} />
        </Pressable>
        <Text style={[styles.topTitle, { color: colors.text }]}>Paramètres</Text>
        <View style={styles.topIcon}>
          <ShieldCheck size={19} color={MedosColors.teal} strokeWidth={2.1} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="always">
        <View style={[styles.accountCard, isDark && styles.accountCardDark]}>
          <View style={styles.accountGlow} />
          <View style={styles.accountIcon}>
            <LockKeyhole size={19} color="#DDF6EF" strokeWidth={2} />
          </View>
          <View style={styles.accountCopy}>
            <Text style={styles.accountTitle}>Votre compte MedOS</Text>
            <Text style={styles.accountText}>
              Vos données de santé restent privées et protégées.
            </Text>
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Apparence</Text>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
            !isDark && Shadows.card,
          ]}>
          <SettingRow
            colors={colors}
            icon={
              isDark ? (
                <Moon size={19} color={MedosColors.teal} strokeWidth={2} />
              ) : (
                <Sun size={19} color={MedosColors.teal} strokeWidth={2} />
              )
            }
            label="Mode sombre"
            description="Adaptez l’interface à votre confort visuel."
            last
            right={
              <Switch
                value={isDark}
                onValueChange={(value) => setMode(value ? 'dark' : 'light')}
                trackColor={{ false: '#D5E2DE', true: MedosColors.teal }}
                thumbColor="#FFFFFF"
              />
            }
          />
        </View>

        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
          Informations personnelles
        </Text>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
            !isDark && Shadows.card,
          ]}>
          <SettingRow
            colors={colors}
            icon={<UserRound size={19} color={MedosColors.teal} strokeWidth={2} />}
            label="Compléter mon profil"
            description="Sexe, naissance, groupe sanguin et adresse."
            onPress={() => setEditMode((value) => !value)}
            last={!editMode}
            right={
              <ChevronRight
                size={18}
                color={colors.textSecondary}
                style={editMode ? styles.chevronOpen : undefined}
              />
            }
          />

          {editMode ? (
            <View style={[styles.editCard, { borderTopColor: colors.border }]}>
              <MedosTextInput
                label="Sexe (HOMME / FEMME)"
                placeholder="HOMME"
                value={sex}
                onChangeText={setSex}
                autoCapitalize="characters"
              />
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
                title="Enregistrer les modifications"
                onPress={handleSave}
                loading={saving}
              />
            </View>
          ) : null}
        </View>

        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Mes services</Text>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
            !isDark && Shadows.card,
          ]}>
          <SettingRow
            colors={colors}
            icon={<ClipboardList size={19} color={MedosColors.teal} strokeWidth={2} />}
            label="Mes rendez-vous"
            description="Consultez et suivez vos consultations."
            onPress={() => router.push('/reservation')}
            right={<ChevronRight size={18} color={colors.textSecondary} />}
          />
          <SettingRow
            colors={colors}
            icon={<FileText size={19} color={MedosColors.teal} strokeWidth={2} />}
            label="Dossier médical"
            description="Votre historique de santé bientôt disponible."
            onPress={() =>
              Alert.alert(
                'Bientôt disponible',
                'Votre dossier médical sera consultable ici prochainement.'
              )
            }
            right={<ChevronRight size={18} color={colors.textSecondary} />}
          />
          <SettingRow
            colors={colors}
            icon={<PencilLine size={19} color={MedosColors.teal} strokeWidth={2} />}
            label="Ordonnances"
            description="Retrouvez vos prescriptions en ligne."
            onPress={() =>
              Alert.alert(
                'Bientôt disponible',
                'Vos ordonnances seront consultables ici prochainement.'
              )
            }
            right={<ChevronRight size={18} color={colors.textSecondary} />}
          />
          <SettingRow
            colors={colors}
            icon={<Bell size={19} color={MedosColors.teal} strokeWidth={2} />}
            label="Notifications"
            description="Gérez vos rappels et alertes de suivi."
            onPress={() =>
              Alert.alert(
                'Bientôt disponible',
                'Vos notifications apparaîtront ici prochainement.'
              )
            }
            last
            right={<ChevronRight size={18} color={colors.textSecondary} />}
          />
        </View>

        <View style={styles.footer}>
          <ShieldCheck size={15} color={MedosColors.tealDark} strokeWidth={2} />
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>
            MedOS sécurise vos informations personnelles et médicales.
          </Text>
        </View>
      </ScrollView>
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
  topIcon: {
    width: 39,
    height: 39,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.86,
    transform: [{ scale: 0.985 }],
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  accountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: MedosColors.tealDark,
    borderRadius: Radius.xl,
    padding: 16,
    overflow: 'hidden',
    marginBottom: 20,
  },
  accountCardDark: {
    backgroundColor: '#0A2E27',
  },
  accountGlow: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: MedosColors.cyan,
    opacity: 0.17,
    top: -75,
    right: -30,
  },
  accountIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.13)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  accountCopy: {
    flex: 1,
    gap: 2,
  },
  accountTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  accountText: {
    color: '#C8E8DF',
    fontSize: 10,
    lineHeight: 15,
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    marginBottom: 8,
    marginTop: 8,
    marginLeft: 3,
  },
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 18,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  rowIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowCopy: {
    flex: 1,
    gap: 1,
    minWidth: 0,
  },
  rowLabel: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  rowDescription: {
    fontSize: 9.5,
    lineHeight: 14,
    fontWeight: '500',
  },
  rowRight: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  chevronOpen: {
    transform: [{ rotate: '90deg' }],
  },
  editCard: {
    padding: 14,
    paddingTop: 16,
    gap: 12,
    borderTopWidth: 1,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 18,
    marginTop: 3,
  },
  footerText: {
    fontSize: 9.5,
    lineHeight: 14,
    fontWeight: '500',
    flex: 1,
  },
});
