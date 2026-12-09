import { sql, type SQL } from 'drizzle-orm';
import { database } from './db';
import { RequestError } from './http';
import { guideBySlug } from './catalog';
import { projectInput, editProjectInput, attemptInput, deleteInput, experimentInput, observationInput, validateAnswers } from './validation';
import type { Project, Detail, Attempt, Experiment, Observation, Summary } from './types';

function absent(): never { throw new RequestError(404, 'Project or record unavailable.'); }
function stale(): never { throw new RequestError(409, 'A newer version was saved. Keep your text and reload the saved version before retrying.'); }
function quota(): never { throw new RequestError(422, 'This workspace limit has been reached. Export finished work before starting another project.'); }
const projectColumns = sql.raw('p.id,p.name,p.audience,p.problem,p.stage,p.goal,p.constraints,p.difficulty,p.version,p.created_at,p.updated_at');
export async function listProjects(owner: string) {
  return (await database().execute<Summary>(sql`SELECT ${projectColumns},
    (SELECT count(*)::int FROM attempts a WHERE a.project_id=p.id AND a.status='complete') AS completed,
    (SELECT count(*)::int FROM attempts a WHERE a.project_id=p.id AND a.status='draft') AS drafts,
    (SELECT count(*)::int FROM experiments e WHERE e.project_id=p.id) AS plans,
    (SELECT count(*)::int FROM observations o JOIN experiments e ON e.id=o.experiment_id WHERE e.project_id=p.id) AS observations
    FROM projects p WHERE p.owner_id=${owner} ORDER BY p.updated_at DESC,p.id LIMIT 40`)).rows;
}
export async function createProject(owner: string, data: unknown) {
  const p = projectInput.parse(data);
  return database().transaction(async tx => {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtextextended(${owner}, 21))`);
    const existing = await tx.execute(sql`SELECT id FROM projects WHERE owner_id=${owner} AND id=${p.id}`);
    if (existing.rows.length) return { id: p.id };
    const size = await tx.execute<{ n: number }>(sql`SELECT count(*)::int AS n FROM projects WHERE owner_id=${owner}`);
    if (size.rows[0].n >= 40) quota();
    const row = await tx.execute(sql`INSERT INTO projects(id,owner_id,name,audience,problem,stage,goal,constraints,difficulty)
      VALUES(${p.id},${owner},${p.name},${p.audience},${p.problem},${p.stage},${p.goal},${p.constraints},${p.difficulty}) ON CONFLICT DO NOTHING RETURNING id`);
    if (!row.rows.length) absent();
    return { id: p.id };
  });
}
export async function getDetail(owner: string, id: string): Promise<Detail> {
  return database().transaction(async tx => {
    const row = await tx.execute<Project>(sql`SELECT ${projectColumns} FROM projects p WHERE p.id=${id} AND p.owner_id=${owner}`);
    const project = row.rows[0] ?? absent();
    const attempts = await tx.execute<Attempt>(sql`SELECT a.slug,a.guide_version,a.answers,a.status,a.revision,a.created_at,a.updated_at,g.definition
      FROM attempts a JOIN guide_versions g ON (g.slug,g.version)=(a.slug,a.guide_version) WHERE a.project_id=${id} ORDER BY a.updated_at DESC`);
    const experiments = await tx.execute<Experiment>(sql`SELECT id,source_slug,guide_version,hypothesis,action,expected_signal,due_date::text,created_at
      FROM experiments WHERE project_id=${id} ORDER BY created_at DESC,id`);
    const observations = await tx.execute<Observation>(sql`SELECT o.id,o.experiment_id,o.actual,o.next_step,o.created_at FROM observations o
      JOIN experiments e ON e.id=o.experiment_id WHERE e.project_id=${id} ORDER BY o.created_at,o.id`);
    return { project, attempts: attempts.rows, experiments: experiments.rows, observations: observations.rows };
  }, { isolationLevel: 'repeatable read', accessMode: 'read only' });
}
type Transaction = Parameters<Parameters<ReturnType<typeof database>['transaction']>[0]>[0];
async function withProject(owner: string, id: string, write: (tx: Transaction, project: Project) => Promise<boolean>) {
  return database().transaction(async tx => {
    const locked = await tx.execute<Project>(sql`SELECT ${projectColumns} FROM projects p WHERE p.owner_id=${owner} AND p.id=${id} FOR UPDATE`);
    const project = locked.rows[0] ?? absent();
    if (await write(tx, project)) await tx.execute(sql`UPDATE projects SET version=version+1,updated_at=now() WHERE id=${id}`);
    return { id };
  });
}
export async function updateProject(owner: string, id: string, data: unknown) {
  const input = editProjectInput.parse(data);
  return withProject(owner, id, async (tx, project) => {
    if (input.version !== project.version) stale();
    await tx.execute(sql`UPDATE projects SET name=${input.name}, audience=${input.audience}, problem=${input.problem},
      stage=${input.stage}, goal=${input.goal}, constraints=${input.constraints}, difficulty=${input.difficulty}
      WHERE id=${id} AND owner_id=${owner}`);
    return true;
  });
}
export async function saveAttempt(owner: string, id: string, data: unknown) {
  const a = attemptInput.parse(data);
  const guide = guideBySlug(a.slug);
  if (!guide || guide.version !== a.guide_version) throw new RequestError(422, 'Open the current exercise version to start a new draft.');
  const error = validateAnswers(a, guide);
  if (error) throw new RequestError(422, error);
  return withProject(owner, id, async tx => {
    const answers = JSON.stringify(a.answers);
    const result = a.revision === 0
      ? await tx.execute(sql`INSERT INTO attempts(project_id,slug,guide_version,status,answers) VALUES(${id},${a.slug},${a.guide_version},${a.status},${answers}::jsonb) ON CONFLICT DO NOTHING RETURNING revision`)
      : await tx.execute(sql`UPDATE attempts SET status=${a.status},answers=${answers}::jsonb,revision=revision+1,updated_at=now()
          WHERE project_id=${id} AND slug=${a.slug} AND guide_version=${a.guide_version} AND revision=${a.revision} RETURNING revision`);
    if (!result.rows.length) stale();
    return true;
  });
}
async function countUnder(tx: Transaction, query: SQL, maximum: number) {
  if ((await tx.execute<{ n: number }>(query)).rows[0].n >= maximum) quota();
}
export async function addExperiment(owner: string, id: string, data: unknown) {
  const e = experimentInput.parse(data);
  return withProject(owner, id, async tx => {
    if ((await tx.execute(sql`SELECT id FROM experiments WHERE id=${e.id} AND project_id=${id}`)).rows.length) return false;
    const attempt = await tx.execute(sql`SELECT 1 FROM attempts WHERE project_id=${id} AND slug=${e.source_slug} AND guide_version=${e.guide_version}`);
    if (!attempt.rows.length) throw new RequestError(422, 'Save the worksheet before adding its experiment.');
    await countUnder(tx, sql`SELECT count(*)::int n FROM experiments WHERE project_id=${id}`, 40);
    const result = await tx.execute(sql`INSERT INTO experiments(id,project_id,source_slug,guide_version,hypothesis,action,expected_signal,due_date)
      VALUES(${e.id},${id},${e.source_slug},${e.guide_version},${e.hypothesis},${e.action},${e.expected_signal},${e.due_date}) ON CONFLICT DO NOTHING RETURNING id`);
    if (!result.rows.length) absent();
    return true;
  });
}
export async function addObservation(owner: string, id: string, experiment: string, data: unknown) {
  const o = observationInput.parse(data);
  return withProject(owner, id, async tx => {
    if (!(await tx.execute(sql`SELECT id FROM experiments WHERE project_id=${id} AND id=${experiment}`)).rows.length) absent();
    if ((await tx.execute(sql`SELECT id FROM observations WHERE id=${o.id} AND experiment_id=${experiment}`)).rows.length) return false;
    await countUnder(tx, sql`SELECT count(*)::int n FROM observations WHERE experiment_id=${experiment}`, 20);
    const result = await tx.execute(sql`INSERT INTO observations(id,experiment_id,actual,next_step) VALUES(${o.id},${experiment},${o.actual},${o.next_step}) ON CONFLICT DO NOTHING RETURNING id`);
    if (!result.rows.length) absent();
    return true;
  });
}
export async function removeProject(owner: string, id: string, data: unknown) {
  const input = deleteInput.parse(data);
  return withProject(owner, id, async (tx, project) => {
    if (input.version !== project.version) stale();
    if (input.name !== project.name) throw new RequestError(422, 'Type the project name to confirm deletion.');
    await tx.execute(sql`DELETE FROM projects WHERE id=${id} AND owner_id=${owner}`);
    return false;
  });
}
