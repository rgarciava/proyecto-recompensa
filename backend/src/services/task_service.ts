import type { SqliteDatabase } from '../database/db';
import { insertTask, mapTaskRow, type TaskPriority, type TaskRecord } from '../models/task';

export class TaskServiceError extends Error {
  constructor(
    public readonly code: 'NOT_FOUND' | 'COMPLETION_REQUIRES_REWARD_ENDPOINT',
    message: string,
  ) {
    super(message);
    this.name = 'TaskServiceError';
  }
}

export interface TaskFilters {
  category?: string;
  priority?: TaskPriority;
  completed?: boolean;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  category: string;
  priority: TaskPriority;
  dueDate?: string;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string | null;
  category?: string;
  priority?: TaskPriority;
  dueDate?: string | null;
  completed?: boolean;
}

function getOwnedTask(db: SqliteDatabase, userId: number, taskId: number): TaskRecord {
  const row = db.prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ? AND deleted_at IS NULL').get(taskId, userId);
  if (!row) throw new TaskServiceError('NOT_FOUND', 'Task not found');
  return mapTaskRow(row as Parameters<typeof mapTaskRow>[0]);
}

export function createTask(db: SqliteDatabase, userId: number, input: CreateTaskInput): TaskRecord {
  return insertTask(db, {
    userId,
    title: input.title.trim(),
    description: input.description?.trim() || null,
    category: input.category.trim(),
    priority: input.priority,
    dueDate: input.dueDate ?? null,
  });
}

export function listTasks(db: SqliteDatabase, userId: number, filters: TaskFilters = {}): TaskRecord[] {
  const conditions = ['user_id = @userId', 'deleted_at IS NULL'];
  const params: Record<string, string | number> = { userId };

  if (filters.category !== undefined) {
    conditions.push('category = @category');
    params.category = filters.category;
  }
  if (filters.priority !== undefined) {
    conditions.push('priority = @priority');
    params.priority = filters.priority;
  }
  if (filters.completed !== undefined) {
    conditions.push('completed = @completed');
    params.completed = filters.completed ? 1 : 0;
  }

  const rows = db
    .prepare(`SELECT * FROM tasks WHERE ${conditions.join(' AND ')} ORDER BY created_at DESC, id DESC`)
    .all(params);
  return rows.map((row) => mapTaskRow(row as Parameters<typeof mapTaskRow>[0]));
}

export function updateTask(
  db: SqliteDatabase,
  userId: number,
  taskId: number,
  input: UpdateTaskInput,
): TaskRecord {
  getOwnedTask(db, userId, taskId);
  if (input.completed === true) {
    throw new TaskServiceError('COMPLETION_REQUIRES_REWARD_ENDPOINT', 'Use the completion endpoint to finish a task');
  }

  const assignments: string[] = [];
  const params: Record<string, string | number | null> = { id: taskId, userId };
  const fields: Array<['title' | 'description' | 'category' | 'priority' | 'dueDate', string]> = [
    ['title', 'title'],
    ['description', 'description'],
    ['category', 'category'],
    ['priority', 'priority'],
    ['dueDate', 'due_date'],
  ];

  for (const [key, column] of fields) {
    const value = input[key];
    if (value !== undefined) {
      const paramName = String(key);
      assignments.push(`${column} = @${paramName}`);
      params[paramName] = typeof value === 'string' && ['title', 'category'].includes(paramName) ? value.trim() : value;
    }
  }

  if (input.completed === false) {
    assignments.push('completed = 0', 'completed_at = NULL');
  }
  if (assignments.length > 0) {
    db.prepare(`UPDATE tasks SET ${assignments.join(', ')} WHERE id = @id AND user_id = @userId`).run(params);
  }

  return getOwnedTask(db, userId, taskId);
}

export function deleteTask(db: SqliteDatabase, userId: number, taskId: number): void {
  const result = db
    .prepare('UPDATE tasks SET deleted_at = ? WHERE id = ? AND user_id = ? AND deleted_at IS NULL')
    .run(new Date().toISOString(), taskId, userId);
  if (result.changes === 0) throw new TaskServiceError('NOT_FOUND', 'Task not found');
}
