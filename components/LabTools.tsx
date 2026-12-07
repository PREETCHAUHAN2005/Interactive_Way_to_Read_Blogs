'use client';
import { useState } from 'react';
import { capacity, clock, freeBlocks } from '@/lib/calculations';
import type { Schedule, Slot } from '@/lib/types';
import { TextField } from './Forms';
export function CapacityResult({ values }: { values: Record<string,string> }) {
  const result = capacity(values);
  return <div className="result" aria-live="polite"><h3>Weekly time budget</h3>{result ? <>
    <div className="metrics"><div><strong>{result.work}</strong><span>minutes of manual help</span></div><div><strong>{Math.abs(result.remaining)}</strong><span>{result.remaining<0?'minutes over budget':'minutes remaining'}</span></div></div>
    <small>Help = users × minutes per user. Remaining = (weekly hours − other commitments) × 60 − help. Displayed to the nearest minute.</small></>
    : <p>Enter all four quantities. Use 0–10,000 users, 0–10,080 whole minutes per user, and 0–168 hours per weekly budget.</p>}</div>;
}
export function blankSchedule(): Schedule {
  return {timezone:Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',from:'09:00',to:'17:00',before:[],after:[]};
}
function ScheduleDay({ title, slots, update, from, to }: { title:string; slots:Slot[]; update:(s:Slot[])=>void; from:string; to:string }) {
  const results=freeBlocks(from,to,slots);
  function edit(index:number,key:keyof Slot,value:string) { update(slots.map((s,i)=>i===index?{...s,[key]:value}:s)); }
  return <fieldset className="day"><legend>{title}</legend>{slots.map((s,i)=><div className="slot" key={i}>
    <label className="field">Commitment {i+1}<input maxLength={80} value={s.label} onChange={e=>edit(i,'label',e.target.value)}/></label>
    <div className="columns"><TextField label="Starts" type="time" compact value={s.start} onChange={v=>edit(i,'start',v)}/><TextField label="Ends" type="time" compact value={s.end} onChange={v=>edit(i,'end',v)}/></div>
    <button className="text-button" type="button" aria-label={'Remove commitment '+(i+1)+' from '+title} onClick={()=>update(slots.filter((_,j)=>j!==i))}>Remove</button></div>)}
    <button className="secondary" type="button" disabled={slots.length>=24} onClick={()=>update([...slots,{label:'',start:from,end:to}])}>Add commitment</button>
    <div className="result" aria-live="polite">{results ? <><strong>{results.longest} min</strong> longest uninterrupted block
    <p>{results.total} free minutes in total.</p><small>{results.gaps.map(g=>clock(g.start)+'–'+clock(g.end)).join(' · ') || 'No free blocks.'}</small></> : 'Check the start and end of every commitment.'}</div></fieldset>;
}
export function ScheduleTool({ schedule:s, change }: { schedule:Schedule; change:(s:Schedule)=>void }) {
  return <div><TextField label="IANA timezone" hint="For example, Asia/Kolkata or Europe/Berlin." compact value={s.timezone} onChange={timezone=>change({...s,timezone})}/>
    <div className="columns"><TextField compact type="time" label="Workday starts" value={s.from} onChange={from=>change({...s,from})}/><TextField compact type="time" label="Workday ends" value={s.to} onChange={to=>change({...s,to})}/></div>
    <p>Compare one local day. Overlapping commitments count once. Change times with the keyboard or the time controls.</p>
    <ScheduleDay title="Current day" slots={s.before} from={s.from} to={s.to} update={before=>change({...s,before})}/>
    <button className="text-button" type="button" onClick={()=>{if(!s.after.length || window.confirm('Replace the proposed day with the current commitments?')) change({...s,after:s.before.map(e=>({...e}))});}}>Copy current day to proposed day</button>
    <ScheduleDay title="Proposed day" slots={s.after} from={s.from} to={s.to} update={after=>change({...s,after})}/></div>;
}
export function PlannerPreview() {
  const [values, set] = useState<Record<string,string>>({ users:'4',minutes:'25',hours:'3',fixed:'0' });
  const fields = [['users','Initial users'],['minutes','Minutes per user'],['hours','Weekly project hours'],['fixed','Other commitments in hours']];
  return <section className="form-card"><p className="eyebrow">Interactive example · sample values</p><h2>Try the time budget</h2>
    <div className="columns">{fields.map(([key,label])=><TextField key={key} label={label} compact value={values[key]} onChange={v=>set({...values,[key]:v})}/>)}</div><CapacityResult values={values}/></section>;
}
