import type { SqliteDatabase } from '../database/db';
import { findUserByEmail, insertUser, type UserRecord } from '../models/user';
import { hashPassword, verifyPassword } from './auth_utils';

export type PublicUser = Omit<UserRecord, 'passwordHash'>;

export class UserServiceError extends Error {
  constructor(
    public readonly code: 'ACCOUNT_ALREADY_EXISTS' | 'INVALID_CREDENTIALS',
    message: string,
  ) {
    super(message);
    this.name = 'UserServiceError';
  }
}

function toPublicUser(user: UserRecord): PublicUser {
  const { passwordHash: _passwordHash, ...publicUser } = user;
  return publicUser;
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export async function registerUser(
  db: SqliteDatabase,
  input: { username: string; email: string; password: string },
): Promise<PublicUser> {
  const username = input.username.trim();
  const email = normalizeEmail(input.email);
  const passwordHash = await hashPassword(input.password);

  try {
    return toPublicUser(insertUser(db, { username, email, passwordHash }));
  } catch (error) {
    if (error instanceof Error && error.message.includes('UNIQUE constraint failed')) {
      throw new UserServiceError('ACCOUNT_ALREADY_EXISTS', 'An account with this email or username already exists');
    }
    throw error;
  }
}

export async function loginUser(
  db: SqliteDatabase,
  input: { email: string; password: string },
): Promise<PublicUser> {
  const user = findUserByEmail(db, normalizeEmail(input.email));
  if (!user || !(await verifyPassword(input.password, user.passwordHash))) {
    throw new UserServiceError('INVALID_CREDENTIALS', 'Invalid email or password');
  }
  return toPublicUser(user);
}
