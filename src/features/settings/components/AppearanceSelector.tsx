
import { StyleSheet, Text, View } from 'react-native';

import { SelectionButton } from '@/src/components/ui';
import { useAppTheme, useThemePreference } from '@/src/theme/ThemeContext';
import { resolveFontFamily } from '@/src/theme/fontFamily';
import type { ThemePreference } from '@/src/theme/types';

const OPTIONS: { label: string; value: ThemePreference }[] = [
  { label: 'Claro', value: 'light' },
  { label: 'Escuro', value: 'dark' },
  { label: 'Automático', value: 'system' },
];

export function AppearanceSelector() {
  const theme = useAppTheme();
  const { preference, setPreference } = useThemePreference();

  async function handleSelect(value: ThemePreference) {
    if (value === preference) {
      return;
    }

    try {
      await setPreference(value);
    } catch (error) {
      console.error('Erro ao salvar preferência de aparência:', error);
    }
  }

  return (
    <View style={styles.container}>
      <Text
        style={[
          styles.title,
          {
            color: theme.colors['on-surface'],
            fontFamily: resolveFontFamily('Commissioner', 'SemiBold'),
          },
        ]}
      >
        Aparência
      </Text>

      <Text
        style={[
          styles.description,
          {
            color: theme.colors['on-surface-variant'],
            fontFamily: resolveFontFamily('Commissioner', 'Regular'),
          },
        ]}
      >
        Escolha como o aplicativo deve exibir suas cores.
      </Text>

      <View style={styles.options}>
        {OPTIONS.map((option) => (
          <SelectionButton
            key={option.value}
            label={option.label}
            selected={preference === option.value}
            onPress={() => {
              void handleSelect(option.value);
            }}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  title: {
    fontSize: 18,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
  },
  options: {
    gap: 8,
    marginTop: 8,
  },
});
