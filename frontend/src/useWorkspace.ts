import { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { apiClient, getAuthToken, setAuthSession } from './services/auth';
import { fetchTasks, updateTask, deleteTask, createTask, type Task, type TaskInput } from './services/task';
import { fetchProfile, completeTask, type UserProfile } from './services/gamification';
import { dayKey, runs, type Reward } from './calendar';
import { useAuth } from './context/AuthContext';

export type Step = { text: string; done: boolean };
export type Detail = { active: boolean; steps: Step[] };
export type Draft = { task?: Task; date?: string };
type Data = {
  created_at: string;
  avatar: string;
  details: Record<number, Detail>;
  trash: { id: number; title: string; deleted_at: string }[];
  events: { id: number; action: string; title: string; at: string }[];
  rewards: Reward[];
};
export const empty: Data = {
  created_at: '',
  avatar: '🌱',
  details: {},
  trash: [],
  events: [],
  rewards: [],
};
const defaults = { dark: false, notify: true, motion: true, first: 0, board: false, goal: 5 };
export function useStored<T>(key: string, fallback: T) {
  const [value, set] = useState<T>(() => {
    try {
      return JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback;
    } catch {
      return fallback;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* Storage disabled */
    }
  }, [key, value]);
  return [value, set] as const;
}
export type Workspace = ReturnType<typeof useWorkspace>;
export function useWorkspace() {
  const { user, logout } = useAuth();
  const [prefs, setPrefs] = useStored('prefs:' + user!.id, defaults);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [profile, setProfile] = useState<UserProfile>({ ...user!, badges: [] });
  const [data, setData] = useState(empty);
  const [draft, edit] = useState<Draft | null>(null);
  const [message, toast] = useState('');
  const [error, fail] = useState('');
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [now, tick] = useState(() => new Date());
  const generation = useRef(0);
  async function reload() {
    const n = ++generation.current;
    const [list, me, extra] = await Promise.all([
      fetchTasks(),
      fetchProfile(),
      apiClient.get<Data>('/api/workspace'),
    ]);
    if (n !== generation.current) return;
    setTasks(list);
    setProfile(me);
    setData(extra.data);
    setReady(true);
    const token = getAuthToken();
    if (token) setAuthSession(token, me);
  }
  function handle(e: unknown) {
    if (axios.isAxiosError(e) && e.response?.status === 401) {
      logout();
      return;
    }
    fail(
      (axios.isAxiosError(e) && e.response?.data?.error) ||
        'No se pudo cargar o actualizar el perfil y las tareas. Vuelve a intentarlo.',
    );
  }
  useEffect(() => {
    reload().catch(handle);
    const timer = setInterval(() => tick(new Date()), 30000);
    return () => {
      clearInterval(timer);
      generation.current++;
    };
  }, []);
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => toast(''), 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);
  async function run(action: () => Promise<string>) {
    if (busy) return;
    setBusy(true);
    fail('');
    toast('');
    try {
      const result = await action();
      edit(null);
      toast(result);
      await reload();
    } catch (e) {
      handle(e);
    } finally {
      setBusy(false);
    }
  }
  function detail(t: Task): Detail {
    return data.details[t.id] ?? { active: false, steps: [] };
  }
  const put = (id: number, value: Detail) => apiClient.put('/api/workspace/tasks/' + id, value);
  function save(input: TaskInput, value: Detail) {
    return run(async () => {
      let t = draft?.task;
      const editing = !!t;
      if (t)
        await updateTask(t.id, {
          ...input,
          description: input.description ?? null,
          due_date: input.due_date ?? null,
        });
      else t = await createTask(input);
      if (editing || value.active || value.steps.length) {
        try {
          await put(t.id, value);
        } catch (e) {
          edit({ task: t });
          throw e;
        }
      }
      return editing ? 'La tarea se actualizó.' : 'Tarea creada.';
    });
  }
  const toggle = (t: Task) =>
    run(async () => {
      if (t.completed) {
        await updateTask(t.id, { completed: false });
        return 'Tarea reabierta. Conservas tu recompensa.';
      }
      const result = await completeTask(t.id);
      if (!result.points_awarded) return 'Esta tarea ya tenía recompensa; no recibiste puntos nuevos.';
      const level =
        result.user.current_level > profile.current_level
          ? ' ¡Nivel ' + result.user.current_level + '!'
          : '';
      return 'Ganaste 50 puntos.' + level + result.new_badges.map((b) => ' 🏆 ' + b.name).join('');
    });
  const remove = (t: Task) => {
    if (confirm('¿Mover «' + t.title + '» a la papelera?'))
      void run(async () => {
        await deleteTask(t.id);
        return 'Tarea enviada a la papelera.';
      });
  };
  const modify = (t: Task, value: Detail) =>
    run(async () => {
      await put(t.id, value);
      return 'Avance guardado.';
    });
  const restore = (id: number) =>
    run(async () => {
      await apiClient.post('/api/workspace/restore/' + id);
      return 'Tarea restaurada.';
    });
  const today = dayKey(now);
  const pending = tasks.filter((t) => !t.completed);
  const reminders = pending.filter((t) => t.due_date && Date.parse(t.due_date) - now.getTime() <= 86400000);
  const streak = runs(data.rewards, today);
  const previous = useRef<Set<string> | null>(null);
  useEffect(() => {
    if (!ready) return;
    const keys = reminders.map(
      (t) => t.id + '-' + t.due_date + '-' + (Date.parse(t.due_date!) < now.getTime()),
    );
    const added = keys.findIndex((key) => !previous.current?.has(key));
    if (previous.current && added >= 0 && prefs.notify && !message && !busy) {
      toast(
        (Date.parse(reminders[added].due_date!) < now.getTime()
          ? 'Tarea atrasada · '
          : 'Vence en las próximas 24 h · ') + reminders[added].title,
      );
    }
    previous.current = new Set(keys);
  }, [ready, now, tasks, prefs.notify]);
  return {
    prefs,
    setPrefs,
    tasks,
    profile,
    data,
    draft,
    edit,
    message,
    toast,
    error,
    fail,
    ready,
    busy,
    now,
    run,
    save,
    toggle,
    remove,
    modify,
    restore,
    detail,
    today,
    pending,
    reminders,
    streak,
    logout,
    retry: () => {
      fail('');
      reload().catch(handle);
    },
  };
}
