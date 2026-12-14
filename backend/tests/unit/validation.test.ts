import { describe, expect, it } from 'vitest';
import {
  completeTaskParamsSchema,
  completeTaskQuerySchema,
  createTaskSchema,
  idSchema,
  loginSchema,
  registerSchema,
  statisticsQuerySchema,
  taskFiltersSchema,
  updateTaskSchema,
} from '../../src/middleware/validation';

describe('API validation schemas', () => {
  it('accepts valid authentication payloads and rejects invalid credentials', () => {
    expect(registerSchema.safeParse({ username: 'student', email: 'student@example.com', password: 'a-secure-password' }).success).toBe(true);
    expect(registerSchema.safeParse({ username: 'ab', email: 'invalid', password: 'short' }).success).toBe(false);
    expect(loginSchema.safeParse({ email: 'student@example.com', password: 'secret' }).success).toBe(true);
    expect(loginSchema.safeParse({ email: 'invalid', password: '' }).success).toBe(false);
  });

  it('validates task create, update, filters, and identifiers', () => {
    expect(createTaskSchema.safeParse({ title: 'Study', category: 'School', priority: 'High' }).success).toBe(true);
    expect(createTaskSchema.safeParse({ title: '', category: '', priority: 'Urgent' }).success).toBe(false);
    expect(updateTaskSchema.safeParse({ completed: false }).success).toBe(true);
    expect(updateTaskSchema.safeParse({}).success).toBe(false);
    expect(taskFiltersSchema.safeParse({ completed: 'true', priority: 'Low' }).data).toEqual({ completed: true, priority: 'Low' });
    expect(taskFiltersSchema.safeParse({ completed: 'yes' }).success).toBe(false);
    expect(idSchema.safeParse('9').success).toBe(true);
    expect(idSchema.safeParse('-1').success).toBe(false);
  });

  it('validates completion and statistics parameters including IANA timezones', () => {
    expect(completeTaskParamsSchema.safeParse({ id: '2' }).success).toBe(true);
    expect(completeTaskQuerySchema.safeParse({ timezone: 'America/Lima' }).success).toBe(true);
    expect(completeTaskQuerySchema.safeParse({ timezone: 'Not/A_Zone' }).success).toBe(false);
    expect(statisticsQuerySchema.safeParse({ period: 'weekly', timezone: 'UTC' }).success).toBe(true);
    expect(statisticsQuerySchema.safeParse({ period: 'monthly', timezone: 'UTC' }).success).toBe(false);
  });
});
