
import { getDatabase } from '@/src/database';

export interface SalarySettings {
  id: number;
  year: number;
  baseAmountCents: number;
  createdAt: string;
  updatedAt: string;
}

export interface MonthlySalary {
  id: number;
  description: string;
  amountCents: number;
  year: number;
  month: number;
}

interface SalarySettingsRow {
  id: number;
  year: number;
  base_amount_cents: number;
  created_at: string;
  updated_at: string;
}

interface MonthlySalaryRow {
  id: number;
  description: string;
  amount_cents: number;
  year: number;
  month: number;
}


export interface ExtraIncome {
  id: number;
  description: string;
  amountCents: number;
  year: number;
  month: number;
  createdAt: string;
  updatedAt: string;
}

interface ExtraIncomeRow {
  id: number;
  description: string;
  amount_cents: number;
  year: number;
  month: number;
  created_at: string;
  updated_at: string;
}


export interface MonthlyIncomeSummary {
  year: number;
  month: number;
  salaryCents: number;
  extraCents: number;
  totalCents: number;
}

export interface AnnualIncomeSummary {
  year: number;
  salaryTotalCents: number;
  extraTotalCents: number;
  totalIncomeCents: number;
  monthlyAverageCents: number;
  monthlySummaries: MonthlyIncomeSummary[];
}


function validateYear(year: number): void {
  if (!Number.isInteger(year) || year < 1900 || year > 9999) {
    throw new Error('Ano inválido.');
  }
}

function validateMonth(month: number): void {
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new Error('Mês inválido.');
  }
}

function validateAmount(amountCents: number): void {
  if (!Number.isSafeInteger(amountCents) || amountCents < 0) {
    throw new Error(
      'O valor deve ser um número inteiro não negativo em centavos.',
    );
  }
}

function mapSalarySettings(row: SalarySettingsRow): SalarySettings {
  return {
    id: row.id,
    year: row.year,
    baseAmountCents: row.base_amount_cents,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapMonthlySalary(row: MonthlySalaryRow): MonthlySalary {
  return {
    id: row.id,
    description: row.description,
    amountCents: row.amount_cents,
    year: row.year,
    month: row.month,
  };
}


function mapExtraIncome(row: ExtraIncomeRow): ExtraIncome {
  return {
    id: row.id,
    description: row.description,
    amountCents: row.amount_cents,
    year: row.year,
    month: row.month,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function validateIncomeId(id: number): void {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error('Identificador de provento inválido.');
  }
}

function validateIncomeDescription(description: string): string {
  const normalizedDescription = description.trim();

  if (!normalizedDescription) {
    throw new Error('A descrição do provento é obrigatória.');
  }

  return normalizedDescription;
}


export const incomeRepository = {
  async saveSalarySettings(
    year: number,
    baseAmountCents: number,
  ): Promise<SalarySettings> {
    validateYear(year);
    validateAmount(baseAmountCents);

    const database = await getDatabase();

    await database.runAsync(
      `INSERT INTO salary_settings (year, base_amount_cents)
       VALUES (?, ?)
       ON CONFLICT (year)
       DO UPDATE SET
         base_amount_cents = excluded.base_amount_cents,
         updated_at = CURRENT_TIMESTAMP;`,
      year,
      baseAmountCents,
    );

    const settings = await database.getFirstAsync<SalarySettingsRow>(
      `SELECT *
       FROM salary_settings
       WHERE year = ?;`,
      year,
    );

    if (!settings) {
      throw new Error('Não foi possível recuperar a configuração salarial.');
    }

    return mapSalarySettings(settings);
  },

  async findSalarySettings(year: number): Promise<SalarySettings | null> {
    validateYear(year);

    const database = await getDatabase();

    const row = await database.getFirstAsync<SalarySettingsRow>(
      `SELECT *
       FROM salary_settings
       WHERE year = ?;`,
      year,
    );

    return row ? mapSalarySettings(row) : null;
  },

  async applySalaryToYear(year: number): Promise<void> {
    validateYear(year);

    const database = await getDatabase();

    const settings = await this.findSalarySettings(year);

    if (!settings) {
      throw new Error('Configure o salário-base antes de aplicá-lo ao ano.');
    }

    await database.withTransactionAsync(async () => {
      for (let month = 1; month <= 12; month += 1) {
        await database.runAsync(
          `INSERT INTO incomes (
            type,
            description,
            amount_cents,
            year,
            month
          )
          VALUES ('salary', 'Salário', ?, ?, ?)
          ON CONFLICT (year, month)
          WHERE type = 'salary'
          DO UPDATE SET
            amount_cents = excluded.amount_cents,
            updated_at = CURRENT_TIMESTAMP;`,
          settings.baseAmountCents,
          year,
          month,
        );
      }
    });
  },

  async updateMonthlySalary(
    year: number,
    month: number,
    amountCents: number,
  ): Promise<MonthlySalary> {
    validateYear(year);
    validateMonth(month);
    validateAmount(amountCents);

    const database = await getDatabase();

    const result = await database.runAsync(
      `UPDATE incomes
       SET amount_cents = ?,
           updated_at = CURRENT_TIMESTAMP
       WHERE type = 'salary'
         AND year = ?
         AND month = ?;`,
      amountCents,
      year,
      month,
    );

    if (result.changes === 0) {
      throw new Error(
        'Salário mensal não encontrado. Aplique primeiro o salário-base ao ano.',
      );
    }

    const salary = await database.getFirstAsync<MonthlySalaryRow>(
      `SELECT id, description, amount_cents, year, month
       FROM incomes
       WHERE type = 'salary'
         AND year = ?
         AND month = ?;`,
      year,
      month,
    );

    if (!salary) {
      throw new Error('Não foi possível recuperar o salário atualizado.');
    }

    return mapMonthlySalary(salary);
  },

  async findMonthlySalaries(year: number): Promise<MonthlySalary[]> {
    validateYear(year);

    const database = await getDatabase();

    const rows = await database.getAllAsync<MonthlySalaryRow>(
      `SELECT id, description, amount_cents, year, month
       FROM incomes
       WHERE type = 'salary'
         AND year = ?
       ORDER BY month;`,
      year,
    );

    return rows.map(mapMonthlySalary);
  },


  async createExtra(
    description: string,
    amountCents: number,
    year: number,
    month: number,
  ): Promise<ExtraIncome> {
    const normalizedDescription = validateIncomeDescription(description);

    validateAmount(amountCents);
    validateYear(year);
    validateMonth(month);

    const database = await getDatabase();

    const result = await database.runAsync(
      `INSERT INTO incomes (
        type,
        description,
        amount_cents,
        year,
        month
      )
      VALUES ('extra', ?, ?, ?, ?);`,
      normalizedDescription,
      amountCents,
      year,
      month,
    );

    const income = await database.getFirstAsync<ExtraIncomeRow>(
      `SELECT *
       FROM incomes
       WHERE id = ? AND type = 'extra';`,
      result.lastInsertRowId,
    );

    if (!income) {
      throw new Error('Não foi possível recuperar o provento cadastrado.');
    }

    return mapExtraIncome(income);
  },

  async findExtras(year: number, month?: number): Promise<ExtraIncome[]> {
    validateYear(year);

    if (month !== undefined) {
      validateMonth(month);
    }

    const database = await getDatabase();

    const rows = month === undefined
      ? await database.getAllAsync<ExtraIncomeRow>(
          `SELECT *
           FROM incomes
           WHERE type = 'extra' AND year = ?
           ORDER BY month, description COLLATE NOCASE;`,
          year,
        )
      : await database.getAllAsync<ExtraIncomeRow>(
          `SELECT *
           FROM incomes
           WHERE type = 'extra' AND year = ? AND month = ?
           ORDER BY description COLLATE NOCASE;`,
          year,
          month,
        );

    return rows.map(mapExtraIncome);
  },


  async getMonthlySummary(
    year: number,
  ): Promise<MonthlyIncomeSummary[]> {
    validateYear(year);

    const database = await getDatabase();

    const rows = await database.getAllAsync<{
      month: number;
      salary_cents: number;
      extra_cents: number;
    }>(
      `SELECT
        month,
        SUM(CASE
          WHEN type = 'salary' THEN amount_cents
          ELSE 0
        END) AS salary_cents,
        SUM(CASE
          WHEN type = 'extra' THEN amount_cents
          ELSE 0
        END) AS extra_cents
       FROM incomes
       WHERE year = ?
       GROUP BY month
       ORDER BY month;`,
      year,
    );

    const summaries: MonthlyIncomeSummary[] = [];

    for (let month = 1; month <= 12; month += 1) {
      const row = rows.find((item) => item.month === month);

      const salaryCents = row?.salary_cents ?? 0;
      const extraCents = row?.extra_cents ?? 0;

      summaries.push({
        year,
        month,
        salaryCents,
        extraCents,
        totalCents: salaryCents + extraCents,
      });
    }

    return summaries;
  },

  async getAnnualSummary(
    year: number,
  ): Promise<AnnualIncomeSummary> {
    validateYear(year);

    const monthlySummaries = await this.getMonthlySummary(year);

    const salaryTotalCents = monthlySummaries.reduce(
      (total, item) => total + item.salaryCents,
      0,
    );

    const extraTotalCents = monthlySummaries.reduce(
      (total, item) => total + item.extraCents,
      0,
    );

    const totalIncomeCents =
      salaryTotalCents + extraTotalCents;

    return {
      year,
      salaryTotalCents,
      extraTotalCents,
      totalIncomeCents,
      monthlyAverageCents: Math.round(totalIncomeCents / 12),
      monthlySummaries,
    };
  },

  async updateExtra(
    id: number,
    description: string,
    amountCents: number,
    year: number,
    month: number,
  ): Promise<ExtraIncome> {
    validateIncomeId(id);

    const normalizedDescription = validateIncomeDescription(description);

    validateAmount(amountCents);
    validateYear(year);
    validateMonth(month);

    const database = await getDatabase();

    const result = await database.runAsync(
      `UPDATE incomes
       SET description = ?,
           amount_cents = ?,
           year = ?,
           month = ?,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ? AND type = 'extra';`,
      normalizedDescription,
      amountCents,
      year,
      month,
      id,
    );

    if (result.changes === 0) {
      throw new Error('Provento extra não encontrado.');
    }

    const income = await database.getFirstAsync<ExtraIncomeRow>(
      `SELECT *
       FROM incomes
       WHERE id = ? AND type = 'extra';`,
      id,
    );

    if (!income) {
      throw new Error('Não foi possível recuperar o provento atualizado.');
    }

    return mapExtraIncome(income);
  },

  async deleteExtra(id: number): Promise<void> {
    validateIncomeId(id);

    const database = await getDatabase();

    const result = await database.runAsync(
      `DELETE FROM incomes
       WHERE id = ? AND type = 'extra';`,
      id,
    );

    if (result.changes === 0) {
      throw new Error('Provento extra não encontrado.');
    }
  },

};
