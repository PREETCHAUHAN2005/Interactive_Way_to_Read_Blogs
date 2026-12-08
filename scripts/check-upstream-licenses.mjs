// Optional online review of the exact packages selected by package-lock.json.
import { readFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const lock=JSON.parse(await readFile('package-lock.json','utf8'));
const names=Object.keys({...lock.packages[''].dependencies,...lock.packages[''].devDependencies});
const sourceRepos={
  'better-auth':'better-auth/better-auth','drizzle-orm':'drizzle-team/drizzle-orm',next:'vercel/next.js',pg:'brianc/node-postgres',
  react:'facebook/react','react-dom':'facebook/react',zod:'colinhacks/zod','@playwright/test':'microsoft/playwright',
  eslint:'eslint/eslint',tsx:'privatenumber/tsx',typescript:'microsoft/TypeScript','typescript-eslint':'typescript-eslint/typescript-eslint',vitest:'vitest-dev/vitest'
};
async function readURL(url){
  try {
    const response=await fetch(url,{headers:{'User-Agent':'FounderLab-license-review',...(url.startsWith('https://api.github.com/')&&process.env.GITHUB_TOKEN?{Authorization:'Bearer '+process.env.GITHUB_TOKEN}:{})},signal:AbortSignal.timeout(8000)});
    return response.ok?await response.text():null;
  }catch{return null;}
}
function classify(text){
  if(/Apache License/i.test(text)&&/Version 2\.0/i.test(text))return 'Apache-2.0';
  if(/permission is hereby granted/i.test(text)&&/without restriction/i.test(text))return 'MIT';
  return 'REVIEW';
}
function digest(text){return createHash('sha256').update(text.replaceAll('\r\n','\n')).digest('hex');}
for(const name of names){
  const item=lock.packages['node_modules/'+name], repo=sourceRepos[name]??'DefinitelyTyped/DefinitelyTyped';
  const registry='https://registry.npmjs.org/'+encodeURIComponent(name);
  const metadata=JSON.parse(await readURL(registry+'/'+item.version)??'{}');
  const dir='node_modules/'+name;
  const bundled=(await readdir(dir)).find(n=>/^licen[sc]e(?:\.|$)/i.test(n));
  const packageText=bundled?await readFile(dir+'/'+bundled,'utf8'):'';
  let ref=metadata.gitHead, provenance='publisher gitHead';
  if(!ref){
    for(const tag of ['v'+item.version,name+'@'+item.version,item.version]){
      const commit=JSON.parse(await readURL('https://api.github.com/repos/'+repo+'/commits/'+encodeURIComponent(tag))??'null');
      if(commit?.sha){ref=commit.sha;provenance='release tag '+tag;break;}
    }
  }
  if(!ref && name.startsWith('@types/')){
    // DefinitelyTyped publishes type versions separately from its repository tags.
    const timeline=JSON.parse(await readURL(registry)??'{}');
    const date=timeline.time?.[item.version];
    if(date){
      const commits=JSON.parse(await readURL('https://api.github.com/repos/'+repo+'/commits?per_page=1&until='+encodeURIComponent(date)+'&path=types/'+name.slice(7))??'[]');
      ref=commits[0]?.sha;provenance='type directory at publication time';
    }
  }
  let source=null;
  if(ref)for(const filename of [...new Set([bundled,'LICENSE','LICENSE.md','LICENSE.txt','License.txt','MIT-LICENSE','LICENSE-MIT'].filter(Boolean))]){
    const url='https://raw.githubusercontent.com/'+repo+'/'+ref+'/'+filename;
    const upstream=await readURL(url);
    if(upstream&&classify(upstream)===item.license){source={url,sha256:digest(upstream)};break;}
  }
  const supplied = name==='drizzle-orm' && !bundled ? await readFile('third-party/drizzle-orm-LICENSE.txt','utf8') : null;
  const suppliedMatches = Boolean(supplied && source && digest(supplied)===source.sha256);
  const record={name,version:item.version,license:item.license,repo,provenance,source,packageLicense:bundled??null,packageSha256:packageText?digest(packageText):null,
    supplementalNotice:suppliedMatches,
    verified:Boolean(source&&(classify(packageText)===item.license||suppliedMatches)&&metadata.dist?.integrity===item.integrity)};
  console.log('LICENSE_EVIDENCE '+JSON.stringify(record));
  if (!record.verified) process.exitCode=1;
}
