
import { initialSchemaMigration } from './001_initial_schema';

export const migrations = [
  initialSchemaMigration,
] as const;

export type Migration = (typeof migrations)[number];
