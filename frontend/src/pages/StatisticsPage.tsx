import axios from 'axios';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchStatistics, type StatisticsSummary } from '../services/statistics';

function StatisticsCard({ title, summary }: { title: string; summary: StatisticsSummary }) {
  const progressLabel = `${title}: tasa de finalización`;
  return (
    <section className="statistics-card" aria-labelledby={`${summary.period}-statistics-title`}>
      <h2 id={`${summary.period}-statistics-title`}>{title}</h2>
      <p>Período: <time dateTime={summary.date_start}>{summary.date_start}</time> – <time dateTime={summary.date_end}>{summary.date_end}</time></p>
      <dl>
        <div><dt>Tareas completadas</dt><dd>{summary.total_tasks_completed}</dd></div>
        <div><dt>Tareas pendientes</dt><dd>{summary.total_tasks_pending}</dd></div>
        <div><dt>Puntos obtenidos</dt><dd>{summary.points_earned} puntos</dd></div>
        <div><dt>Tasa de finalización</dt><dd>{summary.completion_rate.toLocaleString('es-PE')} %</dd></div>
      </dl>
      <label htmlFor={`${summary.period}-completion`}>{progressLabel}: {summary.completion_rate} %</label>
      <progress id={`${summary.period}-completion`} aria-label={progressLabel} value={summary.completion_rate} max={100} />
    </section>
  );
}

export default function StatisticsPage() {
  const [summaries, setSummaries] = useState<StatisticsSummary[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchStatistics('daily'), fetchStatistics('weekly')])
      .then(setSummaries)
      .catch((cause: unknown) => {
        setError(axios.isAxiosError<{ error?: string }>(cause)
          ? cause.response?.data?.error ?? 'No se pudieron cargar las estadísticas.'
          : 'No se pudieron cargar las estadísticas.');
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="dashboard statistics-page">
      <header className="dashboard-header">
        <Link to="/" className="brand">Proyecto Recompensa</Link>
        <nav aria-label="Navegación principal">
          <Link to="/tasks">Mis tareas</Link>
          <Link to="/profile">Mi perfil</Link>
        </nav>
      </header>
      <h1>Estadísticas</h1>
      {error && <p role="alert">{error}</p>}
      {loading ? <p role="status">Cargando estadísticas…</p> : (
        <div className="statistics-grid">
          {summaries.map((summary) => (
            <StatisticsCard key={summary.period} title={summary.period === 'daily' ? 'Resumen diario' : 'Resumen semanal'} summary={summary} />
          ))}
        </div>
      )}
    </main>
  );
}
