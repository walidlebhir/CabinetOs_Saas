import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { ArrowLeft, Lock } from 'lucide-react-native';

import { MedosColors, Radius } from '@/constants/theme';

type AuthTopPanelProps = {
  title: string;
  subtitle: string;
  onBack: () => void;
  badge?: string;
  children?: ReactNode;
};

export function AuthTopPanel({
  title,
  subtitle,
  onBack,
  badge = 'Connexion sécurisée',
  children,
}: AuthTopPanelProps) {
  return (
    <View style={styles.panel}>
      <View style={styles.glow} />
      <View style={styles.ring} />

      <Svg style={StyleSheet.absoluteFill} viewBox="0 0 390 230" pointerEvents="none">
        <Path
          d="M-10 168 H62 l13 -28 17 54 20 -82 19 56 h38 l12 -20 16 37 14 -17 h180"
          stroke="rgba(255,255,255,0.18)"
          strokeWidth="2.2"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>

      <View style={styles.topRow}>
        <Pressable
          onPress={onBack}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
          hitSlop={10}>
          <ArrowLeft size={20} color="#FFFFFF" strokeWidth={2.2} />
        </Pressable>

        <View style={styles.securePill}>
          <Lock size={11} color="#D7F4EC" strokeWidth={2.2} />
          <Text style={styles.secureText}>{badge}</Text>
        </View>
      </View>

      <View style={styles.copy}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>

      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    minHeight: 230,
    backgroundColor: MedosColors.tealDark,
    borderBottomLeftRadius: 34,
    borderBottomRightRadius: 34,
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 58,
    overflow: 'hidden',
  },
  glow: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: MedosColors.cyan,
    opacity: 0.16,
    top: -150,
    right: -70,
  },
  ring: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    bottom: -110,
    left: -50,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 32,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.96 }],
  },
  securePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(255,255,255,0.11)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  secureText: {
    color: '#E8F8F5',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  copy: {
    gap: 8,
    maxWidth: 320,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '800',
    letterSpacing: -0.9,
  },
  subtitle: {
    color: '#C8E8DF',
    fontSize: 13.5,
    lineHeight: 20,
    fontWeight: '500',
  },
});
