
import { colors } from '@/src/constants/colors';

export type ThemeMode = 'light' | 'dark';

export type ColorPalette = {
  [Key in keyof typeof colors.light]: string;
};

export interface AppTheme {
  mode: ThemeMode;
  colors: ColorPalette;
}
