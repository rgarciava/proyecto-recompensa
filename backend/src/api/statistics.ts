import { Router } from 'express';
import type { SqliteDatabase } from '../database/db';
import { authMiddleware } from '../middleware/auth';
import { statisticsQuerySchema } from '../middleware/validation';
import { getStatistics, StatisticsServiceError } from '../services/statistics_service';

export function createStatisticsRouter(db: SqliteDatabase): Router {
  const router = Router();
  router.get('/statistics', authMiddleware, (req, res, next) => {
    const parsed = statisticsQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      res.status(400).json({ error: 'El período y la zona horaria son obligatorios y deben ser válidos' });
      return;
    }
    try {
      res.json(getStatistics(db, req.userId!, parsed.data.period, parsed.data.timezone));
    } catch (error) {
      if (error instanceof StatisticsServiceError) {
        res.status(400).json({ error: 'Los parámetros de estadísticas no son válidos' });
        return;
      }
      next(error);
    }
  });
  return router;
}
