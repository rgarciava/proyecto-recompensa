import { BrowserRouter, NavLink, Navigate, Route, Routes, Link, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  ListChecks,
  CalendarDays,
  BarChart3,
  Trophy,
  Timer,
  History,
  Trash2,
  Settings as Cog,
  UserRound,
  LogOut,
  Menu,
  Bell,
  Plus,
  Layers,
  X,
} from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import TaskDashboard, { Trash, Calendar, Editor, late, type Props } from './pages/TaskDashboard';
import StatisticsPage, { Home } from './pages/StatisticsPage';
import { Achievements, Profile, Activity, Settings } from './pages/Personal';
import { useWorkspace, useStored } from './useWorkspace';
import '@fontsource-variable/inter';
import './studio.css';
const routes = [
  ['/', 'Inicio', LayoutDashboard, Home],
  ['/tasks', 'Mis tareas', ListChecks, TaskDashboard],
  ['/calendar', 'Calendario', CalendarDays, Calendar],
  ['/focus', 'Enfoque', Timer, Focus],
  ['/statistics', 'Estadísticas', BarChart3, StatisticsPage],
  ['/achievements', 'Logros', Trophy, Achievements],
  ['/activity', 'Actividad', History, Activity],
  ['/trash', 'Papelera', Trash2, Trash],
  ['/profile', 'Mi perfil', UserRound, Profile],
  ['/settings', 'Configuración', Cog, Settings],
] as const;
function Focus({ w }: Props) {
  const [id, choose] = useStored('focused:' + w.profile.id, '');
  const task = w.pending.find((t) => String(t.id) === id);
  return (
    <>
      <p>Trabaja durante 25 minutos y descansa 5. El reloj sigue activo mientras recorres la aplicación.</p>
      <section className="box">
        <h2>Elige una tarea</h2>
        <select
          aria-label="Tarea de enfoque"
          value={task ? id : ''}
          onChange={(e) => choose(e.target.value)}
        >
          <option value="">Sin tarea asociada</option>
          {w.pending.map((t) => (
            <option value={t.id} key={t.id}>
              {t.title}
            </option>
          ))}
        </select>
        {task &&
          [task].map((t) => (
            <button key={t.id} className="entry" onClick={() => w.toggle(t)} disabled={w.busy}>
              <ListChecks />
              Completar {t.title}
            </button>
          ))}
        {!w.pending.length && <p>No tienes tareas pendientes.</p>}
      </section>
    </>
  );
}
function Clock({ w }: Props) {
  const { pathname } = useLocation();
  const [timer, set] = useStored('focus:' + w.profile.id, {
    rest: false,
    left: 1500,
    end: 0,
    paused: false,
  });
  const [now, tick] = useState(Date.now);
  const left = timer.end ? Math.max(0, Math.ceil((timer.end - now) / 1000)) : timer.left;

  function reset(rest: boolean) {
    set({ rest, end: 0, paused: false, left: rest ? 300 : 1500 });
  }
  useEffect(() => {
    if (!timer.end) return;
    const interval = setInterval(() => tick(Date.now()), 500);
    return () => clearInterval(interval);
  }, [timer.end]);
  useEffect(() => {
    if (left === 0 && timer.end) {
      reset(!timer.rest);
      if (w.prefs.notify)
        w.toast(timer.rest ? 'Descanso terminado.' : '¡Sesión terminada! Tómate cinco minutos.');
    }
  }, [left, timer.end]);
  const text = [Math.floor(left / 60), left % 60].map((n) => String(n).padStart(2, '0')).join(':');
  if (pathname !== '/focus')
    return timer.end ? (
      <Link to="/focus" className="tag">
        <Timer />
        {text}
      </Link>
    ) : null;
  return (
    <section className="box stack clock">
      <div className="tabs">
        <button aria-pressed={!timer.rest} onClick={() => reset(false)}>
          Concentración
        </button>
        <button aria-pressed={timer.rest} onClick={() => reset(true)}>
          Descanso
        </button>
      </div>
      <b>{text}</b>
      <div className="row">
        <button
          onClick={() => {
            const stamp = Date.now();
            tick(stamp);
            set({ ...timer, left, paused: !!timer.end, end: timer.end ? 0 : stamp + left * 1000 });
          }}
        >
          {timer.end ? 'Pausar' : !timer.paused ? 'Iniciar' : 'Reanudar'}
        </button>
        <button className="soft" onClick={() => reset(timer.rest)}>
          Reiniciar
        </button>
      </div>
    </section>
  );
}
function Shell() {
  const w = useWorkspace();
  const [open, menu] = useState(false),
    [visible, alerts] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => {
    menu(false);
    alerts(false);
    w.edit(null);
  }, [pathname]);
  const { profile: p } = w;
  return (
    <div className={'studio ' + (w.prefs.dark ? 'night ' : '') + (w.prefs.motion ? 'motion' : '')}>
      <aside className={open ? 'opened' : ''}>
        <Link className="logo" to="/">
          <Layers />
          Recompensa
        </Link>
        <button className="plain mobile" aria-label="Cerrar menú" onClick={() => menu(false)}>
          <X />
        </button>
        <nav>
          {routes.map(([path, name, Icon]) => (
            <NavLink key={path} to={path} onClick={() => menu(false)}>
              <Icon />
              {name}
            </NavLink>
          ))}
        </nav>
        <button className="plain" onClick={w.logout}>
          <LogOut />
          Cerrar sesión
        </button>
      </aside>
      {open && <button className="scrim" aria-label="Cerrar navegación" onClick={() => menu(false)} />}
      <main>
        <header className="line">
          <button className="plain mobile" aria-label="Menú" onClick={() => menu(true)}>
            <Menu />
          </button>
          <small>
            {w.now.toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long' })}
          </small>
          <div className="row">
            <button disabled={!w.ready} onClick={() => w.edit({})}>
              <Plus />
              Nueva tarea
            </button>
            <button
              className="plain"
              aria-expanded={visible}
              aria-label="Notificaciones"
              onClick={() => alerts(!visible)}
            >
              <Bell />
              {(w.prefs.notify && w.reminders.length) || ''}
            </button>
            <Link className="avatar" aria-label="Perfil" to="/profile">
              {w.data.avatar}
            </Link>
          </div>
        </header>
        {visible && (
          <section className="box alerts">
            <h2>Recordatorios</h2>
            {!w.prefs.notify ? (
              <Link to="/settings">Activar avisos</Link>
            ) : w.reminders.length ? (
              w.reminders.map((t) => (
                <button
                  className="entry"
                  key={t.id}
                  onClick={() => {
                    alerts(false);
                    w.edit({ task: t });
                  }}
                >
                  {late(t) ? 'Atrasada' : 'Vence en 24 h o menos'} · {t.title}
                </button>
              ))
            ) : (
              <p>Todo al día.</p>
            )}
          </section>
        )}
        {w.error && !w.draft && (
          <div role="alert">
            {w.error} <button onClick={w.retry}>Reintentar</button>
          </div>
        )}
        {w.message && (
          <div className="toast" key={w.message} role="status">
            {w.message}
          </div>
        )}
        {!w.ready ? (
          !w.error && <p role="status">Cargando tu espacio…</p>
        ) : (
          <>
            {pathname === '/focus' && <h1>Enfoque</h1>}
            <Clock w={w} />
            <Routes>
              {routes.map(([path, , , Page]) => (
                <Route key={path} path={path} element={<Page w={w} />} />
              ))}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            {w.draft && <Editor w={w} />}
          </>
        )}
        <footer>
          {p.username} · Nivel {p.current_level} · {p.total_points} pts
        </footer>
      </main>
    </div>
  );
}
function Private() {
  const { user } = useAuth();
  return user ? <Shell key={user.id} /> : <Navigate to="/login" replace />;
}
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="*" element={<Private />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
