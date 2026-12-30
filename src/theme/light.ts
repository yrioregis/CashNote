
import { colors } from '@/src/constants/colors';
import { motion } from '@/src/constants/motion';
import { shapes } from '@/src/constants/shapes';
import { spacing } from '@/src/constants/spacing';
import { typography } from '@/src/constants/typography';
import type { AppTheme } from './types';

export const lightTheme: AppTheme = {
  mode: 'light',
  colors: {
    ...colors.light,
    success: colors.success,
    'on-success': colors['on-success'],
    'success-container': colors['success-container'],
    'on-success-container': colors['on-success-container'],
    warning: colors.warning,
    'on-warning': colors['on-warning'],
    'warning-container': colors['warning-container'],
    'on-warning-container': colors['on-warning-container'],
  },
  typography,
  spacing,
  shapes,
  motion,
};
