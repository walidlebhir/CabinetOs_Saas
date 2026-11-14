import { useState, type ReactNode } from 'react';
import {
  StyleSheet,
  TextInput,
  type TextInputProps,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors, MedosColors, Radius } from '@/constants/theme';
import { useThemeStore } from '@/store/theme-store';

type MedosTextInputProps = TextInputProps & {
  label?: string;
  rightAccessory?: ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
};

export function MedosTextInput({
  label,
  rightAccessory,
  containerStyle,
  style,
  ...rest
}: MedosTextInputProps) {
  const [focused, setFocused] = useState(false);
  const mode = useThemeStore((state) => state.mode);
  const isDark = mode === 'dark';
  const colors = Colors[mode];

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? <ThemedText style={styles.label}>{label}</ThemedText> : null}
      <View
        collapsable={false}
        style={[
          styles.inputWrap,
          {
            backgroundColor: isDark ? colors.backgroundElement : '#FFFFFF',
            borderColor: focused
              ? MedosColors.teal
              : isDark
                ? colors.border
                : MedosColors.line,
          },
          focused && styles.focused,
        ]}>
        <TextInput
          placeholderTextColor={isDark ? '#88A39B' : '#A6B4B0'}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[styles.input, { color: isDark ? '#F4FAF8' : MedosColors.ink }, style]}
          {...rest}
        />
        {rightAccessory ? <View style={styles.accessory}>{rightAccessory}</View> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 7,
    width: '100%',
  },
  label: {
    fontSize: 12.5,
    fontWeight: '700',
    color: MedosColors.ink,
    letterSpacing: 0.1,
  },
  inputWrap: {
    minHeight: 54,
    borderRadius: Radius.md,
    borderWidth: 1.3,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  focused: {
    shadowColor: MedosColors.teal,
    shadowOpacity: 0.12,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 8,
    elevation: 1,
  },
  input: {
    flex: 1,
    height: 52,
    fontSize: 15.5,
    fontWeight: '500',
    paddingVertical: 0,
  },
  accessory: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
