
import { colors } from '@/src/constants/colors';
import { motion } from '@/src/constants/motion';
import { shapes } from '@/src/constants/shapes';
import { spacing } from '@/src/constants/spacing';
import { typography } from '@/src/constants/typography';
import type { AppTheme } from './types';

export const darkTheme: AppTheme = {
  mode: 'dark',
  colors: colors.dark,
  typography,
  spacing,
  shapes,
  motion,
};
