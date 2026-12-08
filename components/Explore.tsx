'use client';
import Link from 'next/link';
import { useState } from 'react';
import { guides, type Guide } from '@/lib/catalog';
const filters = [
  ['topic','Topic'],['audiences','Audience'],['stages','Project stage'],['difficulty','Current difficulty'],['activity','Activity type']
] as const;
function tags(g:Guide, key: typeof filters[number][0]):string[] { const value=g[key];return Array.isArray(value)?value:[value]; }
export function Explore() {
  const [query,Q]=useState(''), [choices,C]=useState<Record<string,string>>({}),[minutes,M]=useState('');
  const words=query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const matches=guides.filter(g=>{
    const text=[g.title,g.why,g.situation,g.tradeoff,g.activity,g.topic,g.difficulty,...g.stages,...g.audiences,...g.questions,g.scenario.prompt,g.scenario.discussion,...g.fields.map(f=>f.label)].join(' ').toLowerCase();
    return words.every(w=>text.includes(w)) && (!minutes || g.minutes<=Number(minutes)) && filters.every(([k])=>!choices[k]||tags(g,k).includes(choices[k]));
  });
  return <><header className="page-title"><p className="eyebrow">Essay collection</p><h1>Explore the essays</h1><p>Find an original guide and an activity that fits the decision in front of you.</p></header>
    <div className="filterbar"><label className="field">Search the collection<input type="search" value={query} onChange={e=>Q(e.target.value)} placeholder="Try “onboarding” or “commitments”"/></label>
    <details><summary>Filter guides</summary><div className="filter-grid">{filters.map(([key,label])=><label className="field" key={key}>{label}<select aria-label={label} value={choices[key]||''} onChange={e=>C({...choices,[key]:e.target.value})}><option value="">Any</option>{[...new Set(guides.flatMap(g=>tags(g,key)))].sort().map(v=><option key={v}>{v}</option>)}</select></label>)}
    <label className="field">Available exercise time<select aria-label="Available exercise time" value={minutes} onChange={e=>M(e.target.value)}><option value="">Any</option>{[10,12,15].map(n=><option value={n} key={n}>Up to {n} minutes</option>)}</select></label></div></details></div>
    <div className="section-title"><p aria-live="polite">{matches.length} of {guides.length} guides</p>{(query||minutes||Object.values(choices).some(Boolean)) && <button className="text-button" onClick={()=>{Q('');C({});M('');}}>Clear filters</button>}</div>
    {!matches.length && <p className="empty">No guides match these filters. Try a broader search.</p>}<div className="catalog-list">{matches.map(g=>
      <Link className="list-row" key={g.slug} href={'/explore/'+g.slug}><div><small>{g.topic}</small><h3>{g.title}</h3><p>{g.activity}</p></div><span>~{g.minutes} min exercise <b aria-hidden="true">↗</b></span></Link>)}</div></>;
}
