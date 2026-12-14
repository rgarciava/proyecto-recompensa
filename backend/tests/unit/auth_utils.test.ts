import jwt from 'jsonwebtoken';
import { afterEach, describe, expect, it } from 'vitest';
import { hashPassword, signAuthToken, verifyAuthToken, verifyPassword } from '../../src/services/auth_utils';

describe('authentication utilities', () => {
  afterEach(() => {
    delete process.env.JWT_SECRET;
  });

  it('hashes passwords and verifies only the matching password', async () => {
    const hash = await hashPassword('correct horse battery staple');

    expect(hash).not.toBe('correct horse battery staple');
    expect(await verifyPassword('correct horse battery staple', hash)).toBe(true);
    expect(await verifyPassword('wrong password', hash)).toBe(false);
  });

  it('signs and verifies a token containing the numeric user id', () => {
    process.env.JWT_SECRET = 'unit-test-secret-that-is-long-enough';

    const token = signAuthToken(42);

    expect(verifyAuthToken(token)).toEqual({ userId: 42 });
  });

  it('rejects signing when the JWT secret is not configured', () => {
    delete process.env.JWT_SECRET;

    expect(() => signAuthToken(1)).toThrow('JWT_SECRET is required and must contain at least 32 characters');
  });

  it('rejects a JWT secret that is too short', () => {
    process.env.JWT_SECRET = 'short';

    expect(() => signAuthToken(1)).toThrow('JWT_SECRET is required and must contain at least 32 characters');
  });

  it('rejects invalid user ids and tokens without a valid numeric subject', async () => {
    process.env.JWT_SECRET = 'unit-test-secret-that-is-long-enough';

    expect(() => signAuthToken(0)).toThrow('A valid user id is required');
    expect(() => verifyAuthToken(jwt.sign('not-an-object', process.env.JWT_SECRET!))).toThrow(
      'Invalid authentication token',
    );
    expect(() => verifyAuthToken(jwt.sign({ sub: '0' }, process.env.JWT_SECRET!))).toThrow(
      'Invalid authentication token',
    );
  });
});
