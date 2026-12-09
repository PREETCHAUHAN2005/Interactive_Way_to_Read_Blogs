import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { stdin, stdout } from 'node:process';
import { makeAuth } from '../lib/auth';
import { getPool } from '../lib/db';

let muted = false;
const output = new Writable({ write(chunk, _encoding, done) { if (!muted) stdout.write(chunk); done(); } });
const input = createInterface({ input: stdin, output, terminal: Boolean(stdin.isTTY) });
try {
  const email = (process.env.FOUNDERLAB_ENROLL_EMAIL || await input.question('Email: ')).trim();
  const name = process.env.FOUNDERLAB_ENROLL_NAME || await input.question('Display name: ');
  let password = process.env.FOUNDERLAB_ENROLL_PASSWORD;
  if (!password) {
    if (!stdin.isTTY) throw new Error('Use the interactive terminal or enrollment environment variables.');
    stdout.write('Password (12–128 characters, hidden): ');
    muted = true;
    password = await input.question('');
    muted = false;
    stdout.write('\n');
  }
  await makeAuth(true).api.signUpEmail({ body: { email, name, password } });
  console.log('Account created. Sign in from the workspace.');
} catch { console.error('Enrollment failed. Check the database, unique email and password length.'); process.exitCode = 1; }
finally { input.close(); await getPool().end(); }
