import { render, screen } from '@testing-library/react';
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import * as progress from '../src/services/gamification';
import App from '../src/App';
import { apiClient, clearAuthSession, setAuthSession } from '../src/services/auth';

const user = {
  id: 7,
  username: 'student_pro',
  email: 'student@example.com',
  total_points: 0,
  current_level: 1,
};

describe('protected pages', () => {
  beforeEach(() => {
    vi.spyOn(apiClient, 'get').mockImplementation(async (url) => ({
      data:
        url === '/api/tasks'
          ? []
          : url === '/api/user/profile'
            ? { ...user, badges: [] }
            : { avatar: '🌱', events: [], rewards: [], trash: [], details: {}, created_at: '2026-12-14' },
    }));
  });
  afterEach(() => {
    clearAuthSession();
    window.history.pushState({}, '', '/');
  });

  it.each(['/tasks', '/profile'])('redirects unauthenticated visits to %s to login', (path) => {
    window.history.pushState({}, '', path);

    render(<App />);

    expect(screen.getByRole('heading', { name: 'Iniciar sesión' })).toBeTruthy();
  });

  it('shows the latest progress and badges on the profile route', async () => {
    setAuthSession('valid-session-token', user);
    window.history.pushState({}, '', '/profile');
    vi.spyOn(progress, 'fetchProfile').mockResolvedValue({
      ...user,
      total_points: 500,
      current_level: 2,
      badges: [
        {
          code: 'FIRST_TASK',
          name: 'Primer paso',
          description: 'Una tarea',
          earned_at: '2026-12-14T12:00:00Z',
        },
      ],
    });
    render(<App />);
    expect(await screen.findByText('500 puntos')).toBeTruthy();
    expect(screen.getByText('Nivel 2')).toBeTruthy();
    expect(screen.getByText('Primer paso')).toBeTruthy();
  });

  it('shows an accessible error if loading profile details fails', async () => {
    setAuthSession('valid-session-token', user);
    window.history.pushState({}, '', '/profile');
    vi.spyOn(progress, 'fetchProfile').mockRejectedValue(new Error('network'));
    render(<App />);
    expect((await screen.findByRole('alert')).textContent).toMatch(/perfil/);
  });

  it('shows the personal area for an authenticated user', async () => {
    setAuthSession('valid-session-token', user);

    render(<App />);

    expect(await screen.findByText('Hola, student_pro')).toBeTruthy();
  });
});
