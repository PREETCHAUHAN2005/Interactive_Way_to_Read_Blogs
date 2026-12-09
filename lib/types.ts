import type { Guide } from './catalog';

export type Project = {
  id: string; name: string; audience: string; problem: string; stage: string; goal: string; constraints: string;
  difficulty: string; version: number; created_at: string; updated_at: string;
};
export type Slot = { label: string; start: string; end: string };
export type Schedule = { timezone: string; from: string; to: string; before: Slot[]; after: Slot[] };
export type Answers = { values: Record<string, string>; schedule?: Schedule };
export type Attempt = { slug: string; guide_version: number; answers: Answers; status: 'draft' | 'complete';
  revision: number; created_at: string; updated_at: string; definition: Guide };
export type Experiment = { id: string; source_slug: string; guide_version: number; hypothesis: string; action: string; expected_signal: string;
  due_date: string | null; created_at: string };
export type Observation = { id: string; experiment_id: string; actual: string; next_step: string; created_at: string };
export type Detail = { project: Project; attempts: Attempt[]; experiments: Experiment[]; observations: Observation[] };
export type Summary = Project & { completed: number; drafts: number; plans: number; observations: number };
