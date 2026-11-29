import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import {
  Bell,
  CalendarDays,
  Check,
  HeartPulse,
  ShieldCheck,
  Star,
  Stethoscope,
} from 'lucide-react-native';

import { MedosColors, Radius, Shadows } from '@/constants/theme';

export function AuthHeroScene() {
  const [float] = useState(() => new Animated.Value(0));
  const [floatSoft] = useState(() => new Animated.Value(0));
  const [pulse] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const loop = (value: Animated.Value, duration: number, delay = 0) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(value, {
            toValue: 1,
            duration,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(value, {
            toValue: 0,
            duration,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ])
      );

    const animations = [loop(float, 2600), loop(floatSoft, 3200, 400), loop(pulse, 2100)];
    animations.forEach((animation) => animation.start());

    return () => animations.forEach((animation) => animation.stop());
  }, [float, floatSoft, pulse]);

  const phoneTranslate = float.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -7],
  });
  const secureTranslate = floatSoft.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 8],
  });
  const ratingTranslate = float.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -9],
  });
  const pulseScale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.85, 1.45],
  });
  const pulseOpacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.35, 0],
  });

  return (
    <View style={styles.scene}>
      <View style={styles.glowLarge} />
      <View style={styles.glowSmall} />
      <View style={styles.gridDotA} />
      <View style={styles.gridDotB} />
      <View style={styles.gridDotC} />

      <Svg style={StyleSheet.absoluteFill} viewBox="0 0 360 330" pointerEvents="none">
        <Path
          d="M-20 245 H46 l12 -24 16 47 17 -72 18 49 h28 l11 -18 15 32 13 -14 h190"
          stroke="rgba(255,255,255,0.20)"
          strokeWidth="2.4"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>

      <View style={styles.kicker}>
        <View style={styles.kickerDot} />
        <Text style={styles.kickerText}>Plateforme de santé connectée</Text>
      </View>

      <Animated.View
        pointerEvents="none"
        style={[
          styles.pulseRing,
          {
            opacity: pulseOpacity,
            transform: [{ scale: pulseScale }],
          },
        ]}
      />

      <Animated.View style={[styles.phoneWrap, { transform: [{ translateY: phoneTranslate }] }]}>
        <View style={styles.phone}>
          <View style={styles.phoneTop}>
            <View style={styles.miniBrand}>
              <View style={styles.miniLogo}>
                <Text style={styles.miniLogoText}>M</Text>
              </View>
              <Text style={styles.miniBrandText}>MedOS</Text>
            </View>
            <View style={styles.bellBubble}>
              <Bell size={12} color={MedosColors.tealDark} strokeWidth={2.4} />
              <View style={styles.bellDot} />
            </View>
          </View>

          <View style={styles.doctorRow}>
            <View style={styles.doctorAvatar}>
              <Stethoscope size={21} color="#FFFFFF" strokeWidth={2.1} />
            </View>
            <View style={styles.doctorCopy}>
              <Text style={styles.doctorName}>Dr. Sarah Martin</Text>
              <Text style={styles.doctorSpecialty}>Cardiologue · Cabinet Central</Text>
              <View style={styles.ratingRow}>
                <Star size={10} color={MedosColors.star} fill={MedosColors.star} />
                <Text style={styles.ratingText}>4.9</Text>
                <Text style={styles.ratingMuted}>· 128 avis</Text>
              </View>
            </View>
          </View>

          <View style={styles.appointmentCard}>
            <View style={styles.appointmentIcon}>
              <CalendarDays size={15} color={MedosColors.teal} />
            </View>
            <View style={styles.appointmentCopy}>
              <Text style={styles.appointmentLabel}>Prochain rendez-vous</Text>
              <Text style={styles.appointmentTime}>Aujourd&apos;hui · 09:30</Text>
            </View>
            <View style={styles.confirmedCheck}>
              <Check size={11} color="#FFFFFF" strokeWidth={3} />
            </View>
          </View>

          <View style={styles.healthCard}>
            <View style={styles.healthCardTop}>
              <HeartPulse size={13} color={MedosColors.tealDark} />
              <Text style={styles.healthLabel}>Suivi santé</Text>
              <Text style={styles.healthValue}>Stable</Text>
            </View>
            <View style={styles.sparkRow}>
              {[7, 11, 6, 15, 9, 19, 8, 13, 6, 11, 16, 8, 12, 7, 10].map((height, index) => (
                <View
                  key={`${height}-${index}`}
                  style={[
                    styles.sparkBar,
                    {
                      height,
                      opacity: 0.35 + (index % 4) * 0.16,
                      backgroundColor:
                        index === 5 ? MedosColors.tealDark : MedosColors.cyan,
                    },
                  ]}
                />
              ))}
            </View>
          </View>
        </View>
      </Animated.View>

      <Animated.View
        pointerEvents="none"
        style={[
          styles.floatingCard,
          styles.secureCard,
          { transform: [{ translateY: secureTranslate }] },
        ]}>
        <View style={[styles.floatingIcon, styles.floatingIconMint]}>
          <ShieldCheck size={15} color={MedosColors.tealDark} strokeWidth={2.2} />
        </View>
        <View>
          <Text style={styles.floatingTitle}>Données protégées</Text>
          <Text style={styles.floatingMeta}>Chiffrement médical</Text>
        </View>
      </Animated.View>

      <Animated.View
        pointerEvents="none"
        style={[
          styles.floatingCard,
          styles.ratingCard,
          { transform: [{ translateY: ratingTranslate }] },
        ]}>
        <View style={[styles.floatingIcon, styles.floatingIconStar]}>
          <Star size={14} color="#B8860B" fill={MedosColors.star} strokeWidth={1.6} />
        </View>
        <View>
          <Text style={styles.floatingTitle}>4.9 / 5</Text>
          <Text style={styles.floatingMeta}>Patients satisfaits</Text>
        </View>
      </Animated.View>

      <Animated.View
        pointerEvents="none"
        style={[
          styles.confirmBadge,
          {
            transform: [
              {
                translateY: secureTranslate.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, -6],
                }),
              },
            ],
          },
        ]}>
        <View style={styles.confirmIcon}>
          <Check size={10} color={MedosColors.tealDark} strokeWidth={3} />
        </View>
        <Text style={styles.confirmText}>Rendez-vous confirmé</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  scene: {
    height: 330,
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
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: MedosColors.cyan,
    opacity: 0.18,
    top: -160,
    right: -90,
  },
  glowSmall: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: '#7FE2CD',
    opacity: 0.12,
    bottom: -110,
    left: -60,
  },
  gridDotA: {
    position: 'absolute',
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.35)',
    top: 82,
    left: 54,
  },
  gridDotB: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.22)',
    top: 58,
    right: 92,
  },
  gridDotC: {
    position: 'absolute',
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.18)',
    bottom: 56,
    right: 58,
  },
  kicker: {
    position: 'absolute',
    top: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(255,255,255,0.13)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    zIndex: 4,
  },
  kickerDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#8FF0D7',
  },
  kickerText: {
    color: '#E8F8F5',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  pulseRing: {
    position: 'absolute',
    width: 230,
    height: 230,
    borderRadius: 115,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.45)',
    top: 64,
  },
  phoneWrap: {
    marginTop: 24,
    zIndex: 3,
  },
  phone: {
    width: 214,
    borderRadius: 26,
    backgroundColor: '#FFFFFF',
    padding: 14,
    gap: 12,
    borderWidth: 5,
    borderColor: '#D9F0EA',
    ...Shadows.floating,
  },
  phoneTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  miniBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  miniLogo: {
    width: 18,
    height: 18,
    borderRadius: 6,
    backgroundColor: MedosColors.teal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniLogoText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
  },
  miniBrandText: {
    color: MedosColors.ink,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: -0.2,
  },
  bellBubble: {
    width: 24,
    height: 24,
    borderRadius: 8,
    backgroundColor: MedosColors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellDot: {
    position: 'absolute',
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#E67E22',
    top: 4,
    right: 4,
    borderWidth: 1,
    borderColor: MedosColors.mint,
  },
  doctorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  doctorAvatar: {
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: MedosColors.teal,
    borderWidth: 2,
    borderColor: MedosColors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doctorCopy: {
    flex: 1,
    gap: 1,
  },
  doctorName: {
    color: MedosColors.ink,
    fontSize: 12,
    fontWeight: '800',
  },
  doctorSpecialty: {
    color: MedosColors.slate,
    fontSize: 8.5,
    fontWeight: '500',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 1,
  },
  ratingText: {
    color: MedosColors.ink,
    fontSize: 8.5,
    fontWeight: '800',
  },
  ratingMuted: {
    color: MedosColors.slate,
    fontSize: 8,
  },
  appointmentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 9,
    borderRadius: 13,
    backgroundColor: MedosColors.mint,
  },
  appointmentIcon: {
    width: 28,
    height: 28,
    borderRadius: 9,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  appointmentCopy: {
    flex: 1,
    gap: 1,
  },
  appointmentLabel: {
    color: MedosColors.tealDark,
    fontSize: 7.5,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  appointmentTime: {
    color: MedosColors.ink,
    fontSize: 10,
    fontWeight: '800',
  },
  confirmedCheck: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: MedosColors.teal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  healthCard: {
    borderRadius: 12,
    backgroundColor: MedosColors.cloud,
    padding: 9,
    gap: 7,
  },
  healthCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  healthLabel: {
    flex: 1,
    color: MedosColors.slate,
    fontSize: 8,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  healthValue: {
    color: MedosColors.tealDark,
    fontSize: 8,
    fontWeight: '800',
  },
  sparkRow: {
    height: 20,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
  },
  sparkBar: {
    width: 6,
    borderRadius: 3,
  },
  floatingCard: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 9,
    paddingVertical: 8,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
    zIndex: 4,
    ...Shadows.card,
  },
  secureCard: {
    left: 7,
    top: 134,
  },
  ratingCard: {
    right: 7,
    top: 104,
  },
  floatingIcon: {
    width: 27,
    height: 27,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  floatingIconMint: {
    backgroundColor: MedosColors.mint,
  },
  floatingIconStar: {
    backgroundColor: '#FFF8DD',
  },
  floatingTitle: {
    color: MedosColors.ink,
    fontSize: 9,
    fontWeight: '800',
  },
  floatingMeta: {
    color: MedosColors.slate,
    fontSize: 7.5,
    fontWeight: '500',
    marginTop: 1,
  },
  confirmBadge: {
    position: 'absolute',
    left: 42,
    bottom: 19,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: Radius.pill,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    zIndex: 4,
    ...Shadows.card,
  },
  confirmIcon: {
    width: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: MedosColors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmText: {
    color: MedosColors.ink,
    fontSize: 8.5,
    fontWeight: '800',
  },
});
