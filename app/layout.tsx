import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Shell } from '@/components/Shell';
import './style.css';
export const metadata: Metadata = { title: { default: 'FounderLab — An essay workbench', template: '%s · FounderLab' }, description: 'Explore five Paul Graham essays and turn a project question into a small experiment.' };
export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html: "try{document.documentElement.dataset.theme=localStorage.getItem('founderlab-theme')==='light'?'light':'dark'}catch{}"}} /></head>
    <body><a className="skip" href="#main">Skip to content</a><Shell/><main id="main" tabIndex={-1}>{children}</main>
    <footer><span className="foot-brand">FounderLab</span><span>Independent educational project. Not affiliated with or endorsed by Paul Graham or Y Combinator.</span></footer></body></html>;
}
