import { afterEach, describe, expect, it } from 'vitest';
import { clearAuthSession, getAuthToken, getStoredUser, setAuthSession } from '../src/services/auth';

const user = { id: 7, username: 'student_pro', email: 'student@example.com', total_points: 0, current_level: 1 };

describe('authentication session storage', () => {
  afterEach(() => {
    clearAuthSession();
  });

  it('stores and reads the session token and public user', () => {
    setAuthSession('signed-token', user);

    expect(getAuthToken()).toBe('signed-token');
    expect(getStoredUser()).toEqual(user);
  });

  it('clears both token and user when logging out', () => {
    setAuthSession('signed-token', user);

    clearAuthSession();

    expect(getAuthToken()).toBeNull();
    expect(getStoredUser()).toBeNull();
  });

  it('does not accept a stored user without its session token', () => {
    sessionStorage.setItem('proyecto-recompensa.user', JSON.stringify(user));

    expect(getStoredUser()).toBeNull();
    expect(sessionStorage.getItem('proyecto-recompensa.user')).toBeNull();
  });
});
