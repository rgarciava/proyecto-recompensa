import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '../src/services/auth';
import { createTask, deleteTask, fetchTasks, updateTask } from '../src/services/task';

const task = {
  id: 3,
  title: 'Study calculus',
  description: null,
  category: 'Study',
  priority: 'High' as const,
  due_date: null,
  completed: false,
  completed_at: null,
};

afterEach(() => vi.restoreAllMocks());

describe('task API service', () => {
  it('loads task lists with the selected filters', async () => {
    const get = vi.spyOn(apiClient, 'get').mockResolvedValueOnce({ data: [task] } as never);

    await expect(fetchTasks({ category: 'Study', priority: 'High', completed: false })).resolves.toEqual([task]);
    expect(get).toHaveBeenCalledWith('/api/tasks', {
      params: { category: 'Study', priority: 'High', completed: false },
    });
  });

  it('creates, updates, and deletes tasks through the API client', async () => {
    const post = vi.spyOn(apiClient, 'post').mockResolvedValueOnce({ data: task } as never);
    const put = vi.spyOn(apiClient, 'put').mockResolvedValueOnce({ data: { ...task, title: 'Updated' } } as never);
    const remove = vi.spyOn(apiClient, 'delete').mockResolvedValueOnce({ data: undefined } as never);
    const input = { title: task.title, category: task.category, priority: task.priority };

    await expect(createTask(input)).resolves.toEqual(task);
    await expect(updateTask(task.id, { title: 'Updated' })).resolves.toMatchObject({ title: 'Updated' });
    await expect(deleteTask(task.id)).resolves.toBeUndefined();
    expect(post).toHaveBeenCalledWith('/api/tasks', input);
    expect(put).toHaveBeenCalledWith('/api/tasks/3', { title: 'Updated' });
    expect(remove).toHaveBeenCalledWith('/api/tasks/3');
  });
});
