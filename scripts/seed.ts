import { getPool } from '../lib/db';
import { guides } from '../lib/catalog';
const pool = getPool();
const client = await pool.connect();
try {
  await client.query('BEGIN');
  for (const g of guides) {
    await client.query('INSERT INTO sources(slug,title,url,published) VALUES($1,$2,$3,$4) ON CONFLICT(slug) DO UPDATE SET title=excluded.title,url=excluded.url,published=excluded.published', [g.slug, g.title, g.url, g.published]);
    const def = JSON.stringify(g);
    await client.query('INSERT INTO guide_versions(slug,version,definition) VALUES($1,$2,$3) ON CONFLICT DO NOTHING', [g.slug, g.version, def]);
    const match = await client.query('SELECT 1 FROM guide_versions WHERE slug=$1 AND version=$2 AND definition=$3::jsonb', [g.slug, g.version, def]);
    if (!match.rowCount) throw new Error('Content changed without a new version: ' + g.slug);
  }
  await client.query('COMMIT');
  console.log('Source and exercise versions checked: ' + guides.length);
} catch (error) { await client.query('ROLLBACK'); throw error; }
finally { client.release(); await pool.end(); }
