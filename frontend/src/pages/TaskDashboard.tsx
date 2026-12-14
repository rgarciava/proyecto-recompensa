import { useState, useRef, useEffect } from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
  X,
  Plus,
  Check,
  RotateCcw,
  Search,
} from 'lucide-react';
import type { Workspace, Step } from '../useWorkspace';
import type { Task, TaskPriority } from '../services/task';
import { local, dayKey, shift, periodDays } from '../calendar';
export type Props = { w: Workspace };
const labels = { High: 'Alta', Medium: 'Media', Low: 'Baja' };
const options = Object.entries(labels).map(([key, text]) => (
  <option key={key} value={key}>
    {text}
  </option>
));
export const rank = (t: Task) => ({ High: 0, Medium: 1, Low: 2 })[t.priority];
export const byDate = (a: Task, b: Task) => (a.due_date ?? 'Z').localeCompare(b.due_date ?? 'Z');
export const late = (t: Task) => !t.completed && !!t.due_date && Date.parse(t.due_date) < Date.now();
const states = ['Pendiente', 'En progreso', 'Completada'];
export function Editor({ w }: Props) {
  const task = w.draft?.task;
  const modal = useRef<HTMLDialogElement>(null);
  const initial = task ? w.detail(task) : { active: false, steps: [] };
  const [steps, setSteps] = useState<Step[]>(initial.steps);
  const [active, setActive] = useState(initial.active);
  useEffect(() => {
    const el = modal.current!;
    if (el.showModal) el.showModal();
    else el.setAttribute('open', '');
    return () => el.close?.();
  }, []);
  const close = () => {
    if (!w.busy) {
      w.edit(null);
      w.fail('');
    }
  };
  return (
    <dialog
      ref={modal}
      aria-labelledby="edit-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          const field = (key: string) => String(form.get(key) ?? '').trim();
          const date = field('due');
          if (!field('title') || !field('category') || steps.some((s) => !s.text.trim())) {
            w.fail('Completa los campos obligatorios.');
            return;
          }
          void w.save(
            {
              title: field('title'),
              description: field('description') || undefined,
              category: field('category'),
              priority: field('priority') as TaskPriority,
              due_date: date
                ? task?.due_date && local(task.due_date) === date
                  ? task.due_date
                  : new Date(date + 'T23:59:59').toISOString()
                : undefined,
            },
            { active, steps },
          );
        }}
      >
        <div className="line">
          <h2 id="edit-title">{task ? 'Editar tarea' : 'Nueva tarea'}</h2>
          <button type="button" className="plain" aria-label="Cerrar" onClick={close}>
            <X />
          </button>
        </div>
        <label>
          Título
          <input name="title" autoFocus required maxLength={100} defaultValue={task?.title} />
        </label>
        <label>
          Descripción
          <textarea name="description" rows={2} maxLength={2000} defaultValue={task?.description ?? ''} />
        </label>
        <div className="split">
          <label>
            Categoría
            <input
              name="category"
              required
              maxLength={100}
              list="categories"
              defaultValue={task?.category}
            />
          </label>
          <datalist id="categories">
            {[...new Set(w.tasks.map((t) => t.category))].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </datalist>
          <label>
            Prioridad
            <select name="priority" defaultValue={task?.priority ?? 'Medium'}>
              {options}
            </select>
          </label>
        </div>
        <label>
          Fecha de vencimiento
          <input type="date" name="due" defaultValue={task ? local(task.due_date) : w.draft?.date} />
        </label>
        {!task?.completed && (
          <label className="row">
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
            En progreso
          </label>
        )}
        <div className="line">
          <strong>Subtareas ({steps.length})</strong>
          <button
            type="button"
            disabled={steps.length >= 50}
            className="soft"
            onClick={() => setSteps([...steps, { text: '', done: false }])}
          >
            <Plus /> Añadir paso
          </button>
        </div>
        {steps.map((step, i) => (
          <div key={i} className="row">
            <input
              type="checkbox"
              aria-label={'Hecha ' + (i + 1)}
              checked={step.done}
              onChange={() => setSteps(steps.map((s, k) => (i === k ? { ...s, done: !s.done } : s)))}
            />
            <input
              required
              maxLength={150}
              aria-label={'Paso ' + (i + 1)}
              value={step.text}
              onChange={(e) =>
                setSteps(steps.map((s, k) => (i === k ? { ...s, text: e.target.value } : s)))
              }
            />
            <button
              className="plain"
              type="button"
              aria-label="Quitar paso"
              onClick={() => setSteps(steps.filter((_, k) => i !== k))}
            >
              <X />
            </button>
          </div>
        ))}
        {w.error && <p role="alert">{w.error}</p>}
        <button disabled={w.busy}>{task ? 'Guardar cambios' : 'Crear tarea'}</button>
      </form>
    </dialog>
  );
}
export function Card({ t, w, compact = false }: Props & { t: Task; compact?: boolean }) {
  const meta = w.detail(t);
  return (
    <article className={'task ' + (t.completed ? 'done' : '')}>
      <div className="row">
        <button
          className="circle"
          disabled={w.busy}
          aria-label={(t.completed ? 'Reabrir ' : 'Completar ') + t.title}
          onClick={() => w.toggle(t)}
        >
          {t.completed ? <Check /> : null}
        </button>
        <div className="grow">
          <h3>
            <button
              className="titlebtn"
              aria-label={'Editar ' + t.title}
              onClick={() => w.edit({ task: t })}
            >
              {t.title}
            </button>
          </h3>
          {!compact && t.description && <p>{t.description}</p>}
          <div className="row meta">
            <span className={'tag ' + t.priority}>{labels[t.priority]}</span>
            {t.category}
            {t.due_date && (
              <span className={late(t) ? 'danger' : ''}>
                <CalendarDays />{' '}
                {new Date(t.due_date).toLocaleDateString('es-PE', { day: 'numeric', month: 'short' })}
              </span>
            )}
            {late(t) && <strong className="danger">Atrasada</strong>}
            {t.completed ? 'Completada' : meta.active ? 'En progreso' : ''}
          </div>
        </div>
      </div>
      {!compact && (
        <>
          {!!meta.steps.length && (
            <details>
              <summary>
                {meta.steps.filter((s) => s.done).length}/{meta.steps.length} subtareas
              </summary>
              {meta.steps.map((s, i) => (
                <label className="row" key={i}>
                  <input
                    type="checkbox"
                    checked={s.done}
                    disabled={w.busy || t.completed}
                    onChange={() =>
                      w.modify(t, {
                        ...meta,
                        steps: meta.steps.map((v, k) => (k === i ? { ...v, done: !v.done } : v)),
                      })
                    }
                  />
                  {s.text}
                </label>
              ))}
            </details>
          )}
          <div className="actions row">
            {!t.completed && (
              <button
                disabled={w.busy}
                className="soft"
                onClick={() => w.modify(t, { ...meta, active: !meta.active })}
              >
                {meta.active ? 'Volver a pendiente' : 'Empezar'}
              </button>
            )}
            <button className="plain" onClick={() => w.edit({ task: t })}>
              <Pencil />
              Editar
            </button>
            <button
              aria-label={'Eliminar ' + t.title}
              className="plain danger"
              disabled={w.busy}
              onClick={() => w.remove(t)}
            >
              <Trash2 />
            </button>
          </div>
        </>
      )}
    </article>
  );
}
export default function TaskDashboard({ w }: Props) {
  const [q, query] = useState(''),
    [cat, category] = useState(''),
    [priority, prioritize] = useState(''),
    [status, filter] = useState(''),
    [date, when] = useState(''),
    [sort, order] = useState('recent');
  const board = w.prefs.board;
  const state = (t: Task) => (t.completed ? 2 : w.detail(t).active ? 1 : 0);
  const list = w.tasks.filter(
    (t) =>
      t.title.toLowerCase().includes(q.toLowerCase()) &&
      (!cat || t.category === cat) &&
      (!priority || t.priority === priority) &&
      (!status || (status === 'Atrasada' ? late(t) : states[state(t)] === status)) &&
      (!date || local(t.due_date) === date),
  );
  if (sort === 'date') list.sort(byDate);
  if (sort === 'priority') list.sort((a, b) => rank(a) - rank(b) || byDate(a, b));
  return (
    <>
      <div className="line">
        <h1>Mis tareas</h1>
        <div className="tabs">
          {['Lista', 'Tablero'].map((s, i) => (
            <button
              key={s}
              aria-pressed={board === !!i}
              onClick={() => w.setPrefs({ ...w.prefs, board: !!i })}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
      <section className="box filters">
        <label className="row">
          <Search />
          <input
            aria-label="Buscar tarea"
            placeholder="Buscar por título"
            value={q}
            onChange={(e) => query(e.target.value)}
          />
        </label>
        <select aria-label="Filtrar por categoría" value={cat} onChange={(e) => category(e.target.value)}>
          <option value="">Categorías</option>
          {[...new Set(w.tasks.map((t) => t.category))].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select
          aria-label="Filtrar por prioridad"
          value={priority}
          onChange={(e) => prioritize(e.target.value)}
        >
          <option value="">Prioridades</option>
          {options}
        </select>
        <select aria-label="Estado" value={status} onChange={(e) => filter(e.target.value)}>
          <option value="">Estados</option>
          {[...states, 'Atrasada'].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <input
          type="date"
          aria-label="Filtrar por fecha"
          value={date}
          onChange={(e) => when(e.target.value)}
        />
        <select aria-label="Ordenar" value={sort} onChange={(e) => order(e.target.value)}>
          <option value="recent">Más recientes</option>
          <option value="date">Vencimiento</option>
          <option value="priority">Prioridad</option>
        </select>
        <button
          className="plain"
          onClick={() => {
            query('');
            category('');
            prioritize('');
            filter('');
            when('');
            order('recent');
          }}
        >
          Limpiar
        </button>
      </section>
      <div className={board ? 'board' : 'stack'}>
        {(board ? states : ['']).map((s, i) => (
          <div className="stack" key={s}>
            {board && <h2>{s}</h2>}
            {list
              .filter((t) => !board || state(t) === i)
              .map((t) => (
                <Card key={t.id} t={t} w={w} />
              ))}
          </div>
        ))}
      </div>
      {!list.length && (
        <p className="box empty">
          <Search />
          No hay tareas aquí. Crea una nueva o limpia los filtros.
        </p>
      )}
    </>
  );
}
export function Trash({ w }: Props) {
  return (
    <>
      <h1>Papelera</h1>
      <p>Recupera tus tareas sin perder las recompensas obtenidas.</p>
      {w.data.trash.map((t) => (
        <div className="line box" key={t.id}>
          <div>
            <h3>{t.title}</h3>
            {new Date(t.deleted_at).toLocaleDateString()}
          </div>
          <button disabled={w.busy} onClick={() => w.restore(t.id)}>
            <RotateCcw />
            Restaurar
          </button>
        </div>
      ))}
      {!w.data.trash.length && (
        <p className="box empty">
          <Trash2 />
          La papelera está vacía. Aquí podrás recuperar tareas eliminadas.
        </p>
      )}
    </>
  );
}
export function Calendar({ w }: Props) {
  const [cursor, go] = useState(w.now),
    [month, mode] = useState(true);
  const days = periodDays(cursor, month ? 'month' : 'week', w.prefs.first);
  const offset = (days[0].getDay() - w.prefs.first + 7) % 7;
  function move(n: number) {
    go(month ? new Date(cursor.getFullYear(), cursor.getMonth() + n, 1) : shift(cursor, 7 * n));
  }
  return (
    <>
      <h1>Calendario</h1>
      <section className="box stack">
        <div className="line">
          <div className="row">
            <button className="plain" aria-label="Anterior" onClick={() => move(-1)}>
              <ChevronLeft />
            </button>
            <h2>{cursor.toLocaleDateString('es-PE', { month: 'long', year: 'numeric' })}</h2>
            <button className="plain" aria-label="Siguiente" onClick={() => move(1)}>
              <ChevronRight />
            </button>
            <button className="soft" onClick={() => go(w.now)}>
              Hoy
            </button>
          </div>
          <div className="tabs">
            <button aria-pressed={month} onClick={() => mode(true)}>
              Mes
            </button>
            <button aria-pressed={!month} onClick={() => mode(false)}>
              Semana
            </button>
          </div>
        </div>
        <p>Selecciona un día para crear una tarea o su título para editarla.</p>
        <div className="calendar">
          {days.slice(0, 7).map((_, i) => (
            <strong key={i}>
              {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'][(i + w.prefs.first) % 7]}
            </strong>
          ))}
          {days.map((day, i) => {
            const key = dayKey(day);
            return (
              <div
                className={'day ' + (key === w.today ? 'today' : '')}
                style={{ gridColumn: i ? undefined : offset + 1 }}
                key={key}
              >
                <button
                  className="plain"
                  aria-label={'Crear el ' + key}
                  onClick={() => w.edit({ date: key })}
                >
                  <span>{day.toLocaleDateString('es-PE', { weekday: 'short' })}</span>
                  {day.getDate()}
                  <Plus />
                </button>
                {w.tasks
                  .filter((t) => local(t.due_date) === key)
                  .map((t) => (
                    <button key={t.id} className={'tag ' + t.priority} onClick={() => w.edit({ task: t })}>
                      {t.completed ? '✓ ' : late(t) ? 'Atrasada · ' : ''}
                      {t.title}
                    </button>
                  ))}
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
