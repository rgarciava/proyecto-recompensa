import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from '../src/App';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient, setAuthSession } from '../src/services/auth';
import { createTask, deleteTask, fetchTasks, updateTask } from '../src/services/task';
import { completeTask, fetchProfile } from '../src/services/gamification';
import type { Task } from '../src/services/task';

const overdueTask: Task = {
  id: 3,
  title: 'Study calculus',
  description: 'Chapter four',
  category: 'Study',
  priority: 'High',
  due_date: '2020-01-01T23:59:59.000Z',
  completed: false,
  completed_at: null,
};

function renderDashboard() {
  setAuthSession('session', {
    id: 7,
    username: 'student_pro',
    email: 'student@example.com',
    total_points: 0,
    current_level: 1,
  });
  window.history.pushState({}, '', '/tasks');
  vi.spyOn(apiClient, 'get').mockResolvedValue({
    data: { details: {}, rewards: [], trash: [], events: [], avatar: '🌿' },
  });
  vi.spyOn(apiClient, 'put').mockResolvedValue({ data: {} });
  return render(<App />);
}

vi.mock('../src/services/task', () => ({
  createTask: vi.fn(),
  deleteTask: vi.fn(),
  fetchTasks: vi.fn(),
  updateTask: vi.fn(),
}));

vi.mock('../src/services/gamification', () => ({
  completeTask: vi.fn(),
  fetchProfile: vi.fn(),
}));

describe('task dashboard', () => {
  beforeEach(() => {
    vi.mocked(fetchTasks).mockResolvedValue([overdueTask]);
    vi.mocked(createTask).mockResolvedValue(overdueTask);
    vi.mocked(updateTask).mockResolvedValue({ ...overdueTask, title: 'Updated task' });
    vi.mocked(deleteTask).mockResolvedValue(undefined);
    vi.mocked(completeTask).mockResolvedValue({
      task: { id: overdueTask.id, completed: true, completed_at: '2026-12-14T10:00:00Z' },
      points_awarded: 50,
      reward: { id: 1, user_id: 7, task_id: overdueTask.id, points: 50, earned_at: '2026-12-14T10:00:00Z' },
      user: { total_points: 50, current_level: 1 },
      new_badges: [],
    });
    vi.mocked(fetchProfile).mockResolvedValue({
      id: 7,
      username: 'student_pro',
      email: 'student@example.com',
      total_points: 0,
      current_level: 1,
      badges: [],
    });
  });

  it('loads tasks and clearly identifies an overdue task', async () => {
    renderDashboard();

    expect(await screen.findByRole('heading', { name: 'Study calculus' })).toBeTruthy();
    expect(screen.getByText('Atrasada', { selector: 'strong' })).toBeTruthy();
  });

  it('creates a task with its classification and due date', async () => {
    renderDashboard();
    await screen.findByRole('heading', { name: 'Study calculus' });
    fireEvent.click(screen.getByText('Nueva tarea'));
    fireEvent.change(screen.getByLabelText('Título'), { target: { value: 'Read a chapter' } });
    fireEvent.change(screen.getByLabelText('Categoría'), { target: { value: 'Study' } });
    fireEvent.change(screen.getByLabelText('Prioridad'), { target: { value: 'Medium' } });
    fireEvent.change(screen.getByLabelText('Fecha de vencimiento'), { target: { value: '2030-01-15' } });
    fireEvent.click(screen.getByRole('button', { name: 'Crear tarea' }));

    await waitFor(() =>
      expect(createTask).toHaveBeenCalledWith({
        title: 'Read a chapter',
        description: undefined,
        category: 'Study',
        priority: 'Medium',
        due_date: new Date('2030-01-15T23:59:59').toISOString(),
      }),
    );
  });

  it('explicitly clears optional fields when an edit removes their values', async () => {
    renderDashboard();
    fireEvent.click(await screen.findByRole('button', { name: 'Editar Study calculus' }));
    fireEvent.change(screen.getByLabelText('Descripción'), { target: { value: '' } });
    fireEvent.change(screen.getByLabelText('Fecha de vencimiento'), { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    await screen.findByText('La tarea se actualizó.');
    expect(updateTask).toHaveBeenCalledWith(
      3,
      expect.objectContaining({ description: null, due_date: null }),
    );
  });

  it('reopens a task and reports zero new points on the next completion', async () => {
    const done = { ...overdueTask, completed: true, completed_at: '2026-12-14T12:00:00Z' };
    vi.mocked(fetchTasks)
      .mockResolvedValueOnce([done])
      .mockResolvedValueOnce([overdueTask])
      .mockResolvedValueOnce([done]);
    vi.mocked(completeTask).mockResolvedValueOnce({
      task: done,
      points_awarded: 0,
      reward: { id: 1, user_id: 7, task_id: done.id, points: 50, earned_at: done.completed_at },
      user: { total_points: 50, current_level: 1 },
      new_badges: [],
    });
    renderDashboard();
    fireEvent.click(await screen.findByRole('button', { name: 'Reabrir Study calculus' }));
    expect(updateTask).toHaveBeenCalledWith(3, { completed: false });
    fireEvent.click(await screen.findByRole('button', { name: 'Completar Study calculus' }));
    expect(await screen.findByText(/no recibiste puntos nuevos/)).toBeTruthy();
    expect(await screen.findByRole('button', { name: 'Reabrir Study calculus' })).toBeTruthy();
  });

  it('filters tasks by category and priority', async () => {
    renderDashboard();
    await screen.findByRole('heading', { name: 'Study calculus' });
    fireEvent.change(screen.getByLabelText('Filtrar por categoría'), { target: { value: 'Study' } });
    fireEvent.change(screen.getByLabelText('Filtrar por prioridad'), { target: { value: 'High' } });
    expect(screen.getByText('Study calculus')).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Filtrar por prioridad'), { target: { value: 'Low' } });
    expect(screen.queryByText('Study calculus')).toBeNull();
  });

  it('edits and deletes a task using accessible controls', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    renderDashboard();
    await screen.findByRole('heading', { name: 'Study calculus' });

    fireEvent.click(screen.getByRole('button', { name: 'Editar Study calculus' }));
    fireEvent.change(screen.getByLabelText('Título'), { target: { value: 'Revised calculus work' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    await waitFor(() =>
      expect(updateTask).toHaveBeenCalledWith(
        3,
        expect.objectContaining({ title: 'Revised calculus work' }),
      ),
    );

    await screen.findByText('La tarea se actualizó.');
    fireEvent.click(screen.getByRole('button', { name: 'Eliminar Study calculus' }));
    await waitFor(() => expect(deleteTask).toHaveBeenCalledWith(3));
  });

  it('completes a task through the reward action and refreshes progress', async () => {
    vi.mocked(fetchProfile)
      .mockResolvedValueOnce({
        id: 7,
        username: 'student_pro',
        email: 'student@example.com',
        total_points: 0,
        current_level: 1,
        badges: [],
      })
      .mockResolvedValueOnce({
        id: 7,
        username: 'student_pro',
        email: 'student@example.com',
        total_points: 50,
        current_level: 1,
        badges: [],
      });
    vi.mocked(fetchTasks)
      .mockResolvedValueOnce([overdueTask])
      .mockResolvedValueOnce([{ ...overdueTask, completed: true, completed_at: '2026-12-14T10:00:00Z' }]);
    renderDashboard();
    await screen.findByRole('heading', { name: 'Study calculus' });

    fireEvent.click(screen.getByRole('button', { name: 'Completar Study calculus' }));

    await waitFor(() => expect(completeTask).toHaveBeenCalledWith(3));
    expect(await screen.findByText('Ganaste 50 puntos.')).toBeTruthy();
    expect(await screen.findByText(/50 pts/)).toBeTruthy();
  });
});
