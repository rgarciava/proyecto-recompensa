import { Router } from 'express';
import { z } from 'zod';
import type { SqliteDatabase } from '../database/db';
import { authMiddleware } from '../middleware/auth';
import { idSchema, registerSchema } from '../middleware/validation';
import { hashPassword, verifyPassword } from '../services/auth_utils';

const detail = z.object({
  active: z.boolean(),
  steps: z.array(z.object({ text: z.string().trim().min(1).max(150), done: z.boolean() })).max(50),
});
const account = registerSchema
  .omit({ password: true })
  .extend({
    avatar: z.enum(['🌱', '🌿', '🐱', '🚀', '🦊', '🌻', '🐼', '⭐']),
    currentPassword: z.string().min(1),
    newPassword: registerSchema.shape.password.optional(),
  });

export function workspace(db: SqliteDatabase) {
  db.exec(`
CREATE TABLE IF NOT EXISTS task_details(task_id INTEGER PRIMARY KEY REFERENCES tasks(id), data TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS avatars(user_id INTEGER PRIMARY KEY REFERENCES users(id), avatar TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS activity(id INTEGER PRIMARY KEY,user_id INTEGER NOT NULL,title TEXT NOT NULL,action TEXT NOT NULL,at TEXT DEFAULT(strftime('%Y-%m-%dT%H:%M:%fZ','now')));
CREATE INDEX IF NOT EXISTS activity_owner ON activity(user_id,id);
CREATE TRIGGER IF NOT EXISTS task_created AFTER INSERT ON tasks BEGIN
 INSERT INTO activity(user_id,title,action) VALUES(NEW.user_id,NEW.title,'Creada');
END;
CREATE TRIGGER IF NOT EXISTS task_changed AFTER UPDATE ON tasks BEGIN
 INSERT INTO activity(user_id,title,action) VALUES(NEW.user_id,NEW.title,CASE
 WHEN NEW.deleted_at IS NOT NULL THEN 'En papelera'
 WHEN OLD.deleted_at IS NOT NULL THEN 'Restaurada'
 WHEN NEW.completed>OLD.completed THEN 'Completada'
 WHEN NEW.completed<OLD.completed THEN 'Reabierta'
 ELSE 'Editada' END);
END;
`);
  const r = Router();
  r.use(authMiddleware);
  r.get('/', (req, res) => {
    const id = req.userId!;
    const rows = db
      .prepare('SELECT task_id,data FROM task_details JOIN tasks ON tasks.id=task_id WHERE user_id=?')
      .all(id) as { task_id: number; data: string }[];
    const user = db
      .prepare(
        "SELECT created_at, COALESCE(avatar,'🌱') AS avatar FROM users LEFT JOIN avatars ON users.id=avatars.user_id WHERE users.id=?",
      )
      .get(id) as object;
    res.json({
      ...user,
      details: Object.fromEntries(rows.map((row) => [row.task_id, JSON.parse(row.data)])),
      trash: db
        .prepare(
          'SELECT id,title,deleted_at FROM tasks WHERE user_id=? AND deleted_at IS NOT NULL ORDER BY deleted_at DESC',
        )
        .all(id),
      events: db
        .prepare('SELECT id,title,action,at FROM activity WHERE user_id=? ORDER BY id DESC LIMIT 200')
        .all(id),
      rewards: db
        .prepare(
          'SELECT r.id,t.title,t.category,r.points,r.earned_at FROM rewards r JOIN tasks t ON r.task_id=t.id WHERE r.user_id=? ORDER BY r.earned_at DESC',
        )
        .all(id),
    });
  });
  r.put('/tasks/:id', (req, res) => {
    const id = idSchema.safeParse(req.params.id),
      data = detail.safeParse(req.body);
    if (!id.success || !data.success) {
      res.status(400).json({ error: 'Revisa las subtareas.' });
      return;
    }
    const result = db
      .prepare(
        'INSERT INTO task_details(task_id,data) SELECT id,? FROM tasks WHERE id=? AND user_id=? AND deleted_at IS NULL ON CONFLICT(task_id) DO UPDATE SET data=excluded.data',
      )
      .run(JSON.stringify(data.data), id.data, req.userId);
    if (!result.changes) {
      res.status(404).json({ error: 'Tarea no encontrada' });
      return;
    }
    res.json(data.data);
  });
  r.post('/restore/:id', (req, res) => {
    const id = idSchema.safeParse(req.params.id);
    if (!id.success) {
      res.status(400).json({ error: 'Identificador inválido' });
      return;
    }
    const result = db
      .prepare('UPDATE tasks SET deleted_at=NULL WHERE id=? AND user_id=? AND deleted_at IS NOT NULL')
      .run(id.data, req.userId);
    if (!result.changes) {
      res.status(404).json({ error: 'Tarea no encontrada' });
      return;
    }
    res.json({ restored: true });
  });
  r.put('/account', async (req, res, next) => {
    const parsed = account.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Revisa el nombre, correo y contraseña.' });
      return;
    }
    const { username, email, avatar, currentPassword, newPassword } = parsed.data;
    try {
      const old = db.prepare('SELECT password_hash FROM users WHERE id=?').get(req.userId) as
        { password_hash: string } | undefined;
      if (!old || !(await verifyPassword(currentPassword, old.password_hash))) {
        res.status(403).json({ error: 'Contraseña actual incorrecta.' });
        return;
      }
      const hash = newPassword ? await hashPassword(newPassword) : old.password_hash;
      db.transaction(() => {
        if (
          !db
            .prepare('UPDATE users SET username=?,email=?,password_hash=? WHERE id=? AND password_hash=?')
            .run(username, email.toLowerCase(), hash, req.userId, old.password_hash).changes
        )
          throw Error('Cuenta modificada');
        db.prepare(
          'INSERT INTO avatars VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET avatar=excluded.avatar',
        ).run(req.userId, avatar);
      })();
      res.json({ username, email: email.toLowerCase(), avatar });
    } catch (e) {
      if (e instanceof Error && e.message.includes('UNIQUE')) {
        res.status(409).json({ error: 'Nombre o correo ya registrado.' });
        return;
      }
      next(e);
    }
  });
  return r;
}
