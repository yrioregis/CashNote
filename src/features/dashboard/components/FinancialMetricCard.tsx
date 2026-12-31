
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/src/components/ui';
import { useAppTheme } from '@/src/theme/ThemeContext';
import { resolveFontFamily } from '@/src/theme/fontFamily';

type MetricVariant = 'income' | 'expense';

interface FinancialMetricCardProps {
  title: string;
  amountCents: number;
  variant: MetricVariant;
  icon: React.ComponentProps<typeof Ionicons>['name'];
}

function formatCurrency(valueInCents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(valueInCents / 100);
}

export function FinancialMetricCard({
  title,
  amountCents,
  variant,
  icon,
}: FinancialMetricCardProps) {
  const theme = useAppTheme();

  const isIncome = variant === 'income';

  const accentColor = isIncome
    ? theme.colors.success
    : theme.colors.warning;

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View
          style={[
            styles.iconContainer,
            { backgroundColor: accentColor + '18' },
          ]}
        >
          <Ionicons
            name={icon}
            size={20}
            color={accentColor}
          />
        </View>
      </View>

      <Text
        style={[
          styles.title,
          { color: theme.colors['on-surface-variant'] },
        ]}
      >
        {title}
      </Text>

      <Text
        style={[
          styles.amount,
          { color: theme.colors['on-surface'] },
        ]}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {formatCurrency(amountCents)}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    gap: 10,
    minWidth: 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: resolveFontFamily('Commissioner', 600),
    fontSize: 12,
  },
  amount: {
    fontFamily: resolveFontFamily('Spline Sans Mono', 600),
    fontSize: 15,
  },
});