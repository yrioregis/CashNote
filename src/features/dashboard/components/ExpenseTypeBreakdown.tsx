
import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/src/components/ui';
import { useAppTheme } from '@/src/theme/ThemeContext';

interface ExpenseTypeBreakdownProps {
  fixedCents: number;
  variableCents: number;
}

function formatCurrency(valueCents: number): string {
  return (valueCents / 100).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export function ExpenseTypeBreakdown({
  fixedCents,
  variableCents,
}: ExpenseTypeBreakdownProps) {
  const { colors } = useAppTheme();

  const totalCents = fixedCents + variableCents;

  const fixedPercentage =
    totalCents > 0 ? (fixedCents / totalCents) * 100 : 0;

  const variablePercentage =
    totalCents > 0 ? (variableCents / totalCents) * 100 : 0;

  return (
    <Card>
      <View style={styles.container}>
        <Text style={[styles.title, { color: colors['on-surface'] }]}>
          Fixas vs. Variáveis
        </Text>

        <Text style={[styles.subtitle, { color: colors['on-surface-variant'] }]}>
          Distribuição das despesas do mês
        </Text>

        <View style={styles.bar}>
          {totalCents > 0 && (
            <>
              <View
                style={[
                  styles.barSegment,
                  {
                    flex: fixedCents,
                    backgroundColor: colors.primary,
                  },
                ]}
              />
              <View
                style={[
                  styles.barSegment,
                  {
                    flex: variableCents,
                    backgroundColor: colors.secondary,
                  },
                ]}
              />
            </>
          )}
        </View>

        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View
              style={[
                styles.indicator,
                { backgroundColor: colors.primary },
              ]}
            />

            <View style={styles.legendContent}>
              <Text style={[styles.label, { color: colors['on-surface-variant'] }]}>
                Fixas
              </Text>

              <Text style={[styles.value, { color: colors['on-surface'] }]}>
                {formatCurrency(fixedCents)}
              </Text>

              <Text style={[styles.percentage, { color: colors['on-surface-variant'] }]}>
                {fixedPercentage.toFixed(1).replace('.', ',')}%
              </Text>
            </View>
          </View>

          <View style={styles.legendItem}>
            <View
              style={[
                styles.indicator,
                { backgroundColor: colors.secondary },
              ]}
            />

            <View style={styles.legendContent}>
              <Text style={[styles.label, { color: colors['on-surface-variant'] }]}>
                Variáveis
              </Text>

              <Text style={[styles.value, { color: colors['on-surface'] }]}>
                {formatCurrency(variableCents)}
              </Text>

              <Text style={[styles.percentage, { color: colors['on-surface-variant'] }]}>
                {variablePercentage.toFixed(1).replace('.', ',')}%
              </Text>
            </View>
          </View>
        </View>

        {totalCents === 0 && (
          <Text style={[styles.emptyText, { color: colors['on-surface-variant'] }]}>
            Nenhuma despesa registrada neste período.
          </Text>
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  title: {
    fontSize: 16,
    fontFamily: 'Outfit-SemiBold',
  },
  subtitle: {
    fontSize: 13,
    fontFamily: 'Commissioner-Regular',
  },
  bar: {
    flexDirection: 'row',
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: '#E5E5E5',
  },
  barSegment: {
    height: '100%',
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
  },
  legendItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  indicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 4,
  },
  legendContent: {
    flex: 1,
    gap: 3,
  },
  label: {
    fontSize: 12,
    fontFamily: 'Commissioner-Regular',
  },
  value: {
    fontSize: 14,
    fontFamily: 'SplineSansMono-Regular',
  },
  percentage: {
    fontSize: 12,
    fontFamily: 'Commissioner-Regular',
  },
  emptyText: {
    fontSize: 12,
    fontFamily: 'Commissioner-Regular',
  },
});
