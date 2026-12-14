import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type Database from 'better-sqlite3';
import { createDatabase } from '../../src/database/db';
import { createUserTable, insertUser } from '../../src/models/user';

describe('User model', () => {
  let db: Database.Database;

  beforeEach(() => {
    db = createDatabase(':memory:');
  });

  afterEach(() => {
    db.close();
  });

  it('creates the user table idempotently', () => {
    expect(() => createUserTable(db)).not.toThrow();
    expect(() => createUserTable(db)).not.toThrow();
    expect(db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'users'").get()).toBeTruthy();
  });

  it('applies initial progression defaults and enforces unique email and username', () => {
    createUserTable(db);
    insertUser(db, {
      username: 'student_01',
      email: 'student@example.com',
      passwordHash: 'secure-hash',
    });

    const row = db.prepare('SELECT total_points, current_level FROM users WHERE id = 1').get();
    expect(row).toEqual({ total_points: 0, current_level: 1 });
    expect(() =>
      insertUser(db, {
        username: 'student_02',
        email: 'STUDENT@example.com',
        passwordHash: 'another-hash',
      }),
    ).toThrow();
    expect(() =>
      insertUser(db, {
        username: 'student_01',
        email: 'other@example.com',
        passwordHash: 'another-hash',
      }),
    ).toThrow();
  });
});
