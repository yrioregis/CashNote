
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import {
  financialSummaryRepository,
  type FinancialMonthlySummary,
} from '@/src/database/repositories/financialSummaryRepository';
import { useFinancialYear } from '@/src/features/settings/FinancialYearContext';

interface DashboardState {
  summary: FinancialMonthlySummary | null;
  loading: boolean;
  error: string | null;
}

export function useDashboard() {
  const {
    financialYear,
    setFinancialYear,
    isFinancialYearReady,
  } = useFinancialYear();

  const [month, setMonth] = useState(
    () => new Date().getMonth() + 1,
  );

  const [state, setState] = useState<DashboardState>({
    summary: null,
    loading: true,
    error: null,
  });

  const loadSummary = useCallback(async () => {
    if (!isFinancialYearReady) {
      return;
    }

    setState((previous) => ({
      ...previous,
      loading: true,
      error: null,
    }));

    try {
      const summary =
        await financialSummaryRepository.getMonthlySummary(
          financialYear,
          month,
        );

      setState({
        summary,
        loading: false,
        error: null,
      });
    } catch (error) {
      setState((previous) => ({
        ...previous,
        loading: false,
        error:
          error instanceof Error
            ? error.message
            : 'Não foi possível carregar o resumo financeiro.',
      }));
    }
  }, [financialYear, month, isFinancialYearReady]);

  useFocusEffect(
    useCallback(() => {
      void loadSummary();
    }, [loadSummary]),
  );

  const changeMonth = useCallback(
    (nextMonth: number) => {
      if (!Number.isInteger(nextMonth) || nextMonth < 1 || nextMonth > 12) {
        return;
      }

      setMonth(nextMonth);
    },
    [],
  );

  const changeYear = useCallback(
    async (year: number) => {
      await setFinancialYear(year);
    },
    [setFinancialYear],
  );

  return {
    period: {
      month,
      year: financialYear,
    },
    summary: state.summary,
    loading: state.loading,
    error: state.error,
    changeMonth,
    changeYear,
    refresh: loadSummary,
  };
}
