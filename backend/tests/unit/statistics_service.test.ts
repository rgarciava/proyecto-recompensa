import type Database from 'better-sqlite3';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createDatabase } from '../../src/database/db';
import { createRewardTable, insertReward } from '../../src/models/reward';
import { createTaskTable, insertTask } from '../../src/models/task';
import { createUserTable, insertUser } from '../../src/models/user';
import { getStatistics, StatisticsServiceError } from '../../src/services/statistics_service';

describe('statistics service', () => {
  let db: Database.Database;
  let userId: number;

  beforeEach(() => {
    db = createDatabase(':memory:');
    createUserTable(db);
    userId = insertUser(db, { username: 'student_one', email: 'one@example.com', passwordHash: 'hash' }).id;
    createTaskTable(db);
    createRewardTable(db);
  });

  afterEach(() => db.close());

  it('counts daily completions by local date and sums reward ledger timestamps', () => {
    const today = insertTask(db, { userId, title: 'Today', category: 'Study', priority: 'High' });
    const pending = insertTask(db, { userId, title: 'Pending', category: 'Study', priority: 'Low' });
    db.prepare('UPDATE tasks SET completed = 1, completed_at = ? WHERE id = ?').run('2026-12-15T05:30:00.000Z', today.id);
    insertReward(db, { userId, taskId: today.id, points: 50, earnedAt: '2026-12-15T05:30:00.000Z' });
    const outside = insertTask(db, { userId, title: 'Outside', category: 'Study', priority: 'Low' });
    db.prepare('UPDATE tasks SET completed = 1, completed_at = ? WHERE id = ?').run('2026-12-14T05:30:00.000Z', outside.id);
    insertReward(db, { userId, taskId: outside.id, points: 50, earnedAt: '2026-12-14T05:30:00.000Z' });

    const result = getStatistics(db, userId, 'daily', 'America/Lima', '2026-12-15T18:00:00.000Z');

    expect(result).toMatchObject({ date_start: '2026-12-15', date_end: '2026-12-15', total_tasks_completed: 1, total_tasks_pending: 1, points_earned: 50, completion_rate: 50 });
    expect(pending.id).toBeGreaterThan(0);
  });

  it('uses Sunday through Saturday for a weekly summary', () => {
    const task = insertTask(db, { userId, title: 'Monday', category: 'Work', priority: 'Medium' });
    db.prepare('UPDATE tasks SET completed = 1, completed_at = ? WHERE id = ?').run('2026-12-14T12:00:00.000Z', task.id);
    insertReward(db, { userId, taskId: task.id, points: 50, earnedAt: '2026-12-14T12:00:00.000Z' });

    const result = getStatistics(db, userId, 'weekly', 'UTC', '2026-12-16T12:00:00.000Z');

    expect(result).toMatchObject({ date_start: '2026-12-13', date_end: '2026-12-19', total_tasks_completed: 1, points_earned: 50 });
  });

  it('returns zero completion rate with no completed or pending tasks', () => {
    const result = getStatistics(db, userId, 'daily', 'UTC', '2026-12-15T12:00:00.000Z');
    expect(result.completion_rate).toBe(0);
  });

  it('rejects unsupported period and timezone values', () => {
    expect(() => getStatistics(db, userId, 'monthly' as 'daily', 'UTC', '2026-12-15T12:00:00.000Z')).toThrow(StatisticsServiceError);
    expect(() => getStatistics(db, userId, 'daily', 'Mars/Olympus', '2026-12-15T12:00:00.000Z')).toThrow(StatisticsServiceError);
  });
});
