import type { Request, Response, NextFunction } from 'express';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp, errorHandler } from '../../src/app';

describe('Express application foundation', () => {
  it('returns a safe 404 response for unknown routes', async () => {
    const response = await request(createApp()).get('/missing');

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: 'No encontrado' });
  });

  it('sets defensive HTTP security headers on API responses', async () => {
    const response = await request(createApp()).get('/missing');

    expect(response.headers['x-content-type-options']).toBe('nosniff');
    expect(response.headers['x-frame-options']).toBe('DENY');
    expect(response.headers['referrer-policy']).toBe('no-referrer');
    expect(response.headers['content-security-policy']).toContain("default-src 'none'");
  });

  it('does not expose unexpected error details', () => {
    const response = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    } as unknown as Response & { status: ReturnType<typeof vi.fn>; json: ReturnType<typeof vi.fn> };

    errorHandler(new Error('database password leaked'), {} as Request, response, vi.fn() as NextFunction);

    expect(response.status).toHaveBeenCalledWith(500);
    expect(response.json).toHaveBeenCalledWith({ error: 'Error interno del servidor' });
  });
});
