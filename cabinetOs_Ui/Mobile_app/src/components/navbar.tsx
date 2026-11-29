import { Bell } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { MedosLogo } from '@/components/medos-logo';
import { useThemeStore } from '@/store/theme-store';

type NavbarProps = {
  onNotification?: () => void;
};

export function Navbar({ onNotification }: NavbarProps) {
  const mode = useThemeStore((state) => state.mode);
  const isDark = mode === 'dark';

  return (
    <View style={[styles.bar, isDark && styles.barDark]}>
      <MedosLogo />
      {onNotification ? (
        <Pressable
          onPress={onNotification}
          style={({ pressed }) => [
            styles.iconButton,
            isDark && styles.iconButtonDark,
            pressed && styles.iconButtonPressed,
          ]}>
          <Bell size={20} color={isDark ? '#19b8c5' : '#067f8b'} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#dcecef',
  },
  barDark: {
    backgroundColor: '#000000',
    borderBottomColor: '#1f1f1f',
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#eef8fa',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButtonDark: {
    backgroundColor: '#1a1a1a',
  },
  iconButtonPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.95 }],
  },
});
