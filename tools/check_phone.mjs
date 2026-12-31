// The shipped build on a virtual phone: node tools/check_phone.mjs <folder for pictures> <version 1 apk> <version 2 apk>
import{execFileSync}from'node:child_process';import{writeFileSync,readFileSync}from'node:fs';import{createServer}from'node:http';
const[,,dir='.',one,two]=process.argv,adb=(...a)=>execFileSync('adb',a,{maxBuffer:1<<26}),sh=c=>adb('shell',c).toString().trim(),rest=ms=>new Promise(r=>setTimeout(r,ms)),errs=[],ok=(c,t)=>{console.log(c?'✓':'✗',t);if(!c)errs.push(t)};let n=0;
const shot=k=>writeFileSync(`${dir}/${String(++n).padStart(2,'0')}-${k}.png`,adb('exec-out','screencap -p'));
adb('install','-r',one);sh('logcat -c');sh('am start -W -n com.ohav.fonts/.MainActivity');
// a small driver over the page's own debugging socket: a WebView does not offer the one Playwright needs
async function attach(){let pid='';for(let i=0;i<40&&!pid;i++){await rest(500);pid=sh('pidof com.ohav.fonts || true')}await rest(3000);adb('forward','tcp:9333',`localabstract:webview_devtools_remote_${pid}`);
const at=(await (await fetch('http://127.0.0.1:9333/json')).json()).find(t=>t.type==='page'&&t.url.includes('index.html')),ws=new WebSocket(at.webSocketDebuggerUrl);await new Promise((o,x)=>{ws.onopen=o;ws.onerror=x});let id=0;const wait=new Map();
ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id){wait.get(d.id)?.(d);wait.delete(d.id)}else if(d.method==='Runtime.exceptionThrown')errs.push('page: '+(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text).slice(0,300))};
const send=(method,params={})=>new Promise(o=>{wait.set(++id,o);ws.send(JSON.stringify({id,method,params}))});await send('Runtime.enable');
const run=async(expression)=>{const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.result?.exceptionDetails)throw Error(r.result.exceptionDetails.exception?.description||'page error');return r.result?.result?.value},call=(f,...a)=>run(`(${f})(${a.map(x=>typeof x==='function'?x:JSON.stringify(x)).join()})`);
const p={ws,evaluate:(f,...a)=>call(f,...a),async waitForFunction(f,_,o={}){const t=Date.now();while(!await call(f)){if(Date.now()-t>(o.timeout||20000))throw Error('waited too long for '+f);await rest(150)}},async click(q){await p.waitForFunction(`()=>!!document.querySelector(${JSON.stringify(q)})`);await call('q=>{document.querySelector(q).click()}',q)},$eval:(q,f,...a)=>run(`(${f})(${[`document.querySelector(${JSON.stringify(q)})`,...a.map(x=>JSON.stringify(x))].join()})`),isVisible:q=>call('q=>{const e=document.querySelector(q);return!!e&&e.getBoundingClientRect().width>0}',q)};
return p}
let p=await attach();
await p.waitForFunction(()=>document.querySelector('#deck .big')?.textContent);await rest(1500);shot('home');
ok(await p.evaluate(()=>!!window.Android),'the bridge is there');console.log(await p.evaluate(()=>[navigator.userAgent.match(/Chrome\/[\d.]+/)?.[0],innerWidth,innerHeight,document.documentElement.style.cssText].join(' · ')));
ok(await p.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--st'))>0),'the page knows the status bar');
await p.click('#get');await rest(900);shot('download');for(const k of['ttf','otf','woff2','all']){await p.click(`.row[data-k=${k}] .main`);await p.waitForFunction(()=>document.querySelector('#toast.in')&&!document.querySelector('.row.busy'),null,{timeout:90000});await rest(300)}shot('saved');
const files=sh('ls -l /sdcard/Download/Fonts');console.log(files);ok(['Gavoha-Regular.ttf','Gavoha-Regular.otf','Gavoha-Regular.woff2','Gavoha.zip'].every(f=>files.includes(f)),'four files in Downloads/Fonts');
adb('pull','/sdcard/Download/Fonts/Gavoha-Regular.ttf',dir+'/phone.ttf');
sh('input keyevent BACK');await rest(900);ok(await p.evaluate(()=>!document.querySelector('.sheet')),'back closes the sheet');
const px=await p.evaluate(()=>devicePixelRatio),swipe=(x,y,Y,ms)=>sh(`input swipe ${[x,y,x,Y].map(v=>Math.round(v*px)).join(' ')} ${ms}`);
for(const at of[56,200]){await p.click('#get');await rest(900);const y=await p.$eval('.sheet',e=>e.getBoundingClientRect().top);swipe(206,y+at,y+at+260,260);await rest(800);ok(await p.evaluate(()=>!document.querySelector('.sheet')),`a finger ${at}px into the sheet pulls it closed`)}
await p.click('#lay');await rest(1500);shot('names');const deckAt=()=>p.evaluate(()=>{const d=document.querySelector('#deck');return d.hidden?-1:Math.round(Math.abs(d.scrollLeft)/d.clientWidth)});
for(const i of[3,1]){await p.click(`#names button:nth-child(${i})`);await rest(900);ok(await deckAt()===i-1,'name '+i+' opens its font');sh('input keyevent BACK');await rest(900);ok(await deckAt()===-1,'back returns to the names')}await p.click('#lay');await rest(900);ok(await deckAt()===0,'one font a screen again');
await p.click('#shape');await rest(900);const t0=Date.now();for(const v of[20,40,60,80]){await p.$eval('.knobs [data-k=s]',(e,v)=>{e.value=v;e.dispatchEvent(new Event('input'))},v);await rest(60)}await p.$eval('.knobs [data-k=s]',e=>e.dispatchEvent(new Event('change')));await rest(700);shot('editor');
const box=await p.$eval('.knobs [data-k=w]',e=>{const r=e.getBoundingClientRect(),d=devicePixelRatio;return[r.left*d,r.right*d,(r.top+r.height/2)*d].map(Math.round)});sh(`input swipe ${Math.round((box[0]+box[1])/2)} ${box[2]} ${box[0]+60} ${box[2]} 500`);await rest(700);
const it=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('fonts.1')).items);ok((await it())[0].e.w>.2,'a finger moves the slider: '+JSON.stringify((await it())[0].e));shot('finger');
await p.click('.editor .view');await rest(1200);shot('keyboard');sh('input keyevent BACK');await rest(700);if(await p.evaluate(()=>!!document.querySelector('.sheet'))){sh('input keyevent BACK');await rest(900)}
sh('input keyevent BACK');await rest(1000);shot('mine');ok(await p.isVisible('#mine .card'),'back leads to my fonts');
const again=async()=>{p.ws.close();sh('am force-stop com.ohav.fonts');await rest(800);sh('am start -W -n com.ohav.fonts/.MainActivity');p=await attach();await rest(1500)},saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('fonts.1')).items);
await again();shot('reopened');console.log('first word after ms:',await p.evaluate(()=>window.firstWord));ok((await saved()).length===1,'the font is still saved after closing the app');
// the app updates itself: no version, then a newer one, installed from inside
const says=async t=>{for(let i=0;i<60;i++){if(await p.evaluate(t=>document.querySelector('#toast.in')?.textContent.includes(t),t))return true;await rest(100)}return false};
let out=0;createServer((q,r)=>{if(!out){r.writeHead(404);return r.end()}if(q.url.endsWith('/releases/latest'))return r.end(JSON.stringify({tag_name:'v1.0.2',assets:[{name:'Fonts.zip',browser_download_url:'x'},{name:'fonts.apk',browser_download_url:'http://localhost:8099/fonts.apk'}]}));const f=readFileSync(two);r.writeHead(200,{'content-length':f.length});r.end(f)}).listen(8099);
await p.click('[data-a=check]');ok(await says('לא הצליחה'),'no network: it says so');adb('reverse','tcp:8099','tcp:8099');await p.click('[data-a=check]');ok(await says('האחרונה'),'no newer version: it says so');
out=1;sh('appops set com.ohav.fonts REQUEST_INSTALL_PACKAGES allow');sh('pm grant com.ohav.fonts android.permission.POST_NOTIFICATIONS');await p.click('[data-a=check]');await p.waitForFunction(()=>!!document.querySelector('.sheet .say'));await rest(700);shot('update');const kept=JSON.stringify(await saved());await p.click('.sheet .btn');
const code=()=>+(sh('dumpsys package com.ohav.fonts').match(/versionCode=(\d+)/)?.[1]);for(let i=0;i<60&&code()!==2;i++)await rest(1000);ok(code()===2,'the new version installed itself, now '+code());await rest(3000);if(code()!==2)shot('stuck');
sh('cmd statusbar expand-notifications');await rest(1500);shot('notice');ok(sh('dumpsys notification --noredact').includes('1.0.2'),'a notification offers to open it');sh('cmd statusbar collapse');await rest(600);
await again();ok(await p.evaluate(()=>window.Android.version())==='1.0.2','the page runs in 1.0.2');ok(JSON.stringify(await saved())===kept,'the saved font came through the update');shot('updated');p.ws.close();
const crash=sh('logcat -d -b crash | head -30');ok(!crash.includes('com.ohav.fonts'),'no crash '+crash.slice(0,400));
for(const e of errs)console.log('✗',e);console.log(errs.length?errs.length+' problems':'all good');process.exit(errs.length?1:0);
