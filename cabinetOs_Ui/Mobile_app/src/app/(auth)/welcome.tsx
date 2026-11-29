import { useRouter } from 'expo-router';
import { ScreenStatusBar } from '@/components/screen-status-bar';
import { ArrowRight, CalendarCheck2, FileHeart, Lock, Sparkles, Stethoscope } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AuthHeroScene } from '@/components/auth/auth-hero-scene';
import { MedosButton } from '@/components/medos-button';
import { MedosLogo } from '@/components/medos-logo';
import { MedosColors, Radius } from '@/constants/theme';

const FEATURES = [
  {
    icon: CalendarCheck2,
    label: 'RDV en 2 min',
  },
  {
    icon: FileHeart,
    label: 'Dossier sécurisé',
  },
  {
    icon: Stethoscope,
    label: 'Suivi médecin',
  },
];

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenStatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <MedosLogo />
          <View style={styles.patientPill}>
            <View style={styles.patientDot} />
            <Text style={styles.patientPillText}>Espace patient</Text>
          </View>
        </View>

        <View style={styles.sceneWrap}>
          <AuthHeroScene />
        </View>

        <View style={styles.copy}>
          <View style={styles.eyebrowRow}>
            <Sparkles size={13} color={MedosColors.tealDark} strokeWidth={2.2} />
            <Text style={styles.eyebrow}>LA SANTÉ, PLUS PROCHE DE VOUS</Text>
          </View>

          <Text style={styles.title}>
            Votre santé,{'\n'}
            <Text style={styles.titleAccent}>simplement connectée.</Text>
          </Text>

          <Text style={styles.description}>
            MedOS est la plateforme qui relie patients, médecins et cabinets médicaux.
            Prenez rendez-vous, échangez avec votre praticien et gardez votre parcours de
            soin réuni au même endroit.
          </Text>
        </View>

        <View style={styles.features}>
          {FEATURES.map(({ icon: Icon, label }) => (
            <View key={label} style={styles.feature}>
              <View style={styles.featureIcon}>
                <Icon size={17} color={MedosColors.tealDark} strokeWidth={2} />
              </View>
              <Text style={styles.featureLabel}>{label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.actions}>
          <MedosButton
            title="Se connecter"
            onPress={() => router.push('/login')}
            icon={<ArrowRight size={18} color="#FFFFFF" strokeWidth={2.4} />}
          />
          <MedosButton
            title="Créer mon compte patient"
            variant="outline"
            onPress={() => router.push('/register')}
          />
        </View>

        <Pressable style={styles.trust} onPress={() => router.push('/login')}>
          <Lock size={13} color={MedosColors.slate} strokeWidth={2.1} />
          <Text style={styles.trustText}>
            Données de santé chiffrées · Accès sécurisé
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 28,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 22,
  },
  patientPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: MedosColors.mint,
    borderRadius: Radius.pill,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  patientDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: MedosColors.teal,
  },
  patientPillText: {
    color: MedosColors.tealDark,
    fontSize: 11,
    fontWeight: '700',
  },
  sceneWrap: {
    marginBottom: 28,
  },
  copy: {
    gap: 12,
    marginBottom: 22,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  eyebrow: {
    color: MedosColors.tealDark,
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  title: {
    color: MedosColors.ink,
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '800',
    letterSpacing: -1.1,
  },
  titleAccent: {
    color: MedosColors.teal,
  },
  description: {
    color: MedosColors.slate,
    fontSize: 14,
    lineHeight: 22,
    fontWeight: '500',
  },
  features: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 24,
  },
  feature: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: MedosColors.line,
    backgroundColor: MedosColors.mist,
    borderRadius: Radius.md,
    paddingHorizontal: 6,
    paddingVertical: 12,
  },
  featureIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: MedosColors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureLabel: {
    color: MedosColors.ink,
    fontSize: 10.5,
    fontWeight: '700',
    textAlign: 'center',
  },
  actions: {
    gap: 10,
  },
  trust: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingTop: 20,
  },
  trustText: {
    color: MedosColors.slate,
    fontSize: 11,
    fontWeight: '600',
  },
});
