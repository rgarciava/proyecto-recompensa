import { Router } from 'express';
import type { SqliteDatabase } from '../database/db';
import { signAuthToken } from '../services/auth_utils';
import { loginUser, registerUser, UserServiceError, type PublicUser } from '../services/user_service';
import { loginSchema, registerSchema } from '../middleware/validation';

function toApiUser(user: PublicUser) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    total_points: user.totalPoints,
    current_level: user.currentLevel,
  };
}

export function createAuthRouter(db: SqliteDatabase): Router {
  const router = Router();

  router.post('/register', async (req, res, next) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Los datos enviados no son válidos', details: parsed.error.flatten() });
      return;
    }

    try {
      const user = await registerUser(db, parsed.data);
      res.status(201).json({ token: signAuthToken(user.id), user: toApiUser(user) });
    } catch (error) {
      if (error instanceof UserServiceError && error.code === 'ACCOUNT_ALREADY_EXISTS') {
        res.status(409).json({ error: 'El correo electrónico o nombre de usuario ya está registrado' });
        return;
      }
      next(error);
    }
  });

  router.post('/login', async (req, res, next) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Los datos enviados no son válidos', details: parsed.error.flatten() });
      return;
    }

    try {
      const user = await loginUser(db, parsed.data);
      res.status(200).json({ token: signAuthToken(user.id), user: toApiUser(user) });
    } catch (error) {
      if (error instanceof UserServiceError && error.code === 'INVALID_CREDENTIALS') {
        res.status(401).json({ error: 'Correo electrónico o contraseña incorrectos' });
        return;
      }
      next(error);
    }
  });

  return router;
}
