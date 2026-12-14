import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import LoginPage from '../src/pages/LoginPage';
import RegisterPage from '../src/pages/RegisterPage';
import { useAuth } from '../src/context/AuthContext';

const login = vi.fn();
const register = vi.fn();

vi.mock('../src/context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

function LocationProbe() {
  const location = useLocation();
  return <output aria-label="Ruta actual">{location.pathname}</output>;
}

function renderPage(page: ReactNode) {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      {page}
      <LocationProbe />
    </MemoryRouter>,
  );
}

describe('authentication pages', () => {
  beforeEach(() => {
    vi.mocked(useAuth).mockReturnValue({
      user: null,
      isAuthenticated: false,
      login,
      register,
      logout: vi.fn(),
    });
  });

  it('submits valid login credentials and navigates to the task dashboard', async () => {
    login.mockResolvedValueOnce(undefined);
    renderPage(<LoginPage />);

    fireEvent.change(screen.getByLabelText('Correo electrónico'), { target: { value: 'student@example.com' } });
    fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'securePassword123' } });
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));

    await waitFor(() => expect(login).toHaveBeenCalledWith('student@example.com', 'securePassword123'));
    await waitFor(() => expect(screen.getByLabelText('Ruta actual').textContent).toBe('/'));
  });

  it('shows an accessible message when login fails', async () => {
    login.mockRejectedValueOnce({
      isAxiosError: true,
      response: { data: { error: 'Correo electrónico o contraseña incorrectos' } },
    });
    renderPage(<LoginPage />);

    fireEvent.change(screen.getByLabelText('Correo electrónico'), { target: { value: 'student@example.com' } });
    fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'incorrect-password' } });
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));

    expect((await screen.findByRole('alert')).textContent).toContain('Correo electrónico o contraseña incorrectos');
  });

  it('submits registration data and navigates to the task dashboard', async () => {
    register.mockResolvedValueOnce(undefined);
    renderPage(<RegisterPage />);

    fireEvent.change(screen.getByLabelText('Nombre de usuario'), { target: { value: 'student_pro' } });
    fireEvent.change(screen.getByLabelText('Correo electrónico'), { target: { value: 'student@example.com' } });
    fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'securePassword123' } });
    fireEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    await waitFor(() => expect(register).toHaveBeenCalledWith({
      username: 'student_pro',
      email: 'student@example.com',
      password: 'securePassword123',
    }));
    await waitFor(() => expect(screen.getByLabelText('Ruta actual').textContent).toBe('/'));
  });
});
