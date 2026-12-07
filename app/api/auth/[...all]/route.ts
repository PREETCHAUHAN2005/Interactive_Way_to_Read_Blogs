import { auth } from '@/lib/auth';
import { bodyText, failure, json, limitWrites, parseJSON, privateHeaders } from '@/lib/http';

type Context = { params: Promise<{ all: string[] }> };
async function handle(req: Request, ctx: Context) {
  try {
    const path = (await ctx.params).all.join('/');
    if (req.method === 'GET' && path !== 'get-session') return json({ error: 'Unavailable' }, 404);
    if (req.method === 'POST' && !['sign-in/email', 'sign-out'].includes(path)) return json({ error: 'Unavailable' }, 404);
    let input = req;
    if (req.method === 'POST') {
      const raw = await bodyText(req);
      const parsed = parseJSON(raw);
      if (path === 'sign-in/email') {
        limitWrites('sign-in-all', 120);
        const email = typeof parsed === 'object' && parsed && 'email' in parsed ? String(parsed.email).slice(0, 254).trim().toLowerCase() : '';
        limitWrites('sign-in:' + email, 12, 300000);
      }
      input = new Request(req.url, { method: 'POST', headers: req.headers, body: raw });
    }
    const res = await auth().handler(input);
    for (const [key, value] of Object.entries(privateHeaders)) res.headers.set(key, value);
    return res;
  } catch (error) { return failure(error); }
}
export { handle as GET, handle as POST };
