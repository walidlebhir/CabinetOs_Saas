import { goBackOrReplace } from '@/lib/navigation';
import { useRouter } from 'expo-router';
import { ScreenStatusBar } from '@/components/screen-status-bar';
import { Eye, EyeOff, Lock, Mail, UserRound } from 'lucide-react-native';
import { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AuthTopPanel } from '@/components/auth/auth-top-panel';
import { MedosButton } from '@/components/medos-button';
import { MedosTextInput } from '@/components/medos-text-input';
import { MedosColors, Radius } from '@/constants/theme';
import { getApiErrorMessage } from '@/lib/api';
import { useAuthStore } from '@/store/auth-store';

export default function RegisterScreen() {
  const router = useRouter();
  const register = useAuthStore((state) => state.register);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!firstName.trim() || !lastName.trim()) {
      Alert.alert('Champs requis', 'Veuillez saisir votre prénom et votre nom.');
      return;
    }
    if (!email.trim()) {
      Alert.alert('Champs requis', 'Veuillez saisir votre adresse e-mail.');
      return;
    }
    if (password.length < 6) {
      Alert.alert(
        'Mot de passe trop court',
        'Le mot de passe doit contenir au moins 6 caractères.'
      );
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Erreur', 'Les mots de passe ne correspondent pas.');
      return;
    }

    setLoading(true);
    try {
      await register({
        name: `${firstName.trim()} ${lastName.trim()}`,
        email: email.trim(),
        password,
      });
      Alert.alert(
        'Compte créé',
        'Votre compte patient est prêt. Connectez-vous pour accéder à votre espace.',
        [{ text: 'Se connecter', onPress: () => router.replace('/login') }]
      );
    } catch (error) {
      Alert.alert('Inscription impossible', getApiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenStatusBar style="dark" />
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="always"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets
        showsVerticalScrollIndicator={false}>
          <AuthTopPanel
            title="Votre espace santé commence ici."
            subtitle="Créez votre compte patient et retrouvez votre cabinet en quelques secondes."
            onBack={() => goBackOrReplace('/(auth)/welcome')}
            badge="Inscription patient"
          />

          <View style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Créer mon compte</Text>
              <Text style={styles.sheetSubtitle}>
                Quelques informations suffisent pour commencer.
              </Text>
            </View>

            <View style={styles.form}>
              <View style={styles.row}>
                <View style={styles.rowItem}>
                  <MedosTextInput
                    label="Prénom"
                    placeholder="Jean"
                    autoComplete="given-name"
                    value={firstName}
                    onChangeText={setFirstName}
                    rightAccessory={
                      <UserRound size={16} color={MedosColors.slate} strokeWidth={1.9} />
                    }
                  />
                </View>
                <View style={styles.rowItem}>
                  <MedosTextInput
                    label="Nom"
                    placeholder="Dupont"
                    autoComplete="family-name"
                    value={lastName}
                    onChangeText={setLastName}
                  />
                </View>
              </View>

              <MedosTextInput
                label="Adresse e-mail"
                placeholder="vous@exemple.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                value={email}
                onChangeText={setEmail}
                rightAccessory={<Mail size={17} color={MedosColors.slate} strokeWidth={1.9} />}
              />

              <MedosTextInput
                label="Mot de passe"
                placeholder="6 caractères minimum"
                secureTextEntry={!showPassword}
                autoComplete="new-password"
                value={password}
                onChangeText={setPassword}
                rightAccessory={
                  <Pressable
                    onPress={() => setShowPassword((value) => !value)}
                    hitSlop={10}
                    style={styles.eyeButton}>
                    {showPassword ? (
                      <EyeOff size={18} color={MedosColors.slate} strokeWidth={1.9} />
                    ) : (
                      <Eye size={18} color={MedosColors.slate} strokeWidth={1.9} />
                    )}
                  </Pressable>
                }
              />

              <MedosTextInput
                label="Confirmer le mot de passe"
                placeholder="Répétez votre mot de passe"
                secureTextEntry={!showPassword}
                autoComplete="new-password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                rightAccessory={<Lock size={16} color={MedosColors.slate} strokeWidth={1.9} />}
              />

              <MedosButton
                title="Créer mon compte"
                onPress={handleRegister}
                loading={loading}
              />

              <Text style={styles.consent}>
                En continuant, vous rejoignez un espace sécurisé dédié au suivi de votre
                santé avec votre cabinet médical.
              </Text>
            </View>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Déjà un compte ?</Text>
              <Pressable onPress={() => router.replace('/login')} hitSlop={8}>
                <Text style={styles.footerLink}>Se connecter</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    backgroundColor: '#FFFFFF',
    paddingBottom: 30,
  },
  sheet: {
    marginTop: -38,
    marginHorizontal: 14,
    borderRadius: Radius.xxl,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 24,
    gap: 20,
    shadowColor: MedosColors.tealDark,
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 12 },
    shadowRadius: 28,
    elevation: 6,
  },
  sheetHeader: {
    gap: 4,
  },
  sheetTitle: {
    color: MedosColors.ink,
    fontSize: 23,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  sheetSubtitle: {
    color: MedosColors.slate,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '500',
  },
  form: {
    gap: 14,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  rowItem: {
    flex: 1,
  },
  eyeButton: {
    padding: 2,
  },
  consent: {
    color: MedosColors.slate,
    fontSize: 10.5,
    lineHeight: 16,
    fontWeight: '500',
    textAlign: 'center',
    paddingHorizontal: 8,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 5,
  },
  footerText: {
    color: MedosColors.slate,
    fontSize: 13,
    fontWeight: '500',
  },
  footerLink: {
    color: MedosColors.tealDark,
    fontSize: 13,
    fontWeight: '800',
  },
});
