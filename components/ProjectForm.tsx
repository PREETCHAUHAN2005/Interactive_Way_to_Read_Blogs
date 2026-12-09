'use client';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { difficulties, stages } from '@/lib/catalog';
import type { Project } from '@/lib/types';
import { TextField, Select } from './Forms';
import { message, request } from './request';

type Values = Pick<Project, 'name'|'audience'|'problem'|'goal'|'constraints'|'stage'|'difficulty'>;
const empty: Values = {name:'', audience:'', problem:'', goal:'', constraints:'', stage:'Exploring', difficulty:'Finding a problem'};

export function ProjectForm({ guide, existing, onFinish }: {
  guide?: string; existing?: Project; onFinish?: () => Promise<void>;
}) {
  const router = useRouter();
  const [values, setValues] = useState<Values>(() => existing ? {
    name:existing.name, audience:existing.audience, problem:existing.problem, goal:existing.goal,
    constraints:existing.constraints, stage:existing.stage, difficulty:existing.difficulty
  } : empty);
  const [id] = useState(() => existing?.id ?? crypto.randomUUID());
  const [version] = useState(existing?.version);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  function change(key: keyof Values, value: string) {
    setValues(previous => ({ ...previous, [key]: value }));
    setFeedback('Unsaved edits');
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      if (existing) {
        await request('/api/projects/'+id, { ...values, version }, 'PATCH');
        await onFinish?.();
      } else {
        await request('/api/projects', { ...values, id });
        router.push('/workspace/'+id+(guide?'?guide='+encodeURIComponent(guide):''));
      }
    } catch (error) {
      setFeedback(message(error));
    } finally {
      setBusy(false);
    }
  }
  return <form className="form-card narrow" onSubmit={submit}>
    <h2>{existing?'Edit project brief':'Create a project'}</h2>
    <fieldset className="flat" disabled={busy}>
      <TextField label="Project name" compact max={160} value={values.name} onChange={v=>change('name',v)} required/>
      <TextField label="Audience" compact max={160} value={values.audience} onChange={v=>change('audience',v)} required/>
      <TextField label="Problem you are exploring" value={values.problem} onChange={v=>change('problem',v)} required/>
      <div className="columns">
        <Select label="Project stage" value={values.stage} options={stages} change={v=>change('stage',v)}/>
        <Select label="Current difficulty" value={values.difficulty} options={difficulties} change={v=>change('difficulty',v)}/>
      </div>
      <TextField label="Goal" value={values.goal} onChange={v=>change('goal',v)}/>
      <TextField label="Constraints" value={values.constraints} onChange={v=>change('constraints',v)}/>
      <div className="actions">
        <button className="button">{existing?'Save project brief':'Create project'}</button>
        {existing && <button className="secondary" type="button" onClick={()=>void onFinish?.()}>Cancel edits</button>}
      </div>
    </fieldset>
    <p role="status">{busy?'Saving…':feedback}</p>
  </form>;
}

export function ProjectBrief({ project, reload }: { project: Project; reload: () => Promise<void> }) {
  const [editing, setEditing] = useState(false);
  async function finish() {
    await reload();
    setEditing(false);
  }
  return <details className="form-card">
    <summary>Project brief</summary>
    {editing ? <ProjectForm existing={project} onFinish={finish}/> : <>
      <dl className="brief">
        <dt>Audience</dt><dd>{project.audience}</dd>
        <dt>Stage</dt><dd>{project.stage}</dd>
        <dt>Current difficulty</dt><dd>{project.difficulty}</dd>
        <dt>Goal</dt><dd>{project.goal || 'Unspecified'}</dd>
        <dt>Constraints</dt><dd>{project.constraints || 'Unspecified'}</dd>
      </dl>
      <button className="secondary" onClick={()=>setEditing(true)}>Edit brief</button>
    </>}
  </details>;
}
