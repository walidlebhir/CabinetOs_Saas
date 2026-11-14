import { useRouter } from 'expo-router';
import { Lock, MessageCircle, Search } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MedosButton } from '@/components/medos-button';
import { Colors, MedosColors, Radius, Shadows } from '@/constants/theme';
import { useThemeStore } from '@/store/theme-store';

export default function MessagesScreen() {
  const router = useRouter();
  const mode = useThemeStore((state) => state.mode);
  const isDark = mode === 'dark';
  const colors = Colors[mode];

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>Messages</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Vos échanges avec les cabinets
          </Text>
        </View>
        <Pressable
          style={({ pressed }) => [
            styles.iconButton,
            { backgroundColor: isDark ? colors.backgroundElement : MedosColors.mint },
            pressed && styles.pressed,
          ]}>
          <Search size={19} color={MedosColors.teal} strokeWidth={2.2} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View
          style={[
            styles.securityCard,
            {
              backgroundColor: isDark ? colors.backgroundElement : MedosColors.mint,
              borderColor: isDark ? colors.border : '#CDEDE5',
            },
          ]}>
          <View style={styles.securityIcon}>
            <Lock size={17} color={MedosColors.tealDark} strokeWidth={2.1} />
          </View>
          <View style={styles.securityCopy}>
            <Text style={[styles.securityTitle, { color: colors.text }]}>
              Messagerie confidentielle
            </Text>
            <Text style={[styles.securityText, { color: colors.textSecondary }]}>
              Partagez vos informations avec votre médecin dans un espace chiffré.
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.emptyCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}>
          <View style={styles.illustration}>
            <View style={styles.illustrationRing} />
            <View style={styles.illustrationRingSmall} />
            <View style={styles.messageIcon}>
              <MessageCircle size={30} color={MedosColors.teal} strokeWidth={1.9} />
              <View style={styles.messageDot} />
            </View>
          </View>

          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            Aucune conversation
          </Text>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            Vos échanges avec les médecins et votre cabinet apparaîtront ici. Prenez un
            rendez-vous pour démarrer la conversation.
          </Text>

          <MedosButton
            title="Trouver un cabinet"
            variant="soft"
            size="small"
            onPress={() => router.push('/search')}
            style={styles.emptyButton}
          />
        </View>

        <View style={styles.tipRow}>
          <View style={[styles.tipDot, { backgroundColor: MedosColors.star }]} />
          <Text style={[styles.tipText, { color: colors.textSecondary }]}>
            Réponse habituelle des cabinets sous 24 h ouvrées.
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 14,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.7,
  },
  subtitle: {
    fontSize: 12.5,
    fontWeight: '500',
    marginTop: 2,
  },
  iconButton: {
    width: 43,
    height: 43,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.96 }],
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 28,
    gap: 18,
  },
  securityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: 15,
  },
  securityIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  securityCopy: {
    flex: 1,
    gap: 2,
  },
  securityTitle: {
    fontSize: 13,
    fontWeight: '800',
  },
  securityText: {
    fontSize: 11.5,
    lineHeight: 16,
    fontWeight: '500',
  },
  emptyCard: {
    alignItems: 'center',
    borderRadius: Radius.xxl,
    borderWidth: 1,
    paddingHorizontal: 24,
    paddingVertical: 34,
    ...Shadows.card,
  },
  illustration: {
    width: 132,
    height: 132,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  illustrationRing: {
    position: 'absolute',
    width: 126,
    height: 126,
    borderRadius: 63,
    borderWidth: 1,
    borderColor: 'rgba(17,122,101,0.16)',
  },
  illustrationRingSmall: {
    position: 'absolute',
    width: 98,
    height: 98,
    borderRadius: 49,
    backgroundColor: MedosColors.mint,
  },
  messageIcon: {
    width: 74,
    height: 74,
    borderRadius: 26,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: MedosColors.tealDark,
    shadowOpacity: 0.14,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 18,
    elevation: 4,
  },
  messageDot: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: MedosColors.star,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  emptyTitle: {
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: -0.3,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '500',
    textAlign: 'center',
    marginTop: 7,
    marginBottom: 20,
    maxWidth: 285,
  },
  emptyButton: {
    minWidth: 175,
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 8,
  },
  tipDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  tipText: {
    fontSize: 10.5,
    fontWeight: '600',
  },
});
