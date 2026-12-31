// Builds the ready families: node tools/build_fonts.mjs <folder> [family ids]. One worker per core.
import{Worker,isMainThread,parentPort,workerData}from'node:worker_threads';import{mkdirSync,writeFileSync}from'node:fs';import{availableParallelism}from'node:os';import{createRequire}from'node:module';import{dirname,join}from'node:path';
import{kit}from'./kit.js';import{FAMILIES}from'../engine/styles.js';import{files,zip}from'../engine/pack.js';
if(isMainThread){const[,,out='dist-fonts',ids]=process.argv,todo=FAMILIES.filter(f=>!ids||ids.split(',').includes(f.id)).map(f=>f.id),t=Date.now();let n=0;
  await Promise.all(Array.from({length:Math.min(todo.length,availableParallelism())},()=>new Promise((ok,no)=>{const w=new Worker(new URL(import.meta.url),{workerData:out}),next=()=>{const id=todo.shift();if(id)w.postMessage(id);else w.terminate().then(ok)};w.on('message',k=>{n+=k;next()});w.on('error',no);next()})));
  console.log(n,'files in',Date.now()-t,'ms')}
else{const br=createRequire(import.meta.url)('brotli-wasm');await kit();parentPort.on('message',id=>{const f=FAMILIES.find(f=>f.id===id),l=files({base:id,name:f.n,en:f.en},{formats:['ttf','otf','woff2'],brotli:b=>br.compress(b,{quality:11})});
  for(const x of l){const p=join(workerData,f.en,x.name);mkdirSync(dirname(p),{recursive:true});writeFileSync(p,x.bytes)}writeFileSync(join(workerData,f.en+'.zip'),zip(l));parentPort.postMessage(l.length)})}
