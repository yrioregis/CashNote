
import {
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useAppTheme } from '@/src/theme/ThemeContext';
import { resolveFontFamily } from '@/src/theme/fontFamily';

type FeedbackVariant = 'success' | 'warning' | 'error';

interface FeedbackBannerProps {
  message: string;
  variant?: FeedbackVariant;
}

export function FeedbackBanner({
  message,
  variant = 'success',
}: FeedbackBannerProps) {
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
  };

  const colors = variants[variant];

  return (
    <View
      accessibilityRole="alert"
      style={[
        styles.container,
        { backgroundColor: colors.backgroundColor },
      ]}
    >
      <Text
        style={[
          styles.message,
          {
            color: colors.color,
            fontFamily: resolveFontFamily('Commissioner', 600),
          },
        ]}
      >
        {message}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    padding: 12,
    borderRadius: 12,
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
  },
});
