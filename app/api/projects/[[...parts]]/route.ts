import { owner, bodyText, failure, json, limitWrites, parseJSON, privateHeaders, RequestError } from '@/lib/http';
import { addExperiment, addObservation, createProject, getDetail, listProjects, removeProject, saveAttempt, updateProject } from '@/lib/projects';
import { uuid } from '@/lib/validation';

export const dynamic = 'force-dynamic';
type Context = { params: Promise<{ parts?: string[] }> };
async function handle(req: Request, ctx: Context) {
  try {
    const who = await owner(req);
    const parts = (await ctx.params).parts ?? [];
    const [id, kind, experiment, child] = parts;
    if ((id && !uuid.safeParse(id).success) || (experiment && !uuid.safeParse(experiment).success)) throw new RequestError(404, 'Record unavailable.');
    if (req.method === 'GET') {
      if (!parts.length) return json(await listProjects(who));
      if (parts.length === 1) return json(await getDetail(who, id));
      if (parts.length === 2 && kind === 'export') return new Response(JSON.stringify({ format: 1, ...await getDetail(who, id) }, null, 2), {
        headers: { ...privateHeaders, 'Content-Type': 'application/json', 'Content-Disposition': 'attachment; filename="founderlab-project.json"' }
      });
    } else {
      const data = parseJSON(await bodyText(req));
      limitWrites('user:' + who);
      if (req.method === 'PATCH' && parts.length === 1) return json(await updateProject(who, id, data));
      if (req.method === 'DELETE' && parts.length === 1) return json(await removeProject(who, id, data));
      if (req.method === 'POST') {
        if (!parts.length) return json(await createProject(who, data), 201);
        if (parts.length === 2 && kind === 'attempts') return json(await saveAttempt(who, id, data));
        if (parts.length === 2 && kind === 'experiments') return json(await addExperiment(who, id, data), 201);
        if (parts.length === 4 && kind === 'experiments' && child === 'observations') return json(await addObservation(who, id, experiment, data), 201);
      }
    }
    return json({ error: 'Record unavailable.' }, 404);
  } catch (error) { return failure(error); }
}
export { handle as GET, handle as POST, handle as PATCH, handle as DELETE };
