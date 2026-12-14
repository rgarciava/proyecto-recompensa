import { apiClient } from './auth';

export type StatisticsPeriod = 'daily' | 'weekly';

export interface StatisticsSummary {
  period: StatisticsPeriod;
  date_start: string;
  date_end: string;
  total_tasks_completed: number;
  total_tasks_pending: number;
  points_earned: number;
  completion_rate: number;
}

export async function fetchStatistics(
  period: StatisticsPeriod,
  timezone = Intl.DateTimeFormat().resolvedOptions().timeZone,
): Promise<StatisticsSummary> {
  const { data } = await apiClient.get<StatisticsSummary>('/api/statistics', { params: { period, timezone } });
  return data;
}
