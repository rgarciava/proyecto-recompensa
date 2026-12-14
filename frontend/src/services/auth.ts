import axios from 'axios';

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  total_points: number;
  current_level: number;
}

interface AuthResponse {
  token: string;
  user: AuthUser;
}

const tokenKey = 'proyecto-recompensa.token';
const userKey = 'proyecto-recompensa.user';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '',
  timeout: 10_000,
});

apiClient.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function getAuthToken(): string | null {
  return sessionStorage.getItem(tokenKey);
}

export function getStoredUser(): AuthUser | null {
  if (!getAuthToken()) {
    clearAuthSession();
    return null;
  }

  const storedUser = sessionStorage.getItem(userKey);
  if (!storedUser) return null;

  try {
    const user = JSON.parse(storedUser) as AuthUser;
    if (typeof user.id !== 'number' || typeof user.username !== 'string' || typeof user.email !== 'string') {
      clearAuthSession();
      return null;
    }
    return user;
  } catch {
    clearAuthSession();
    return null;
  }
}

export function setAuthSession(token: string, user: AuthUser): void {
  sessionStorage.setItem(tokenKey, token);
  sessionStorage.setItem(userKey, JSON.stringify(user));
}

export function clearAuthSession(): void {
  sessionStorage.removeItem(tokenKey);
  sessionStorage.removeItem(userKey);
}

export async function registerWithEmail(input: {
  username: string;
  email: string;
  password: string;
}): Promise<AuthUser> {
  const { data } = await apiClient.post<AuthResponse>('/api/auth/register', input);
  setAuthSession(data.token, data.user);
  return data.user;
}

export async function loginWithEmail(email: string, password: string): Promise<AuthUser> {
  const { data } = await apiClient.post<AuthResponse>('/api/auth/login', { email, password });
  setAuthSession(data.token, data.user);
  return data.user;
}
