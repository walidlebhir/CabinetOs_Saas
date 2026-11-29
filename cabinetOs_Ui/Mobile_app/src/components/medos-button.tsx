import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { MedosColors, Radius, Shadows } from '@/constants/theme';

type MedosButtonProps = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'outline' | 'ghost' | 'soft';
  size?: 'default' | 'small';
  icon?: ReactNode;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function MedosButton({
  title,
  onPress,
  variant = 'primary',
  size = 'default',
  icon,
  loading = false,
  disabled = false,
  style,
}: MedosButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        size === 'small' && styles.baseSmall,
        variant === 'primary' && styles.primary,
        variant === 'outline' && styles.outline,
        variant === 'ghost' && styles.ghost,
        variant === 'soft' && styles.soft,
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator
          color={variant === 'primary' ? '#FFFFFF' : MedosColors.teal}
          size="small"
        />
      ) : (
        <>
          {icon}
          <Text
            style={[
              styles.label,
              size === 'small' && styles.labelSmall,
              variant === 'primary' && styles.labelPrimary,
              variant === 'outline' && styles.labelOutline,
              variant === 'ghost' && styles.labelGhost,
              variant === 'soft' && styles.labelSoft,
            ]}>
            {title}
          </Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 54,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 22,
    flexDirection: 'row',
    gap: 9,
  },
  baseSmall: {
    height: 42,
    borderRadius: Radius.sm,
    paddingHorizontal: 16,
    gap: 7,
  },
  primary: {
    backgroundColor: MedosColors.teal,
    ...Shadows.button,
  },
  outline: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.4,
    borderColor: MedosColors.line,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  soft: {
    backgroundColor: MedosColors.mint,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
  disabled: {
    opacity: 0.48,
    elevation: 0,
    shadowOpacity: 0,
  },
  label: {
    fontSize: 15.5,
    fontWeight: '700',
    letterSpacing: 0.1,
  },
  labelSmall: {
    fontSize: 13.5,
  },
  labelPrimary: {
    color: '#FFFFFF',
  },
  labelOutline: {
    color: MedosColors.ink,
  },
  labelGhost: {
    color: MedosColors.tealDark,
  },
  labelSoft: {
    color: MedosColors.tealDark,
  },
});
