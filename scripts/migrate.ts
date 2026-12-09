import { readFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { getMigrations } from 'better-auth/db/migration';
import { makeAuth } from '../lib/auth';
import { getPool } from '../lib/db';

const pool = getPool();
const client = await pool.connect();
try {
  // Serialize both the auth migrator and the versioned application migrations.
  await client.query('select pg_advisory_lock(72831611)');
  const { runMigrations } = await getMigrations(makeAuth().options);
  await runMigrations();
  await client.query('CREATE TABLE IF NOT EXISTS founderlab_migrations (name text PRIMARY KEY, checksum text NOT NULL, applied_at timestamptz NOT NULL DEFAULT now())');
  for (const name of (await readdir('migrations')).filter(n => n.endsWith('.sql')).sort()) {
    const sql = await readFile('migrations/' + name, 'utf8');
    const hash = createHash('sha256').update(sql.replaceAll('\r\n', '\n')).digest('hex');
    const saved = await client.query('SELECT checksum FROM founderlab_migrations WHERE name=$1', [name]);
    if (saved.rowCount) {
      if (saved.rows[0].checksum !== hash) throw new Error('Applied migration changed: ' + name);
      continue;
    }
    await client.query('BEGIN');
    try {
      await client.query(sql);
      await client.query('INSERT INTO founderlab_migrations(name,checksum) VALUES($1,$2)', [name, hash]);
      await client.query('COMMIT');
    } catch (err) { await client.query('ROLLBACK'); throw err; }
    console.log('Applied ' + name);
  }
} finally {
  await client.query('select pg_advisory_unlock(72831611)');
  client.release();
  await pool.end();
}
