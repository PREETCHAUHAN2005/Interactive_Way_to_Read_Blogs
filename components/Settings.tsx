'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { guides } from '@/lib/catalog';
import { useResource, request, message } from './request';
import { applyTheme, type Preference } from './theme';

export function Settings() {
  const {data,error,reload}=useResource<Preference>('/api/preferences');
  const [theme,setTheme]=useState('dark'),[status,setStatus]=useState(''),[busy,setBusy]=useState(false);
  useEffect(()=>{const value=data?.theme??(document.documentElement.dataset.theme==='light'?'light':'dark');applyTheme(value);setTheme(value);},[data]);
  async function toggle() {
    const next=theme==='dark'?'light':'dark';setBusy(true);
    try{
      if(data){await request('/api/preferences',{theme:next,revision:data.revision});await reload();}
      applyTheme(next);setTheme(next);setStatus(data?'Appearance saved to your account.':'Appearance saved on this device.');
    }catch(e){setStatus(message(e));await reload();}
    finally{setBusy(false);}
  }
  async function signOut(){try{await request('/api/auth/sign-out',{});window.location.assign('/');}catch(e){setStatus(message(e));}}
  return <><header className="page-title"><p className="eyebrow">Settings & sources</p><h1>Reading preferences</h1></header>
    <div className="work-grid"><section className="form-card"><h2>Appearance</h2><p>Current theme · {theme}</p><button className="secondary" disabled={busy||(!data&&!error)} onClick={toggle}>Use {theme==='dark'?'light':'dark'} theme</button>
    <p role="status">{status}</p>{error && error.status!==401 && <p role="alert">{error.message} <button onClick={reload}>Retry</button></p>}</section>
    <section className="form-card"><h2>Account</h2>{data?<button className="secondary" onClick={signOut}>Sign out</button>:<Link href="/workspace">Open your private workspace →</Link>}
    <h3 className="field-group">AI suggestions</h3><p>Off. Recommendations use the difficulty and stage you select. Your project notes stay in your workspace.</p></section></div>
    <section className="section"><h2>Source register</h2><p>Paul Graham wrote the original essays. FounderLab supplies the activities, examples and commentary. Links open on the author's website.</p>
    <div className="catalog-list">{guides.map(g=><a className="list-row" key={g.slug} href={g.url} target="_blank" rel="noreferrer"><div><small>Paul Graham · {g.published}</small><h3>{g.title}</h3></div><span>Original essay ↗</span></a>)}</div></section></>;
}
