'use client';
import { useState } from 'react';
import { type Guide } from '@/lib/catalog';
import type { Answers, Attempt, Project } from '@/lib/types';
import { request, message, ApiError } from './request';
import { CapacityResult, ScheduleTool, blankSchedule } from './LabTools';
import { TextField } from './Forms';
export function Worksheet({ project, guide, saved, refresh }: { project: Project; guide: Guide; saved?: Attempt; refresh: () => Promise<void> }) {
  const [answers,setAnswers] = useState<Answers>(saved?.answers ?? {values: guide.slug === 'startupideas' ? { audience: project.audience, situation: project.problem } : {}, ...(guide.slug === 'makersschedule' ? {schedule:blankSchedule()} : {})});
  const [status,setStatus] = useState(saved ? 'Saved · '+saved.status : 'New worksheet');
  const [busy,setBusy] = useState(false), [conflict,setConflict]=useState(false);
  function changed(next: Answers) { setAnswers(next); setStatus('Unsaved edits'); }
  async function save(state: 'draft' | 'complete') {
    setBusy(true);
    try {
      await request('/api/projects/'+project.id+'/attempts',{ slug:guide.slug, guide_version:guide.version, revision:saved?.revision ?? 0, status:state, answers });
      setStatus('Saved · '+state); await refresh();
    } catch(e) { setStatus(message(e)); setConflict(e instanceof ApiError && e.status===409); }
    finally { setBusy(false); }
  }
  return <section className="form-card"><p className="eyebrow">Original exercise · version {guide.version}</p><h2>{guide.activity}</h2>
    <fieldset disabled={busy} className="flat">{guide.slug==='makersschedule' && answers.schedule && <ScheduleTool schedule={answers.schedule} change={schedule=>changed({...answers,schedule})}/>}{guide.fields.map(field=><div key={field.key}>{field.group && <h3 className="field-group">{field.group}</h3>}
      <TextField compact={field.numeric} label={field.label} hint={field.hint} value={answers.values[field.key] ?? ''} onChange={v=>changed({...answers,values:{...answers.values,[field.key]:v}})}/></div>)}
    {guide.slug==='ds' && <CapacityResult values={answers.values}/>}<div className="actions"><button className="button" onClick={()=>save('complete')}>Complete worksheet</button><button className="secondary" onClick={()=>save('draft')}>Save draft</button></div></fieldset>
    <p role="status">{busy ? 'Saving…' : status}</p>{conflict && <button className="secondary" onClick={()=>{if(window.confirm('Replace these edits with the saved version?')) void refresh();}}>Reload saved version</button>}</section>;
}
