import type { SqliteDatabase } from '../database/db';

export class StatisticsServiceError extends Error {
  constructor(public readonly code: 'INVALID_PERIOD' | 'INVALID_TIMEZONE', message: string) {
    super(message);
    this.name = 'StatisticsServiceError';
  }
}

function dateParts(date: Date, timezone: string): { year: number; month: number; day: number } {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(date);
    const values = Object.fromEntries(parts.map(({ type, value }) => [type, Number(value)]));
    return { year: values.year, month: values.month, day: values.day };
  } catch {
    throw new StatisticsServiceError('INVALID_TIMEZONE', 'A valid time zone is required');
  }
}

function dateString({ year, month, day }: { year: number; month: number; day: number }): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function utcBoundary(localDate: string, timezone: string): string {
  const target = new Date(`${localDate}T00:00:00.000Z`);
  let candidate = target.getTime();
  for (let iteration = 0; iteration < 3; iteration += 1) {
    const parts = dateParts(new Date(candidate), timezone);
    const formatted = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
    }).formatToParts(new Date(candidate));
    const values = Object.fromEntries(formatted.map(({ type, value }) => [type, Number(value)]));
    const representedUtc = Date.UTC(parts.year, parts.month - 1, parts.day, values.hour, values.minute, values.second);
    const correction = target.getTime() - representedUtc;
    candidate += correction;
    if (correction === 0) break;
  }
  return new Date(candidate).toISOString();
}

export function getStatistics(
  db: SqliteDatabase,
  userId: number,
  period: 'daily' | 'weekly',
  timezone: string,
  now = new Date().toISOString(),
) {
  if (period !== 'daily' && period !== 'weekly') {
    throw new StatisticsServiceError('INVALID_PERIOD', 'Period must be daily or weekly');
  }
  const local = dateParts(new Date(now), timezone);
  const date = new Date(Date.UTC(local.year, local.month - 1, local.day));
  const start = new Date(date);
  if (period === 'weekly') start.setUTCDate(date.getUTCDate() - date.getUTCDay());
  const end = new Date(start);
  end.setUTCDate(start.getUTCDate() + (period === 'daily' ? 1 : 7));
  const dateStart = dateString({ year: start.getUTCFullYear(), month: start.getUTCMonth() + 1, day: start.getUTCDate() });
  const dateEndDate = new Date(end);
  dateEndDate.setUTCDate(dateEndDate.getUTCDate() - 1);
  const dateEnd = dateString({ year: dateEndDate.getUTCFullYear(), month: dateEndDate.getUTCMonth() + 1, day: dateEndDate.getUTCDate() });
  const utcStart = utcBoundary(dateStart, timezone);
  const utcEnd = utcBoundary(dateString({ year: end.getUTCFullYear(), month: end.getUTCMonth() + 1, day: end.getUTCDate() }), timezone);

  const completed = db.prepare(`
    SELECT COUNT(*) AS count FROM tasks
    WHERE user_id = ? AND completed = 1 AND deleted_at IS NULL AND completed_at >= ? AND completed_at < ?
  `).get(userId, utcStart, utcEnd) as { count: number };
  const pending = db.prepare(`
    SELECT COUNT(*) AS count FROM tasks WHERE user_id = ? AND completed = 0 AND deleted_at IS NULL
  `).get(userId) as { count: number };
  const points = db.prepare(`
    SELECT COALESCE(SUM(points), 0) AS total FROM rewards
    WHERE user_id = ? AND earned_at >= ? AND earned_at < ?
  `).get(userId, utcStart, utcEnd) as { total: number };
  const denominator = completed.count + pending.count;

  return {
    period,
    date_start: dateStart,
    date_end: dateEnd,
    total_tasks_completed: completed.count,
    total_tasks_pending: pending.count,
    points_earned: points.total,
    completion_rate: denominator === 0 ? 0 : Math.round((completed.count / denominator) * 1000) / 10,
  };
}
