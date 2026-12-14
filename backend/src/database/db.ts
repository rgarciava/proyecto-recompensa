import Database from 'better-sqlite3';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

export type SqliteDatabase = Database.Database;

const defaultDatabasePath = path.resolve(process.cwd(), 'data', 'recompensa.sqlite');

export function createDatabase(filename = process.env.DB_PATH ?? defaultDatabasePath): SqliteDatabase {
  if (filename !== ':memory:' && !filename.startsWith('file:')) {
    mkdirSync(path.dirname(filename), { recursive: true });
  }

  const db = new Database(filename);
  db.pragma('foreign_keys = ON');
  db.pragma('busy_timeout = 5000');

  if (filename !== ':memory:') {
    db.pragma('journal_mode = WAL');
  }

  return db;
}

export function initializeDatabase(db: SqliteDatabase): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY,
      applied_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    )
  `);
}
