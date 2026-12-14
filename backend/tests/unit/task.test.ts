import type Database from 'better-sqlite3';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createDatabase } from '../../src/database/db';
import { createTaskTable, insertTask } from '../../src/models/task';
import { createUserTable, insertUser } from '../../src/models/user';

describe('Task model', () => {
  let db: Database.Database;
  let userId: number;

  beforeEach(() => {
    db = createDatabase(':memory:');
    createUserTable(db);
    userId = insertUser(db, {
      username: 'student_pro',
      email: 'student@example.com',
      passwordHash: 'secure-hash',
    }).id;
  });

  afterEach(() => db.close());

  it('creates the task schema idempotently and applies incomplete defaults', () => {
    createTaskTable(db);
    expect(() => createTaskTable(db)).not.toThrow();

    const task = insertTask(db, {
      userId,
      title: 'Study calculus',
      category: 'Study',
      priority: 'High',
    });

    expect(task).toMatchObject({
      userId,
      title: 'Study calculus',
      description: null,
      completed: false,
      completedAt: null,
      deletedAt: null,
    });
  });

  it('enforces required fields, valid priority, and an existing owner', () => {
    createTaskTable(db);

    expect(() => insertTask(db, { userId, title: '', category: 'Study', priority: 'High' })).toThrow();
    expect(() => insertTask(db, { userId, title: 'Valid', category: 'Study', priority: 'Urgent' as never })).toThrow();
    expect(() => insertTask(db, { userId: 999, title: 'Valid', category: 'Study', priority: 'Low' })).toThrow();
  });
});
