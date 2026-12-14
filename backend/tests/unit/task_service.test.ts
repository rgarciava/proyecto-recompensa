import type Database from 'better-sqlite3';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createDatabase } from '../../src/database/db';
import { createTaskTable } from '../../src/models/task';
import { createUserTable, insertUser } from '../../src/models/user';
import { createTask, deleteTask, listTasks, TaskServiceError, updateTask } from '../../src/services/task_service';

describe('task service', () => {
  let db: Database.Database;
  let userId: number;
  let otherUserId: number;

  beforeEach(() => {
    db = createDatabase(':memory:');
    createUserTable(db);
    userId = insertUser(db, { username: 'student_one', email: 'one@example.com', passwordHash: 'hash' }).id;
    otherUserId = insertUser(db, { username: 'student_two', email: 'two@example.com', passwordHash: 'hash' }).id;
    createTaskTable(db);
  });

  afterEach(() => db.close());

  it('creates and lists only the owner’s tasks with category, priority, and status filters', () => {
    createTask(db, userId, { title: 'Study calculus', category: 'Study', priority: 'High' });
    createTask(db, userId, { title: 'Buy groceries', category: 'Personal', priority: 'Low' });
    createTask(db, otherUserId, { title: 'Private task', category: 'Study', priority: 'High' });
    db.prepare('UPDATE tasks SET completed = 1, completed_at = ? WHERE id = 1').run(new Date().toISOString());

    expect(listTasks(db, userId)).toHaveLength(2);
    expect(listTasks(db, userId, { category: 'Study', priority: 'High', completed: true })).toMatchObject([
      { title: 'Study calculus', completed: true },
    ]);
    expect(listTasks(db, userId, { category: 'Study' })).toHaveLength(1);
  });

  it('updates owned task details and clears completion metadata when reopened', () => {
    const task = createTask(db, userId, { title: 'Draft essay', category: 'Study', priority: 'Medium' });
    db.prepare('UPDATE tasks SET completed = 1, completed_at = ? WHERE id = ?').run(new Date().toISOString(), task.id);

    const updated = updateTask(db, userId, task.id, { title: 'Finish essay', completed: false });

    expect(updated).toMatchObject({ title: 'Finish essay', completed: false, completedAt: null });
  });

  it('does not allow task edits to bypass the reward completion endpoint', () => {
    const task = createTask(db, userId, { title: 'Submit assignment', category: 'Study', priority: 'High' });

    expect(() => updateTask(db, userId, task.id, { completed: true })).toThrowError(TaskServiceError);
    expect(() => updateTask(db, userId, task.id, { completed: true })).toThrow('Use the completion endpoint');
  });

  it('does not expose or modify another user’s task', () => {
    const task = createTask(db, otherUserId, { title: 'Private task', category: 'Personal', priority: 'Low' });

    expect(listTasks(db, userId)).toHaveLength(0);
    expect(() => updateTask(db, userId, task.id, { title: 'Stolen' })).toThrowError(TaskServiceError);
    expect(() => deleteTask(db, userId, task.id)).toThrowError(TaskServiceError);
  });

  it('soft deletes tasks and excludes them from normal queries', () => {
    const task = createTask(db, userId, { title: 'Old task', category: 'Personal', priority: 'Low' });

    deleteTask(db, userId, task.id);

    expect(listTasks(db, userId)).toHaveLength(0);
    expect(db.prepare('SELECT deleted_at FROM tasks WHERE id = ?').get(task.id)).toMatchObject({
      deleted_at: expect.any(String),
    });
  });
});
