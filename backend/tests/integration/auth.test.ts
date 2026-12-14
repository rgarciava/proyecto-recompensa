import type Database from 'better-sqlite3';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';
import { createDatabase } from '../../src/database/db';
import { createUserTable } from '../../src/models/user';
import { verifyAuthToken } from '../../src/services/auth_utils';

describe('authentication API', () => {
  let db: Database.Database;

  beforeEach(() => {
    process.env.JWT_SECRET = 'integration-test-secret-that-is-at-least-32-characters';
    db = createDatabase(':memory:');
    createUserTable(db);
  });

  afterEach(() => {
    db.close();
    delete process.env.JWT_SECRET;
  });

  it('registers a user, issues a token, and does not expose credentials', async () => {
    const response = await request(createApp(db)).post('/api/auth/register').send({
      username: 'student_pro',
      email: 'student@example.com',
      password: 'securePassword123',
    });

    expect(response.status).toBe(201);
    expect(response.body.user).toMatchObject({
      username: 'student_pro',
      email: 'student@example.com',
      total_points: 0,
      current_level: 1,
    });
    expect(response.body.token).toEqual(expect.any(String));
    expect(verifyAuthToken(response.body.token).userId).toBe(response.body.user.id);
    expect(response.body.user).not.toHaveProperty('password_hash');
  });

  it('rejects duplicate email addresses with a clear conflict response', async () => {
    const app = createApp(db);
    const body = { username: 'student_pro', email: 'student@example.com', password: 'securePassword123' };
    await request(app).post('/api/auth/register').send(body).expect(201);

    const response = await request(app)
      .post('/api/auth/register')
      .send({ ...body, username: 'other_student', email: 'STUDENT@example.com' });

    expect(response.status).toBe(409);
    expect(response.body.error).toContain('registrado');
  });

  it('validates registration input before accessing persistence', async () => {
    const response = await request(createApp(db)).post('/api/auth/register').send({
      username: 'x',
      email: 'not-an-email',
      password: 'short',
    });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Los datos enviados no son válidos');
  });

  it('logs in with valid credentials and rejects invalid credentials', async () => {
    const app = createApp(db);
    await request(app).post('/api/auth/register').send({
      username: 'student_pro',
      email: 'student@example.com',
      password: 'securePassword123',
    });

    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'STUDENT@example.com', password: 'securePassword123' });
    expect(login.status).toBe(200);
    expect(login.body.user.email).toBe('student@example.com');

    const invalid = await request(app)
      .post('/api/auth/login')
      .send({ email: 'student@example.com', password: 'incorrect-password' });
    expect(invalid.status).toBe(401);
    expect(invalid.body.error).toBe('Correo electrónico o contraseña incorrectos');
  });
});
