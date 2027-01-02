
export const expenseDueDateMigration = {
  version: 2,
  name: 'expense_due_date',
  sql: `
    ALTER TABLE expense_months
    ADD COLUMN due_day INTEGER
    CHECK (due_day BETWEEN 1 AND 31);
  `,
} as const;
