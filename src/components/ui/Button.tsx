
import { Ionicons } from '@expo/vector-icons';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useAppTheme } from '@/src/theme/ThemeContext';
import { resolveFontFamily } from '@/src/theme/fontFamily';

type ButtonVariant = 'primary' | 'icon' | 'with-icon';
type ButtonAppearance = 'primary' | 'secondary';
type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

interface ButtonProps {
  label?: string;
  variant?: ButtonVariant;
  appearance?: ButtonAppearance;
  icon?: IoniconName;
  iconSize?: number;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

export function Button({
  label,
  variant = 'primary',
  appearance = 'primary',
  icon,
  iconSize = 20,
  onPress,
  disabled = false,
  loading = false,
  style,
  accessibilityLabel,
}: ButtonProps) {
  const theme = useAppTheme();

  const isIconOnly = variant === 'icon';
  const isSecondary = appearance === 'secondary';
  const isDisabled = disabled || loading;

  if (isIconOnly && !icon) {
    throw new Error('A variante icon exige uma propriedade icon.');
  }

  if (variant === 'with-icon' && (!icon || !label)) {
    throw new Error(
      'A variante with-icon exige as propriedades icon e label.',
    );
  }

  if (isIconOnly && !accessibilityLabel) {
    throw new Error(
      'Botões somente com ícone exigem accessibilityLabel.',
    );
  }

  const foregroundColor = isSecondary
    ? theme.colors.primary
    : theme.colors['on-primary'];

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{
        disabled: isDisabled,
        busy: loading,
      }}
      style={({ pressed }) => [
        styles.container,
        isIconOnly && styles.iconContainer,
        {
          backgroundColor: isSecondary
            ? theme.colors.surface
            : theme.colors.primary,
          borderColor: isSecondary
            ? theme.colors['outline-variant']
            : 'transparent',
          borderWidth: isSecondary ? 1 : 0,
          borderRadius: isIconOnly
            ? theme.shapes.full
            : theme.shapes.md,
          opacity: isDisabled ? 0.5 : pressed ? 0.8 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={foregroundColor} />
      ) : (
        <>
          {icon && (
            <Ionicons
              name={icon}
              size={iconSize}
              color={foregroundColor}
            />
          )}

          {!isIconOnly && label && (
            <Text
              style={[
                styles.label,
                {
                  color: foregroundColor,
                  fontFamily: resolveFontFamily('Commissioner', 600),
                },
              ]}
            >
              {label}
            </Text>
          )}
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    minHeight: 48,
    padding: 0,
  },
  label: {
    fontSize: 14,
    lineHeight: 20,
  },
});
