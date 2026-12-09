import { z } from 'zod';
import { guides, guideBySlug } from './catalog';

// A candidate runtime can implement this boundary for evaluation. No production route calls it.
export interface SuggestionProvider {
  generate(input:{ notes:string; guides:{slug:string;activity:string}[] }, signal:AbortSignal): Promise<string>;
}
const suggestion=z.strictObject({guide:z.string().max(64), question:z.string().trim().min(1).max(300)});
export async function evaluateSuggestion(notes:string, provider?:SuggestionProvider, signal?:AbortSignal) {
  const fallback={kind:'guided' as const, question:'What was the last concrete example you observed?', guide:'startupideas'};
  if(!provider || !notes.trim() || notes.length>1600 || signal?.aborted) return fallback;
  const stop=AbortSignal.any([AbortSignal.timeout(4000), ...(signal?[signal]:[])]);
  let cancel:()=>void=()=>{};
  try {
    const abort=new Promise<never>((_,reject)=>{cancel=()=>reject(new Error('Cancelled'));stop.addEventListener('abort',cancel,{once:true});});
    const text=await Promise.race([provider.generate({notes,guides:guides.map(g=>({slug:g.slug,activity:g.activity}))},stop),abort]);
    if(typeof text!=='string'||text.length>2048)return fallback;
    const value=suggestion.parse(JSON.parse(text));
    return guideBySlug(value.guide) ? {kind:'ai' as const,...value} : fallback;
  }catch{return fallback;}finally{stop.removeEventListener('abort',cancel);}
}
