import { expect, type APIRequestContext } from '@playwright/test';
import { setTimeout as delay } from 'node:timers/promises';

export async function signIn(client: APIRequestContext, email: string, password: string) {
  const origin = process.env.BETTER_AUTH_URL ?? 'http://127.0.0.1:3000';
  const send = () => client.post('/api/auth/sign-in/email', { headers: { Origin: origin }, data: { email, password } });
  let response = await send();
  // Browser journeys share a loopback address. Honor the real auth limiter on a busy test run.
  if (response.status() === 429) {
    const headers = response.headers();
    const seconds = Number(headers['retry-after'] ?? headers['x-retry-after'] ?? 11);
    if (Number.isFinite(seconds) && seconds >= 0 && seconds <= 20) {
      await delay((seconds + 1) * 1000);
      response = await send();
    }
  }
  expect(response.status()).toBe(200);
}
