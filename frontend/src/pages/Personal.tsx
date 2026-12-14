import { useState } from 'react';
import { Lock, Medal, Flame, Star, BookOpen, Rocket, Crown, Trophy, Check } from 'lucide-react';
import { apiClient } from '../services/auth';
import GamificationWidget from '../components/GamificationWidget';
import type { Props } from './TaskDashboard';
export function Achievements({ w }: Props) {
  const {
    profile: p,
    data: { rewards },
    streak,
  } = w;
  const milestones: [string, string, number, number, typeof Trophy][] = [
    ['FIRST_TASK', 'Primer paso', rewards.length, 1, Star],
    ['FIVE_TASKS_DAY', 'Día productivo', streak.max, 5, Medal],
    ['STREAK', 'En racha', streak.best, 3, Flame],
    [
      'STUDY',
      'Estudiante dedicado',
      rewards.filter((r) => /^(estudio|study)$/i.test(r.category.trim())).length,
      10,
      BookOpen,
    ],
    ['UNSTOPPABLE', 'Imparable', rewards.length, 25, Rocket],
    ['LEVEL_FIVE', 'Alto rendimiento', p.current_level, 5, Trophy],
    ['MASTER', 'Maestro de la productividad', p.current_level, 10, Crown],
    ['CENTURY', 'Centenario', rewards.length, 100, Medal],
  ];
  return (
    <>
      <h1>Logros</h1>
      <GamificationWidget currentLevel={p.current_level} totalPoints={p.total_points} />
      <p>
        Racha actual: {streak.current} días · Mejor racha: {streak.best} días · {p.badges.length} de 8
        insignias
      </p>
      <div className="board">
        {milestones.map(([code, name, value, max, Icon], i) => {
          const badge = p.badges.find((b) => b.code === code);
          const n = badge ? max : Math.min(max, value);
          return (
            <section className={'box medal ' + (badge ? 'earned' : '')} key={code}>
              <div className="line">
                <Icon />
                {badge ? <Check /> : <Lock />}
              </div>
              <h3>{name}</h3>
              <p>
                {max}{' '}
                {
                  [
                    'tarea',
                    'tareas en un día',
                    'días seguidos',
                    'tareas de Estudio',
                    'tareas',
                    'niveles',
                    'niveles',
                    'tareas',
                  ][i]
                }
              </p>
              <progress aria-label={name} value={n} max={max} />
              <small>
                {badge ? 'Obtenida el ' + new Date(badge.earned_at).toLocaleDateString() : n + ' de ' + max}
              </small>
            </section>
          );
        })}
      </div>
      <section className="box">
        <h2>Historial de puntos</h2>
        {rewards.map((r) => (
          <div className="entry" key={r.id}>
            <b>+{r.points}</b>
            <div>
              {r.title}
              <small>{new Date(r.earned_at).toLocaleString()}</small>
            </div>
          </div>
        ))}
        {!rewards.length && <p>Aquí aparecerá tu primera recompensa.</p>}
      </section>
    </>
  );
}
export function Activity({ w }: Props) {
  const entries = [
    ...w.data.events.map((e) => ({ ...e, key: 'e' + e.id })),
    ...w.data.rewards.map((r) => ({
      key: 'r' + r.id,
      title: r.title,
      action: '+' + r.points + ' puntos',
      at: r.earned_at,
    })),
    ...w.profile.badges.map((b) => ({ key: b.code, title: b.name, action: 'Insignia', at: b.earned_at })),
  ].sort((a, b) => b.at.localeCompare(a.at));
  return (
    <>
      <h1>Actividad</h1>
      <section className="box">
        {entries.map((e) => (
          <div className="entry" key={e.key}>
            <strong>{e.action}</strong>
            <div>
              {e.title}
              <small>{new Date(e.at).toLocaleString()}</small>
            </div>
          </div>
        ))}
        {!entries.length && <p>Crea una tarea para iniciar el historial.</p>}
      </section>
    </>
  );
}
export function Profile({ w }: Props) {
  const p = w.profile;
  const [avatar, change] = useState(w.data.avatar);
  return (
    <>
      <h1>Mi perfil</h1>
      <div className="columns">
        <form
          key={p.username + p.email}
          className="box stack"
          onSubmit={(e) => {
            e.preventDefault();
            const values = Object.fromEntries(new FormData(e.currentTarget));
            const form = e.currentTarget;
            void w.run(async () => {
              await apiClient.put('/api/workspace/account', {
                ...values,
                avatar,
                newPassword: values.newPassword || undefined,
              });
              form.reset();
              return 'Perfil actualizado.';
            });
          }}
        >
          <h2>Datos personales</h2>
          <div className="row">
            {['🌱', '🌿', '🐱', '🚀', '🦊', '🌻', '🐼', '⭐'].map((a) => (
              <button
                key={a}
                type="button"
                aria-pressed={avatar === a}
                className="avatar"
                onClick={() => change(a)}
              >
                {a}
              </button>
            ))}
          </div>
          <label>
            Nombre de usuario
            <input name="username" minLength={3} maxLength={50} required defaultValue={p.username} />
          </label>
          <label>
            Correo electrónico
            <input name="email" type="email" required defaultValue={p.email} />
          </label>
          <label>
            Nueva contraseña (opcional)
            <input
              name="newPassword"
              autoComplete="new-password"
              type="password"
              minLength={12}
              placeholder="Mínimo 12 caracteres"
            />
          </label>
          <label>
            Contraseña actual
            <input name="currentPassword" type="password" autoComplete="current-password" required />
          </label>
          <button disabled={w.busy}>Guardar cambios</button>
        </form>
        <section className="box stack">
          <div className="portrait">{avatar}</div>
          <h2>{p.username}</h2>
          <small>Desde el {new Date(w.data.created_at).toLocaleDateString()}</small>
          <b>Nivel {p.current_level}</b>
          <b>{p.total_points} puntos</b>
          <p>{w.data.rewards.length} tareas premiadas</p>
          <h3>Insignia destacada</h3>
          <strong>{p.badges.slice(-1)[0]?.name ?? 'Aún sin insignias'}</strong>
        </section>
      </div>
    </>
  );
}
export function Settings({ w }: Props) {
  const { prefs: p, setPrefs: set } = w;
  return (
    <>
      <h1>Configuración</h1>
      <section className="box stack">
        <h2>Preferencias de este dispositivo</h2>
        {(['dark', 'notify', 'motion', 'board'] as const).map((key, i) => (
          <label className="line entry" key={key}>
            {
              [
                'Modo oscuro',
                'Recordatorios y avisos de enfoque',
                'Animaciones de logros',
                'Abrir tareas en tablero',
              ][i]
            }
            <input type="checkbox" checked={p[key]} onChange={() => set({ ...p, [key]: !p[key] })} />
          </label>
        ))}
        <label>
          Primer día de la semana
          <select value={p.first} onChange={(e) => set({ ...p, first: +e.target.value })}>
            <option value="0">Domingo</option>
            <option value="1">Lunes</option>
          </select>
        </label>
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            set({ ...p, goal: Number(new FormData(e.currentTarget).get('goal')) });
            w.toast('Meta guardada.');
          }}
        >
          <label>
            Meta diaria de tareas
            <input type="number" min="1" max="100" name="goal" required defaultValue={p.goal} />
          </label>
          <button>Guardar meta</button>
        </form>
        <p>Los avisos funcionan con la aplicación abierta. Cuenta una recompensa por tarea.</p>
      </section>
    </>
  );
}
