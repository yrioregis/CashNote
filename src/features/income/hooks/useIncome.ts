
import { useCallback, useEffect, useState } from 'react';

import {
  incomeRepository,
  type ExtraIncome,
  type MonthlySalary,
  type SalarySettings,
} from '@/src/database/repositories/incomeRepository';

export function useIncome(year: number, month: number) {
  const [settings, setSettings] = useState<SalarySettings | null>(null);
  const [salaries, setSalaries] = useState<MonthlySalary[]>([]);
  const [extras, setExtras] = useState<ExtraIncome[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [salarySettings, monthlySalaries, extraIncomes] =
        await Promise.all([
          incomeRepository.findSalarySettings(year),
          incomeRepository.findMonthlySalaries(year),
          incomeRepository.findExtras(year),
        ]);

      setSettings(salarySettings);
      setSalaries(monthlySalaries);
      setExtras(extraIncomes);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível carregar os proventos.',
      );
    } finally {
      setLoading(false);
    }
  }, [year, month]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return {
    settings,
    salaries,
    extras,
    loading,
    error,
    refresh,
  };
}
