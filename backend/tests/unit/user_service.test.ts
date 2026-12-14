import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type Database from 'better-sqlite3';
import { createDatabase } from '../../src/database/db';
import { createUserTable, findUserByEmail } from '../../src/models/user';
import { loginUser, registerUser, UserServiceError } from '../../src/services/user_service';

describe('user service', () => {
  let db: Database.Database;

  beforeEach(() => {
    db = createDatabase(':memory:');
    createUserTable(db);
  });

  afterEach(() => {
    db.close();
  });

  it('registers a user with a normalized email and never returns the password hash', async () => {
    const user = await registerUser(db, {
      username: '  student_pro  ',
      email: ' Student@Example.com ',
      password: 'securePassword123',
    });

    expect(user).toMatchObject({
      username: 'student_pro',
      email: 'student@example.com',
      totalPoints: 0,
      currentLevel: 1,
    });
    expect(user).not.toHaveProperty('passwordHash');
    expect(await findUserByEmail(db, user.email)).toMatchObject({
      passwordHash: expect.not.stringMatching(/^securePassword123$/),
    });
  });

  it('reports duplicate account data with a stable domain error', async () => {
    await registerUser(db, {
      username: 'student_pro',
      email: 'student@example.com',
      password: 'securePassword123',
    });

    await expect(
      registerUser(db, {
        username: 'another_user',
        email: 'STUDENT@example.com',
        password: 'securePassword123',
      }),
    ).rejects.toMatchObject({ code: 'ACCOUNT_ALREADY_EXISTS' });
  });

  it('authenticates matching credentials and rejects unknown users or wrong passwords', async () => {
    await registerUser(db, {
      username: 'student_pro',
      email: 'student@example.com',
      password: 'securePassword123',
    });

    await expect(loginUser(db, { email: 'STUDENT@example.com', password: 'securePassword123' })).resolves.toMatchObject({
      username: 'student_pro',
    });
    await expect(loginUser(db, { email: 'student@example.com', password: 'wrong-password' })).rejects.toMatchObject({
      code: 'INVALID_CREDENTIALS',
    });
    await expect(loginUser(db, { email: 'missing@example.com', password: 'wrong-password' })).rejects.toBeInstanceOf(
      UserServiceError,
    );
  });
});
