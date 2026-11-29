import { Colors } from '@/constants/theme';
import { useThemeStore } from '@/store/theme-store';

export function useTheme() {
  const mode = useThemeStore((state) => state.mode);
  return Colors[mode];
}
