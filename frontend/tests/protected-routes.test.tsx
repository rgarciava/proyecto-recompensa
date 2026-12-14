import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import App from '../src/App';
import { clearAuthSession, setAuthSession } from '../src/services/auth';

const user = { id: 7, username: 'student_pro', email: 'student@example.com', total_points: 0, current_level: 1 };

describe('protected pages', () => {
  afterEach(() => {
    clearAuthSession();
    window.history.pushState({}, '', '/');
  });

  it.each(['/tasks', '/profile'])('redirects unauthenticated visits to %s to login', (path) => {
    window.history.pushState({}, '', path);

    render(<App />);

    expect(screen.getByRole('heading', { name: 'Iniciar sesión' })).toBeTruthy();
  });

  it('shows the personal area for an authenticated user', () => {
    setAuthSession('valid-session-token', user);

    render(<App />);

    expect(screen.getByText('Hola, student_pro')).toBeTruthy();
  });
});
