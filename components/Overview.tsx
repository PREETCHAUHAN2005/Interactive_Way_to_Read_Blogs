'use client';
import Link from 'next/link';
import { useState } from 'react';
import type { Summary } from '@/lib/types';
import { useResource } from './request';
import { Loading } from './Forms';
export function Progress() {
  const {data,error,reload}=useResource<Summary[]>('/api/projects');
  if (!data || error) return <Loading error={error} retry={reload}/>;
  const labels=[['completed','Completed worksheets'],['drafts','Saved drafts'],['plans','Experiment plans'],['observations','Observations']] as const;
  return <><header className="page-title"><p className="eyebrow">Progress</p><h1>Work you can revisit</h1><p>Each completion belongs to a saved exercise version. An observation records something you entered after planning a test.</p></header>
    <div className="metrics form-card">{labels.map(([key,label])=><div key={key}><strong>{data.reduce((n,p)=>n+p[key],0)}</strong><span>{label}</span></div>)}</div>
    <h2>By project</h2>{data.length ? data.map(p=><Link className="list-row" key={p.id} href={'/workspace/'+p.id}><h3>{p.name}</h3><span>{p.completed} complete · {p.observations} observations →</span></Link>) : <p className="empty">Create your first project to start recording work. <Link href="/workspace">Open workspace</Link></p>}</>;
}
type Item={id:string;project_id:string;project_name:string;hypothesis:string;expected_signal:string;observations:number;due_date:string|null};
export function Experiments() {
  const [page,setPage]=useState(1), {data,error,reload}=useResource<{items:Item[];hasNext:boolean}>('/api/experiments?page='+page);
  if (!data || error) return <Loading error={error} retry={reload}/>;
  return <><header className="page-title"><p className="eyebrow">Experiments</p><h1>Your experiment log</h1><p>Open a plan to compare the signal you expected with what actually happened.</p></header>
    {data.items.length ? <div className="catalog-list">{data.items.map(e=><Link className="list-row" key={e.id} href={'/workspace/'+e.project_id+'?view=experiments#experiment-'+e.id}>
      <div><small>{e.project_name}{e.due_date && ' · Due '+e.due_date}</small><h3>{e.hypothesis}</h3><p>{e.expected_signal}</p></div><span>{e.observations} observations →</span></Link>)}</div>
      : <p className="empty">Your first plan starts in a project worksheet. <Link href="/workspace">Open workspace</Link></p>}
    {(page>1||data.hasNext) && <div className="actions"><button className="secondary" disabled={page===1} onClick={()=>setPage(page-1)}>Previous</button><span>Page {page}</span><button className="secondary" disabled={!data.hasNext} onClick={()=>setPage(page+1)}>Next</button></div>}</>;
}
