
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { Text, View } from '@/components/Themed';
import { getDatabase } from '@/src/database';
import { expenseRepository } from '@/src/database/repositories/expenseRepository';
import { financialSummaryRepository } from '@/src/database/repositories/financialSummaryRepository';
import { incomeRepository } from '@/src/database/repositories/incomeRepository';

export default function TabOneScreen() {
  const [result, setResult] = useState('Executando testes...');
  const [success, setSuccess] = useState<boolean | null>(null);

  useEffect(() => {
    async function runTests() {
      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth() + 1;

      const previousDate = new Date(currentYear, currentMonth - 2, 1);
      const nextDate = new Date(currentYear, currentMonth, 1);

      const previousYear = previousDate.getFullYear();
      const previousMonth = previousDate.getMonth() + 1;
      const nextYear = nextDate.getFullYear();
      const nextMonth = nextDate.getMonth() + 1;

      const extraDescription = `TESTE - Resumo ${Date.now()}`;
      const expenseDescription = `TESTE - Despesa ${Date.now()}`;

      const checks: string[] = [];

      let expenseId: number | null = null;
      let extraId: number | null = null;

      try {
        const database = await getDatabase();

        const [previousBaseline, currentBaseline, nextBaseline] =
          await Promise.all([
            financialSummaryRepository.getMonthlySummary(
              previousYear,
              previousMonth,
            ),
            financialSummaryRepository.getMonthlySummary(
              currentYear,
              currentMonth,
            ),
            financialSummaryRepository.getMonthlySummary(
              nextYear,
              nextMonth,
            ),
          ]);

        const extra = await incomeRepository.createExtra(
          extraDescription,
          50000,
          currentYear,
          currentMonth,
        );

        extraId = extra.id;

        const expense = await expenseRepository.create(
          expenseDescription,
          'variable',
        );

        expenseId = expense.id;

        const testAmount = 12000;

        for (const period of [
          { year: previousYear, month: previousMonth },
          { year: currentYear, month: currentMonth },
          { year: nextYear, month: nextMonth },
        ]) {
          await expenseRepository.saveMonthlyValue(
            expense.id,
            period.year,
            period.month,
            testAmount,
          );
        }

        await expenseRepository.setMonthlyStatus(
          expense.id,
          previousYear,
          previousMonth,
          'paid',
        );

        await expenseRepository.setMonthlyStatus(
          expense.id,
          currentYear,
          currentMonth,
          'pending',
        );

        await expenseRepository.setMonthlyStatus(
          expense.id,
          nextYear,
          nextMonth,
          'pending',
        );

        await expenseRepository.setActive(expense.id, false);

        checks.push('✓ Dados de teste cadastrados');
        checks.push('✓ Despesa desativada');

        const previousSummary =
          await financialSummaryRepository.getMonthlySummary(
            previousYear,
            previousMonth,
          );

        if (
          previousSummary.paidExpensesCents !==
            previousBaseline.paidExpensesCents + testAmount ||
          previousSummary.remainingBalanceCents !==
            previousBaseline.remainingBalanceCents - testAmount
        ) {
          throw new Error(
            'A despesa paga deixou de compor o histórico anterior.',
          );
        }

        checks.push('✓ Histórico anterior preservado');

        const currentSummary =
          await financialSummaryRepository.getMonthlySummary(
            currentYear,
            currentMonth,
          );

        if (
          currentSummary.incomeCents !==
            currentBaseline.incomeCents + 50000 ||
          currentSummary.pendingExpensesCents !==
            currentBaseline.pendingExpensesCents + testAmount ||
          currentSummary.projectedBalanceCents !==
            currentBaseline.projectedBalanceCents + 38000
        ) {
          throw new Error(
            'O mês da desativação não foi calculado corretamente.',
          );
        }

        checks.push('✓ Mês da desativação considerado');
        checks.push('✓ Saldo previsto calculado corretamente');

        const nextSummary =
          await financialSummaryRepository.getMonthlySummary(
            nextYear,
            nextMonth,
          );

        if (
          nextSummary.incomeCents !== nextBaseline.incomeCents ||
          nextSummary.paidExpensesCents !==
            nextBaseline.paidExpensesCents ||
          nextSummary.pendingExpensesCents !==
            nextBaseline.pendingExpensesCents ||
          nextSummary.remainingBalanceCents !==
            nextBaseline.remainingBalanceCents ||
          nextSummary.projectedBalanceCents !==
            nextBaseline.projectedBalanceCents
        ) {
          throw new Error(
            'A despesa desativada continua entrando no período futuro.',
          );
        }

        checks.push('✓ Período futuro não considera a despesa');

        setSuccess(true);
        setResult(checks.join('\n'));
      } catch (error) {
        setSuccess(false);
        setResult(
          error instanceof Error
            ? error.message
            : 'Erro desconhecido durante os testes.',
        );
      } finally {
        try {
          const database = await getDatabase();

          if (expenseId !== null) {
            await database.runAsync(
              'DELETE FROM expense_months WHERE expense_id = ?;',
              expenseId,
            );

            await database.runAsync(
              'DELETE FROM expenses WHERE id = ?;',
              expenseId,
            );
          }

          if (extraId !== null) {
            await incomeRepository.deleteExtra(extraId);
          }
        } catch (cleanupError) {
          setSuccess(false);
          setResult((previous) =>
            `${previous}\nFalha na limpeza dos dados de teste: ${
              cleanupError instanceof Error
                ? cleanupError.message
                : 'Erro desconhecido.'
            }`,
          );
        }
      }
    }

    runTests();
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Testes do Resumo Financeiro</Text>

        <Text
          style={[
            styles.status,
            {
              color:
                success === true
                  ? '#166534'
                  : success === false
                    ? '#B91C1C'
                    : '#92400E',
            },
          ]}
        >
          {success === null
            ? 'Executando...'
            : success
              ? 'Todos os testes passaram'
              : 'Falha nos testes'}
        </Text>

        <Text style={styles.result}>{result}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    justifyContent: 'center',
  },
  card: {
    padding: 20,
    borderRadius: 12,
    gap: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  status: {
    fontSize: 16,
    fontWeight: '600',
  },
  result: {
    fontSize: 14,
    lineHeight: 24,
  },
});
