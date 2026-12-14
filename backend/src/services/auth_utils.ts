import bcrypt from 'bcryptjs';
import jwt, { type JwtPayload } from 'jsonwebtoken';

const passwordRounds = 12;

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET is required and must contain at least 32 characters');
  }
  return secret;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, passwordRounds);
}

export async function verifyPassword(password: string, passwordHash: string): Promise<boolean> {
  return bcrypt.compare(password, passwordHash);
}

export function signAuthToken(userId: number): string {
  if (!Number.isSafeInteger(userId) || userId <= 0) {
    throw new Error('A valid user id is required');
  }

  return jwt.sign({ sub: String(userId) }, getJwtSecret(), { expiresIn: '1h' });
}

export function verifyAuthToken(token: string): { userId: number } {
  const decoded = jwt.verify(token, getJwtSecret());
  if (typeof decoded === 'string') {
    throw new Error('Invalid authentication token');
  }

  const subject = (decoded as JwtPayload).sub;
  const userId = typeof subject === 'string' ? Number(subject) : NaN;
  if (!Number.isSafeInteger(userId) || userId <= 0) {
    throw new Error('Invalid authentication token');
  }

  return { userId };
}
