import axios from 'axios';
import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import TaskList from '../components/TaskList';
import GamificationWidget from '../components/GamificationWidget';
import BadgeList from '../components/BadgeList';
import { completeTask as completeTaskWithReward, fetchProfile, type UserProfile } from '../services/gamification';
import {
  createTask,
  deleteTask,
  fetchTasks,
  updateTask,
  type Task,
  type TaskFilters,
  type TaskInput,
  type TaskPriority,
} from '../services/task';

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<{ error?: string }>(error)) {
    return error.response?.data?.error ?? 'No se pudo completar la operación. Inténtalo nuevamente.';
  }
  return error instanceof Error ? error.message : 'No se pudo completar la operación. Inténtalo nuevamente.';
}

function dateForInput(value: string | null): string {
  if (!value) return '';
  const date = new Date(value);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function TaskDashboard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [dueDate, setDueDate] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | ''>('');
  const [activeFilters, setActiveFilters] = useState<TaskFilters>({});
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  async function loadTasks(filters: TaskFilters) {
    setLoading(true);
    setError('');
    try {
      setTasks(await fetchTasks(filters));
    } catch (cause) {
      setError(getErrorMessage(cause));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadTasks({});
    void refreshProfile();
  }, []);

  async function refreshProfile() {
    try {
      setProfile(await fetchProfile());
    } catch (cause) {
      setError(getErrorMessage(cause));
    }
  }

  async function handleToggle(task: Task) {
    setError('');
    setMessage('');
    try {
      if (task.completed) {
        await updateTask(task.id, { completed: false });
        setMessage('La tarea volvió a pendientes. Conservas los puntos obtenidos.');
      } else {
        const result = await completeTaskWithReward(task.id);
        setMessage(result.points_awarded > 0
          ? `Ganaste ${result.points_awarded} puntos.`
          : 'Esta tarea ya tenía recompensa; no recibiste puntos nuevos.');
      }
      await Promise.all([loadTasks(activeFilters), refreshProfile()]);
    } catch (cause) {
      setError(getErrorMessage(cause));
    }
  }

  function resetForm() {
    setEditingTask(null);
    setTitle('');
    setDescription('');
    setCategory('');
    setPriority('Medium');
    setDueDate('');
  }

  function beginEdit(task: Task) {
    setEditingTask(task);
    setTitle(task.title);
    setDescription(task.description ?? '');
    setCategory(task.category);
    setPriority(task.priority);
    setDueDate(dateForInput(task.due_date));
    setMessage('');
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    setMessage('');
    const input: TaskInput = {
      title: title.trim(),
      description: description.trim() || undefined,
      category: category.trim(),
      priority,
      due_date: dueDate ? new Date(`${dueDate}T23:59:59`).toISOString() : undefined,
    };

    try {
      if (editingTask) {
        await updateTask(editingTask.id, {
          ...input,
          description: input.description ?? null,
          due_date: dueDate === dateForInput(editingTask.due_date) ? editingTask.due_date : input.due_date ?? null,
        });
        setMessage('La tarea se actualizó.');
      } else {
        await createTask(input);
        setMessage('La tarea se creó.');
      }
      resetForm();
      await loadTasks(activeFilters);
    } catch (cause) {
      setError(getErrorMessage(cause));
    } finally {
      setSubmitting(false);
    }
  }

  async function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const filters: TaskFilters = {
      ...(categoryFilter.trim() ? { category: categoryFilter.trim() } : {}),
      ...(priorityFilter ? { priority: priorityFilter } : {}),
    };
    setActiveFilters(filters);
    await loadTasks(filters);
  }

  async function handleDelete(task: Task) {
    if (!window.confirm(`¿Eliminar la tarea «${task.title}»?`)) return;
    setError('');
    setMessage('');
    try {
      await deleteTask(task.id);
      setMessage('La tarea se eliminó.');
      await loadTasks(activeFilters);
    } catch (cause) {
      setError(getErrorMessage(cause));
    }
  }

  return (
    <main className="dashboard task-dashboard">
      <header className="dashboard-header">
        <Link to="/" className="brand">Proyecto Recompensa</Link>
        <nav aria-label="Navegación principal">
          <Link to="/">Panel personal</Link>
          <Link to="/statistics">Estadísticas</Link>
          <Link to="/profile">Mi perfil</Link>
        </nav>
      </header>
      <h1>Mis tareas</h1>
      {profile && <><GamificationWidget totalPoints={profile.total_points} currentLevel={profile.current_level} /><BadgeList badges={profile.badges} /></>}

      <section className="task-form-card" aria-labelledby="task-form-title">
        <h2 id="task-form-title">{editingTask ? 'Editar tarea' : 'Crear una tarea'}</h2>
        <form className="task-form" onSubmit={handleSubmit}>
          <label htmlFor="task-title">Título</label>
          <input id="task-title" value={title} maxLength={100} required onChange={(event) => setTitle(event.target.value)} />
          <label htmlFor="task-description">Descripción</label>
          <textarea id="task-description" value={description} maxLength={2000} rows={3} onChange={(event) => setDescription(event.target.value)} />
          <label htmlFor="task-category">Categoría</label>
          <input id="task-category" value={category} maxLength={100} required onChange={(event) => setCategory(event.target.value)} />
          <label htmlFor="task-priority">Prioridad</label>
          <select id="task-priority" value={priority} onChange={(event) => setPriority(event.target.value as TaskPriority)}>
            <option value="Low">Baja</option>
            <option value="Medium">Media</option>
            <option value="High">Alta</option>
          </select>
          <label htmlFor="task-due-date">Fecha de vencimiento</label>
          <input id="task-due-date" type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
          <div className="form-actions">
            <button type="submit" disabled={submitting}>{submitting ? 'Guardando…' : editingTask ? 'Guardar cambios' : 'Crear tarea'}</button>
            {editingTask && <button type="button" className="button-secondary" onClick={resetForm}>Cancelar edición</button>}
          </div>
        </form>
      </section>

      <form className="task-filters" onSubmit={applyFilters} aria-label="Filtros de tareas">
        <label htmlFor="filter-category">Filtrar por categoría</label>
        <input id="filter-category" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} />
        <label htmlFor="filter-priority">Filtrar por prioridad</label>
        <select id="filter-priority" value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value as TaskPriority | '')}>
          <option value="">Todas</option>
          <option value="Low">Baja</option>
          <option value="Medium">Media</option>
          <option value="High">Alta</option>
        </select>
        <button type="submit">Aplicar filtros</button>
      </form>

      {error && <p role="alert" className="form-error">{error}</p>}
      {message && <p role="status">{message}</p>}
      {loading ? <p role="status">Cargando tareas…</p> : <TaskList tasks={tasks} onEdit={beginEdit} onDelete={handleDelete} onToggle={handleToggle} />}
    </main>
  );
}
