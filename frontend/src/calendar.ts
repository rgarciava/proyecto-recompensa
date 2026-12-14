import type { Task } from './services/task';
export type Period = 'day' | 'week' | 'month';
export type Reward = { id: number; title: string; category: string; points: number; earned_at: string };
export const dayKey = (date: Date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((v) => String(v).padStart(2, '0'))
    .join('-');
export const local = (time: string | null) => (time ? dayKey(new Date(time)) : '');
export const shift = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export function periodDays(date: Date, period: Period, first: number) {
  const month = new Date(date.getFullYear(), date.getMonth(), 1);
  const start =
    period === 'month' ? month : period === 'week' ? shift(date, -((date.getDay() - first + 7) % 7)) : date;
  const size =
    period === 'month'
      ? new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
      : period === 'week'
        ? 7
        : 1;
  return Array.from({ length: size }, (_, i) => shift(start, i));
}
export function series(days: Date[], tasks: Task[], rewards: Reward[]) {
  return days.map((date) => {
    const key = dayKey(date);
    return {
      date,
      key,
      count: tasks.filter((t) => t.completed && local(t.completed_at) === key).length,
      points: rewards.filter((r) => local(r.earned_at) === key).reduce((s, r) => s + r.points, 0),
    };
  });
}
export function runs(rewards: Reward[], today: string) {
  const days = new Map<string, number>();
  for (const r of rewards) {
    const d = local(r.earned_at);
    days.set(d, (days.get(d) ?? 0) + 1);
  }
  let prev = -Infinity,
    active = 0,
    best = 0;
  for (const d of [...days.keys()].sort()) {
    const day = Date.parse(d) / 86400000;
    active = day === prev + 1 ? active + 1 : 1;
    prev = day;
    best = Math.max(active, best);
  }
  return {
    current: Date.parse(today) / 86400000 - prev > 1 ? 0 : active,
    best,
    max: Math.max(0, ...days.values()),
    today: days.get(today) ?? 0,
  };
}
