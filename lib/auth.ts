import { betterAuth } from 'better-auth';
import { getPool } from './db';

export function makeAuth(forEnrollment = false) {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error('Set a random BETTER_AUTH_SECRET of at least 32 characters.');
  const baseURL = new URL(process.env.BETTER_AUTH_URL ?? '');
  if (baseURL.protocol !== 'https:' && !['localhost', '127.0.0.1', '[::1]'].includes(baseURL.hostname))
    throw new Error('Use HTTPS for a non-loopback origin.');
  return betterAuth({
    appName: 'FounderLab', baseURL: baseURL.origin, secret, trustedOrigins: [baseURL.origin],
    database: getPool(),
    emailAndPassword: { enabled: true, disableSignUp: !forEnrollment, minPasswordLength: 12, autoSignIn: false },
    session: { expiresIn: 60 * 60 * 24 * 7, cookieCache: { enabled: false } },
    advanced: { useSecureCookies: baseURL.protocol === 'https:' },
    rateLimit: { enabled: true, storage: 'database' }
  });
}
let webAuth: ReturnType<typeof makeAuth> | undefined;
export function auth() { return webAuth ??= makeAuth(); }
