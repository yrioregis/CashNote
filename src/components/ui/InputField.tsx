
import { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';

import { useAppTheme } from '@/src/theme/ThemeContext';
import { resolveFontFamily } from '@/src/theme/fontFamily';

interface InputFieldProps extends TextInputProps {
  label: string;
  helperText?: string;
  error?: string;
  variant?: 'text' | 'currency';
}

export function InputField({
  label,
  helperText,
  error,
  variant = 'text',
  style,
  onFocus,
  onBlur,
  ...inputProps
}: InputFieldProps) {
  const theme = useAppTheme();
  const [focused, setFocused] = useState(false);

  const invalid = Boolean(error);
  const isCurrency = variant === 'currency';

  const borderColor = invalid
    ? theme.colors.error
    : focused
      ? theme.colors.primary
      : theme.colors['outline-variant'];

  const typography = isCurrency
    ? theme.typography['mono-md']
    : theme.typography['body-md'];

  const fontFamily = resolveFontFamily(
    typography.fontFamily,
    typography.fontWeight,
  );

  return (
    <View style={styles.container}>
      <Text
        style={[
          styles.label,
          {
            color: invalid
              ? theme.colors.error
              : theme.colors['on-surface'],
            fontFamily: resolveFontFamily(
              theme.typography['label-lg'].fontFamily,
              theme.typography['label-lg'].fontWeight,
            ),
            fontSize: theme.typography['label-lg'].fontSize,
            lineHeight: theme.typography['label-lg'].lineHeight,
          },
        ]}
      >
        {label}
      </Text>

      <View
        style={[
          styles.inputContainer,
          {
            backgroundColor: theme.colors['surface-container-low'],
            borderColor,
            borderRadius: theme.shapes.md,
          },
        ]}
      >
        {isCurrency && (
          <Text
            style={[
              styles.currencyPrefix,
              {
                color: theme.colors['on-surface-variant'],
                fontFamily: resolveFontFamily(
                  theme.typography['mono-md'].fontFamily,
                  theme.typography['mono-md'].fontWeight,
                ),
              },
            ]}
          >
            R$
          </Text>
        )}

        <TextInput
          {...inputProps}
          keyboardType={
            isCurrency
              ? 'decimal-pad'
              : inputProps.keyboardType
          }
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          placeholderTextColor={theme.colors['on-surface-variant']}
          accessibilityLabel={inputProps.accessibilityLabel ?? label}
          selectionColor={theme.colors.primary}
          style={[
            styles.input,
            {
              color: theme.colors['on-surface'],
              fontFamily,
              fontSize: typography.fontSize,
              lineHeight: typography.lineHeight,
            },
            style,
          ]}
        />
      </View>

      {invalid ? (
        <Text
          style={[
            styles.message,
            {
              color: theme.colors.error,
              fontFamily: resolveFontFamily(
                theme.typography['body-sm'].fontFamily,
                theme.typography['body-sm'].fontWeight,
              ),
            },
          ]}
        >
          {error}
        </Text>
      ) : helperText ? (
        <Text
          style={[
            styles.message,
            {
              color: theme.colors['on-surface-variant'],
              fontFamily: resolveFontFamily(
                theme.typography['body-sm'].fontFamily,
                theme.typography['body-sm'].fontWeight,
              ),
            },
          ]}
        >
          {helperText}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    gap: 6,
  },
  label: {},
  inputContainer: {
    minHeight: 48,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  currencyPrefix: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 10,
  },
  message: {
    fontSize: 12,
    lineHeight: 16,
  },
});
