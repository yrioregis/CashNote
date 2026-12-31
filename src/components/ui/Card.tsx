
import type { ReactNode } from 'react';
import {
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useAppTheme } from '@/src/theme/ThemeContext';

interface CardProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  padding?: number;
}

export function Card({
  children,
  style,
  padding,
}: CardProps) {
  const theme = useAppTheme();

  return (
    <View
      style={[
        styles.container,
        {
          padding: padding ?? theme.spacing['gutter-lg'],
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors['outline-variant'],
          borderRadius: theme.shapes.lg,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
  },
});
