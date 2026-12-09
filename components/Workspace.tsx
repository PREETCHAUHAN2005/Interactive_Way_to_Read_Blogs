'use client';
import Link from 'next/link';
import { useState } from 'react';
import { ProjectForm } from './ProjectForm';
import type { Summary } from '@/lib/types';
import { useResource } from './request';
import { Loading } from './Forms';

export function Workspace({ guide }: { guide?: string }) {
  const { data, error, reload } = useResource<Summary[]>('/api/projects');
  const [creating,setCreating] = useState(false);
  if (!data || error) return <Loading error={error} retry={reload}/>;
  return <><header className="page-title"><p className="eyebrow">Workspace</p><h1>Your projects</h1><p>Keep each question, worksheet and experiment with the project it belongs to.</p></header>
    {guide && <p className="notice">Choose a project for this exercise or create one below.</p>}
    {data.length > 0 && <div className="catalog-list">{data.map(p=><Link key={p.id} className="list-row" href={'/workspace/'+p.id+(guide ? '?guide='+encodeURIComponent(guide) : '')}><div><small>{p.stage}</small><h3>{p.name}</h3><p>{p.problem}</p></div><span>{p.plans} plans →</span></Link>)}</div>}
    {creating || data.length === 0 ? <ProjectForm guide={guide}/> : <button className="button" onClick={()=>setCreating(true)}>New project</button>}</>;
}
