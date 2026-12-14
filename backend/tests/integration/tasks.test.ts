import type Database from 'better-sqlite3';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';
import { createDatabase } from '../../src/database/db';
import { createTaskTable, insertTask } from '../../src/models/task';
import { createUserTable, insertUser } from '../../src/models/user';
import { signAuthToken } from '../../src/services/auth_utils';

describe('task management API', () => {
  let db: Database.Database;
  let userId: number;
  let otherUserId: number;
  let token: string;

  beforeEach(() => {
    process.env.JWT_SECRET = 'task-integration-secret-that-is-at-least-32-characters';
    db = createDatabase(':memory:');
    createUserTable(db);
    userId = insertUser(db, { username: 'student_one', email: 'one@example.com', passwordHash: 'hash' }).id;
    otherUserId = insertUser(db, { username: 'student_two', email: 'two@example.com', passwordHash: 'hash' }).id;
    createTaskTable(db);
    token = signAuthToken(userId);
  });

  afterEach(() => {
    db.close();
    delete process.env.JWT_SECRET;
  });

  it('creates tasks and filters only the authenticated user’s tasks', async () => {
    insertTask(db, { userId: otherUserId, title: 'Private', category: 'Study', priority: 'High' });
    const app = createApp(db);

    const created = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Study calculus', description: 'Chapter four', category: 'Study', priority: 'High' })
      .expect(201);
    expect(created.body).toMatchObject({ title: 'Study calculus', category: 'Study', priority: 'High', completed: false });

    const list = await request(app)
      .get('/api/tasks?category=Study&priority=High&completed=false')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(list.body).toHaveLength(1);
    expect(list.body[0].user_id).toBeUndefined();
  });

  it('updates owned task details and supports reopening a task', async () => {
    const task = insertTask(db, { userId, title: 'Draft essay', category: 'Study', priority: 'Medium' });
    db.prepare('UPDATE tasks SET completed = 1, completed_at = ? WHERE id = ?').run(new Date().toISOString(), task.id);

    const response = await request(createApp(db))
      .put(`/api/tasks/${task.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Finish essay', completed: false })
      .expect(200);

    expect(response.body).toMatchObject({ title: 'Finish essay', completed: false, completed_at: null });
  });

  it('preserves omitted fields and persists explicit null values on edit', async () => {
    const task = insertTask(db, { userId, title: 'Essay', category: 'Study', priority: 'High',
      description: 'Draft', dueDate: '2026-12-18T12:00:00Z' });
    const app = createApp(db);
    const auth = { Authorization: `Bearer ${token}` };
    const path = `/api/tasks/${task.id}`;
    const edit = await request(app).put(path).set(auth).send({ description: null }).expect(200);
    expect(edit.body).toMatchObject({ description: null, due_date: task.dueDate });
    await request(app).put(path).set(auth).send({ due_date: null }).expect(200);
    const saved = await request(app).get('/api/tasks').set(auth).expect(200);
    expect(saved.body[0]).toMatchObject({ title: 'Essay', description: null, due_date: null });
  });

  it('validates task input and rejects unauthenticated access', async () => {
    const app = createApp(db);
    const invalid = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: '', category: 'Study', priority: 'Urgent' });
    expect(invalid.status).toBe(400);
    expect(invalid.body.error).toBe('Los datos enviados no son válidos');

    const unauthorized = await request(app).get('/api/tasks');
    expect(unauthorized.status).toBe(401);
  });

  it('hides another user’s task and soft deletes owned tasks', async () => {
    const privateTask = insertTask(db, { userId: otherUserId, title: 'Private', category: 'Study', priority: 'High' });
    const ownTask = insertTask(db, { userId, title: 'Old task', category: 'Personal', priority: 'Low' });
    const app = createApp(db);

    await request(app).put(`/api/tasks/${privateTask.id}`).set('Authorization', `Bearer ${token}`).send({ title: 'Read' }).expect(404);
    await request(app).delete(`/api/tasks/${ownTask.id}`).set('Authorization', `Bearer ${token}`).expect(204);
    await request(app).get('/api/tasks').set('Authorization', `Bearer ${token}`).expect(200).expect([]);
  });
});
