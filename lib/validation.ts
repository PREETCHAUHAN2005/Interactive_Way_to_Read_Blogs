import { validQuantity } from './calculations';
import { z } from 'zod';
import { difficulties, stages, type Guide } from './catalog';

const short = z.string().trim().min(1).max(160);
const note = z.string().trim().max(1600);
export const uuid = z.uuid();
export const projectInput = z.strictObject({
  id: uuid, name: short, audience: short, problem: note.min(1), stage: z.enum(stages),
  goal: note, constraints: note, difficulty: z.enum(difficulties)
});
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const slot = z.strictObject({ label: z.string().trim().min(1).max(80), start: time, end: time });
export const scheduleInput = z.strictObject({
  timezone: z.string().max(100).refine(value => {
    try { if (!value) return false; new Intl.DateTimeFormat('en', { timeZone: value }); return true; } catch { return false; }
  }, 'Choose a valid IANA timezone.'),
  from: time, to: time, before: z.array(slot).max(24), after: z.array(slot).max(24)
}).superRefine((s, ctx) => {
  if (s.to <= s.from) ctx.addIssue({ code: 'custom', message: 'End the work window after it begins.' });
  for (const item of [...s.before, ...s.after]) if (item.end <= item.start || item.start < s.from || item.end > s.to)
    ctx.addIssue({ code: 'custom', message: 'Each commitment must fit inside the work window and end after it starts.' });
});
const version = z.number().int().min(1).max(2147483646);
export const editProjectInput = projectInput.omit({ id: true }).extend({ version });
export const attemptInput = z.strictObject({
  slug: z.string().max(64), guide_version: version, revision: z.number().int().min(0).max(2147483646),
  status: z.enum(['draft', 'complete']),
  answers: z.strictObject({ values: z.record(z.string().max(50), note).refine(v => Object.keys(v).length <= 20), schedule: scheduleInput.optional() })
});
export function validateAnswers(input: z.infer<typeof attemptInput>, guide: Guide) {
  const values = input.answers.values;
  if (Object.keys(values).some(key => !guide.fields.some(f => f.key === key))) return 'This field is outside the saved exercise definition.';
  for (const field of guide.fields) if (field.numeric && values[field.key] && !validQuantity(field.key, values[field.key]))
    return 'Check the range and units for “' + field.label + '”.';
  if (input.status === 'complete') {
    const missing = guide.fields.find(f => f.required && !values[f.key]?.trim());
    if (missing) return 'Complete the field “' + missing.label + '”.';
  }
  if (guide.slug !== 'makersschedule' && input.answers.schedule) return 'Unexpected schedule for this exercise.';
  if (guide.slug === 'makersschedule' && input.status === 'complete' && !input.answers.schedule) return 'Add a work window and timezone.';
  return null;
}
export const experimentInput = z.strictObject({
  id: uuid, source_slug: z.string().max(64), guide_version: version, hypothesis: note.min(1), action: note.min(1),
  expected_signal: note.min(1), due_date: z.iso.date().nullable()
});
export const observationInput = z.strictObject({ id: uuid, actual: note.min(1), next_step: note.min(1) });
export const deleteInput = z.strictObject({ name: short, version });
