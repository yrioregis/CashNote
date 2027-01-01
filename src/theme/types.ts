
import { colors } from '@/src/constants/colors';
import { motion } from '@/src/constants/motion';
import { shapes } from '@/src/constants/shapes';
import { spacing } from '@/src/constants/spacing';
import { typography } from '@/src/constants/typography';

export type ThemeMode = 'light' | 'dark';

export type ThemePreference = 'light' | 'dark' | 'system';


export type ColorPalette = {
  [Key in
    | keyof typeof colors.light
    | keyof Pick<
        typeof colors,
        | 'success'
        | 'on-success'
        | 'success-container'
        | 'on-success-container'
        | 'warning'
        | 'on-warning'
        | 'warning-container'
        | 'on-warning-container'
      >
  ]: string;
};


export interface AppTheme {
  mode: ThemeMode;
  colors: ColorPalette;
  typography: typeof typography;
  spacing: typeof spacing;
  shapes: typeof shapes;
  motion: typeof motion;
}
