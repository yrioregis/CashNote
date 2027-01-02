
import { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Button, Card } from '@/src/components/ui';
import type { ExpenseMonth } from '@/src/database/repositories/expenseRepository';
import { PeriodSelector } from '@/src/features/dashboard/components/PeriodSelector';
import { useFinancialYear } from '@/src/features/settings/FinancialYearContext';
import { ExpenseForm } from '@/src/features/transactions/components/ExpenseForm';
import { ExpenseListItem } from '@/src/features/transactions/components/ExpenseListItem';
import { useExpenses } from '@/src/features/transactions/hooks/useExpenses';
import { resolveFontFamily } from '@/src/theme/fontFamily';
import { useAppTheme } from '@/src/theme/ThemeContext';

export default function ExpensesScreen() {
  const theme = useAppTheme();

  const [month, setMonth] = useState(
    () => new Date().getMonth() + 1,
  );

  const { financialYear, setFinancialYear } = useFinancialYear();

  const [showForm, setShowForm] = useState(false);
  const [selectedExpense, setSelectedExpense] =
  useState<ExpenseMonth | null>(null);

  const { expenses, loading, error, refresh } = useExpenses(
    financialYear,
    month,
  );

  const paidTotal = expenses
    .filter((expense) => expense.status === 'paid')
    .reduce((total, expense) => total + expense.amountCents, 0);

  const pendingTotal = expenses
    .filter((expense) => expense.status === 'pending')
    .reduce((total, expense) => total + expense.amountCents, 0);

  async function handlePeriodChange(
    nextMonth: number,
    nextYear: number,
  ) {
    try {
      if (nextYear !== financialYear) {
        await setFinancialYear(nextYear);
      }

      setMonth(nextMonth);
    } catch (error) {
      console.error('Erro ao alterar período das despesas:', error);
    }
  }

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.colors.background },
      ]}
    >
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text
            style={[
              styles.title,
              { color: theme.colors['on-background'] },
            ]}
          >
            Despesas
          </Text>

          <Text
            style={[
              styles.subtitle,
              {
                color: theme.colors['on-surface-variant'],
                fontFamily: resolveFontFamily('Commissioner', 400),
              },
            ]}
          >
            Acompanhe suas despesas mensais.
          </Text>
        </View>

        {!showForm && (
            <Button
                label="Adicionar"
                icon="add"
                variant="with-icon"
                onPress={() => {
                setSelectedExpense(null);
                setShowForm(true);
                }}
            />
            )}
      </View>

        {showForm ? (
            <ExpenseForm
                year={financialYear}
                expense={selectedExpense ?? undefined}
                onSuccess={() => {
                setShowForm(false);
                setSelectedExpense(null);
                void refresh();
                }}
                onCancel={() => {
                setShowForm(false);
                setSelectedExpense(null);
                }}
            />
            ) : (
        <>
            <PeriodSelector
            month={month}
            year={financialYear}
            onChange={handlePeriodChange}
            />

            <View style={styles.summary}>
            <Card style={styles.summaryCard}>
                <Text
                style={[
                    styles.summaryLabel,
                    { color: theme.colors['on-surface-variant'] },
                ]}
                >
                Pagas
                </Text>

                <Text
                style={[
                    styles.summaryValue,
                    {
                    color: theme.colors.success,
                    fontFamily: resolveFontFamily('Spline Sans Mono', 500),
                    },
                ]}
                >
                {(paidTotal / 100).toLocaleString('pt-BR', {
                    style: 'currency',
                    currency: 'BRL',
                })}
                </Text>
            </Card>

            <Card style={styles.summaryCard}>
                <Text
                style={[
                    styles.summaryLabel,
                    { color: theme.colors['on-surface-variant'] },
                ]}
                >
                Pendentes
                </Text>

                <Text
                style={[
                    styles.summaryValue,
                    {
                    color: theme.colors.warning,
                    fontFamily: resolveFontFamily('Spline Sans Mono', 500),
                    },
                ]}
                >
                {(pendingTotal / 100).toLocaleString('pt-BR', {
                    style: 'currency',
                    currency: 'BRL',
                })}
                </Text>
            </Card>
            </View>

            {loading ? (
            <View style={styles.center}>
                <ActivityIndicator color={theme.colors.primary} />
            </View>
            ) : error ? (
            <View style={styles.center}>
                <Text style={{ color: theme.colors.error }}>{error}</Text>

                <Button
                label="Tentar novamente"
                appearance="secondary"
                onPress={() => void refresh()}
                />
            </View>
            ) : expenses.length === 0 ? (
            <View style={styles.center}>
                <Text
                style={[
                    styles.emptyTitle,
                    {
                    color: theme.colors['on-surface'],
                    fontFamily: resolveFontFamily('Outfit', 600),
                    },
                ]}
                >
                Nenhuma despesa neste mês
                </Text>

                <Text
                style={[
                    styles.emptyDescription,
                    { color: theme.colors['on-surface-variant'] },
                ]}
                >
                Adicione uma despesa para começar seu controle mensal.
                </Text>
            </View>
            ) : (
            <FlatList
                data={expenses}
                keyExtractor={(item) => String(item.id)}
                renderItem={({ item }) => (
                <ExpenseListItem
                    expense={item}
                    onPress={() => {
                        setSelectedExpense(item);
                        setShowForm(true);
                    }}
                />
                )}
                contentContainerStyle={styles.list}
                showsVerticalScrollIndicator={false}
            />
            )}
        </>
        )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 16,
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
    lineHeight: 34,
  },
  subtitle: {
    fontFamily: resolveFontFamily('Commissioner', 400),
    fontSize: 13,
    lineHeight: 19,
  },
  summary: {
    flexDirection: 'row',
    gap: 12,
  },
  summaryCard: {
    flex: 1,
    gap: 8,
  },
  summaryLabel: {
    fontSize: 12,
  },
  summaryValue: {
    fontSize: 14,
  },
  list: {
    paddingBottom: 24,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  emptyTitle: {
    fontSize: 18,
  },
  emptyDescription: {
    fontSize: 13,
    textAlign: 'center',
  },
});
