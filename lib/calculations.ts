import type { Slot } from './types';

function quantity(value: string | undefined, max: number, whole: boolean) {
  const pattern = whole ? /^\d{1,6}$/ : /^\d{1,3}(\.\d{1,2})?$/;
  if (!value || !pattern.test(value) || Number(value) > max) return null;
  return Number(value);
}
export function capacity(values: Record<string, string>) {
  const users = quantity(values.users, 10000, true), perUser = quantity(values.minutes, 10080, true);
  const hours = quantity(values.hours, 168, false), fixed = quantity(values.fixed, 168, false);
  if (users === null || perUser === null || hours === null || fixed === null) return null;
  const work = users * perUser;
  return { work, remaining: Math.round((hours - fixed) * 60 - work) };
}
export function validQuantity(key: string, text: string) {
  const bounds: Record<string, [number,boolean]> = {users:[10000,true],minutes:[10080,true],hours:[168,false],fixed:[168,false]};
  return key in bounds && quantity(text, ...bounds[key]) !== null;
}
function minute(value: string) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return NaN;
  const [h,m] = value.split(':').map(Number);
  return h*60+m;
}
export function freeBlocks(from: string, to: string, slots: Slot[]) {
  const start = minute(from), end = minute(to);
  const busy = slots.map(s=>[minute(s.start), minute(s.end)]).sort((a,b)=>a[0]-b[0]);
  if (![start,end,...busy.flat()].every(Number.isFinite) || end <= start || busy.some(([s,e])=>s<start || e>end || s>=e)) return null;
  const gaps: { start: number; end: number }[] = [];
  let cursor = start;
  for (const [s,e] of busy) {
    if (s>cursor) gaps.push({start:cursor,end:s});
    cursor = Math.max(cursor,e);
  }
  if (cursor<end) gaps.push({start:cursor,end});
  return { gaps, longest: Math.max(0,...gaps.map(b=>b.end-b.start)), total:gaps.reduce((n,b)=>n+b.end-b.start,0) };
}
export function clock(minutes: number) { return String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0'); }
