'use client';
import { useId, useState, type FormEvent } from 'react';
import { applyTheme, type Preference } from './theme';
import { ApiError, message, request } from './request';
export function TextField({ label, value, onChange, hint, required = false, compact = false, max = 1600, type = 'text' }: {
  label: string; value: string; onChange: (v: string) => void; hint?: string; required?: boolean; compact?: boolean; max?: number; type?: string;
}) {
  const id = useId();
  const common = { id, value, required, maxLength: max, 'aria-describedby': hint ? id+'-hint' : undefined };
  return <div className="field"><label htmlFor={id}>{label}</label>{compact
    ? <input {...common} type={type} onChange={e => onChange(e.target.value)}/>
    : <textarea {...common} rows={2} onChange={e => onChange(e.target.value)}/>}
    {hint && <small id={id+'-hint'}>{hint}</small>}</div>;
}
export function Select({ label, value, options, change }: { label: string; value: string; options: readonly string[]; change: (v: string) => void }) {
  return <label className="field">{label}<select aria-label={label} value={value} onChange={e=>change(e.target.value)}>{options.map(x=><option key={x}>{x}</option>)}</select></label>;
}
export function SignIn({ done }: { done: () => void }) {
  const [status, setStatus] = useState(''), [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const fields = new FormData(e.currentTarget); setBusy(true); setStatus('');
    try { await request('/api/auth/sign-in/email', { email: fields.get('email'), password: fields.get('password') });
      const preference=await request<Preference>('/api/preferences').catch(()=>null);
      if(preference?.theme) applyTheme(preference.theme);
      done(); }
    catch (error) { setStatus(message(error)); } finally { setBusy(false); }
  }
  return <section className="form-card narrow"><p className="eyebrow">Private workspace</p><h1>Sign in</h1><p>Use the account enrolled by your workspace operator.</p><form onSubmit={submit}>
    <label className="field">Email<input type="email" autoComplete="username" name="email" required maxLength={254}/></label>
    <label className="field">Password<input type="password" name="password" autoComplete="current-password" required maxLength={128}/></label>
    <button className="button" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button><p role="status">{status}</p></form></section>;
}
export function Loading({ error, retry }: { error?: ApiError; retry: () => void }) {
  if (error?.status === 401) return <SignIn done={retry}/>;
  return <div className="form-card" role="status">{error ? <>{error.message} <button className="secondary" onClick={retry}>Try again</button></> : 'Opening your workspace…'}</div>;
}
