import { render, screen, fireEvent } from '@testing-library/react';
import { it, expect, vi } from 'vitest';
import { apiClient, setAuthSession } from '../src/services/auth';
import App from '../src/App';
it('shows weekly, daily and monthly results separately and keeps historical rewards', async () => {
  const me = {
    id: 7,
    username: 'student',
    email: 'student@example.org',
    total_points: 50,
    current_level: 1,
  };
  setAuthSession('token', me);
  window.history.pushState({}, '', '/statistics');
  vi.spyOn(apiClient, 'get').mockImplementation(async (url) => ({
    data:
      url === '/api/tasks'
        ? []
        : url === '/api/user/profile'
          ? { ...me, badges: [] }
          : { avatar: '🌿', details: {}, rewards: [{ points: 50, earned_at: new Date().toISOString() }] },
  }));
  render(<App />);
  await screen.findByRole('heading', { name: 'Estadísticas' });
  for (const name of ['Semana', 'Día', 'Mes']) {
    fireEvent.click(screen.getByText(name));
    expect(screen.getByRole('img', { name: 'Evolución hasta 50 puntos' })).toBeTruthy();
    expect(screen.getByText('0 %')).toBeTruthy();
  }
});
