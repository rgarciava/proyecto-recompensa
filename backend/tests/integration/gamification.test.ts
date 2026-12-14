import type Database from 'better-sqlite3';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';
import { createBadgeTables, listUserBadges, seedBadgeDefinitions } from '../../src/models/badge';
import { createDatabase } from '../../src/database/db';
import { createRewardTable } from '../../src/models/reward';
import { createTaskTable, insertTask } from '../../src/models/task';
import { createUserTable, insertUser } from '../../src/models/user';
import { signAuthToken } from '../../src/services/auth_utils';

describe('gamification API', () => {
  let db: Database.Database;
  let userId: number;
  let otherUserId: number;
  let token: string;

  beforeEach(() => {
    process.env.JWT_SECRET = 'gamification-integration-secret-at-least-32-characters';
    db = createDatabase(':memory:');
    createUserTable(db);
    userId = insertUser(db, { username: 'student_one', email: 'one@example.com', passwordHash: 'hash' }).id;
    otherUserId = insertUser(db, { username: 'student_two', email: 'two@example.com', passwordHash: 'hash' }).id;
    createTaskTable(db);
    createRewardTable(db);
    createBadgeTables(db);
    seedBadgeDefinitions(db);
    token = signAuthToken(userId);
  });

  afterEach(() => {
    db.close();
    delete process.env.JWT_SECRET;
  });

  it('completes an owned task and returns its first reward and unlocked badge', async () => {
    const task = insertTask(db, { userId, title: 'Study', category: 'Study', priority: 'High' });

    const response = await request(createApp(db))
      .post(`/api/tasks/${task.id}/complete?timezone=America%2FLima`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(response.body).toMatchObject({
      points_awarded: 50,
      reward: { user_id: userId, task_id: task.id, points: 50 },
      user: { total_points: 50, current_level: 1 },
      task: { completed: true },
    });
    expect(response.body.new_badges.map((badge: { code: string }) => badge.code)).toContain('FIRST_TASK');
  });

  it('returns zero for repeated and concurrent completion requests', async () => {
    const task = insertTask(db, { userId, title: 'Read', category: 'Study', priority: 'Medium' });
    const app = createApp(db);
    const complete = () => request(app)
      .post(`/api/tasks/${task.id}/complete?timezone=UTC`)
      .set('Authorization', `Bearer ${token}`);

    const [first, second] = await Promise.all([complete(), complete()]);
    const retry = await complete();

    expect([first.body.points_awarded, second.body.points_awarded].sort()).toEqual([0, 50]);
    expect(retry.body.points_awarded).toBe(0);
    expect(db.prepare('SELECT COUNT(*) AS count FROM rewards WHERE task_id = ?').get(task.id)).toEqual({ count: 1 });
    expect(db.prepare('SELECT total_points FROM users WHERE id = ?').get(userId)).toEqual({ total_points: 50 });
  });

  it('rejects unauthenticated or cross-user completion and keeps profile data private', async () => {
    const ownTask = insertTask(db, { userId, title: 'Own', category: 'Study', priority: 'Low' });
    const privateTask = insertTask(db, { userId: otherUserId, title: 'Private', category: 'Personal', priority: 'Low' });
    const app = createApp(db);

    await request(app).post(`/api/tasks/${ownTask.id}/complete?timezone=UTC`).expect(401);
    await request(app)
      .post(`/api/tasks/${privateTask.id}/complete?timezone=UTC`)
      .set('Authorization', `Bearer ${token}`)
      .expect(404);

    await request(app).get('/api/user/profile').set('Authorization', `Bearer ${token}`).expect(200).expect((response) => {
      expect(response.body.id).toBe(userId);
      expect(response.body).not.toHaveProperty('password_hash');
      expect(response.body.badges).toEqual([]);
    });
    expect(listUserBadges(db, otherUserId)).toEqual([]);
  });
});
