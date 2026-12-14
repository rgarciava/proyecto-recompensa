import type { SqliteDatabase } from '../database/db';

export type TaskPriority = 'Low' | 'Medium' | 'High';

export interface TaskRecord {
  id: number;
  userId: number;
  title: string;
  description: string | null;
  category: string;
  priority: TaskPriority;
  dueDate: string | null;
  completed: boolean;
  completedAt: string | null;
  createdAt: string;
  deletedAt: string | null;
}

interface TaskRow {
  id: number;
  user_id: number;
  title: string;
  description: string | null;
  category: string;
  priority: TaskPriority;
  due_date: string | null;
  completed: number;
  completed_at: string | null;
  created_at: string;
  deleted_at: string | null;
}

function mapTask(row: TaskRow): TaskRecord {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    description: row.description,
    category: row.category,
    priority: row.priority,
    dueDate: row.due_date,
    completed: row.completed === 1,
    completedAt: row.completed_at,
    createdAt: row.created_at,
    deletedAt: row.deleted_at,
  };
}

export function createTaskTable(db: SqliteDatabase): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      title TEXT NOT NULL CHECK (length(trim(title)) BETWEEN 1 AND 100),
      description TEXT,
      category TEXT NOT NULL CHECK (length(trim(category)) > 0),
      priority TEXT NOT NULL CHECK (priority IN ('Low', 'Medium', 'High')),
      due_date TEXT,
      completed INTEGER NOT NULL DEFAULT 0 CHECK (completed IN (0, 1)),
      completed_at TEXT,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
      deleted_at TEXT
    );
    CREATE INDEX IF NOT EXISTS tasks_user_id_idx ON tasks(user_id);
    CREATE INDEX IF NOT EXISTS tasks_user_status_idx ON tasks(user_id, completed, deleted_at);
  `);
}

export function insertTask(
  db: SqliteDatabase,
  input: {
    userId: number;
    title: string;
    description?: string | null;
    category: string;
    priority: TaskPriority;
    dueDate?: string | null;
  },
): TaskRecord {
  const result = db
    .prepare(`
      INSERT INTO tasks (user_id, title, description, category, priority, due_date)
      VALUES (@userId, @title, @description, @category, @priority, @dueDate)
    `)
    .run({
      userId: input.userId,
      title: input.title,
      description: input.description ?? null,
      category: input.category,
      priority: input.priority,
      dueDate: input.dueDate ?? null,
    });

  const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(Number(result.lastInsertRowid)) as TaskRow | undefined;
  if (!row) throw new Error('Created task could not be loaded');
  return mapTask(row);
}

export function mapTaskRow(row: TaskRow): TaskRecord {
  return mapTask(row);
}
