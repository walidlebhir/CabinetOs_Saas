import { useRouter } from 'expo-router';
import { useEffect, useState, type ComponentType } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowRight,
  CalendarDays,
  FolderOpen,
  HeartPulse,
  ShieldCheck,
  Sparkles,
} from 'lucide-react-native';

import { MedosButton } from '@/components/medos-button';
import { MedosLogo } from '@/components/medos-logo';
import { ScreenStatusBar } from '@/components/screen-status-bar';
import { MedosColors, Radius, Shadows } from '@/constants/theme';
import { useIntroStore } from '@/store/intro-store';

type IconComponent = ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

type IntroSlide = {
  key: string;
  eyebrow: string;
  title: string;
  body: string;
  icon: IconComponent;
  bullets: string[];
};

const SLIDES: IntroSlide[] = [
  {
    key: 'platform',
    eyebrow: 'DÉCOUVREZ MEDOS',
    title: 'Votre santé,\nsimplement connectée.',
    body: 'MedOS réunit patients, médecins et cabinets médicaux dans un seul espace clair et sécurisé.',
    icon: HeartPulse,
    bullets: ['Un parcours de soin unifié', 'Une interface pensée pour vous'],
  },
  {
    key: 'appointments',
    eyebrow: 'PRENEZ RENDEZ-VOUS',
    title: 'Le bon médecin,\nau bon moment.',
    body: 'Recherchez un cabinet, comparez les spécialités et réservez un créneau en quelques gestes.',
    icon: CalendarDays,
    bullets: ['Cabinets et spécialités à portée de main', 'Rendez-vous confirmés en temps réel'],
  },
  {
    key: 'records',
    eyebrow: 'VOS DOSSIERS',
    title: 'Votre historique,\ntoujours disponible.',
    body: 'Retrouvez vos consultations, vos documents médicaux et vos demandes de rattachement sans papier.',
    icon: FolderOpen,
    bullets: ['Documents médicaux centralisés', 'Accès protégé depuis votre compte'],
  },
];

export default function IntroScreen() {
  const router = useRouter();
  const markSeen = useIntroStore((state) => state.markSeen);
  const { height } = useWindowDimensions();
  const sceneHeight = Math.min(300, Math.max(190, Math.round(height * 0.38)));

  const [index, setIndex] = useState(0);
  const [fade] = useState(() => new Animated.Value(0));
  const [float] = useState(() => new Animated.Value(0));

  const slide = SLIDES[index];
  const isLast = index === SLIDES.length - 1;
  const SlideIcon = slide.icon;

  useEffect(() => {
    fade.setValue(0);
    const animation = Animated.timing(fade, {
      toValue: 1,
      duration: 420,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [fade, index]);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(float, {
          toValue: 1,
          duration: 2600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(float, {
          toValue: 0,
          duration: 2600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [float]);

  const contentOpacity = fade;
  const contentTranslate = fade.interpolate({
    inputRange: [0, 1],
    outputRange: [16, 0],
  });
  const iconTranslate = float.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -8],
  });

  function finish() {
    markSeen();
    router.replace('/(auth)/welcome');
  }

  function next() {
    if (isLast) {
      finish();
      return;
    }
    setIndex((current) => current + 1);
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenStatusBar style="dark" />

      <View style={styles.topBar}>
        <MedosLogo />
        <Pressable onPress={finish} hitSlop={10} style={styles.skipButton}>
          <Text style={styles.skipText}>Passer</Text>
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        bounces={false}>
        <Animated.View
          style={[
            styles.scene,
            { height: sceneHeight, opacity: contentOpacity, transform: [{ translateY: contentTranslate }] },
          ]}>
          <View style={styles.glowLarge} />
          <View style={styles.glowSmall} />
          <View style={styles.dotA} />
          <View style={styles.dotB} />

          <View style={styles.pulseRing}>
            <View style={styles.pulseRingInner} />
          </View>

          <Animated.View style={[styles.iconBubble, { transform: [{ translateY: iconTranslate }] }]}>
            <SlideIcon size={42} color="#FFFFFF" strokeWidth={1.8} />
          </Animated.View>

          <View style={styles.previewCard}>
            <View style={styles.previewBadge}>
              <ShieldCheck size={12} color={MedosColors.tealDark} strokeWidth={2.3} />
              <Text style={styles.previewBadgeText}>Espace patient</Text>
            </View>
            <View style={styles.previewRow}>
              <View style={[styles.previewDot, { backgroundColor: MedosColors.teal }]} />
              <View style={styles.previewLineWide} />
              <View style={styles.previewCheck}>
                <Sparkles size={9} color="#FFFFFF" strokeWidth={2.4} />
              </View>
            </View>
            <View style={styles.previewRow}>
              <View style={[styles.previewDot, { backgroundColor: MedosColors.cyan }]} />
              <View style={styles.previewLine} />
            </View>
            <View style={styles.previewRow}>
              <View style={[styles.previewDot, { backgroundColor: MedosColors.star }]} />
              <View style={[styles.previewLine, styles.previewLineShort]} />
            </View>
          </View>
        </Animated.View>

        <Animated.View style={[styles.copy, { opacity: contentOpacity, transform: [{ translateY: contentTranslate }] }]}>
          <View style={styles.eyebrow}>
            <View style={styles.eyebrowDot} />
            <Text style={styles.eyebrowText}>{slide.eyebrow}</Text>
          </View>
          <Text style={styles.title}>{slide.title}</Text>
          <Text style={styles.body}>{slide.body}</Text>

          <View style={styles.bullets}>
            {slide.bullets.map((bullet) => (
              <View key={bullet} style={styles.bulletRow}>
                <View style={styles.bulletIcon}>
                  <ArrowRight size={11} color={MedosColors.tealDark} strokeWidth={2.6} />
                </View>
                <Text style={styles.bulletText}>{bullet}</Text>
              </View>
            ))}
          </View>
        </Animated.View>
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.dots}>
          {SLIDES.map((item, itemIndex) => (
            <View
              key={item.key}
              style={[styles.dot, itemIndex === index && styles.dotActive]}
            />
          ))}
        </View>
        <MedosButton
          title={isLast ? 'Commencer' : 'Suivant'}
          onPress={next}
          icon={isLast ? undefined : <ArrowRight size={16} color="#FFFFFF" strokeWidth={2.6} />}
          style={styles.nextButton}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: MedosColors.mist,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 6,
  },
  skipButton: {
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  skipText: {
    color: MedosColors.tealDark,
    fontSize: 12,
    fontWeight: '700',
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
    gap: 20,
  },
  scene: {
    borderRadius: Radius.xxl,
    backgroundColor: MedosColors.tealDark,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    ...Shadows.floating,
  },
  glowLarge: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: MedosColors.cyan,
    opacity: 0.18,
    top: -150,
    right: -80,
  },
  glowSmall: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: '#7FE2CD',
    opacity: 0.12,
    bottom: -110,
    left: -60,
  },
  dotA: {
    position: 'absolute',
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.38)',
    top: 36,
    left: 42,
  },
  dotB: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.25)',
    bottom: 42,
    right: 52,
  },
  pulseRing: {
    position: 'absolute',
    width: 196,
    height: 196,
    borderRadius: 98,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseRingInner: {
    width: 142,
    height: 142,
    borderRadius: 71,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  iconBubble: {
    width: 92,
    height: 92,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -18,
  },
  previewCard: {
    position: 'absolute',
    bottom: 18,
    left: 22,
    right: 22,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 13,
    paddingVertical: 11,
    gap: 7,
    ...Shadows.card,
  },
  previewBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    borderRadius: Radius.pill,
    backgroundColor: MedosColors.mint,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  previewBadgeText: {
    color: MedosColors.tealDark,
    fontSize: 8.5,
    fontWeight: '800',
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  previewDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  previewLine: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E9F0EE',
  },
  previewLineWide: {
    flex: 1,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#DCECE8',
  },
  previewLineShort: {
    flex: 0.55,
  },
  previewCheck: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: MedosColors.teal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    gap: 12,
  },
  eyebrow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    alignSelf: 'flex-start',
    borderRadius: Radius.pill,
    backgroundColor: MedosColors.mint,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  eyebrowDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: MedosColors.teal,
  },
  eyebrowText: {
    color: MedosColors.tealDark,
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  title: {
    color: MedosColors.ink,
    fontSize: 29,
    lineHeight: 35,
    fontWeight: '800',
    letterSpacing: -0.8,
  },
  body: {
    color: MedosColors.slate,
    fontSize: 13.5,
    lineHeight: 21,
    fontWeight: '500',
  },
  bullets: {
    gap: 8,
    marginTop: 2,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  bulletIcon: {
    width: 22,
    height: 22,
    borderRadius: 8,
    backgroundColor: MedosColors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bulletText: {
    flex: 1,
    color: MedosColors.ink,
    fontSize: 12.5,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
    borderTopWidth: 1,
    borderTopColor: MedosColors.line,
    backgroundColor: MedosColors.mist,
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#CFDDD9',
  },
  dotActive: {
    width: 22,
    backgroundColor: MedosColors.teal,
  },
  nextButton: {
    flex: 1,
  },
});
