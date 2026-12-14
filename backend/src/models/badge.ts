import type { SqliteDatabase } from '../database/db';

export interface BadgeRecord {
  id: number;
  code: string;
  name: string;
  description: string;
  iconUrl: string;
}

interface BadgeRow {
  id: number;
  code: string;
  name: string;
  description: string;
  icon_url: string;
}

const badgeDefinitions = [
  { code: 'STREAK', name: 'En racha', description: 'Tres días consecutivos con recompensas.', iconUrl: 'streak' },
  { code: 'STUDY', name: 'Estudiante dedicado', description: 'Diez tareas de Estudio premiadas.', iconUrl: 'study' },
  { code: 'UNSTOPPABLE', name: 'Imparable', description: 'Veinticinco tareas premiadas.', iconUrl: 'rocket' },
  { code: 'MASTER', name: 'Maestro de la productividad', description: 'Alcanzaste el nivel 10.', iconUrl: 'master' },
  { code: 'CENTURY', name: 'Centenario', description: 'Cien tareas premiadas.', iconUrl: 'century' },
  { code: 'FIRST_TASK', name: 'Primer paso', description: 'Completaste tu primera tarea.', iconUrl: 'badge-first-task' },
  { code: 'FIVE_TASKS_DAY', name: 'Día productivo', description: 'Completaste cinco tareas en un día.', iconUrl: 'badge-five-tasks-day' },
  { code: 'LEVEL_FIVE', name: 'Alto rendimiento', description: 'Alcanzaste el nivel 5.', iconUrl: 'badge-level-five' },
] as const;

function mapBadge(row: BadgeRow): BadgeRecord {
  return { id: row.id, code: row.code, name: row.name, description: row.description, iconUrl: row.icon_url };
}

export function createBadgeTables(db: SqliteDatabase): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS badges (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      icon_url TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS user_badges (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      badge_id INTEGER NOT NULL REFERENCES badges(id) ON DELETE RESTRICT,
      earned_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
      UNIQUE(user_id, badge_id)
    );
  `);
}

export function seedBadgeDefinitions(db: SqliteDatabase): void {
  const insert = db.prepare(`
    INSERT INTO badges (code, name, description, icon_url)
    VALUES (@code, @name, @description, @iconUrl)
    ON CONFLICT(code) DO NOTHING
  `);
  const seed = db.transaction(() => {
    for (const badge of badgeDefinitions) insert.run(badge);
  });
  seed();
}

export function listBadgeDefinitions(db: SqliteDatabase): BadgeRecord[] {
  return (db.prepare('SELECT * FROM badges ORDER BY code').all() as BadgeRow[]).map(mapBadge);
}

export function findBadgeByCode(db: SqliteDatabase, code: string): BadgeRecord | undefined {
  const row = db.prepare('SELECT * FROM badges WHERE code = ?').get(code) as BadgeRow | undefined;
  return row ? mapBadge(row) : undefined;
}

export function listUserBadges(db: SqliteDatabase, userId: number): Array<BadgeRecord & { earnedAt: string }> {
  const rows = db
    .prepare(`
      SELECT badges.*, user_badges.earned_at
      FROM user_badges
      JOIN badges ON badges.id = user_badges.badge_id
      WHERE user_badges.user_id = ?
      ORDER BY user_badges.earned_at, badges.code
    `)
    .all(userId) as Array<BadgeRow & { earned_at: string }>;
  return rows.map((row) => ({ ...mapBadge(row), earnedAt: row.earned_at }));
}

export function insertUserBadge(db: SqliteDatabase, userId: number, badgeId: number, earnedAt?: string): boolean {
  const result = db
    .prepare(`
      INSERT INTO user_badges (user_id, badge_id, earned_at)
      VALUES (?, ?, COALESCE(?, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')))
      ON CONFLICT(user_id, badge_id) DO NOTHING
    `)
    .run(userId, badgeId, earnedAt ?? null);
  return result.changes === 1;
}

export function getBadgeByCode(db: SqliteDatabase, code: string): BadgeRecord | undefined {
  return findBadgeByCode(db, code);
}
