import express, { type ErrorRequestHandler } from 'express';
import type { SqliteDatabase } from './database/db';
import { createAuthRouter } from './api/auth';
import { createTaskRouter } from './api/tasks';
import { createGamificationRouter } from './api/gamification';
import { createStatisticsRouter } from './api/statistics';
import { workspace } from './api/workspace';

export const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
  if (error && typeof error === 'object' && 'status' in error && error.status === 400) {
    res.status(400).json({ error: 'El cuerpo de la solicitud no es válido' });
    return;
  }

  res.status(500).json({ error: 'Error interno del servidor' });
};

export function createApp(db?: SqliteDatabase) {
  const app = express();
  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'; base-uri 'none'");
    next();
  });
  app.use(express.json({ limit: '100kb' }));
  if (db) {
    if (db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='tasks'").get()) {
      app.use('/api/workspace', workspace(db));
    }
    app.use('/api/auth', createAuthRouter(db));
    app.use('/api/tasks', createTaskRouter(db));
    app.use('/api', createGamificationRouter(db));
    app.use('/api', createStatisticsRouter(db));
  }
  app.use(errorHandler);
  app.use((_req, res) => {
    res.status(404).json({ error: 'No encontrado' });
  });
  return app;
}
