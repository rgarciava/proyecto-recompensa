import type { Request, Response, NextFunction } from 'express';
import { verifyAuthToken } from '../services/auth_utils';

declare global {
  namespace Express {
    interface Request {
      userId?: number;
    }
  }
}

export function authMiddleware(req: Request, res: Response, next: NextFunction): void {
  const authorization = req.header('authorization');
  const match = authorization?.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    res.status(401).json({ error: 'Se requiere autenticación' });
    return;
  }

  try {
    const { userId } = verifyAuthToken(match[1]);
    req.userId = userId;
    next();
  } catch {
    res.status(401).json({ error: 'Se requiere autenticación' });
  }
}
