
import * as SQLite from 'expo-sqlite';

import { migrations } from './migrations';

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function runMigrations(
  database: SQLite.SQLiteDatabase,
): Promise<void> {
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);

  for (const migration of migrations) {
    const applied = await database.getFirstAsync<{ version: number }>(
      'SELECT version FROM schema_migrations WHERE version = ?;',
      migration.version,
    );

    if (applied) {
      continue;
    }

    await database.withTransactionAsync(async () => {
      await database.execAsync(migration.sql);

      await database.runAsync(
        `INSERT INTO schema_migrations (version, name)
         VALUES (?, ?);`,
        migration.version,
        migration.name,
      );
    });
  }
}

async function initializeDatabase(): Promise<SQLite.SQLiteDatabase> {
  const database = await SQLite.openDatabaseAsync('cashnote.db');

  await database.execAsync('PRAGMA foreign_keys = ON;');
  await database.execAsync('PRAGMA journal_mode = WAL;');

  await runMigrations(database);

  return database;
}

export function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = initializeDatabase().catch((error: unknown) => {
      databasePromise = null;
      throw error;
    });
  }

  return databasePromise;
}
