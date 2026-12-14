import type { SqliteDatabase } from '../database/db';

export interface RewardRecord {
  id: number;
  userId: number;
  taskId: number;
  points: number;
  earnedAt: string;
}

interface RewardRow {
  id: number;
  user_id: number;
  task_id: number;
  points: number;
  earned_at: string;
}

function mapReward(row: RewardRow): RewardRecord {
  return {
    id: row.id,
    userId: row.user_id,
    taskId: row.task_id,
    points: row.points,
    earnedAt: row.earned_at,
  };
}

export function createRewardTable(db: SqliteDatabase): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS rewards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      task_id INTEGER NOT NULL UNIQUE REFERENCES tasks(id) ON DELETE RESTRICT,
      points INTEGER NOT NULL CHECK (points > 0),
      earned_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );
    CREATE INDEX IF NOT EXISTS rewards_user_earned_at_idx ON rewards(user_id, earned_at);
    CREATE TRIGGER IF NOT EXISTS rewards_owner_must_match_task
    BEFORE INSERT ON rewards
    WHEN (SELECT user_id FROM tasks WHERE id = NEW.task_id) IS NOT NEW.user_id
    BEGIN
      SELECT RAISE(ABORT, 'reward user must own the task');
    END;
  `);
}

export function insertReward(
  db: SqliteDatabase,
  input: { userId: number; taskId: number; points: number; earnedAt?: string },
): RewardRecord {
  const result = db
    .prepare(`INSERT INTO rewards (user_id, task_id, points, earned_at)
      VALUES (?, ?, ?, COALESCE(?, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')))`)
    .run(input.userId, input.taskId, input.points, input.earnedAt ?? null);
  const row = db.prepare('SELECT * FROM rewards WHERE id = ?').get(Number(result.lastInsertRowid)) as RewardRow | undefined;
  if (!row) throw new Error('Created reward could not be loaded');
  return mapReward(row);
}

export function findRewardByTaskId(db: SqliteDatabase, taskId: number): RewardRecord | undefined {
  const row = db.prepare('SELECT * FROM rewards WHERE task_id = ?').get(taskId) as RewardRow | undefined;
  return row ? mapReward(row) : undefined;
}
