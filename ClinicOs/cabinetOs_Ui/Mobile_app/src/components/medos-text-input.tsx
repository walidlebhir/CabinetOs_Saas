import { useState } from 'react';
import { StyleSheet, TextInput, TextInputProps, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { MedosColors } from '@/constants/theme';
import { useThemeStore } from '@/store/theme-store';

type MedosTextInputProps = TextInputProps & {
  label?: string;
};

export function MedosTextInput({ label, style, ...rest }: MedosTextInputProps) {
  const [focused, setFocused] = useState(false);
  const mode = useThemeStore((state) => state.mode);
  const isDark = mode === 'dark';

  return (
    <View style={styles.container}>
      {label ? (
        <ThemedText style={styles.label}>{label}</ThemedText>
      ) : null}
      <TextInput
        placeholderTextColor={isDark ? '#8fb3c2' : MedosColors.slate}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[
          styles.input,
          isDark && styles.inputDark,
          focused && styles.inputFocused,
          style,
        ]}
        {...rest}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
    width: '100%',
  },
  label: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: MedosColors.ink,
  },
  input: {
    height: 52,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: MedosColors.line,
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    fontSize: 16,
    color: MedosColors.ink,
  },
  inputDark: {
    backgroundColor: '#111111',
    borderColor: '#2a2a2a',
    color: '#ffffff',
  },
  inputFocused: {
    borderColor: MedosColors.teal,
  },
});
