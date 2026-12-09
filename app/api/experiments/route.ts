import { sql } from 'drizzle-orm';
import { z } from 'zod';
import { database } from '@/lib/db';
import { owner, json, failure } from '@/lib/http';
export const dynamic='force-dynamic';
export async function GET(req:Request){
  try {
    const id=await owner(req);
    const page=z.coerce.number().int().min(1).max(100).parse(new URL(req.url).searchParams.get('page')??1);
    const rows=(await database().execute(sql`SELECT e.id,e.hypothesis,e.expected_signal,e.due_date::text,p.id AS project_id,p.name AS project_name,
      (SELECT count(*)::int FROM observations o WHERE o.experiment_id=e.id) AS observations
      FROM experiments e JOIN projects p ON p.id=e.project_id WHERE p.owner_id=${id}
      ORDER BY e.created_at DESC,e.id DESC LIMIT 21 OFFSET ${(page-1)*20}`)).rows;
    return json({items:rows.slice(0,20),hasNext:rows.length>20});
  }catch(e){return failure(e);}
}
