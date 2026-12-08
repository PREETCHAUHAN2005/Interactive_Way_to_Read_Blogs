'use client';
import Link from 'next/link';
import { useState } from 'react';
import { guides, guideBySlug, recommend } from '@/lib/catalog';
import type { Detail } from '@/lib/types';
import { useResource, request, message } from './request';
import { Loading } from './Forms';
import { ProjectBrief } from './ProjectForm';
import { Worksheet } from './Worksheet';
import { ExperimentLog, Plan } from './Experiments';
export function ProjectDetail({ id, initialGuide, log }: { id: string; initialGuide?: string; log: boolean }) {
  const { data, error, reload } = useResource<Detail>('/api/projects/'+id);
  const [chosen,choose] = useState(initialGuide), [confirm,C]=useState(''), [status,S]=useState('');
  if (!data || error?.status===401) return <Loading error={error} retry={reload}/>;
  const {project,attempts} = data;
  const rec = recommend(project), guide = guideBySlug(chosen ?? '') ?? rec.guide;
  const attempt = attempts.find(a=>a.slug===guide.slug && a.guide_version===guide.version);
  async function remove() {
    try { await request('/api/projects/'+id,{ name:confirm,version:project.version },'DELETE'); window.location.assign('/workspace'); }
    catch(e) { S(message(e)); }
  }
  return <><Link href="/workspace">← All projects</Link><header className="page-title"><p className="eyebrow">{project.stage}</p><h1>{project.name}</h1><p>{project.problem}</p></header>
    {error && <p role="alert">{error.message} <button onClick={reload}>Retry load</button></p>}
    <ProjectBrief project={project} reload={reload}/>
    {log ? <><Link className="button quiet" href={'/workspace/'+id}>Open project worksheets</Link><ExperimentLog detail={data} refresh={reload}/></> :
    <><aside className="recommend"><div><p className="eyebrow">Recommended guide</p><h2>{rec.guide.title}</h2><p>{rec.reasons.join(' ') || 'A short starting exercise for an exploratory project.'}</p></div><Link href={'/explore/'+rec.guide.slug}>Open guide ↗</Link></aside>
    <label className="field narrow">Choose an exercise<select aria-label="Choose an exercise" value={guide.slug} onChange={e=>choose(e.target.value)}>{guides.map(g=><option key={g.slug} value={g.slug}>{g.activity}</option>)}</select></label>
    <div className="work-grid"><div><Worksheet key={guide.slug+':'+guide.version+':'+(attempt?.revision??0)} project={project} guide={guide} saved={attempt} refresh={reload}/></div>
    <aside>{attempt ? <Plan key={guide.slug+':'+guide.version} id={id} attempt={attempt} refresh={reload}/> : <div className="form-card"><h3>Your next experiment</h3><p>Save a worksheet to turn an assumption into an editable plan.</p></div>}
    <div className="form-card"><h3>Original source</h3><p>{guide.title} · Paul Graham</p><a href={guide.url} target="_blank" rel="noreferrer">Read the original essay ↗</a></div></aside></div>
    <ExperimentLog detail={data} refresh={reload}/></>}
    {attempts.filter(a=>guideBySlug(a.slug)?.version!==a.guide_version).map(a=><details key={a.slug+a.guide_version}><summary>{a.definition.activity} · archived version {a.guide_version}</summary><pre>{JSON.stringify(a.answers,null,2)}</pre></details>)}
    <details className="form-card"><summary>Project data</summary><p>Download the project, exercises, plans and observations.</p><a className="secondary" href={'/api/projects/'+id+'/export'} download>Export project JSON</a>
    <h3>Delete this project</h3><p>Deletion removes its worksheets, experiments and observations. Type the exact project name to confirm.</p>
    <label className="field">Project name to confirm<input value={confirm} onChange={e=>C(e.target.value)}/></label><button className="danger" disabled={confirm!==project.name} onClick={remove}>Delete project</button><p role="status">{status}</p></details></>;
}
