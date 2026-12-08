import { test, expect } from '@playwright/test';
import { signIn } from './auth';
import { randomUUID } from 'node:crypto';

const origin=process.env.BETTER_AUTH_URL || 'http://127.0.0.1:3000';
function project(name:string) { return {id:randomUUID(),name,audience:'Volunteers',problem:'A missing project reference.',stage:'Exploring',goal:'Learn',constraints:'',difficulty:'Finding a problem'}; }
test('private records, nested resources, export, conflicts and deletion respect ownership',async({playwright,request:guest})=>{
  const a=await playwright.request.newContext({baseURL:origin,extraHTTPHeaders:{Origin:origin}});
  const b=await playwright.request.newContext({baseURL:origin,extraHTTPHeaders:{Origin:origin}});
  try {
    await signIn(a,process.env.FOUNDERLAB_ENROLL_EMAIL!,process.env.FOUNDERLAB_ENROLL_PASSWORD!);
    await signIn(b,'observer@example.test',process.env.FOUNDERLAB_SECOND_PASSWORD!);
    const initialPreference = await (await a.get('/api/preferences')).json();
    const otherPreference = await (await b.get('/api/preferences')).json();
    const preferredTheme = initialPreference.theme === 'light' ? 'dark' : 'light';
    const update = { theme: preferredTheme, revision: initialPreference.revision };
    expect((await a.post('/api/preferences',{data:update})).status()).toBe(200);
    expect((await a.post('/api/preferences',{data:update})).status()).toBe(409);
    expect(await (await a.get('/api/preferences')).json()).toMatchObject({theme: preferredTheme});
    expect(await (await b.get('/api/preferences')).json()).toEqual(otherPreference);
    const own=project('Builder record'), foreign=project('Observer record');
    expect((await guest.post('/api/projects',{data:own})).status()).toBe(401);
    expect((await guest.post('/api/auth/sign-up/email',{data:{}})).status()).toBe(404);
    expect((await a.post('/api/projects',{headers:{Origin:'https://example.invalid'},data:own})).status()).toBe(403);
    expect((await a.post('/api/projects',{data:{...own,problem:'x'.repeat(50000)}})).status()).toBe(413);
    expect((await a.post('/api/projects',{data:own})).status()).toBe(201);
    expect((await b.post('/api/projects',{data:foreign})).status()).toBe(201);
    const url='/api/projects/'+own.id, other='/api/projects/'+foreign.id;
    const brief={name:own.name,audience:own.audience,problem:own.problem,stage:own.stage,goal:'Refine the question',constraints:'One evening',difficulty:own.difficulty,version:1};
    expect((await b.patch(url,{data:brief})).status()).toBe(404);
    expect((await a.patch(url,{data:brief})).status()).toBe(200);
    expect((await a.patch(url,{data:brief})).status()).toBe(409);
    const attempt={slug:'startupideas',guide_version:1,revision:0,status:'draft',answers:{values:{assumption:'first draft'}}};
    expect((await a.post(url+'/attempts',{data:attempt})).ok()).toBe(true);
    const edit={...attempt,revision:1,answers:{values:{assumption:'a new question'}}};
    const race=await Promise.all([a.post(url+'/attempts',{data:edit}),a.post(url+'/attempts',{data:{...edit,answers:{values:{assumption:'another question'}}}})]);
    expect(race.map(r=>r.status()).sort()).toEqual([200,409]);
    const experiment={id:randomUUID(),source_slug:'startupideas',guide_version:1,hypothesis:'A short test',action:'Observe',expected_signal:'Pause',due_date:null};
    expect((await a.post(url+'/experiments',{data:experiment})).ok()).toBe(true);
    expect((await a.post(url+'/experiments',{data:experiment})).ok()).toBe(true);
    const outcome={id:randomUUID(),actual:'Private observation '+randomUUID(),next_step:'Repeat with permission'};
    const nested='/experiments/'+experiment.id+'/observations';
    expect((await a.post(url+nested,{data:outcome})).ok()).toBe(true);
    expect((await a.post(url+nested,{data:outcome})).ok()).toBe(true);
    for (const res of [await b.get(url),await b.get(url+'/export'),await b.post(url+'/attempts',{data:edit}),
      await b.post(url+'/experiments',{data:{...experiment,id:randomUUID()}}),await b.post(url+nested,{data:outcome}),
      await b.post(other+nested,{data:{...outcome,id:randomUUID()}}),await b.delete(url,{data:{name:own.name,version:1}})]) expect(res.status()).toBe(404);
    const exported=await a.get(url+'/export'), data=await exported.json();
    expect(exported.headers()['cache-control']).toContain('no-store');
    expect(data.observations).toHaveLength(1);expect(data.experiments).toHaveLength(1);
    expect(data.attempts[0]).toMatchObject({guide_version:1,revision:2,definition:{slug:'startupideas',version:1}});
    expect((await (await b.get('/api/projects')).text())).not.toContain(own.id);
    expect((await (await b.get('/api/experiments')).text())).not.toContain(experiment.id);
    expect((await guest.get(url+'/export')).status()).toBe(401);
    expect(await (await guest.get('/explore')).text()).not.toContain(outcome.actual);
    expect((await a.delete(url,{data:{name:own.name,version:1}})).status()).toBe(409);
    expect((await a.delete(url,{data:{name:'Wrong name',version:data.project.version}})).status()).toBe(422);
    expect((await a.delete(url,{data:{name:own.name,version:data.project.version}})).ok()).toBe(true);
    expect((await a.get(url+'/export')).status()).toBe(404);
    expect((await a.post(url+nested,{data:outcome})).status()).toBe(404);
    await b.delete(other,{data:{name:foreign.name,version:1}});
    expect((await a.post('/api/auth/sign-out',{data:{}})).ok()).toBe(true);
    expect((await a.get('/api/projects')).status()).toBe(401);
  } finally {await a.dispose();await b.dispose();}
});
