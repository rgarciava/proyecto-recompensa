import { Router } from 'express';
import type { SqliteDatabase } from '../database/db';
import { authMiddleware } from '../middleware/auth';
import { completeTaskParamsSchema, completeTaskQuerySchema } from '../middleware/validation';
import { GamificationServiceError, completeTask, getUserProfile } from '../services/gamification_service';

function mapTask(task: ReturnType<typeof completeTask>['task']) {
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    category: task.category,
    priority: task.priority,
    due_date: task.dueDate,
    completed: task.completed,
    completed_at: task.completedAt,
  };
}

function handleError(error: unknown, res: import('express').Response, next: import('express').NextFunction): void {
  if (error instanceof GamificationServiceError && error.code === 'NOT_FOUND') {
    res.status(404).json({ error: 'Recurso no encontrado' });
    return;
  }
  if (error instanceof GamificationServiceError && error.code === 'INVALID_TIMEZONE') {
    res.status(400).json({ error: 'La zona horaria no es válida' });
    return;
  }
  next(error);
}

export function createGamificationRouter(db: SqliteDatabase): Router {
  const router = Router();

  router.post('/tasks/:id/complete', authMiddleware, (req, res, next) => {
    const params = completeTaskParamsSchema.safeParse(req.params);
    const query = completeTaskQuerySchema.safeParse(req.query);
    if (!params.success || !query.success) {
      res.status(400).json({ error: 'Se requiere un identificador y una zona horaria válidos' });
      return;
    }
    try {
      const result = completeTask(db, req.userId!, params.data.id, query.data.timezone);
      res.status(200).json({
        task: mapTask(result.task),
        points_awarded: result.pointsAwarded,
        reward: {
          id: result.reward.id,
          user_id: result.reward.userId,
          task_id: result.reward.taskId,
          points: result.reward.points,
          earned_at: result.reward.earnedAt,
        },
        user: { total_points: result.user.totalPoints, current_level: result.user.currentLevel },
        new_badges: result.newBadges.map((badge) => ({
          code: badge.code,
          name: badge.name,
          description: badge.description,
          earned_at: badge.earnedAt,
        })),
      });
    } catch (error) {
      handleError(error, res, next);
    }
  });

  router.get('/user/profile', authMiddleware, (req, res, next) => {
    try {
      const profile = getUserProfile(db, req.userId!);
      res.json({
        ...profile,
        badges: profile.badges.map((badge) => ({
          code: badge.code,
          name: badge.name,
          description: badge.description,
          earned_at: badge.earnedAt,
        })),
      });
    } catch (error) {
      handleError(error, res, next);
    }
  });

  return router;
}
