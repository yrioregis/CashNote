
import { useCallback, useEffect, useState } from 'react';

import {
    financialSummaryRepository,
    type FinancialMonthlySummary,
} from '@/src/database/repositories/financialSummaryRepository';

interface DashboardState {
  summary: FinancialMonthlySummary | null;
  loading: boolean;
  error: string | null;
}

export function useDashboard() {
  const [period, setPeriod] = useState(() => {
    const today = new Date();

    return {
      year: today.getFullYear(),
      month: today.getMonth() + 1,
    };
  });

  const [state, setState] = useState<DashboardState>({
    summary: null,
    loading: true,
    error: null,
  });

  const loadSummary = useCallback(async () => {
    setState((previous) => ({
      ...previous,
      loading: true,
      error: null,
    }));

    try {
      const summary =
        await financialSummaryRepository.getMonthlySummary(
          period.year,
          period.month,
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
  }, [period]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  const changeMonth = useCallback((month: number) => {
    setPeriod((previous) => ({
      ...previous,
      month,
    }));
  }, []);

  const changeYear = useCallback((year: number) => {
    setPeriod((previous) => ({
      ...previous,
      year,
    }));
  }, []);

  return {
    period,
    summary: state.summary,
    loading: state.loading,
    error: state.error,
    changeMonth,
    changeYear,
    refresh: loadSummary,
  };
}
