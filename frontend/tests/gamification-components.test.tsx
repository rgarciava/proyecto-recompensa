import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import BadgeList from '../src/components/BadgeList';
import GamificationWidget from '../src/components/GamificationWidget';

describe('gamification components', () => {
  it('shows points, current level, and progress toward the next level', () => {
    render(<GamificationWidget totalPoints={650} currentLevel={2} />);

    expect(screen.getByText('650 puntos')).toBeTruthy();
    expect(screen.getByText('Nivel 2')).toBeTruthy();
    expect(screen.getByRole('progressbar', { name: 'Progreso al nivel 3' }).getAttribute('value')).toBe('150');
  });

  it('shows earned badges and an understandable empty state', () => {
    const badges = [{ code: 'FIRST_TASK', name: 'Primer paso', description: 'Completaste tu primera tarea.', earned_at: '2026-12-14T10:00:00Z' }];
    const { rerender } = render(<BadgeList badges={badges} />);

    expect(screen.getByRole('heading', { name: 'Primer paso' })).toBeTruthy();
    expect(screen.getByText('Completaste tu primera tarea.')).toBeTruthy();
    rerender(<BadgeList badges={[]} />);
    expect(screen.getByText('Aún no tienes insignias.')).toBeTruthy();
  });
});
