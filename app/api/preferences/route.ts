import { z } from 'zod';
import { sql } from 'drizzle-orm';
import { database } from '@/lib/db';
import { bodyText, failure, json, limitWrites, owner, parseJSON, RequestError } from '@/lib/http';
export const dynamic='force-dynamic';
const preference=z.strictObject({theme:z.enum(['light','dark']),revision:z.number().int().min(0).max(2147483646)});
export async function GET(req:Request) {
  try {
    const id=await owner(req);
    const data=await database().execute(sql`SELECT theme,revision FROM preferences WHERE owner_id=${id}`);
    return json(data.rows[0]??{theme:null,revision:0});
  } catch(e){return failure(e);}
}
export async function POST(req:Request) {
  try {
    const id=await owner(req);
    limitWrites('user:'+id);
    const {theme,revision}=preference.parse(parseJSON(await bodyText(req)));
    const value=revision===0 ? await database().execute(sql`INSERT INTO preferences(owner_id,theme) VALUES(${id},${theme}) ON CONFLICT DO NOTHING RETURNING theme,revision`)
      : await database().execute(sql`UPDATE preferences SET theme=${theme},revision=revision+1,updated_at=now() WHERE owner_id=${id} AND revision=${revision} RETURNING theme,revision`);
    if(!value.rows.length)throw new RequestError(409,'Your preference changed in another tab. Reload to see the saved setting.');
    return json(value.rows[0]);
  }catch(e){return failure(e);}
}
