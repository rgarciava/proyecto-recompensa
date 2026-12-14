import { Router } from 'express';
import type { SqliteDatabase } from '../database/db';
import { authMiddleware } from '../middleware/auth';
import { createTaskSchema, idSchema, taskFiltersSchema, updateTaskSchema } from '../middleware/validation';
import { TaskServiceError, createTask, deleteTask, listTasks, updateTask } from '../services/task_service';
import type { TaskRecord } from '../models/task';

function toApiTask(task: TaskRecord) {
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

function handleTaskError(error: unknown, res: import('express').Response, next: import('express').NextFunction): void {
  if (error instanceof TaskServiceError && error.code === 'NOT_FOUND') {
    res.status(404).json({ error: 'Tarea no encontrada' });
    return;
  }
  if (error instanceof TaskServiceError && error.code === 'COMPLETION_REQUIRES_REWARD_ENDPOINT') {
    res.status(409).json({ error: 'Usa el endpoint de finalización para completar esta tarea' });
    return;
  }
  next(error);
}

export function createTaskRouter(db: SqliteDatabase): Router {
  const router = Router();
  router.use(authMiddleware);

  router.get('/', (req, res) => {
    const parsed = taskFiltersSchema.safeParse(req.query);
    if (!parsed.success) {
      res.status(400).json({ error: 'Los filtros enviados no son válidos' });
      return;
    }
    res.json(listTasks(db, req.userId!, parsed.data).map(toApiTask));
  });

  router.post('/', (req, res, next) => {
    const parsed = createTaskSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Los datos enviados no son válidos', details: parsed.error.flatten() });
      return;
    }
    try {
      const task = createTask(db, req.userId!, {
        title: parsed.data.title,
        description: parsed.data.description,
        category: parsed.data.category,
        priority: parsed.data.priority,
        dueDate: parsed.data.due_date,
      });
      res.status(201).json(toApiTask(task));
    } catch (error) {
      handleTaskError(error, res, next);
    }
  });

  router.put('/:id', (req, res, next) => {
    const id = idSchema.safeParse(req.params.id);
    const parsed = updateTaskSchema.safeParse(req.body);
    if (!id.success || !parsed.success) {
      res.status(400).json({ error: 'Los datos enviados no son válidos' });
      return;
    }
    try {
      const task = updateTask(db, req.userId!, id.data, {
        title: parsed.data.title,
        description: parsed.data.description,
        category: parsed.data.category,
        priority: parsed.data.priority,
        dueDate: parsed.data.due_date,
        completed: parsed.data.completed,
      });
      res.json(toApiTask(task));
    } catch (error) {
      handleTaskError(error, res, next);
    }
  });

  router.delete('/:id', (req, res, next) => {
    const id = idSchema.safeParse(req.params.id);
    if (!id.success) {
      res.status(400).json({ error: 'El identificador de tarea no es válido' });
      return;
    }
    try {
      deleteTask(db, req.userId!, id.data);
      res.status(204).end();
    } catch (error) {
      handleTaskError(error, res, next);
    }
  });

  return router;
}
