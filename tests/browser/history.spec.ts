import { randomUUID } from 'node:crypto';
import { test, expect } from '@playwright/test';
import { Pool } from 'pg';
import { signIn } from './auth';

test('a later definition keeps historical answers, completion counts and exports attached to their version', async ({ request }) => {
  const connection = process.env.DATABASE_URL ?? '';
  if (!new URL(connection).pathname.endsWith('_test')) throw new Error('Use a dedicated database ending in _test for historical fixtures.');
  await signIn(request, process.env.FOUNDERLAB_ENROLL_EMAIL!, process.env.FOUNDERLAB_ENROLL_PASSWORD!);
  const headers = { Origin: process.env.BETTER_AUTH_URL! };
  const id = randomUUID();
  const name = 'Revision trial ' + id.slice(0, 8);
  const slug = 'fixture-' + id;
  const pool = new Pool({ connectionString: connection, max: 1 });
  try {
    const create = await request.post('/api/projects', { headers, data: {
      id, name, audience:'Fixture readers', problem:'Keep the old question with its answer.', stage:'Exploring',
      difficulty:'Finding a problem', goal:'', constraints:''
    } });
    expect(create.status()).toBe(201);
    await pool.query('INSERT INTO sources(slug,title,url,published) VALUES($1,$2,$3,$4)',
      [slug,'Version history fixture','https://example.invalid/' + slug,'unknown']);
    for (const version of [1, 2]) {
      const label = version === 1 ? 'What happened?' : 'What might happen?';
      await pool.query('INSERT INTO guide_versions(slug,version,definition) VALUES($1,$2,$3::jsonb)',
        [slug,version,JSON.stringify({slug,version,activity:'Fixture',fields:[{key:'note',label}]})]);
      const answers = {values:{note:version===1?'Original observation':'New draft'}};
      await pool.query('INSERT INTO attempts(project_id,slug,guide_version,status,answers) VALUES($1,$2,$3,$4,$5::jsonb)',
        [id,slug,version,version===1?'complete':'draft',JSON.stringify(answers)]);
    }
    const exported = await (await request.get('/api/projects/'+id+'/export')).json();
    expect(exported.attempts).toEqual(expect.arrayContaining([
      expect.objectContaining({guide_version:1,status:'complete',answers:{values:{note:'Original observation'}},definition:expect.objectContaining({fields:[{key:'note',label:'What happened?'}]})}),
      expect.objectContaining({guide_version:2,status:'draft',definition:expect.objectContaining({fields:[{key:'note',label:'What might happen?'}]})})
    ]));
    expect(await (await request.get('/api/projects')).json()).toEqual(expect.arrayContaining([expect.objectContaining({id, completed:1, drafts:1})]));
  } finally {
    await pool.query('DELETE FROM projects WHERE id=$1 AND name=$2',[id,name]);
    await pool.query('DELETE FROM guide_versions WHERE slug=$1',[slug]);
    await pool.query('DELETE FROM sources WHERE slug=$1',[slug]);
    await pool.end();
  }
});
