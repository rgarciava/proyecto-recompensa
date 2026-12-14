import type Database from 'better-sqlite3';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createDatabase } from '../../src/database/db';
import { createRewardTable, findRewardByTaskId, insertReward } from '../../src/models/reward';
import { createTaskTable, insertTask } from '../../src/models/task';
import { createUserTable, insertUser } from '../../src/models/user';

describe('Reward model', () => {
  let db: Database.Database;
  let userId: number;
  let taskId: number;
  let otherUserId: number;

  beforeEach(() => {
    db = createDatabase(':memory:');
    createUserTable(db);
    userId = insertUser(db, { username: 'student_one', email: 'one@example.com', passwordHash: 'hash' }).id;
    otherUserId = insertUser(db, { username: 'student_two', email: 'two@example.com', passwordHash: 'hash' }).id;
    createTaskTable(db);
    taskId = insertTask(db, { userId, title: 'Study', category: 'Study', priority: 'High' }).id;
  });

  afterEach(() => db.close());

  it('stores an auditable reward and enforces one reward per task', () => {
    createRewardTable(db);
    const reward = insertReward(db, { userId, taskId, points: 50 });

    expect(reward).toMatchObject({ userId, taskId, points: 50 });
    expect(reward.earnedAt).toEqual(expect.any(String));
    expect(findRewardByTaskId(db, taskId)).toEqual(reward);
    expect(() => insertReward(db, { userId, taskId, points: 50 })).toThrow();
  });

  it('rejects rewards for missing tasks or a different task owner', () => {
    createRewardTable(db);

    expect(() => insertReward(db, { userId, taskId: 999, points: 50 })).toThrow();
    expect(() => insertReward(db, { userId: otherUserId, taskId, points: 50 })).toThrow();
    expect(() => insertReward(db, { userId, taskId, points: 0 })).toThrow();
  });
});
