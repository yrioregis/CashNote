
import { categoryRepository } from './categoryRepository';
import { expenseRepository } from './expenseRepository';
import { incomeRepository } from './incomeRepository';

export interface FinancialMonthlySummary {
  year: number;
  month: number;
  incomeCents: number;
  paidExpensesCents: number;
  pendingExpensesCents: number;
  remainingBalanceCents: number;
  projectedBalanceCents: number;

  expenseTypeBreakdown: {
    fixedCents: number;
    variableCents: number;
  };

  categoryBreakdown: {
    categoryId: number | null;
    categoryName: string;
    amountCents: number;
  }[];
}

export interface FinancialAnnualSummary {
  year: number;
  totalIncomeCents: number;
  totalPaidExpensesCents: number;
  totalPendingExpensesCents: number;
  remainingBalanceCents: number;
  projectedBalanceCents: number;
  monthlySummaries: FinancialMonthlySummary[];
}

type MonthlyExpenses = Awaited<
  ReturnType<typeof expenseRepository.findByPeriod>
>;

type ExpenseCategories = Awaited<
  ReturnType<typeof categoryRepository.findAllIncludingInactive>
>;

function validatePeriod(year: number, month: number): void {
  if (!Number.isInteger(year) || year < 1900 || year > 9999) {
    throw new Error('Ano inválido.');
  }

  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new Error('Mês inválido.');
  }
}

function isExpenseIncludedInPeriod(
  expense: {
    expenseActive: boolean;
    deactivatedAt: string | null;
  },
  year: number,
  month: number,
): boolean {
  if (expense.expenseActive) {
    return true;
  }

  if (!expense.deactivatedAt) {
    return false;
  }

  const periodKey = `${year}-${String(month).padStart(2, '0')}`;
  const deactivationKey = expense.deactivatedAt.slice(0, 7);

  return periodKey <= deactivationKey;
}

function buildMonthlySummary(
  year: number,
  month: number,
  incomeCents: number,
  monthlyExpenses: MonthlyExpenses,
  categories: ExpenseCategories,
): FinancialMonthlySummary {
  const includedExpenses = monthlyExpenses.filter((expense) =>
    isExpenseIncludedInPeriod(expense, year, month),
  );

  const paidExpensesCents = includedExpenses
    .filter((expense) => expense.status === 'paid')
    .reduce((total, expense) => total + expense.amountCents, 0);

  const pendingExpensesCents = includedExpenses
    .filter((expense) => expense.status === 'pending')
    .reduce((total, expense) => total + expense.amountCents, 0);

  // Agrupamento por tipo de despesa.
  const expenseTypeBreakdown = includedExpenses.reduce(
    (total, expense) => {
      if (expense.recurrenceType === 'fixed') {
        total.fixedCents += expense.amountCents;
      } else if (expense.recurrenceType === 'variable') {
        total.variableCents += expense.amountCents;
      }

      return total;
    },
    {
      fixedCents: 0,
      variableCents: 0,
    },
  );

  // Mapeamento das categorias, incluindo as inativas.
  const categoryNames = new Map(
    categories.map((category) => [category.id, category.name]),
  );

  // Agrupamento dos valores por categoria.
  const categoryTotals = new Map<number | null, number>();

  for (const expense of includedExpenses) {
    const categoryId = expense.categoryId ?? null;

    const currentAmount = categoryTotals.get(categoryId) ?? 0;

    categoryTotals.set(
      categoryId,
      currentAmount + expense.amountCents,
    );
  }

  const categoryBreakdown = Array.from(
    categoryTotals.entries(),
  )
    .map(([categoryId, amountCents]) => ({
      categoryId,
      categoryName:
        categoryId !== null
          ? categoryNames.get(categoryId) ?? 'Sem categoria'
          : 'Sem categoria',
      amountCents,
    }))
    .sort((a, b) => b.amountCents - a.amountCents);

  return {
    year,
    month,
    incomeCents,
    paidExpensesCents,
    pendingExpensesCents,
    remainingBalanceCents: incomeCents - paidExpensesCents,
    projectedBalanceCents:
      incomeCents - paidExpensesCents - pendingExpensesCents,
    expenseTypeBreakdown,
    categoryBreakdown,
  };
}

export const financialSummaryRepository = {
  async getMonthlySummary(
    year: number,
    month: number,
  ): Promise<FinancialMonthlySummary> {
    validatePeriod(year, month);

    const [
      monthlyIncomes,
      monthlyExpenses,
      categories,
    ] = await Promise.all([
      incomeRepository.getMonthlySummary(year),
      expenseRepository.findByPeriod(year, month),
      categoryRepository.findAllIncludingInactive('expense'),
    ]);

    const income = monthlyIncomes.find(
      (item) => item.month === month,
    );

    return buildMonthlySummary(
      year,
      month,
      income?.totalCents ?? 0,
      monthlyExpenses,
      categories,
    );
  },

  async getAnnualSummary(
    year: number,
  ): Promise<FinancialAnnualSummary> {
    if (!Number.isInteger(year) || year < 1900 || year > 9999) {
      throw new Error('Ano inválido.');
    }

    const [
      incomeSummary,
      monthlyExpenses,
      categories,
    ] = await Promise.all([
      incomeRepository.getAnnualSummary(year),
      Promise.all(
        Array.from({ length: 12 }, (_, index) =>
          expenseRepository.findByPeriod(year, index + 1),
        ),
      ),
      categoryRepository.findAllIncludingInactive('expense'),
    ]);

    const monthlySummaries = monthlyExpenses.map(
      (expenses, index) =>
        buildMonthlySummary(
          year,
          index + 1,
          incomeSummary.monthlySummaries[index].totalCents,
          expenses,
          categories,
        ),
    );

    const totalPaidExpensesCents = monthlySummaries.reduce(
      (total, item) => total + item.paidExpensesCents,
      0,
    );

    const totalPendingExpensesCents = monthlySummaries.reduce(
      (total, item) => total + item.pendingExpensesCents,
      0,
    );

    return {
      year,
      totalIncomeCents: incomeSummary.totalIncomeCents,
      totalPaidExpensesCents,
      totalPendingExpensesCents,
      remainingBalanceCents:
        incomeSummary.totalIncomeCents - totalPaidExpensesCents,
      projectedBalanceCents:
        incomeSummary.totalIncomeCents -
        totalPaidExpensesCents -
        totalPendingExpensesCents,
      monthlySummaries,
    };
  },
};
