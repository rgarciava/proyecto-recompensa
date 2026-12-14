import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '../src/services/auth';
import { fetchStatistics } from '../src/services/statistics';

afterEach(() => vi.restoreAllMocks());

describe('statistics API service', () => {
  it('requests the selected period in the browser timezone', async () => {
    const summary = { period: 'weekly', total_tasks_completed: 2 };
    const get = vi.spyOn(apiClient, 'get').mockResolvedValueOnce({ data: summary } as never);

    await expect(fetchStatistics('weekly')).resolves.toEqual(summary);
    expect(get).toHaveBeenCalledWith('/api/statistics', {
      params: { period: 'weekly', timezone: Intl.DateTimeFormat().resolvedOptions().timeZone },
    });
  });
});
