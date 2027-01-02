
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
        <View style={styles.headerText}>
          <Text
            style={[
              styles.title,
              { color: theme.colors['on-background'] },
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 24,
  },
  headerText: {
    flex: 1,
    flexShrink: 1,
    gap: 4,
  },
  title: {
    fontFamily: resolveFontFamily('Outfit', 700),
    fontSize: 26,
    lineHeight: 32,
  },
  subtitle: {
    fontFamily: resolveFontFamily('Commissioner', 400),
    fontSize: 13,
  },
  section: {
    padding: 16,
    borderWidth: 1,
    borderRadius: 16,
  },
});
