
import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/src/components/ui';
import { useAppTheme } from '@/src/theme/ThemeContext';
import { resolveFontFamily } from '@/src/theme/fontFamily';

interface BalanceCardProps {
  remainingBalanceCents: number;
  projectedBalanceCents: number;
}

function formatCurrency(valueInCents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(valueInCents / 100);
}

export function BalanceCard({
  remainingBalanceCents,
  projectedBalanceCents,
}: BalanceCardProps) {
  const theme = useAppTheme();

  return (
    <Card
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.primary,
          borderColor: theme.colors.primary,
        },
      ]}
    >
      <Text
        style={[
          styles.label,
          { color: theme.colors['on-primary'] },
        ]}
      >
        SALDO RESTANTE
      </Text>

      <Text
        style={[
          styles.balance,
          { color: theme.colors['on-primary'] },
        ]}
      >
        {formatCurrency(remainingBalanceCents)}
      </Text>

      <View
        style={[
          styles.divider,
          { backgroundColor: theme.colors['on-primary'] },
        ]}
      />

      <View style={styles.projectedContainer}>
        <View style={styles.projectedTextContainer}>
          <Text
            style={[
              styles.projectedLabel,
              { color: theme.colors['on-primary'] },
            ]}
          >
            Saldo previsto
          </Text>

          <Text
            style={[
              styles.projectedDescription,
              { color: theme.colors['on-primary'] },
            ]}
          >
            Após despesas pendentes
          </Text>
        </View>

        <Text
          style={[
            styles.projectedValue,
            { color: theme.colors['on-primary'] },
          ]}
        >
          {formatCurrency(projectedBalanceCents)}
        </Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  label: {
    fontFamily: resolveFontFamily('Commissioner', 600),
    fontSize: 12,
    letterSpacing: 1,
  },
  balance: {
    fontFamily: resolveFontFamily('Spline Sans Mono', 700),
    fontSize: 28,
    lineHeight: 36,
  },
  divider: {
    height: 1,
    opacity: 0.25,
  },
  projectedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  projectedTextContainer: {
    flex: 1,
    gap: 2,
  },
  projectedLabel: {
    fontFamily: resolveFontFamily('Commissioner', 600),
    fontSize: 13,
  },
  projectedDescription: {
    fontFamily: resolveFontFamily('Commissioner', 400),
    fontSize: 11,
    opacity: 0.8,
  },
  projectedValue: {
    fontFamily: resolveFontFamily('Spline Sans Mono', 600),
    fontSize: 16,
  },
});
