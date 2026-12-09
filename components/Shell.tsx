'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const items = [['Workspace','/workspace'],['Explore','/explore'],['Experiments','/experiments'],['Progress','/progress'],['Settings & sources','/settings']];
export function Shell() {
  const path = usePathname();
  return <header className="mast"><div className="mast-inner">
    <Link className="brand" href="/" aria-label="FounderLab home"><svg width="28" height="30" viewBox="0 0 28 30" fill="none" aria-hidden="true"><path d="M2 5.5 12 2v22L2 28zM16 6l10-4v7l-10 4zm0 11 8-3v6l-8 3z" fill="currentColor"/></svg>FounderLab</Link>
    <nav aria-label="Primary">{items.map(([name, href]) => <Link key={href} aria-current={path === href || path.startsWith(href + '/') ? 'page' : undefined} href={href}>{name}</Link>)}</nav>
    </div></header>;
}
