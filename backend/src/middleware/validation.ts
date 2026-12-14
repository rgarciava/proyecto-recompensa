import { z } from 'zod';

export const registerSchema = z.object({
  username: z.string().trim().min(3, 'El nombre de usuario debe tener al menos 3 caracteres').max(50),
  email: z.string().trim().email('El correo electrónico no es válido').max(254),
  password: z.string().min(12, 'La contraseña debe tener al menos 12 caracteres'),
});

export const loginSchema = z.object({
  email: z.string().trim().email('El correo electrónico no es válido').max(254),
  password: z.string().min(1, 'La contraseña es obligatoria'),
});

export const prioritySchema = z.enum(['Low', 'Medium', 'High'], {
  errorMap: () => ({ message: 'La prioridad debe ser Low, Medium o High' }),
});

export const createTaskSchema = z.object({
  title: z.string().trim().min(1, 'El título es obligatorio').max(100, 'El título no puede superar 100 caracteres'),
  description: z.string().max(2000).optional(),
  category: z.string().trim().min(1, 'La categoría es obligatoria').max(100),
  priority: prioritySchema,
  due_date: z.string().datetime({ offset: true }).optional(),
});

export const updateTaskSchema = z.object({
  title: z.string().trim().min(1).max(100).optional(),
  description: z.string().max(2000).nullable().optional(),
  category: z.string().trim().min(1).max(100).optional(),
  priority: prioritySchema.optional(),
  due_date: z.string().datetime({ offset: true }).nullable().optional(),
  completed: z.boolean().optional(),
}).refine((value) => Object.keys(value).length > 0, 'Debe enviarse al menos un campo');

export const taskFiltersSchema = z.object({
  category: z.string().optional(),
  priority: prioritySchema.optional(),
  completed: z.enum(['true', 'false']).optional().transform((value) => value === undefined ? undefined : value === 'true'),
});

export const idSchema = z.coerce.number().int().positive();
export const timezoneSchema = z.string().min(1).refine((timezone) => {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: timezone });
    return true;
  } catch {
    return false;
  }
}, 'La zona horaria no es válida');
export const completeTaskQuerySchema = z.object({ timezone: timezoneSchema });
export const completeTaskParamsSchema = z.object({ id: idSchema });
export const statisticsQuerySchema = z.object({ period: z.enum(['daily', 'weekly']), timezone: timezoneSchema });
