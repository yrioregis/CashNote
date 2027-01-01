
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/src/components/ui';
import { useFinancialYear } from '@/src/features/settings/FinancialYearContext';
import { useAppTheme } from '@/src/theme/ThemeContext';
import { resolveFontFamily } from '@/src/theme/fontFamily';

export function FinancialYearSelector() {
  const theme = useAppTheme();

  const {
    financialYear,
    setFinancialYear,
  } = useFinancialYear();

  async function changeYear(offset: number) {
    const nextYear = financialYear + offset;

    if (nextYear < 1900 || nextYear > 9999) {
      return;
    }

    try {
      await setFinancialYear(nextYear);
    } catch (error) {
      console.error('Erro ao alterar ano financeiro:', error);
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
        Ano financeiro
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
        Selecione o ano dos seus registros financeiros.
      </Text>

      <View style={styles.selector}>
        <Button
          variant="icon"
          appearance="secondary"
          icon="chevron-back"
          accessibilityLabel="Ano anterior"
          onPress={() => void changeYear(-1)}
          disabled={financialYear <= 1900}
        />

        <Text
          style={[
            styles.year,
            {
              color: theme.colors['on-background'],
              fontFamily: resolveFontFamily('Spline Sans Mono', 'SemiBold'),
            },
          ]}
        >
          {financialYear}
        </Text>

        <Button
          variant="icon"
          appearance="secondary"
          icon="chevron-forward"
          accessibilityLabel="Próximo ano"
          onPress={() => void changeYear(1)}
          disabled={financialYear >= 9999}
        />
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
  selector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  year: {
    fontSize: 22,
  },
});
