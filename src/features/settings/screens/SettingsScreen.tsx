
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppearanceSelector } from '@/src/features/settings/components/AppearanceSelector';
import { FinancialYearSelector } from '@/src/features/settings/components/FinancialYearSelector';
import { useAppTheme } from '@/src/theme/ThemeContext';
import { resolveFontFamily } from '@/src/theme/fontFamily';

export function SettingsScreen() {
  const theme = useAppTheme();

  return (
    <ScrollView
      style={[
        styles.container,
        { backgroundColor: theme.colors.background },
      ]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text
          style={[
            styles.title,
            {
              color: theme.colors['on-background'],
              fontFamily: resolveFontFamily('Outfit', 'Bold'),
            },
          ]}
        >
          Configurações
        </Text>

        <Text
          style={[
            styles.subtitle,
            {
              color: theme.colors['on-surface-variant'],
              fontFamily: resolveFontFamily('Commissioner', 'Regular'),
            },
          ]}
        >
          Personalize o aplicativo.
        </Text>
      </View>

      <View
        style={[
          styles.section,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.outline,
          },
        ]}
      >
        <AppearanceSelector />
      </View>

      <View
        style={[
          styles.section,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.outline,
          },
        ]}
      >
        <FinancialYearSelector />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 32,
    gap: 20,
  },
  header: {
    gap: 4,
  },
  title: {
    fontSize: 28,
  },
  subtitle: {
    fontSize: 14,
  },
  section: {
    padding: 16,
    borderWidth: 1,
    borderRadius: 16,
  },
});
