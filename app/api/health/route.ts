import { guides } from '@/lib/catalog';
import { getPool } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  let ready = false;
  try {
    const result = await getPool().query<{ ready: boolean }>(
      `SELECT EXISTS (
         SELECT 1 FROM founderlab_migrations WHERE name = '001_workspace.sql'
       ) AND NOT EXISTS (
         SELECT 1 FROM unnest($1::text[], $2::integer[]) AS required(slug, version)
         LEFT JOIN guide_versions g ON (g.slug, g.version) = (required.slug, required.version)
         WHERE g.slug IS NULL
       ) AS ready`,
      [guides.map(guide => guide.slug), guides.map(guide => guide.version)]
    );
    ready = result.rows[0]?.ready === true;
  } catch {
    // Readiness is public. Never include connection strings or database errors.
  }
  return Response.json({ status: ready ? 'ready' : 'unavailable' }, {
    status: ready ? 200 : 503,
    headers: { 'Cache-Control': 'no-store' }
  });
}
