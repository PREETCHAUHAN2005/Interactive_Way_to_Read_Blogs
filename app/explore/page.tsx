import Link from 'next/link';
import { guides } from '@/lib/catalog';
export default function Explore() {return <><header className="page-title"><p className="eyebrow">Essay collection</p><h1>Explore the essays</h1></header>
  <div className="catalog-list">{guides.map(g=><Link className="list-row" key={g.slug} href={'/explore/'+g.slug}>{g.title}</Link>)}</div></>;}
