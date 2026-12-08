import assert from 'node:assert/strict';
import { GET } from '../../app/api/health/route';
import { getPool } from '../../lib/db';

// CI invokes this against the same fresh database before and after catalog seeding.
try {
  const expected = Number(process.argv[2]);
  assert.ok(expected === 200 || expected === 503);
  const result = await GET();
  assert.equal(result.status, expected);
  assert.equal(result.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await result.json(), { status: expected === 200 ? 'ready' : 'unavailable' });
  console.log('Readiness returned the expected HTTP ' + expected);
} finally {
  await getPool().end();
}
