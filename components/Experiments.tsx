'use client';
import { useState, type FormEvent } from 'react';
import type { Attempt, Detail, Experiment } from '@/lib/types';
import { TextField } from './Forms';
import { message, request } from './request';

type PlanDraft = { hypothesis?: string; action?: string; signal: string; date: string };

export function Plan({ id, attempt, refresh }: { id: string; attempt: Attempt; refresh: () => Promise<void> }) {
  const [draft, setDraft] = useState<PlanDraft>({ signal: '', date: '' });
  const [requestId, setRequestId] = useState(() => crypto.randomUUID());
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  // Untouched fields follow their worksheet. A newer worksheet revision must preserve a user's plan edits.
  const hypothesis = draft.hypothesis ?? attempt.answers.values.assumption ?? '';
  const action = draft.action ?? attempt.answers.values.next ?? '';

  function edit(field: keyof PlanDraft, value: string) {
    setDraft(previous => ({ ...previous, [field]: value }));
    setStatus('Unsaved plan');
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      await request('/api/projects/' + id + '/experiments', {
        id: requestId, source_slug: attempt.slug, guide_version: attempt.guide_version,
        hypothesis, action, expected_signal: draft.signal, due_date: draft.date || null
      });
      setRequestId(crypto.randomUUID());
      setDraft({ hypothesis: '', action: '', signal: '', date: '' });
      setStatus('Experiment saved.');
      await refresh();
    } catch (error) {
      setStatus(message(error));
    } finally {
      setBusy(false);
    }
  }

  return <form className="form-card" onSubmit={submit}>
    <p className="eyebrow">Experiment plan</p><h2>Test an assumption</h2>
    <p>Edit the hypothesis and decide what you will look for before you begin.</p>
    <fieldset className="flat" disabled={busy}>
      <TextField label="Hypothesis" value={hypothesis} onChange={value => edit('hypothesis', value)} required/>
      <TextField label="Proposed action" value={action} onChange={value => edit('action', value)} required/>
      <TextField label="Expected signal" value={draft.signal} onChange={value => edit('signal', value)} required/>
      <TextField label="Target date (optional)" compact type="date" value={draft.date} onChange={value => edit('date', value)}/>
      <button className="button">Save experiment</button>
    </fieldset>
    <p role="status">{busy ? 'Saving…' : status}</p>
  </form>;
}
function ObservationForm({ project, experiment, refresh }: { project: string; experiment: string; refresh: () => Promise<void> }) {
  const [actual,A]=useState(''),[next,N]=useState(''),[status,S]=useState(''),[busy,B]=useState(false),[token,T]=useState(()=>crypto.randomUUID());
  async function submit(e: FormEvent) {
    e.preventDefault(); B(true);
    try { await request('/api/projects/'+project+'/experiments/'+experiment+'/observations',{id:token,actual,next_step:next});
      A(''); N(''); T(crypto.randomUUID()); S('Observation saved.'); await refresh();
    } catch(e) { S(message(e)); } finally { B(false); }
  }
  return <form onSubmit={submit}><fieldset className="flat" disabled={busy}><TextField label="Actual observation" value={actual} onChange={A} required/>
    <TextField label="What will you investigate next?" value={next} onChange={N} required/><button className="secondary">Save observation</button></fieldset><p role="status">{busy?'Saving…':status}</p></form>;
}
export function ExperimentLog({ detail, refresh }: { detail: Detail; refresh: () => Promise<void> }) {
  return <section id="experiments"><h2>Experiment log</h2>{!detail.experiments.length && <p className="empty">Saved plans and observations will appear here.</p>}
    {detail.experiments.map((e: Experiment)=><article id={'experiment-'+e.id} key={e.id} className="form-card"><p className="eyebrow">Hypothesis{e.due_date && ' · Due '+e.due_date}</p><h3>{e.hypothesis}</h3>
    <div className="comparison"><div><h4>Planned action</h4><p>{e.action}</p></div><div><h4>Expected signal</h4><p>{e.expected_signal}</p></div></div>
    {detail.observations.filter(o=>o.experiment_id===e.id).map(o=><div className="result" key={o.id}><h4>Observed · {o.created_at.slice(0,10)}</h4><p>{o.actual}</p><h4>Next investigation</h4><p>{o.next_step}</p></div>)}
    <details><summary>Record an observation</summary><ObservationForm project={detail.project.id} experiment={e.id} refresh={refresh}/></details></article>)}</section>;
}
