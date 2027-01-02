
import { initialSchemaMigration } from './001_initial_schema';
import { expenseDueDateMigration } from './002_expense_due_date';

export const migrations = [
  initialSchemaMigration,
  expenseDueDateMigration,
] as const;

export type Migration = (typeof migrations)[number];
