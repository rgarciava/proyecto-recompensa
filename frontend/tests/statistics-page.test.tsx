import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import StatisticsPage from '../src/pages/StatisticsPage';
import { fetchStatistics } from '../src/services/statistics';

vi.mock('../src/services/statistics', () => ({ fetchStatistics: vi.fn() }));

describe('statistics page', () => {
  beforeEach(() => {
    vi.mocked(fetchStatistics).mockImplementation(async (period) => ({
      period,
      date_start: '2026-12-14',
      date_end: '2026-12-20',
      total_tasks_completed: period === 'daily' ? 2 : 5,
      total_tasks_pending: 3,
      points_earned: period === 'daily' ? 100 : 250,
      completion_rate: 62.5,
    }));
  });

  it('shows daily and weekly progress in accessible summaries', async () => {
    render(<MemoryRouter><StatisticsPage /></MemoryRouter>);

    expect(await screen.findByRole('heading', { name: 'Estadísticas' })).toBeTruthy();
    expect(await screen.findByText('100 puntos')).toBeTruthy();
    expect(await screen.findByText('250 puntos')).toBeTruthy();
    expect(screen.getAllByRole('progressbar')).toHaveLength(2);
  });
});
