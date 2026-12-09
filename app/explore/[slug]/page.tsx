import { PlannerPreview } from '@/components/LabTools';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { guides, guideBySlug } from '@/lib/catalog';
export function generateStaticParams() { return guides.map(g=>({slug:g.slug})); }
export default async function GuidePage({ params }: { params: Promise<{slug:string}> }) {
  const g=guideBySlug((await params).slug); if (!g) notFound();
  return <><Link href="/explore">← Essay collection</Link><header className="page-title"><p className="eyebrow">{g.topic} · FounderLab guide</p><h1>{g.title}</h1><p>{g.why}</p></header>
    <div className="work-grid"><article><h2>When to use this guide</h2><p>{g.situation}</p><h2>Questions to take with you</h2><ul>{g.questions.map(q=><li key={q}>{q}</li>)}</ul>
    <h2>Applying the idea</h2><p>{g.tradeoff}</p><details className="form-card"><summary>Consider a scenario</summary><p>{g.scenario.prompt}</p><details><summary>Explore the trade-off</summary><p>{g.scenario.discussion}</p></details></details></article>
    <aside><section className="form-card"><p className="eyebrow">Original source</p><h2>Read the essay</h2><p>Paul Graham · {g.published}</p><a className="button quiet" href={g.url} target="_blank" rel="noreferrer">Read original essay ↗</a></section>
    <section className="form-card"><p className="eyebrow">Original activity</p><h2>{g.activity}</h2><p>Estimated exercise time · {g.minutes} minutes</p><Link className="button" href={'/workspace?guide='+g.slug}>Use with my project →</Link></section></aside></div>
    {g.slug==='ds' && <PlannerPreview/>}<small>Guide v{g.version} · {g.reviewed}</small></>;
}
