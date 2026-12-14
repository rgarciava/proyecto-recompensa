import type { SqliteDatabase } from '../database/db';

export interface UserRecord {
  id: number;
  username: string;
  email: string;
  passwordHash: string;
  totalPoints: number;
  currentLevel: number;
  createdAt: string;
}

interface UserRow {
  id: number;
  username: string;
  email: string;
  password_hash: string;
  total_points: number;
  current_level: number;
  created_at: string;
}

function mapUser(row: UserRow): UserRecord {
  return {
    id: row.id,
    username: row.username,
    email: row.email,
    passwordHash: row.password_hash,
    totalPoints: row.total_points,
    currentLevel: row.current_level,
    createdAt: row.created_at,
  };
}

export function createUserTable(db: SqliteDatabase): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL COLLATE NOCASE UNIQUE
        CHECK (length(trim(username)) BETWEEN 3 AND 50),
      email TEXT NOT NULL COLLATE NOCASE UNIQUE
        CHECK (length(trim(email)) BETWEEN 3 AND 254),
      password_hash TEXT NOT NULL,
      total_points INTEGER NOT NULL DEFAULT 0 CHECK (total_points >= 0),
      current_level INTEGER NOT NULL DEFAULT 1 CHECK (current_level >= 1),
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    )
  `);
}

export function insertUser(
  db: SqliteDatabase,
  input: { username: string; email: string; passwordHash: string },
): UserRecord {
  const result = db
    .prepare('INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)')
    .run(input.username, input.email, input.passwordHash);
  const user = findUserById(db, Number(result.lastInsertRowid));
  if (!user) {
    throw new Error('Created user could not be loaded');
  }
  return user;
}

export function findUserByEmail(db: SqliteDatabase, email: string): UserRecord | undefined {
  const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as UserRow | undefined;
  return row ? mapUser(row) : undefined;
}

export function findUserById(db: SqliteDatabase, id: number): UserRecord | undefined {
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserRow | undefined;
  return row ? mapUser(row) : undefined;
}
