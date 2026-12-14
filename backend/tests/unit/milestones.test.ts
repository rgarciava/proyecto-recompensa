import { it, expect } from 'vitest';
import { streaks } from '../../src/services/streaks';
it('counts distinct local days across year boundaries', () => {
  const dates = ['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-01'];
  expect(streaks(dates, '2027-01-02')).toEqual({ best: 3, current: 3 });
  expect(streaks(dates, '2027-01-03').current).toBe(0);
  expect(streaks([], '2027-01-03').best).toBe(0);
});
