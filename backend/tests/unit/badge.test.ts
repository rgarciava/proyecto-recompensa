import type Database from 'better-sqlite3';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createDatabase } from '../../src/database/db';
import { createBadgeTables, insertUserBadge, listBadgeDefinitions, seedBadgeDefinitions } from '../../src/models/badge';
import { createUserTable, insertUser } from '../../src/models/user';

describe('badge models', () => {
  let db: Database.Database;
  let userId: number;

  beforeEach(() => {
    db = createDatabase(':memory:');
    createUserTable(db);
    userId = insertUser(db, { username: 'student_pro', email: 'student@example.com', passwordHash: 'hash' }).id;
  });

  afterEach(() => db.close());

  it('seeds the predefined milestones idempotently', () => {
    createBadgeTables(db);
    seedBadgeDefinitions(db);
    seedBadgeDefinitions(db);

    expect(listBadgeDefinitions(db).map((badge) => badge.code).sort()).toEqual([
      'CENTURY',
      'FIRST_TASK',
      'FIVE_TASKS_DAY',
      'LEVEL_FIVE',
      'MASTER',
      'STREAK',
      'STUDY',
      'UNSTOPPABLE',
    ]);
  });

  it('prevents a user from earning the same badge twice', () => {
    createBadgeTables(db);
    seedBadgeDefinitions(db);
    const firstTaskBadge = listBadgeDefinitions(db).find((badge) => badge.code === 'FIRST_TASK')!;

    expect(insertUserBadge(db, userId, firstTaskBadge.id)).toBe(true);
    expect(insertUserBadge(db, userId, firstTaskBadge.id)).toBe(false);
    expect(db.prepare('SELECT COUNT(*) AS count FROM user_badges').get()).toEqual({ count: 1 });
  });
});
