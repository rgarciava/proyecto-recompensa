import type Database from 'better-sqlite3';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createBadgeTables, listUserBadges, seedBadgeDefinitions } from '../../src/models/badge';
import { createDatabase } from '../../src/database/db';
import { createRewardTable, insertReward } from '../../src/models/reward';
import { createTaskTable, insertTask } from '../../src/models/task';
import { createUserTable, insertUser } from '../../src/models/user';
import { completeTask, GamificationServiceError } from '../../src/services/gamification_service';

describe('gamification service', () => {
  let db: Database.Database;
  let userId: number;
  let otherUserId: number;

  beforeEach(() => {
    db = createDatabase(':memory:');
    createUserTable(db);
    userId = insertUser(db, { username: 'student_one', email: 'one@example.com', passwordHash: 'hash' }).id;
    otherUserId = insertUser(db, { username: 'student_two', email: 'two@example.com', passwordHash: 'hash' }).id;
    createTaskTable(db);
    createRewardTable(db);
    createBadgeTables(db);
    seedBadgeDefinitions(db);
  });

  afterEach(() => db.close());

  it('awards 50 points once, records the reward, completes the task, and grants the first badge', () => {
    const task = insertTask(db, { userId, title: 'Study calculus', category: 'Study', priority: 'High' });

    const result = completeTask(db, userId, task.id, 'America/Lima');

    expect(result.pointsAwarded).toBe(50);
    expect(result.reward).toMatchObject({ userId, taskId: task.id, points: 50 });
    expect(result.task).toMatchObject({ completed: true, completedAt: expect.any(String) });
    expect(result.user).toMatchObject({ totalPoints: 50, currentLevel: 1 });
    expect(result.newBadges.map((badge) => badge.code)).toContain('FIRST_TASK');
    expect(db.prepare('SELECT COUNT(*) AS count FROM rewards WHERE task_id = ?').get(task.id)).toEqual({ count: 1 });
  });

  it('does not award points again after retries or reopening a rewarded task', () => {
    const task = insertTask(db, { userId, title: 'Read chapter', category: 'Study', priority: 'Medium' });
    const first = completeTask(db, userId, task.id, 'UTC');
    db.prepare('UPDATE tasks SET completed = 0, completed_at = NULL WHERE id = ?').run(task.id);

    const retry = completeTask(db, userId, task.id, 'UTC');

    expect(first.pointsAwarded).toBe(50);
    expect(retry.pointsAwarded).toBe(0);
    expect(retry.reward.id).toBe(first.reward.id);
    expect(retry.user.totalPoints).toBe(50);
    expect(db.prepare('SELECT COUNT(*) AS count FROM rewards WHERE task_id = ?').get(task.id)).toEqual({ count: 1 });
  });

  it('recalculates the level from the accumulated point total', () => {
    db.prepare('UPDATE users SET total_points = 450, current_level = 1 WHERE id = ?').run(userId);
    const task = insertTask(db, { userId, title: 'Finish exercise', category: 'Study', priority: 'Low' });

    const result = completeTask(db, userId, task.id, 'UTC');

    expect(result.user).toMatchObject({ totalPoints: 500, currentLevel: 2 });
  });

  it('grants LEVEL_FIVE exactly when accumulated points reach 2,000', () => {
    db.prepare('UPDATE users SET total_points = 1950, current_level = 4 WHERE id = ?').run(userId);
    const task = insertTask(db, { userId, title: 'Reach level five', category: 'Study', priority: 'High' });

    const result = completeTask(db, userId, task.id, 'UTC', '2026-12-14T15:30:00.000Z');

    expect(result.user).toMatchObject({ totalPoints: 2000, currentLevel: 5 });
    expect(result.newBadges.map((badge) => badge.code)).toContain('LEVEL_FIVE');
    expect(listUserBadges(db, userId).map((badge) => badge.code)).toContain('LEVEL_FIVE');
  });

  it('grants the productive-day badge after five rewards in the local calendar day', () => {
    const earnedAt = '2026-12-14T15:30:00.000Z';
    for (let index = 0; index < 4; index += 1) {
      const task = insertTask(db, { userId, title: `Task ${index}`, category: 'Study', priority: 'Low' });
      db.prepare('UPDATE tasks SET completed = 1, completed_at = ? WHERE id = ?').run(earnedAt, task.id);
      insertReward(db, { userId, taskId: task.id, points: 50, earnedAt });
    }
    const fifthTask = insertTask(db, { userId, title: 'Task five', category: 'Study', priority: 'Low' });

    const result = completeTask(db, userId, fifthTask.id, 'America/Lima', earnedAt);

    expect(result.newBadges.map((badge) => badge.code)).toContain('FIVE_TASKS_DAY');
    expect(listUserBadges(db, userId).map((badge) => badge.code)).toContain('FIVE_TASKS_DAY');
  });

  it('grants the five extended milestones once at their thresholds', () => {
    const earned: Record<string, number> = {};
    for (let i = 1; i <= 100; i++) {
      const task = insertTask(db, { userId, title: 'Tema ' + i, category: 'Estudio', priority: 'Low' });
      const result = completeTask(db, userId, task.id, 'UTC', new Date(Date.UTC(2026, 0, i)).toISOString());
      for (const badge of result.newBadges) earned[badge.code] = i;
    }
    expect(earned).toMatchObject({ STREAK: 3, STUDY: 10, UNSTOPPABLE: 25, MASTER: 90, CENTURY: 100 });
  });

  it('does not complete a task that belongs to another user', () => {
    const task = insertTask(db, { userId: otherUserId, title: 'Private task', category: 'Personal', priority: 'Low' });

    expect(() => completeTask(db, userId, task.id, 'UTC')).toThrowError(GamificationServiceError);
    expect(db.prepare('SELECT COUNT(*) AS count FROM rewards').get()).toEqual({ count: 0 });
  });
});
