import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import type { ReactNode } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import TaskDashboard from './pages/TaskDashboard';
import StatisticsPage from './pages/StatisticsPage';

function ProtectedArea() {
  const { user, logout } = useAuth();
  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <Link to="/" className="brand">Proyecto Recompensa</Link>
        <nav aria-label="Navegación principal">
          <Link to="/tasks">Tareas</Link>
          <Link to="/statistics">Estadísticas</Link>
          <Link to="/profile">Mi perfil</Link>
          <button type="button" className="button-secondary" onClick={logout}>Cerrar sesión</button>
        </nav>
      </header>
      <section className="welcome-card" aria-labelledby="welcome-title">
        <h1 id="welcome-title">Hola, {user?.username}</h1>
        <p>Organiza tus tareas y reconoce cada avance.</p>
      </section>
    </main>
  );
}

function RequireAuth({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/" element={<RequireAuth><ProtectedArea /></RequireAuth>} />
          <Route path="/tasks" element={<RequireAuth><TaskDashboard /></RequireAuth>} />
          <Route path="/statistics" element={<RequireAuth><StatisticsPage /></RequireAuth>} />
          <Route path="/profile" element={<RequireAuth><ProtectedArea /></RequireAuth>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
