import type { SqliteDatabase } from '../database/db';
import { streaks } from './streaks';
import { findBadgeByCode, insertUserBadge, listBadgeDefinitions, listUserBadges, type BadgeRecord } from '../models/badge';
import { mapTaskRow, type TaskRecord } from '../models/task';
import { findRewardByTaskId, insertReward, type RewardRecord } from '../models/reward';

export class GamificationServiceError extends Error {
  constructor(
    public readonly code: 'NOT_FOUND' | 'INVALID_TIMEZONE' | 'INCONSISTENT_STATE',
    message: string,
  ) {
    super(message);
    this.name = 'GamificationServiceError';
  }
}

export interface CompletionResult {
  task: TaskRecord;
  pointsAwarded: number;
  reward: RewardRecord;
  user: { totalPoints: number; currentLevel: number };
  newBadges: Array<BadgeRecord & { earnedAt: string }>;
}

interface TaskRow {
  id: number;
  user_id: number;
  title: string;
  description: string | null;
  category: string;
  priority: 'Low' | 'Medium' | 'High';
  due_date: string | null;
  completed: number;
  completed_at: string | null;
  created_at: string;
  deleted_at: string | null;
}

interface UserProgressRow {
  total_points: number;
  current_level: number;
}

function getLocalDate(instant: string, timezone: string): string {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date(instant));
    const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
    return `${values.year}-${values.month}-${values.day}`;
  } catch {
    throw new GamificationServiceError('INVALID_TIMEZONE', 'A valid time zone is required');
  }
}

function getUserProgress(db: SqliteDatabase, userId: number): { totalPoints: number; currentLevel: number } {
  const row = db.prepare('SELECT total_points, current_level FROM users WHERE id = ?').get(userId) as
    | UserProgressRow
    | undefined;
  if (!row) throw new GamificationServiceError('NOT_FOUND', 'User not found');
  return { totalPoints: row.total_points, currentLevel: row.current_level };
}

function grantBadge(db: SqliteDatabase, userId: number, code: string, earnedAt: string): boolean {
  const badge = findBadgeByCode(db, code);
  return badge ? insertUserBadge(db, userId, badge.id, earnedAt) : false;
}

function evaluateBadges(db: SqliteDatabase, userId: number, timezone: string, earnedAt: string): string[] {
  const newlyEarned: string[] = [];
  const totalRewards = db.prepare('SELECT COUNT(*) AS count FROM rewards WHERE user_id = ?').get(userId) as { count: number };
  if (totalRewards.count >= 1 && grantBadge(db, userId, 'FIRST_TASK', earnedAt)) newlyEarned.push('FIRST_TASK');

  const progress = getUserProgress(db, userId);
  if (progress.totalPoints >= 2000 && grantBadge(db, userId, 'LEVEL_FIVE', earnedAt)) newlyEarned.push('LEVEL_FIVE');

  const targetDate = getLocalDate(earnedAt, timezone);
  const rewards = db.prepare('SELECT earned_at, category FROM rewards JOIN tasks ON tasks.id = rewards.task_id WHERE rewards.user_id = ?').all(userId) as Array<{ earned_at: string; category: string }>;
  const days = rewards.map((reward) => getLocalDate(reward.earned_at, timezone));
  const tasksOnLocalDate = days.filter(day => day === targetDate).length;
  const milestones = {
    STREAK: streaks(days, targetDate).best >= 3,
    STUDY: rewards.filter(r => /^(estudio|study)$/i.test(r.category.trim())).length >= 10,
    UNSTOPPABLE: rewards.length >= 25,
    MASTER: progress.currentLevel >= 10,
    CENTURY: rewards.length >= 100,
  };
  for (const [code, reached] of Object.entries(milestones)) {
    if (reached && grantBadge(db, userId, code, earnedAt)) newlyEarned.push(code);
  }
  if (tasksOnLocalDate >= 5 && grantBadge(db, userId, 'FIVE_TASKS_DAY', earnedAt)) newlyEarned.push('FIVE_TASKS_DAY');
  return newlyEarned;
}

export function completeTask(
  db: SqliteDatabase,
  userId: number,
  taskId: number,
  timezone = 'UTC',
  earnedAt = new Date().toISOString(),
): CompletionResult {
  getLocalDate(earnedAt, timezone);

  const complete = db.transaction((): CompletionResult => {
    const taskRow = db
      .prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ? AND deleted_at IS NULL')
      .get(taskId, userId) as TaskRow | undefined;
    if (!taskRow) throw new GamificationServiceError('NOT_FOUND', 'Task not found');

    const existingReward = findRewardByTaskId(db, taskId);
    if (existingReward) {
      if (taskRow.completed !== 1) {
        db.prepare('UPDATE tasks SET completed = 1, completed_at = ? WHERE id = ?').run(earnedAt, taskId);
      }
      return {
        task: mapTaskRow({ ...taskRow, completed: 1, completed_at: taskRow.completed_at ?? earnedAt }),
        pointsAwarded: 0,
        reward: existingReward,
        user: getUserProgress(db, userId),
        newBadges: [],
      };
    }

    db.prepare('UPDATE tasks SET completed = 1, completed_at = ? WHERE id = ? AND user_id = ?').run(earnedAt, taskId, userId);
    const reward = insertReward(db, { userId, taskId, points: 50, earnedAt });
    const current = getUserProgress(db, userId);
    const totalPoints = current.totalPoints + reward.points;
    const currentLevel = Math.floor(totalPoints / 500) + 1;
    db.prepare('UPDATE users SET total_points = ?, current_level = ? WHERE id = ?').run(totalPoints, currentLevel, userId);
    const newlyEarnedCodes = new Set(evaluateBadges(db, userId, timezone, earnedAt));
    const newBadges = listBadgeDefinitions(db)
      .filter((badge) => newlyEarnedCodes.has(badge.code))
      .map((badge) => ({ ...badge, earnedAt }));

    const completedRow = db.prepare('SELECT * FROM tasks WHERE id = ?').get(taskId) as TaskRow;
    return {
      task: mapTaskRow(completedRow),
      pointsAwarded: reward.points,
      reward,
      user: { totalPoints, currentLevel },
      newBadges,
    };
  });

  return complete();
}

export function getUserProfile(db: SqliteDatabase, userId: number) {
  const user = db
    .prepare('SELECT id, username, email, total_points, current_level FROM users WHERE id = ?')
    .get(userId) as
    | { id: number; username: string; email: string; total_points: number; current_level: number }
    | undefined;
  if (!user) throw new GamificationServiceError('NOT_FOUND', 'User not found');
  return { ...user, badges: listUserBadges(db, userId) };
}
