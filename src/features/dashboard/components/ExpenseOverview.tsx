
import { StyleSheet, Text, View } from 'react-native';

import { Card, StatusBadge } from '@/src/components/ui';
import { useAppTheme } from '@/src/theme/ThemeContext';
import { resolveFontFamily } from '@/src/theme/fontFamily';

interface ExpenseOverviewProps {
  paidExpensesCents: number;
  pendingExpensesCents: number;
}

function formatCurrency(valueInCents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(valueInCents / 100);
}

export function ExpenseOverview({
  paidExpensesCents,
  pendingExpensesCents,
}: ExpenseOverviewProps) {
  const theme = useAppTheme();

  const totalExpensesCents =
    paidExpensesCents + pendingExpensesCents;

  const paidPercentage =
    totalExpensesCents > 0
      ? (paidExpensesCents / totalExpensesCents) * 100
      : 0;

  const pendingPercentage =
    totalExpensesCents > 0
      ? (pendingExpensesCents / totalExpensesCents) * 100
      : 0;

  return (
    <Card style={styles.container}>
      <View style={styles.header}>
        <Text
          style={[
            styles.title,
            { color: theme.colors['on-surface'] },
          ]}
        >
          Despesas do mês
        </Text>

        <Text
          style={[
            styles.total,
            { color: theme.colors['on-surface'] },
          ]}
        >
          {formatCurrency(totalExpensesCents)}
        </Text>
      </View>

      <View
        style={[
          styles.progressTrack,
          { backgroundColor: theme.colors['surface-container-high'] },
        ]}
      >
        {paidPercentage > 0 && (
          <View
            style={[
              styles.progressPaid,
              { width: `${paidPercentage}%` },
            ]}
          />
        )}

        {pendingPercentage > 0 && (
          <View
            style={[
              styles.progressPending,
              { width: `${pendingPercentage}%` },
            ]}
          />
        )}
      </View>

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={styles.legendHeader}>
            <StatusBadge label="Pagas" variant="success" />
          </View>

          <Text
            style={[
              styles.amount,
              { color: theme.colors['on-surface'] },
            ]}
          >
            {formatCurrency(paidExpensesCents)}
          </Text>

          <Text
            style={[
              styles.percentage,
              { color: theme.colors['on-surface-variant'] },
            ]}
          >
            {paidPercentage.toFixed(0)}%
          </Text>
        </View>

        <View style={styles.legendItem}>
          <View style={styles.legendHeader}>
            <StatusBadge label="Pendentes" variant="warning" />
          </View>

          <Text
            style={[
              styles.amount,
              { color: theme.colors['on-surface'] },
            ]}
          >
            {formatCurrency(pendingExpensesCents)}
          </Text>

          <Text
            style={[
              styles.percentage,
              { color: theme.colors['on-surface-variant'] },
            ]}
          >
            {pendingPercentage.toFixed(0)}%
          </Text>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 18,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  title: {
    fontFamily: resolveFontFamily('Outfit', 600),
    fontSize: 17,
  },
  total: {
    fontFamily: resolveFontFamily('Spline Sans Mono', 600),
    fontSize: 14,
  },
  progressTrack: {
    height: 12,
    borderRadius: 9999,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  progressPaid: {
    height: '100%',
    backgroundColor: '#166534',
  },
  progressPending: {
    height: '100%',
    backgroundColor: '#D97706',
  },
  legend: {
    flexDirection: 'row',
    gap: 16,
  },
  legendItem: {
    flex: 1,
    gap: 6,
  },
  legendHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  amount: {
    fontFamily: resolveFontFamily('Spline Sans Mono', 600),
    fontSize: 14,
  },
  percentage: {
    fontFamily: resolveFontFamily('Commissioner', 400),
    fontSize: 12,
  },
});
