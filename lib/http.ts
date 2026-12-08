import { ZodError } from 'zod';
import { auth } from './auth';

export class RequestError extends Error {
  constructor(readonly status: number, message: string, readonly retryAfter?: number) { super(message); }
}
export const privateHeaders = { 'Cache-Control': 'private, no-store', Vary: 'Cookie' };
export function json(value: unknown, status = 200) { return Response.json(value, { status, headers: privateHeaders }); }
export function failure(error: unknown) {
  if (error instanceof RequestError) {
    const response = json({ error: error.message }, error.status);
    if (error.retryAfter) response.headers.set('Retry-After', String(error.retryAfter));
    return response;
  }
  if (error instanceof ZodError) {
    const first = error.issues[0];
    return json({ error: [first.path.join('.'), first.message].filter(Boolean).join(' — ') }, 422);
  }
  console.error(JSON.stringify({ event: 'request_failed', kind: error instanceof Error ? error.name : 'Unknown' }));
  return json({ error: 'The request could not be completed. Your edits are still here. Try again.' }, 500);
}
export async function owner(req: Request) {
  const session = await auth().api.getSession({ headers: req.headers });
  if (!session) throw new RequestError(401, 'Sign in to open your workspace.');
  return session.user.id;
}
export function checkOrigin(req: Request) {
  if (req.headers.get('origin') !== new URL(process.env.BETTER_AUTH_URL!).origin)
    throw new RequestError(403, 'This request must come from your workspace.');
}
export async function bodyText(req: Request) {
  checkOrigin(req);
  if (req.headers.get('content-type')?.split(';')[0].trim() !== 'application/json')
    throw new RequestError(415, 'Use a JSON request.');
  const limit = 48 * 1024;
  if (Number(req.headers.get('content-length')) > limit) throw new RequestError(413, 'This form is too large.');
  const reader = req.body?.getReader();
  const decoder = new TextDecoder();
  let size = 0, result = '';
  if (reader) {
    try {
      while (true) {
        const part = await reader.read();
        if (part.done) break;
        size += part.value.byteLength;
        if (size > limit) { await reader.cancel(); throw new RequestError(413, 'This form is too large.'); }
        result += decoder.decode(part.value, { stream: true });
      }
    } finally { reader.releaseLock(); }
  }
  return result + decoder.decode();
}
export function parseJSON(raw: string): unknown {
  try { return JSON.parse(raw); } catch { throw new RequestError(400, 'Enter a valid JSON document.'); }
}
const buckets = new Map<string, { count: number; until: number }>();
export function limitWrites(key: string, maximum = 75, window = 60000) {
  const now = Date.now();
  const entry = buckets.get(key);
  if (entry && entry.until > now) {
    if (entry.count >= maximum) throw new RequestError(429, 'Too many attempts. Wait a moment and try again.', Math.max(1, Math.ceil((entry.until - now) / 1000)));
    entry.count++;
    return;
  }
  for (const [id, bucket] of buckets) if (bucket.until <= now) buckets.delete(id);
  if (buckets.size >= 5000) throw new RequestError(429, 'The workspace is busy. Try again shortly.', 60);
  buckets.set(key, { count: 1, until: now + window });
}
