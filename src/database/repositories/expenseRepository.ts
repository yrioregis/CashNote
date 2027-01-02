
import { getDatabase } from '@/src/database';

export type ExpenseRecurrenceType = 'fixed' | 'variable';

export interface Expense {
  id: number;
  description: string;
  categoryId: number | null;
  recurrenceType: ExpenseRecurrenceType;
  active: boolean;
  deactivatedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type ExpenseMonthStatus = 'paid' | 'pending';

export interface ExpenseMonth {
  id: number;
  expenseId: number;
  description: string;
  categoryId: number | null;
  recurrenceType: ExpenseRecurrenceType;
  expenseActive: boolean;
  deactivatedAt: string | null;
  year: number;
  month: number;
  amountCents: number;
  status: ExpenseMonthStatus;
  paidAt: string | null;
  dueDay: number | null;
}

interface ExpenseMonthRow {
  id: number;
  expense_id: number;
  description: string;
  category_id: number | null;
  recurrence_type: ExpenseRecurrenceType;
  expense_active: number;
  deactivated_at: string | null;
  year: number;
  month: number;
  amount_cents: number;
  status: ExpenseMonthStatus;
  paid_at: string | null;
  due_day: number | null;
}

interface ExpenseRow {
  id: number;
  description: string;
  category_id: number | null;
  recurrence_type: ExpenseRecurrenceType;
  active: number;
  deactivated_at: string | null;
  created_at: string;
  updated_at: string;
}

function mapExpense(row: ExpenseRow): Expense {
  return {
    id: row.id,
    description: row.description,
    categoryId: row.category_id,
    recurrenceType: row.recurrence_type,
    active: row.active === 1,
    deactivatedAt: row.deactivated_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function validateExpenseId(id: number): void {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error('Identificador de despesa inválido.');
  }
}

function validateDueDay(dueDay: number | null): void {
  if (dueDay === null) {
    return;
  }

  if (!Number.isInteger(dueDay) || dueDay < 1 || dueDay > 31) {
    throw new Error('O dia do vencimento deve estar entre 1 e 31.');
  }
}

function validateDescription(description: string): string {
  const normalizedDescription = description.trim();

  if (!normalizedDescription) {
    throw new Error('A descrição da despesa é obrigatória.');
  }

  return normalizedDescription;
}

function validateRecurrenceType(
  recurrenceType: ExpenseRecurrenceType,
): void {
  if (recurrenceType !== 'fixed' && recurrenceType !== 'variable') {
    throw new Error('Tipo de recorrência inválido.');
  }
}

function validatePeriod(year: number, month: number): void {
  if (!Number.isInteger(year) || year < 1900 || year > 9999) {
    throw new Error('Ano inválido.');
  }

  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new Error('Mês inválido.');
  }
}

function validateAmount(amountCents: number): void {
  if (!Number.isSafeInteger(amountCents) || amountCents < 0) {
    throw new Error('O valor deve ser um número inteiro não negativo em centavos.');
  }
}

function mapExpenseMonth(row: ExpenseMonthRow): ExpenseMonth {
  return {
    id: row.id,
    expenseId: row.expense_id,
    description: row.description,
    categoryId: row.category_id,
    recurrenceType: row.recurrence_type,
    expenseActive: row.expense_active === 1,
    deactivatedAt: row.deactivated_at,
    year: row.year,
    month: row.month,
    amountCents: row.amount_cents,
    status: row.status,
    paidAt: row.paid_at,
    dueDay: row.due_day,
  };
}

export const expenseRepository = {
  async create(
    description: string,
    recurrenceType: ExpenseRecurrenceType,
    categoryId: number | null = null,
  ): Promise<Expense> {
    const normalizedDescription = validateDescription(description);
    validateRecurrenceType(recurrenceType);

    if (
      categoryId !== null &&
      (!Number.isInteger(categoryId) || categoryId <= 0)
    ) {
      throw new Error('Identificador de categoria inválido.');
    }

    const database = await getDatabase();

    if (categoryId !== null) {
      const category = await database.getFirstAsync<{
        id: number;
        type: string;
        active: number;
      }>(
        `SELECT id, type, active
         FROM categories
         WHERE id = ?;`,
        categoryId,
      );

      if (!category || category.type !== 'expense' || category.active !== 1) {
        throw new Error('Categoria de despesa inválida ou inativa.');
      }
    }

    const result = await database.runAsync(
      `INSERT INTO expenses (
        description,
        category_id,
        recurrence_type
      )
      VALUES (?, ?, ?);`,
      normalizedDescription,
      categoryId,
      recurrenceType,
    );

    const expense = await database.getFirstAsync<ExpenseRow>(
      `SELECT * FROM expenses WHERE id = ?;`,
      result.lastInsertRowId,
    );

    if (!expense) {
      throw new Error('Não foi possível recuperar a despesa cadastrada.');
    }

    return mapExpense(expense);
  },

    async createWithMonthlyValues(
    description: string,
    recurrenceType: ExpenseRecurrenceType,
    categoryId: number | null,
    year: number,
    amountsCents: number[],
    dueDay: number | null = null,
  ): Promise<Expense> {
    const normalizedDescription = validateDescription(description);
    validateRecurrenceType(recurrenceType);
    validatePeriod(year, 1);
    validateDueDay(dueDay);

    if (amountsCents.length !== 12) {
      throw new Error('É necessário informar os valores dos 12 meses.');
    }

    amountsCents.forEach((amount) => validateAmount(amount));

    if (
      categoryId !== null &&
      (!Number.isInteger(categoryId) || categoryId <= 0)
    ) {
      throw new Error('Identificador de categoria inválido.');
    }

    const database = await getDatabase();

    let expenseId = 0;

    await database.withTransactionAsync(async () => {
      if (categoryId !== null) {
        const category = await database.getFirstAsync<{
          id: number;
          type: string;
          active: number;
        }>(
          `SELECT id, type, active
           FROM categories
           WHERE id = ?;`,
          categoryId
        );

        if (
          !category ||
          category.type !== 'expense' ||
          category.active !== 1
        ) {
          throw new Error('Categoria de despesa inválida ou inativa.');
        }
      }

      const result = await database.runAsync(
        `INSERT INTO expenses (
          description,
          category_id,
          recurrence_type
        )
        VALUES (?, ?, ?);`,
        normalizedDescription,
        categoryId,
        recurrenceType,
      );

      expenseId = result.lastInsertRowId;

      for (let index = 0; index < 12; index++) {
        await database.runAsync(
          `INSERT INTO expense_months (
            expense_id,
            year,
            month,
            amount_cents,
            status,
            paid_at,
            due_day
          )
          VALUES (?, ?, ?, ?, 'pending', NULL, ?);`,
          expenseId,
          year,
          index + 1,
          amountsCents[index],
          dueDay
        );
      }
    });

    const expense = await this.findById(expenseId);

    if (!expense) {
      throw new Error('Não foi possível recuperar a despesa cadastrada.');
    }

    return expense;
  },

  async findAll(includeInactive = false): Promise<Expense[]> {
    const database = await getDatabase();

    const rows = await database.getAllAsync<ExpenseRow>(
      `SELECT * FROM expenses
       ${includeInactive ? '' : 'WHERE active = 1'}
       ORDER BY description COLLATE NOCASE;`,
    );

    return rows.map(mapExpense);
  },

  async findById(id: number): Promise<Expense | null> {
    validateExpenseId(id);

    const database = await getDatabase();

    const row = await database.getFirstAsync<ExpenseRow>(
      `SELECT * FROM expenses WHERE id = ?;`,
      id,
    );

    return row ? mapExpense(row) : null;
  },

  async update(
    id: number,
    description: string,
    categoryId: number | null,
    recurrenceType: ExpenseRecurrenceType,
  ): Promise<Expense> {
    validateExpenseId(id);

    const normalizedDescription = validateDescription(description);
    validateRecurrenceType(recurrenceType);

    if (
      categoryId !== null &&
      (!Number.isInteger(categoryId) || categoryId <= 0)
    ) {
      throw new Error('Identificador de categoria inválido.');
    }

    const database = await getDatabase();

    const currentExpense = await this.findById(id);

    if (!currentExpense) {
      throw new Error('Despesa não encontrada.');
    }

    if (categoryId !== null) {
      const category = await database.getFirstAsync<{
        id: number;
        type: string;
        active: number;
      }>(
        `SELECT id, type, active
         FROM categories
         WHERE id = ?;`,
        categoryId,
      );

      if (!category || category.type !== 'expense' || category.active !== 1) {
        throw new Error('Categoria de despesa inválida ou inativa.');
      }
    }

    await database.runAsync(
      `UPDATE expenses
       SET description = ?,
           category_id = ?,
           recurrence_type = ?,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ?;`,
      normalizedDescription,
      categoryId,
      recurrenceType,
      id,
    );

    const updatedExpense = await this.findById(id);

    if (!updatedExpense) {
      throw new Error('Não foi possível recuperar a despesa atualizada.');
    }

    return updatedExpense;
  },

  async setActive(id: number, active: boolean): Promise<void> {
    validateExpenseId(id);

    const database = await getDatabase();

    const result = await database.runAsync(
      `UPDATE expenses
       SET active = ?,
           deactivated_at = ?,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ?;`,
      active ? 1 : 0,
      active ? null : new Date().toISOString(),
      id,
    );

    if (result.changes === 0) {
      throw new Error('Despesa não encontrada.');
    }
  },

  async saveMonthlyValue(
    expenseId: number,
    year: number,
    month: number,
    amountCents: number,
  ): Promise<void> {
    validateExpenseId(expenseId);
    validatePeriod(year, month);
    validateAmount(amountCents);

    const database = await getDatabase();

    const expense = await this.findById(expenseId);

    if (!expense) {
      throw new Error('Despesa não encontrada.');
    }

    await database.runAsync(
      `INSERT INTO expense_months (
        expense_id,
        year,
        month,
        amount_cents,
        due_day
      )
      VALUES (?, ?, ?, ?, NULL)
      ON CONFLICT (expense_id, year, month)
      DO UPDATE SET
        amount_cents = excluded.amount_cents,
        updated_at = CURRENT_TIMESTAMP;`,
      expenseId,
      year,
      month,
      amountCents,
    );
  },

  async findByPeriod(
    year: number,
    month: number,
  ): Promise<ExpenseMonth[]> {
    validatePeriod(year, month);

    const database = await getDatabase();

    const rows = await database.getAllAsync<ExpenseMonthRow>(
      `SELECT
        em.id,
        em.expense_id,
        e.description,
        e.category_id,
        e.recurrence_type,
        e.active AS expense_active,
        e.deactivated_at,
        em.year,
        em.month,
        em.amount_cents,
        em.status,
        em.paid_at,
        em.due_day
      FROM expense_months em
      INNER JOIN expenses e ON e.id = em.expense_id
      WHERE em.year = ? AND em.month = ?
      ORDER BY e.description COLLATE NOCASE;`,
      year,
      month,
    );

    return rows.map(mapExpenseMonth);
  },

  async findByYear(
    expenseId: number,
    year: number,
  ): Promise<ExpenseMonth[]> {
    validateExpenseId(expenseId);
    validatePeriod(year, 1);

    const database = await getDatabase();

    const rows = await database.getAllAsync<ExpenseMonthRow>(
      `SELECT
        em.id,
        em.expense_id,
        e.description,
        e.category_id,
        e.recurrence_type,
        e.active AS expense_active,
        e.deactivated_at,
        em.year,
        em.month,
        em.amount_cents,
        em.status,
        em.paid_at,
        em.due_day
      FROM expense_months em
      INNER JOIN expenses e ON e.id = em.expense_id
      WHERE em.expense_id = ?
        AND em.year = ?
      ORDER BY em.month;`,
      expenseId,
      year,
    );

    return rows.map(mapExpenseMonth);
  },

  async updateWithMonthlyValues(
    expenseId: number,
    description: string,
    recurrenceType: ExpenseRecurrenceType,
    categoryId: number | null,
    year: number,
    amountsCents: number[],
    dueDay: number | null = null,
  ): Promise<Expense> {

    validateExpenseId(expenseId);
    const normalizedDescription = validateDescription(description);
    validateRecurrenceType(recurrenceType);
    validatePeriod(year, 1);
    validateDueDay(dueDay);

    if (amountsCents.length !== 12) {
      throw new Error('É necessário informar os valores dos 12 meses.');
    }

    amountsCents.forEach((amount) => validateAmount(amount));

    if (
      categoryId !== null &&
      (!Number.isInteger(categoryId) || categoryId <= 0)
    ) {
      throw new Error('Identificador de categoria inválido.');
    }

    const database = await getDatabase();

    await database.withTransactionAsync(async () => {
      const currentExpense = await database.getFirstAsync<{
        id: number;
      }>(
        `SELECT id FROM expenses WHERE id = ?;`,
        expenseId,
      );

      if (!currentExpense) {
        throw new Error('Despesa não encontrada.');
      }

      if (categoryId !== null) {
        const category = await database.getFirstAsync<{
          id: number;
          type: string;
          active: number;
        }>(
          `SELECT id, type, active
           FROM categories
           WHERE id = ?;`,
          categoryId,
        );

        if (
          !category ||
          category.type !== 'expense' ||
          category.active !== 1
        ) {
          throw new Error('Categoria de despesa inválida ou inativa.');
        }
      }

      await database.runAsync(
        `UPDATE expenses
         SET description = ?,
             category_id = ?,
             recurrence_type = ?,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = ?;`,
        normalizedDescription,
        categoryId,
        recurrenceType,
        expenseId,
      );

      for (let index = 0; index < 12; index += 1) {
        await database.runAsync(
          `INSERT INTO expense_months (
            expense_id,
            year,
            month,
            amount_cents,
            status,
            paid_at,
            due_day
          )
          VALUES (?, ?, ?, ?, 'pending', NULL, ?)
          ON CONFLICT (expense_id, year, month)
          DO UPDATE SET
            amount_cents = excluded.amount_cents,
            updated_at = CURRENT_TIMESTAMP,
            due_day = excluded.due_day;`,
          expenseId,
          year,
          index + 1,
          amountsCents[index],
          dueDay
        );
      }
    });

    const expense = await this.findById(expenseId);

    if (!expense) {
      throw new Error('Não foi possível recuperar a despesa atualizada.');
    }

    return expense;
  },

async setMonthlyStatus(
  expenseId: number,
  year: number,
  month: number,
  status: ExpenseMonthStatus,
): Promise<void> {
  validateExpenseId(expenseId);
  validatePeriod(year, month);

  if (status !== 'paid' && status !== 'pending') {
    throw new Error('Status de pagamento inválido.');
  }

  const database = await getDatabase();

  const result = await database.runAsync(
    `UPDATE expense_months
     SET status = ?,
         paid_at = CASE
           WHEN ? = 'paid' THEN CURRENT_TIMESTAMP
           ELSE NULL
         END,
         updated_at = CURRENT_TIMESTAMP
     WHERE expense_id = ?
       AND year = ?
       AND month = ?;`,
    status,
    status,
    expenseId,
    year,
    month,
  );

  if (result.changes === 0) {
    throw new Error('Registro mensal da despesa não encontrado.');
  }
},

async copyActiveExpensesToYear(
  sourceYear: number,
  targetYear: number,
): Promise<number> {
  if (
    !Number.isInteger(sourceYear) ||
    sourceYear < 1900 ||
    sourceYear > 9999 ||
    !Number.isInteger(targetYear) ||
    targetYear < 1900 ||
    targetYear > 9999
  ) {
    throw new Error('Ano inválido.');
  }

  if (sourceYear === targetYear) {
    throw new Error('O ano de origem e destino devem ser diferentes.');
  }

  const database = await getDatabase();

  let copiedRecords = 0;

  await database.withTransactionAsync(async () => {
    const result = await database.runAsync(
      `INSERT INTO expense_months (
        expense_id,
        year,
        month,
        amount_cents,
        status,
        paid_at,
        due_day
      )
      SELECT
        em.expense_id,
        ?,
        em.month,
        em.amount_cents,
        'pending',
        NULL,
        em.due_day
      FROM expense_months em
      INNER JOIN expenses e ON e.id = em.expense_id
      WHERE em.year = ?
        AND e.active = 1
        AND NOT EXISTS (
          SELECT 1
          FROM expense_months existing
          WHERE existing.expense_id = em.expense_id
            AND existing.year = ?
            AND existing.month = em.month
        );`,
      targetYear,
      sourceYear,
      targetYear,
    );

    copiedRecords = result.changes;
  });

  return copiedRecords;
},

};
