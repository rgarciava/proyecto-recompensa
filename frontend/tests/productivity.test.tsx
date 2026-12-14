import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from '../src/App';
import { setAuthSession } from '../src/services/auth';
import { periodDays, dayKey, series } from '../src/calendar';
import { apiClient } from '../src/services/auth';
const account = {
  id: 51,
  username: 'student',
  email: 'example@example.org',
  total_points: 0,
  current_level: 1,
  badges: [],
};
function visit(path: string) {
  setAuthSession('session', account);
  window.history.pushState({}, '', path);
  vi.spyOn(apiClient, 'get').mockImplementation(async (url) => ({
    data:
      url === '/api/tasks'
        ? []
        : url === '/api/user/profile'
          ? account
          : { details: {}, rewards: [], events: [], trash: [], avatar: '🌱', created_at: '2026-12-14' },
  }));
  render(<App />);
}
describe('Productividad 002', () => {
  it('uses local week starts and leap years', () => {
    const date = new Date(2024, 1, 29);
    expect(periodDays(date, 'month', 1)).toHaveLength(29);
    expect(dayKey(periodDays(date, 'week', 1)[0])).toBe('2024-02-26');
    expect(dayKey(periodDays(date, 'week', 0)[0])).toBe('2024-02-25');
    expect(series([date], [], [])[0].points).toBe(0);
  });
  it('opens a task on a calendar date', async () => {
    visit('/calendar');
    fireEvent.click(await screen.findByRole('button', { name: 'Crear el ' + dayKey(new Date()) }));
    expect((screen.getByLabelText('Fecha de vencimiento') as HTMLInputElement).value).toBe(
      dayKey(new Date()),
    );
  });
  it('starts and pauses the focus timer', async () => {
    visit('/focus');
    fireEvent.click(await screen.findByText('Iniciar'));
    fireEvent.click(screen.getByText('Pausar'));
    expect(screen.getByText('Reanudar')).toBeTruthy();
  });
  it('offers a board with three states', async () => {
    visit('/tasks');
    fireEvent.click(await screen.findByText('Tablero'));
    for (const name of ['Pendiente', 'En progreso', 'Completada'])
      expect(screen.getByRole('heading', { name })).toBeTruthy();
  });
});
