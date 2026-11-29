import { goBackOrReplace } from '@/lib/navigation';
import { useRouter } from 'expo-router';
import { ScreenStatusBar } from '@/components/screen-status-bar';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react-native';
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

export default function LoginScreen() {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Champs requis', 'Veuillez saisir votre email et mot de passe.');
      return;
    }
    setLoading(true);
    try {
      await login({ email: email.trim(), password });
    } catch (error) {
      Alert.alert('Connexion impossible', getApiErrorMessage(error));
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
            title="Heureux de vous revoir."
            subtitle="Retrouvez vos rendez-vous, votre dossier et vos échanges avec votre cabinet."
            onBack={() => goBackOrReplace('/(auth)/welcome')}
          />

          <View style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Se connecter</Text>
              <Text style={styles.sheetSubtitle}>Accédez à votre espace patient MedOS.</Text>
            </View>

            <View style={styles.form}>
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
                placeholder="Votre mot de passe"
                secureTextEntry={!showPassword}
                autoComplete="password"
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

              <Pressable
                onPress={() =>
                  Alert.alert(
                    'Mot de passe oublié',
                    'Contactez votre cabinet médical pour réinitialiser votre accès en toute sécurité.'
                  )
                }
                style={styles.forgot}>
                <Text style={styles.forgotText}>Mot de passe oublié ?</Text>
              </Pressable>

              <MedosButton title="Accéder à mon espace" onPress={handleLogin} loading={loading} />
            </View>

            <View style={styles.securityNote}>
              <View style={styles.securityIcon}>
                <Lock size={13} color={MedosColors.tealDark} strokeWidth={2} />
              </View>
              <Text style={styles.securityText}>
                Connexion protégée. Vos données de santé restent confidentielles.
              </Text>
            </View>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Pas encore de compte ?</Text>
              <Pressable onPress={() => router.replace('/register')} hitSlop={8}>
                <Text style={styles.footerLink}>Créer mon compte</Text>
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
  eyeButton: {
    padding: 2,
  },
  forgot: {
    alignSelf: 'flex-end',
    marginTop: -2,
  },
  forgotText: {
    color: MedosColors.tealDark,
    fontSize: 12.5,
    fontWeight: '700',
  },
  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: MedosColors.mist,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: MedosColors.line,
    padding: 12,
  },
  securityIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: MedosColors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  securityText: {
    flex: 1,
    color: MedosColors.slate,
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 5,
    paddingTop: 2,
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
