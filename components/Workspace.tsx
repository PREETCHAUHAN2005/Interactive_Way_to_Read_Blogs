'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { difficulties, stages } from '@/lib/catalog';
import type { Summary } from '@/lib/types';
import { useResource, request, message } from './request';
import { Loading, TextField, Select } from './Forms';

export function Workspace({ guide }: { guide?: string }) {
  const { data, error, reload } = useResource<Summary[]>('/api/projects');
  const [creating,setCreating] = useState(false);
  if (!data || error) return <Loading error={error} retry={reload}/>;
  return <><header className="page-title"><p className="eyebrow">Workspace</p><h1>Your projects</h1><p>Keep each question, worksheet and experiment with the project it belongs to.</p></header>
    {guide && <p className="notice">Choose a project for this exercise or create one below.</p>}
    {data.length > 0 && <div className="catalog-list">{data.map(p=><Link key={p.id} className="list-row" href={'/workspace/'+p.id+(guide ? '?guide='+encodeURIComponent(guide) : '')}><div><small>{p.stage}</small><h3>{p.name}</h3><p>{p.problem}</p></div><span>{p.plans} plans →</span></Link>)}</div>}
    {creating || data.length === 0 ? <CreateProject guide={guide}/> : <button className="button" onClick={()=>setCreating(true)}>New project</button>}</>;
}
function CreateProject({ guide }: { guide?: string }) {
  const router = useRouter();
  const [values,setValues] = useState({ name:'', audience:'', problem:'', goal:'', constraints:'', stage:'Exploring', difficulty:'Finding a problem' });
  const [id] = useState(()=>crypto.randomUUID()), [busy,setBusy]=useState(false), [error,setError]=useState('');
  function update(key: keyof typeof values,v: string) { setValues(prev=>({...prev,[key]:v})); }
  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError('');
    try { await request('/api/projects',{id,...values}); router.push('/workspace/'+id+(guide ? '?guide='+encodeURIComponent(guide) : '')); }
    catch(e) { setError(message(e)); setBusy(false); }
  }
  return <form className="form-card narrow" onSubmit={submit}><h2>Create a project</h2>
    <TextField label="Project name" compact max={160} value={values.name} onChange={v=>update('name',v)} required/>
    <TextField label="Audience" compact max={160} value={values.audience} onChange={v=>update('audience',v)} required/>
    <TextField label="Problem you are exploring" value={values.problem} onChange={v=>update('problem',v)} required/>
    <div className="columns"><Select label="Project stage" value={values.stage} options={stages} change={v=>update('stage',v)}/><Select label="Current difficulty" value={values.difficulty} options={difficulties} change={v=>update('difficulty',v)}/></div>
    <TextField label="Goal" value={values.goal} onChange={v=>update('goal',v)}/><TextField label="Constraints" value={values.constraints} onChange={v=>update('constraints',v)}/>
    <button disabled={busy} className="button">{busy?'Creating…':'Create project'}</button><p role="status">{error}</p></form>;
}
