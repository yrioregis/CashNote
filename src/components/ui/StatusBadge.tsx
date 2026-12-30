
import {
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useAppTheme } from '@/src/theme/ThemeContext';
import { resolveFontFamily } from '@/src/theme/fontFamily';

type BadgeVariant = 'success' | 'warning' | 'error' | 'neutral';

interface StatusBadgeProps {
  label: string;
  variant?: BadgeVariant;
}

export function StatusBadge({
  label,
  variant = 'neutral',
}: StatusBadgeProps) {
  const theme = useAppTheme();

  const variants = {
    success: {
      backgroundColor: theme.colors['success-container'],
      color: theme.colors['on-success-container'],
    },
    warning: {
      backgroundColor: theme.colors['warning-container'],
      color: theme.colors['on-warning-container'],
    },
    error: {
      backgroundColor: theme.colors['error-container'],
      color: theme.colors['on-error-container'],
    },
    neutral: {
      backgroundColor: theme.colors['surface-container-high'],
      color: theme.colors['on-surface-variant'],
    },
  };

  const colors = variants[variant];

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.backgroundColor },
      ]}
    >
      <Text
        style={[
          styles.label,
          {
            color: colors.color,
            fontFamily: resolveFontFamily('Commissioner', 600),
          },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 9999,
  },
  label: {
    fontSize: 12,
    lineHeight: 16,
  },
});
