import { it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app';
import { createDatabase } from '../../src/database/db';
import { createUserTable } from '../../src/models/user';
import { createTaskTable } from '../../src/models/task';
import { createRewardTable } from '../../src/models/reward';
import { createBadgeTables, seedBadgeDefinitions } from '../../src/models/badge';
it('keeps steps, activity and recovery private and preserves points', async () => {
  process.env.JWT_SECRET = 'test'.repeat(10);
  const db = createDatabase(':memory:');
  try {
    for (const setup of [
      createUserTable,
      createTaskTable,
      createRewardTable,
      createBadgeTables,
      seedBadgeDefinitions,
    ])
      setup(db);
    const api = request(createApp(db));
    const password = 'testing-example-99';
    async function account(username: string) {
      const r = await api
        .post('/api/auth/register')
        .send({ username, password, email: username + '@example.com' })
        .expect(201);
      return { Authorization: 'Bearer ' + r.body.token };
    }
    const a = await account('first'),
      b = await account('second');
    const path = '/api/workspace';
    await api.get(path).expect(401);
    const task = (
      await api.post('/api/tasks').set(a).send({ title: 'Test', category: 'Estudio', priority: 'High' })
    ).body;
    const meta = { active: true, steps: [{ text: 'Leer', done: true }] };
    const details = path + '/tasks/' + task.id;
    await api.put(details).set(b).send(meta).expect(404);
    await api.put(details).set(a).send({ active: 1 }).expect(400);
    await api.put(details).set(a).send(meta).expect(200);
    const finish = () =>
      api
        .post('/api/tasks/' + task.id + '/complete?timezone=UTC')
        .set(a)
        .expect(200);
    await finish();
    await api
      .delete('/api/tasks/' + task.id)
      .set(a)
      .expect(204);
    expect((await api.get(path).set(b)).body).toMatchObject({ trash: [], events: [], rewards: [] });
    const restore = path + '/restore/' + task.id;
    await api.post(restore).set(b).expect(404);
    expect((await api.get(path).set(a)).body.trash).toHaveLength(1);
    await api.post(restore).set(a).expect(200);
    expect((await finish()).body.points_awarded).toBe(0);
    const profile = {
      username: 'updated',
      email: 'new@example.org',
      avatar: '🌿',
      currentPassword: password,
      newPassword: 'another-test-123',
    };
    await api
      .put(path + '/account')
      .set(a)
      .send({ ...profile, currentPassword: 'wrong' })
      .expect(403);
    await api
      .put(path + '/account')
      .set(a)
      .send(profile)
      .expect(200);
    await api
      .post('/api/auth/login')
      .send({ email: profile.email, password: profile.newPassword })
      .expect(200);
    const state = (await api.get(path).set(a)).body;
    expect(state.details[task.id].steps).toEqual(meta.steps);
    expect(state.events.length).toBeGreaterThanOrEqual(4);
    expect(state.avatar).toBe('🌿');
    expect(state.rewards).toHaveLength(1);
  } finally {
    db.close();
    delete process.env.JWT_SECRET;
  }
});
