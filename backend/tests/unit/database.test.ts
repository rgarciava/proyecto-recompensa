import { afterEach, describe, expect, it } from 'vitest';
import type Database from 'better-sqlite3';
import { createDatabase, initializeDatabase } from '../../src/database/db';

describe('database setup', () => {
  let db: Database.Database | undefined;

  afterEach(() => {
    db?.close();
    db = undefined;
  });

  it('enables foreign keys for every connection', () => {
    db = createDatabase(':memory:');

    expect(db.pragma('foreign_keys', { simple: true })).toBe(1);
  });

  it('initializes the migration registry idempotently', () => {
    db = createDatabase(':memory:');

    expect(() => initializeDatabase(db!)).not.toThrow();
    expect(() => initializeDatabase(db!)).not.toThrow();
    expect(
      db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'schema_migrations'").get(),
    ).toBeTruthy();
  });

  it('rolls back a transaction when an operation fails', () => {
    db = createDatabase(':memory:');
    db.exec('CREATE TABLE ledger (value INTEGER NOT NULL)');

    expect(() => {
      db!.transaction(() => {
        db!.prepare('INSERT INTO ledger (value) VALUES (?)').run(1);
        throw new Error('rollback');
      })();
    }).toThrow('rollback');

    expect(db.prepare('SELECT COUNT(*) AS count FROM ledger').get()).toEqual({ count: 0 });
  });
});
