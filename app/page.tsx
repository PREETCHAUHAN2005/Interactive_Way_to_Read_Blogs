import Link from 'next/link';
import { guides } from '@/lib/catalog';
import { Diagram } from '@/components/Diagram';
export default function Home() {
  return <><section className="hero"><div><p className="eyebrow">An essay workbench</p>
    <h1>Read an idea.<br/><em>Put it to work.</em></h1>
    <p className="lede">Bring a question from your project. Explore a Paul Graham essay, test one assumption, and keep a record of what you learn.</p>
    <div className="actions"><Link className="button" href="/workspace">Work on my project <span aria-hidden="true">↗</span></Link><Link className="button quiet" href="/explore">Explore the essays</Link></div></div><Diagram/></section>
    <section className="section"><div className="section-title"><h2>Start with your question</h2><Link href="/explore">All guides →</Link></div><div className="catalog-list">{guides.slice(0,3).map(g =>
      <Link className="list-row" key={g.slug} href={'/explore/'+g.slug}><div><small>{g.topic}</small><h3>{g.title}</h3></div><span>{g.activity} · ~{g.minutes} min <b aria-hidden="true">↗</b></span></Link>)}</div></section></>;
}
