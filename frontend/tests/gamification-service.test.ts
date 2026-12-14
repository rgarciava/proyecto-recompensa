import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '../src/services/auth';
import { completeTask, fetchProfile } from '../src/services/gamification';

afterEach(() => vi.restoreAllMocks());

describe('gamification API service', () => {
  it('completes a task with the browser timezone', async () => {
    const post = vi.spyOn(apiClient, 'post').mockResolvedValueOnce({ data: { points_awarded: 50 } } as never);

    await expect(completeTask(12)).resolves.toEqual({ points_awarded: 50 });
    expect(post).toHaveBeenCalledWith(
      `/api/tasks/12/complete?timezone=${encodeURIComponent(Intl.DateTimeFormat().resolvedOptions().timeZone)}`,
    );
  });

  it('loads the current profile and its badges', async () => {
    const profile = { id: 4, username: 'student_pro', total_points: 100, current_level: 1, badges: [] };
    const get = vi.spyOn(apiClient, 'get').mockResolvedValueOnce({ data: profile } as never);

    await expect(fetchProfile()).resolves.toEqual(profile);
    expect(get).toHaveBeenCalledWith('/api/user/profile');
  });
});
