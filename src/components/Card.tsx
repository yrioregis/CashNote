
import type { ReactNode } from 'react';
import {
    StyleSheet,
    View,
    type ViewStyle,
} from 'react-native';

import { lightTheme } from '@/src/theme';

interface CardProps {
  children: ReactNode;
  style?: ViewStyle;
  padding?: number;
}

export function Card({
  children,
  style,
  padding = lightTheme.spacing['gutter-lg'],
}: CardProps) {
  return (
    <View
      style={[
        styles.container,
        {
          padding,
          backgroundColor: lightTheme.colors.surface,
          borderColor: lightTheme.colors.outline,
          borderRadius: lightTheme.shapes.lg,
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
