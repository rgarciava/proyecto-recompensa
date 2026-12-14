import { createContext, useContext, useState, type ReactNode } from 'react';
import {
  clearAuthSession,
  getStoredUser,
  loginWithEmail,
  registerWithEmail,
  type AuthUser,
} from '../services/auth';

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (input: { username: string; email: string; password: string }) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => getStoredUser());

  async function login(email: string, password: string) {
    setUser(await loginWithEmail(email, password));
  }

  async function register(input: { username: string; email: string; password: string }) {
    setUser(await registerWithEmail(input));
  }

  function logout() {
    clearAuthSession();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: user !== null, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe utilizarse dentro de AuthProvider');
  }
  return context;
}
