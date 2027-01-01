
import { useCallback, useEffect, useState } from 'react';

import { expenseRepository, type ExpenseMonth } from '@/src/database/repositories/expenseRepository';

interface UseExpensesResult {
  expenses: ExpenseMonth[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useExpenses(year: number, month: number): UseExpensesResult {
  const [expenses, setExpenses] = useState<ExpenseMonth[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const result = await expenseRepository.findByPeriod(year, month);
      setExpenses(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível carregar as despesas.',
      );
    } finally {
      setLoading(false);
    }
  }, [year, month]);

  useEffect(() => {
    setLoading(true);
    void refresh();
  }, [refresh]);

  return {
    expenses,
    loading,
    error,
    refresh,
  };
}
