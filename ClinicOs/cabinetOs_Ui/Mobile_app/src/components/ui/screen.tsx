import { StyleSheet, View, type ViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { MedosColors } from '@/constants/theme';
import { useThemeStore } from '@/store/theme-store';

type ScreenProps = ViewProps & {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
};

export function Screen({ title, subtitle, children, style }: ScreenProps) {
  const mode = useThemeStore((state) => state.mode);
  const isDark = mode === 'dark';

  return (
    <SafeAreaView style={[styles.safeArea, isDark && styles.safeDark]} edges={['top', 'bottom']}>
      <View style={[styles.content, isDark && styles.safeDark, style]}>
        {title ? (
          <View style={styles.header}>
            <ThemedText style={[styles.title, isDark && styles.titleDark]}>{title}</ThemedText>
            {subtitle ? (
              <ThemedText style={[styles.subtitle, isDark && styles.subtitleDark]}>{subtitle}</ThemedText>
            ) : null}
          </View>
        ) : null}
        {children}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  safeDark: {
    backgroundColor: '#000000',
  },
  content: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 16,
    gap: 6,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: MedosColors.navy,
  },
  titleDark: { color: '#ffffff' },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: MedosColors.slate,
  },
  subtitleDark: { color: '#8fb3c2' },
});
