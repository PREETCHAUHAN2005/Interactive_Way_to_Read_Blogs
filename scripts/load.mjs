// Small opt-in sequential public read probe. The default target is loopback.
const origin=new URL(process.argv[2]??'http://127.0.0.1:3000');
if(!['localhost','127.0.0.1','[::1]'].includes(origin.hostname))throw new Error('This probe is for a local, authorized instance.');
const samples=[];
for(let i=0;i<10;i++){
  const start=performance.now();
  const response=await fetch(new URL(i%2?'/explore':'/api/health',origin),{signal:AbortSignal.timeout(5000)});
  if(!response.ok)throw new Error('Probe failed with HTTP '+response.status);
  await response.arrayBuffer();
  samples.push(Math.round(performance.now()-start));
  await new Promise(resolve=>setTimeout(resolve,200));
}
samples.sort((a,b)=>a-b);
console.log(JSON.stringify({requests:samples.length,concurrency:1,medianMs:(samples[4]+samples[5])/2,maxMs:samples.at(-1)}));
