import type Database from 'better-sqlite3';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';
import { createBadgeTables, seedBadgeDefinitions } from '../../src/models/badge';
import { createDatabase } from '../../src/database/db';
import { createRewardTable } from '../../src/models/reward';
import { createTaskTable } from '../../src/models/task';
import { createUserTable } from '../../src/models/user';

describe('quickstart user journey', () => {
  let db: Database.Database;

  beforeEach(() => {
    process.env.JWT_SECRET = 'quickstart-journey-secret-at-least-32-characters';
    db = createDatabase(':memory:');
    createUserTable(db);
    createTaskTable(db);
    createRewardTable(db);
    createBadgeTables(db);
    seedBadgeDefinitions(db);
  });

  afterEach(() => {
    db.close();
    delete process.env.JWT_SECRET;
  });

  it('registers, creates and rewards a task once, then shows private progress statistics', async () => {
    const app = createApp(db);
    const registered = await request(app).post('/api/auth/register').send({
      username: 'journey_user', email: 'journey@example.com', password: 'a-secure-password-24',
    }).expect(201);
    const token = registered.body.token as string;
    const auth = { Authorization: `Bearer ${token}` };

    const task = await request(app).post('/api/tasks').set(auth).send({
      title: 'Study calculus', category: 'Study', priority: 'High',
    }).expect(201);
    const first = await request(app).post(`/api/tasks/${task.body.id}/complete?timezone=UTC`).set(auth).expect(200);
    const retry = await request(app).post(`/api/tasks/${task.body.id}/complete?timezone=UTC`).set(auth).expect(200);
    expect(first.body.points_awarded).toBe(50);
    expect(retry.body.points_awarded).toBe(0);

    const profile = await request(app).get('/api/user/profile').set(auth).expect(200);
    expect(profile.body).toMatchObject({ total_points: 50, current_level: 1 });
    expect(profile.body.badges.map((badge: { code: string }) => badge.code)).toContain('FIRST_TASK');
    expect(profile.body).not.toHaveProperty('password_hash');

    const statistics = await request(app).get('/api/statistics?period=daily&timezone=UTC').set(auth).expect(200);
    expect(statistics.body).toMatchObject({ total_tasks_completed: 1, total_tasks_pending: 0, points_earned: 50, completion_rate: 100 });
    await request(app).get('/api/user/profile').expect(401);
  });
});
