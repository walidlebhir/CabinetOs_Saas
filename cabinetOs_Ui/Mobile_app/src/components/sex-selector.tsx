import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors, MedosColors } from '@/constants/theme';
import { useThemeStore } from '@/store/theme-store';
import { SEX_OPTIONS, type Sex } from '@/types/patient';

type SexSelectorProps = {
  value: Sex | '';
  onChange: (value: Sex) => void;
  disabled?: boolean;
};

export function SexSelector({ value, onChange, disabled = false }: SexSelectorProps) {
  const colors = Colors[useThemeStore((state) => state.mode)];
  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: colors.text }]}>Sexe *</Text>
      <View style={styles.options} accessibilityRole="radiogroup" accessibilityLabel="Sexe">
        {SEX_OPTIONS.map((option) => {
          const selected = value === option.value;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityLabel={option.label}
              accessibilityState={{ checked: selected, disabled }}
              disabled={disabled}
              onPress={() => onChange(option.value)}
              style={[
                styles.option,
                { borderColor: selected ? MedosColors.teal : colors.border, backgroundColor: colors.card },
                disabled && styles.disabled,
              ]}>
              <View style={[styles.radio, { borderColor: selected ? MedosColors.teal : colors.textSecondary }]}>
                {selected && <View style={styles.dot} />}
              </View>
              <Text style={[styles.optionLabel, { color: colors.text }]}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', gap: 8 },
  label: { fontSize: 12.5, fontWeight: '700' },
  options: { flexDirection: 'row', gap: 12 },
  option: { flex: 1, minHeight: 54, borderWidth: 1.3, borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 10 },
  optionLabel: { fontSize: 14, fontWeight: '600' },
  radio: { width: 20, height: 20, borderWidth: 1.5, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: MedosColors.teal },
  disabled: { opacity: 0.6 },
});
