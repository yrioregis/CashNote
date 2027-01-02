
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Button } from '@/src/components/ui';
import { BalanceCard } from '@/src/features/dashboard/components/BalanceCard';
import { ExpenseCategoryBreakdown } from '@/src/features/dashboard/components/ExpenseCategoryBreakdown';
import { ExpenseOverview } from '@/src/features/dashboard/components/ExpenseOverview';
import { ExpenseTypeBreakdown } from '@/src/features/dashboard/components/ExpenseTypeBreakdown';
import { FinancialMetricCard } from '@/src/features/dashboard/components/FinancialMetricCard';
import { PeriodSelector } from '@/src/features/dashboard/components/PeriodSelector';
import { useDashboard } from '@/src/features/dashboard/hooks/useDashboard';
import { useAppTheme } from '@/src/theme/ThemeContext';
import { resolveFontFamily } from '@/src/theme/fontFamily';

export default function DashboardScreen() {
  const theme = useAppTheme();

  const {
    period,
    summary,
    loading,
    error,
    changeMonth,
    changeYear,
    refresh,
  } = useDashboard();

  async function handlePeriodChange(month: number, year: number) {
    try {
      if (year !== period.year) {
        await changeYear(year);
      }

      changeMonth(month);
    } catch (error) {
      console.error('Erro ao alterar período financeiro:', error);
    }
  }

  if (loading && !summary) {
    return (
      <View
        style={[
          styles.loadingContainer,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <ActivityIndicator
          size="large"
          color={theme.colors.primary}
        />

        <Text
          style={[
            styles.loadingText,
            { color: theme.colors['on-surface-variant'] },
          ]}
        >
          Carregando resumo financeiro...
        </Text>
      </View>
    );
  }

  if (error && !summary) {
    return (
      <View
        style={[
          styles.errorContainer,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <Text
          style={[
            styles.errorTitle,
            { color: theme.colors['on-background'] },
          ]}
        >
          Não foi possível carregar o Dashboard
        </Text>

        <Text
          style={[
            styles.errorMessage,
            { color: theme.colors['on-surface-variant'] },
          ]}
        >
          {error}
        </Text>

        <Button
          label="Tentar novamente"
          icon="refresh"
          variant="with-icon"
          onPress={refresh}
        />
      </View>
    );
  }

  if (!summary) {
    return null;
  }

  return (
    <ScrollView
      style={[
        styles.screen,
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
            Visão geral
          </Text>

          <Text
            style={[
              styles.subtitle,
              { color: theme.colors['on-surface-variant'] },
            ]}
          >
            Acompanhe sua vida financeira
          </Text>
        </View>

        <Button
          variant="icon"
          appearance="secondary"
          icon="refresh"
          accessibilityLabel="Atualizar resumo financeiro"
          onPress={refresh}
          loading={loading}
        />
      </View>

      <PeriodSelector
        month={period.month}
        year={period.year}
        onChange={handlePeriodChange}
      />

      {error && (
        <Text
          style={[
            styles.errorNotice,
            { color: theme.colors.error },
          ]}
        >
          Não foi possível atualizar os dados: {error}
        </Text>
      )}

      <BalanceCard
        remainingBalanceCents={summary.remainingBalanceCents}
        projectedBalanceCents={summary.projectedBalanceCents}
      />

      <View style={styles.section}>
        <Text
          style={[
            styles.sectionTitle,
            { color: theme.colors['on-background'] },
          ]}
        >
          Movimentações financeiras
        </Text>

        <FinancialMetricCard
          title="Proventos recebidos"
          amountCents={summary.incomeCents}
          variant="income"
          icon="wallet-outline"
        />

        <View style={styles.metricsRow}>
          <FinancialMetricCard
            title="Despesas pagas"
            amountCents={summary.paidExpensesCents}
            variant="expense"
            icon="checkmark-circle-outline"
          />

          <FinancialMetricCard
            title="Despesas pendentes"
            amountCents={summary.pendingExpensesCents}
            variant="expense"
            icon="time-outline"
          />
        </View>
      </View>

      <View style={styles.section}>
        <ExpenseOverview
          paidExpensesCents={summary.paidExpensesCents}
          pendingExpensesCents={summary.pendingExpensesCents}
        />
      </View>

      <ExpenseTypeBreakdown
        fixedCents={summary.expenseTypeBreakdown.fixedCents}
        variableCents={summary.expenseTypeBreakdown.variableCents}
      />

      <ExpenseCategoryBreakdown
        categories={summary.categoryBreakdown}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingTop: 24,
    paddingBottom: 32,
    gap: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerText: {
    flex: 1,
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
    gap: 12,
  },
  sectionTitle: {
    fontFamily: resolveFontFamily('Outfit', 600),
    fontSize: 18,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  loadingText: {
    fontFamily: resolveFontFamily('Commissioner', 400),
    fontSize: 14,
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 16,
  },
  errorTitle: {
    fontFamily: resolveFontFamily('Outfit', 600),
    fontSize: 20,
    textAlign: 'center',
  },
  errorMessage: {
    fontFamily: resolveFontFamily('Commissioner', 400),
    fontSize: 14,
    textAlign: 'center',
  },
  errorNotice: {
    fontFamily: resolveFontFamily('Commissioner', 400),
    fontSize: 12,
  },
});
