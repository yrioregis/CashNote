
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/src/components/ui/Card';
import { StatusBadge } from '@/src/components/ui/StatusBadge';
import type { ExpenseMonth } from '@/src/database/repositories/expenseRepository';
import { useAppTheme } from '@/src/theme/ThemeContext';
import { resolveFontFamily } from '@/src/theme/fontFamily';

interface ExpenseListItemProps {
  expense: ExpenseMonth;
  onPress: () => void;
}

function formatCurrency(amountCents: number): string {
  return (amountCents / 100).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export function ExpenseListItem({
  expense,
  onPress,
}: ExpenseListItemProps) {
  const theme = useAppTheme();

  const isPaid = expense.status === 'paid';

  return (
    <Pressable onPress={onPress}>
      <Card style={styles.card}>
        <View style={styles.content}>
          <View style={styles.information}>
            <Text
              style={[
                styles.description,
                {
                  color: theme.colors['on-surface'],
                  fontFamily: resolveFontFamily('Commissioner', 600),
                },
              ]}
              numberOfLines={1}
            >
              {expense.description}
            </Text>

            <Text
              style={[
                styles.recurrence,
                {
                  color: theme.colors['on-surface-variant'],
                  fontFamily: resolveFontFamily('Commissioner', 400),
                },
              ]}
            >
              {expense.recurrenceType === 'fixed'
                ? 'Despesa fixa'
                : 'Despesa variável'}
            </Text>
          </View>

          <View style={styles.details}>
            <Text
              style={[
                styles.amount,
                {
                  color: theme.colors['on-surface'],
                  fontFamily: resolveFontFamily('Spline Sans Mono', 500),
                },
              ]}
            >
              {formatCurrency(expense.amountCents)}
            </Text>

            <StatusBadge
              label={isPaid ? 'Pago' : 'Pendente'}
              variant={isPaid ? 'success' : 'warning'}
            />
          </View>
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 8,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  information: {
    flex: 1,
    gap: 4,
  },
  description: {
    fontSize: 15,
    lineHeight: 21,
  },
  recurrence: {
    fontSize: 12,
    lineHeight: 18,
  },
  details: {
    alignItems: 'flex-end',
    gap: 8,
  },
  amount: {
    fontSize: 14,
    lineHeight: 20,
  },
});
