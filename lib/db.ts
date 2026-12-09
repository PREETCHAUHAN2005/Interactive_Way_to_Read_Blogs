import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';

let pool: Pool | undefined;
export function getPool() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required.');
  return pool ??= new Pool({ connectionString: process.env.DATABASE_URL, max: 6,
    connectionTimeoutMillis: 5000, statement_timeout: 8000, idleTimeoutMillis: 10000 });
}
export function database() { return drizzle(getPool()); }
