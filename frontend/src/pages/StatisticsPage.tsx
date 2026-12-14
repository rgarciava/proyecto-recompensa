import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Target, Clock3, CheckCircle2, Zap, Flame, ArrowUpRight } from 'lucide-react';
import { periodDays, series, shift, local, type Period } from '../calendar';
import { Card, rank, byDate, late, type Props } from './TaskDashboard';
const date = (d: Date) => d.toLocaleDateString('es-PE', { day: 'numeric', month: 'short' });
export function Metrics({ items }: { items: [string, string | number, typeof Target][] }) {
  return (
    <div className="metrics">
      {items.map(([name, value, Icon]) => (
        <section className="box metric" key={name}>
          <Icon />
          <div>
            <small>{name}</small>
            <b>{value}</b>
          </div>
        </section>
      ))}
    </div>
  );
}
function Bars({ rows }: { rows: ReturnType<typeof series> }) {
  const max = Math.max(1, ...rows.map((d) => d.count));
  return (
    <div className="scroll">
      <div className="bars" style={{ minWidth: rows.length * 31 }}>
        {rows.map((d) => (
          <div key={d.key} title={date(d.date)}>
            <b>{d.count}</b>
            <i style={{ height: 4 + (106 * d.count) / max }} />
            <small>
              {rows.length <= 7
                ? d.date.toLocaleDateString('es-PE', { weekday: 'short' })
                : d.date.getDate()}
            </small>
          </div>
        ))}
      </div>
    </div>
  );
}
export function Home({ w }: Props) {
  const { profile: p, pending, streak, prefs } = w;
  const points = p.total_points % 500;
  const urgent = [...pending].sort((a, b) => rank(a) - rank(b) || byDate(a, b));
  const upcoming = pending.filter((t) => t.due_date && !late(t)).sort(byDate);
  const badge = p.badges.slice(-1)[0];
  const goal = streak.today >= prefs.goal;
  const phrases = goal
    ? [
        'Meta cumplida. Disfruta el avance de hoy.',
        'Hoy alcanzaste tu objetivo. Reserva un momento para descansar.',
      ]
    : [
        'Empieza con una tarea pequeña.',
        'Un paso más te acerca a tu meta.',
        'Elige una prioridad y dale unos minutos.',
      ];
  return (
    <>
      <div className="line">
        <div>
          <h1>Hola, {p.username}</h1>
          <p>{phrases[(w.now.getDate() + streak.today) % phrases.length]}</p>
        </div>
        <span className="tag warm">
          <Flame />
          {streak.current} {streak.current === 1 ? 'día' : 'días'} de racha
        </span>
      </div>
      <Metrics
        items={[
          ['Completadas', w.tasks.length - pending.length, CheckCircle2],
          ['Pendientes', pending.length, Clock3],
          ['Atrasadas', pending.filter(late).length, Target],
          ['Puntos totales', p.total_points, Zap],
        ]}
      />
      <div className="columns">
        <div className="stack">
          <section className="hero">
            <div className="line">
              <b>Nivel {p.current_level}</b>
              <span>{points / 5} %</span>
            </div>
            <progress aria-label="Progreso de nivel" max={500} value={points} />
            <div className="line">
              <span>
                Faltan {500 - points} puntos para el nivel {p.current_level + 1}
              </span>
              <Link to="/achievements">Ver logros ↗</Link>
            </div>
          </section>
          <section className="box">
            <div className="line">
              <h2>Prioridades</h2>
              <Link to="/tasks">
                Ver todas <ArrowUpRight />
              </Link>
            </div>
            {urgent.slice(0, 3).map((t) => (
              <Card compact t={t} key={t.id} w={w} />
            ))}
            {!urgent.length && <button onClick={() => w.edit({})}>Crea tu próxima tarea</button>}
          </section>
          <section className="box">
            <h2>Próximos vencimientos</h2>
            {upcoming.slice(0, 3).map((t) => (
              <button key={t.id} className="entry" onClick={() => w.edit({ task: t })}>
                <strong>{date(new Date(t.due_date!))}</strong>
                {t.title}
              </button>
            ))}
            {!upcoming.length && <p>Sin vencimientos próximos.</p>}
          </section>
        </div>
        <div className="stack">
          <section className="box">
            <div className="line">
              <h2>Meta de hoy</h2>
              <Link to="/settings">Ajustar</Link>
            </div>
            <div className="goal">
              <div
                className="ring"
                style={{
                  background:
                    'conic-gradient(var(--accent) ' +
                    Math.min(100, (100 * streak.today) / prefs.goal) +
                    '%, var(--soft) 0)',
                }}
              >
                <b>
                  {streak.today} / {prefs.goal}
                </b>
              </div>
              <p>{goal ? '¡Objetivo alcanzado!' : 'Tareas premiadas hoy'}</p>
            </div>
          </section>
          <section className="box">
            <h2>Actividad semanal</h2>
            <Bars rows={series(periodDays(w.now, 'week', prefs.first), w.tasks, w.data.rewards)} />
            <Link to="/statistics">Explorar estadísticas →</Link>
          </section>
          <section className="box">
            <h2>Último logro</h2>
            <p>{badge ? '🏅 ' + badge.name : 'Completa tu primera tarea para ganar una insignia.'}</p>
            <Link to="/focus">Iniciar sesión de enfoque →</Link>
          </section>
        </div>
      </div>
    </>
  );
}
export default function StatisticsPage({ w }: Props) {
  const [period, set] = useState<Period>('week');
  const days = periodDays(w.now, period, w.prefs.first);
  const rows = series(days, w.tasks, w.data.rewards);
  const inRange = (d: string | null) => local(d) >= rows[0].key && local(d) <= rows[rows.length - 1].key;
  const done = w.tasks.filter((t) => t.completed && inRange(t.completed_at));
  const total = done.length + w.pending.length;
  const best = rows.reduce((a, b) => (a.count >= b.count ? a : b));
  const week = periodDays(w.now, 'week', w.prefs.first);
  const weekCount = (n: number) =>
    series(
      week.map((d) => shift(d, n)),
      w.tasks,
      [],
    ).reduce((s, d) => s + d.count, 0);
  const counts = new Map<string, number>();
  done.forEach((t) => counts.set(t.category, (counts.get(t.category) ?? 0) + 1));
  let angle = 0;
  const categories = [...counts].map(([name, count], i) => {
    const start = angle;
    angle += (360 * count) / done.length;
    return { name, count, color: 'hsl(' + ((248 + i * 137) % 360) + ' 70% 58%)', start, end: angle };
  });
  let sum = 0;
  const curve = rows.map((r) => (sum += r.points));
  return (
    <>
      <div className="line">
        <h1>Estadísticas</h1>
        <div className="tabs">
          {(['day', 'week', 'month'] as const).map((key, i) => (
            <button key={key} aria-pressed={period === key} onClick={() => set(key)}>
              {['Día', 'Semana', 'Mes'][i]}
            </button>
          ))}
        </div>
      </div>
      <p>
        {date(days[0])} – {date(days[days.length - 1])} · Semana actual: {weekCount(0)} completadas · Semana
        anterior: {weekCount(-7)}
      </p>
      <Metrics
        items={[
          ['Completadas', done.length, CheckCircle2],
          ['Pendientes', w.pending.length, Clock3],
          ['Puntos', sum, Zap],
          ['Cumplimiento', (total ? Math.round((1000 * done.length) / total) / 10 : 0) + ' %', Target],
        ]}
      />
      <section className="box">
        <h2>Tareas completadas por día</h2>
        <Bars rows={rows} />
        <p>
          {best.count
            ? 'Día más productivo: ' + date(best.date) + ' con ' + best.count + ' tareas.'
            : 'Sin finalizaciones en este período.'}
        </p>
      </section>
      <div className="split">
        <section className="box">
          <h2>Por categoría</h2>
          {categories.length ? (
            <div className="goal">
              <div
                className="ring"
                style={{
                  background:
                    'conic-gradient(' +
                    categories.map((c) => c.color + ' ' + c.start + 'deg ' + c.end + 'deg').join(',') +
                    ')',
                }}
              >
                <b>{done.length}</b>
              </div>
              <div>
                {categories.map((c) => (
                  <p key={c.name}>
                    <span style={{ color: c.color }}>●</span> {c.name} · {c.count}
                  </p>
                ))}
              </div>
            </div>
          ) : (
            <p>Completa tareas para ver su distribución.</p>
          )}
        </section>
        <section className="box">
          <h2>Puntos acumulados</h2>
          <svg role="img" aria-label={'Evolución hasta ' + sum + ' puntos'} viewBox="0 0 300 105">
            <polyline
              points={
                '0,100 ' +
                curve
                  .map((n, i) => [((i + 1) * 298) / rows.length, 100 - (94 * n) / (sum || 1)].join(','))
                  .join(' ')
              }
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
            />
          </svg>
          <div className="line">
            <small>{date(days[0])}</small>
            <b>{sum} puntos</b>
          </div>
        </section>
      </div>
      <details className="box">
        <summary>Detalle diario y método de cálculo</summary>
        <p>
          La tasa compara las completadas del período con esas tareas más las pendientes actuales. Los
          puntos históricos permanecen al reabrir o eliminar.
        </p>
        {rows.map((r) => (
          <p key={r.key}>
            {date(r.date)} · {r.count} completadas · {r.points} puntos
          </p>
        ))}
      </details>
    </>
  );
}
