import { CalendarPlus, House, MessageCircle, Stethoscope, UserRound } from 'lucide-react-native';
import type { BottomTabBarProps } from 'expo-router/tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MedosColors, Shadows } from '@/constants/theme';
import { useThemeStore } from '@/store/theme-store';

const ICONS = {
  accueil: House,
  search: Stethoscope,
  reservation: CalendarPlus,
  messages: MessageCircle,
  profil: UserRound,
} as const;

const LABELS: Record<keyof typeof ICONS, string> = {
  accueil: 'Accueil',
  search: 'Cabinets',
  reservation: 'RDV',
  messages: 'Messages',
  profil: 'Profil',
};

export function MedosTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const mode = useThemeStore((store) => store.mode);
  const isDark = mode === 'dark';
  const activeRoute = state.routes[state.index]?.name;

  if (activeRoute === 'settings') return null;

  return (
    <View
      style={[
        styles.outer,
        {
          paddingBottom: Math.max(insets.bottom, 10),
          backgroundColor: 'transparent',
        },
      ]}>
      <View style={[styles.bar, isDark && styles.barDark]}>
        {state.routes.map((route, index) => {
          const name = route.name as keyof typeof ICONS;
          if (!(name in ICONS)) return null;

          const { options } = descriptors[route.key];
          const isFocused = state.index === index;
          const isCenter = name === 'reservation';
          const Icon = ICONS[name];
          const color = isFocused
            ? MedosColors.tealDark
            : isDark
              ? '#8FA9A1'
              : MedosColors.slate;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };

          return (
            <Pressable
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel ?? LABELS[name]}
              onPress={onPress}
              style={({ pressed }) => [
                styles.tab,
                isCenter && styles.centerTab,
                pressed && styles.pressed,
              ]}>
              {isCenter ? (
                <>
                  <View
                    style={[
                      styles.centerButton,
                      { borderColor: isDark ? '#0F2420' : '#FFFFFF' },
                    ]}>
                    <Icon size={24} color="#FFFFFF" strokeWidth={2.2} />
                  </View>
                  <Text style={[styles.centerLabel, isDark && styles.centerLabelDark]}>
                    {LABELS[name]}
                  </Text>
                </>
              ) : (
                <>
                  <View style={[styles.iconBubble, isFocused && styles.iconBubbleActive]}>
                    <Icon size={21} color={color} strokeWidth={isFocused ? 2.4 : 2} />
                    {isFocused ? <View style={styles.activeDot} /> : null}
                  </View>
                  <Text style={[styles.label, { color }, isFocused && styles.labelActive]}>
                    {LABELS[name]}
                  </Text>
                </>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    paddingHorizontal: 14,
    paddingTop: 8,
  },
  bar: {
    height: 70,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    borderWidth: 1,
    borderColor: MedosColors.line,
    ...Shadows.floating,
  },
  barDark: {
    backgroundColor: '#0F2420',
    borderColor: '#1D3A33',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingTop: 4,
  },
  centerTab: {
    flex: 1.05,
    justifyContent: 'flex-end',
    paddingBottom: 2,
  },
  pressed: {
    opacity: 0.8,
  },
  iconBubble: {
    width: 34,
    height: 30,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBubbleActive: {
    backgroundColor: MedosColors.mint,
  },
  activeDot: {
    position: 'absolute',
    bottom: 2,
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: MedosColors.teal,
  },
  label: {
    fontSize: 9.5,
    fontWeight: '600',
  },
  labelActive: {
    fontWeight: '800',
  },
  centerButton: {
    width: 56,
    height: 56,
    borderRadius: 20,
    backgroundColor: MedosColors.teal,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ translateY: -17 }],
    borderWidth: 4,
    ...Shadows.button,
  },
  centerLabel: {
    color: MedosColors.tealDark,
    fontSize: 9.5,
    fontWeight: '800',
    marginTop: -14,
  },
  centerLabelDark: {
    color: '#8FF0D7',
  },
});
