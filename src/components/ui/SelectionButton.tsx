
import {
  Pressable,
  StyleSheet,
  Text,
} from 'react-native';

import { useAppTheme } from '@/src/theme/ThemeContext';
import { resolveFontFamily } from '@/src/theme/fontFamily';

interface SelectionButtonProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
}

export function SelectionButton({
  label,
  selected,
  onPress,
  disabled = false,
}: SelectionButtonProps) {
  const theme = useAppTheme();

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{
        selected,
        disabled,
      }}
      style={({ pressed }) => [
        styles.container,
        {
          backgroundColor: selected
            ? theme.colors['primary-container']
            : theme.colors['surface-container-low'],
          borderColor: selected
            ? theme.colors.primary
            : theme.colors['outline-variant'],
          borderRadius: theme.shapes.md,
          opacity: disabled ? 0.5 : pressed ? 0.8 : 1,
        },
      ]}
    >
      <Text
        style={[
          styles.label,
          {
            color: selected
              ? theme.colors['on-primary-container']
              : theme.colors['on-surface'],
            fontFamily: resolveFontFamily(
              'Commissioner',
              selected ? 600 : 400,
            ),
          },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 14,
    lineHeight: 20,
  },
});
