
import { colors } from '@/src/constants/colors';

const tintColorLight = colors.light.primary;
const tintColorDark = colors.dark.primary;

export default {
  light: {
    text: colors.light['on-background'],
    background: colors.light.background,
    tint: tintColorLight,
    tabIconDefault: colors.light['on-surface-variant'],
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: colors.dark['on-background'],
    background: colors.dark.background,
    tint: tintColorDark,
    tabIconDefault: colors.dark['on-surface-variant'],
    tabIconSelected: tintColorDark,
  },
};
