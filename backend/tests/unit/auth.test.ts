import type { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { authMiddleware } from '../../src/middleware/auth';

function createResponse() {
  const response = {
    status: vi.fn(),
    json: vi.fn(),
  };
  response.status.mockReturnValue(response);
  return response as unknown as Response & { status: ReturnType<typeof vi.fn>; json: ReturnType<typeof vi.fn> };
}

describe('authentication middleware', () => {
  afterEach(() => {
    delete process.env.JWT_SECRET;
  });

  it('adds the authenticated user id and continues', () => {
    process.env.JWT_SECRET = 'middleware-test-secret-that-is-long-enough';
    const token = jwt.sign({ sub: '19' }, process.env.JWT_SECRET);
    const request = {
      header: vi.fn().mockReturnValue(`Bearer ${token}`),
    } as unknown as Request & { userId?: number };
    const response = createResponse();
    const next = vi.fn();

    authMiddleware(request, response, next);

    expect(request.userId).toBe(19);
    expect(next).toHaveBeenCalledOnce();
    expect(response.status).not.toHaveBeenCalled();
  });

  it('rejects a missing or malformed bearer token', () => {
    process.env.JWT_SECRET = 'middleware-test-secret-that-is-long-enough';
    const response = createResponse();
    const next = vi.fn();

    authMiddleware({ header: vi.fn().mockReturnValue(undefined) } as unknown as Request, response, next);

    expect(response.status).toHaveBeenCalledWith(401);
    expect(response.json).toHaveBeenCalledWith({ error: 'Se requiere autenticación' });
    expect(next).not.toHaveBeenCalled();
  });
});
