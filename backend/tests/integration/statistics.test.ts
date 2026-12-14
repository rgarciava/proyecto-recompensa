import type Database from 'better-sqlite3';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';
import { createDatabase } from '../../src/database/db';
import { createRewardTable, insertReward } from '../../src/models/reward';
import { createTaskTable, insertTask } from '../../src/models/task';
import { createUserTable, insertUser } from '../../src/models/user';
import { signAuthToken } from '../../src/services/auth_utils';

describe('statistics API', () => {
  let db: Database.Database;
  let userId: number;
  let token: string;

  beforeEach(() => {
    process.env.JWT_SECRET = 'statistics-integration-secret-at-least-32-characters';
    db = createDatabase(':memory:');
    createUserTable(db);
    userId = insertUser(db, { username: 'student_one', email: 'one@example.com', passwordHash: 'hash' }).id;
    createTaskTable(db);
    createRewardTable(db);
    token = signAuthToken(userId);
  });

  afterEach(() => {
    db.close();
    delete process.env.JWT_SECRET;
  });

  it('returns authenticated user statistics from task and reward records', async () => {
    const task = insertTask(db, { userId, title: 'Study', category: 'Study', priority: 'High' });
    const earnedAt = new Date().toISOString();
    db.prepare('UPDATE tasks SET completed = 1, completed_at = ? WHERE id = ?').run(earnedAt, task.id);
    insertReward(db, { userId, taskId: task.id, points: 50, earnedAt });

    const response = await request(createApp(db))
      .get('/api/statistics?period=daily&timezone=UTC')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(response.body).toMatchObject({ period: 'daily', total_tasks_completed: 1, total_tasks_pending: 0, points_earned: 50, completion_rate: 100 });
  });

  it('requires authentication and rejects invalid period or timezone', async () => {
    const app = createApp(db);
    await request(app).get('/api/statistics?period=daily&timezone=UTC').expect(401);
    await request(app).get('/api/statistics?period=monthly&timezone=UTC').set('Authorization', `Bearer ${token}`).expect(400);
    await request(app).get('/api/statistics?period=daily&timezone=Invalid%2FZone').set('Authorization', `Bearer ${token}`).expect(400);
  });
});
