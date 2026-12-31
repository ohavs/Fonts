// The real app on a phone (virtual or connected): node tools/check_phone.mjs <folder for pictures>
import{chromium}from'playwright-core';import{execFileSync}from'node:child_process';import{writeFileSync}from'node:fs';
const dir=process.argv[2]||'.',adb=(...a)=>execFileSync('adb',a,{maxBuffer:1<<26}),sh=c=>adb('shell',c).toString().trim(),rest=ms=>new Promise(r=>setTimeout(r,ms)),errs=[],ok=(c,t)=>{console.log(c?'✓':'✗',t);if(!c)errs.push(t)};let n=0;
const shot=k=>writeFileSync(`${dir}/${String(++n).padStart(2,'0')}-${k}.png`,adb('exec-out','screencap -p'));
adb('install','-r','android/app/build/outputs/apk/debug/app-debug.apk');sh('logcat -c');sh('am start -W -n com.ohav.fonts/.MainActivity');
let pid='';for(let i=0;i<40&&!pid;i++){await rest(500);pid=sh('pidof com.ohav.fonts || true')}await rest(3000);adb('forward','tcp:9333',`localabstract:webview_devtools_remote_${pid}`);
const b=await chromium.connectOverCDP('http://127.0.0.1:9333'),p=b.contexts()[0].pages()[0];p.setDefaultTimeout(20000);p.on('pageerror',e=>errs.push(e.message));
await p.waitForFunction(()=>document.querySelector('#deck .big')?.textContent);await rest(1500);shot('home');
ok(await p.evaluate(()=>!!window.Android),'the bridge is there');console.log(await p.evaluate(()=>[navigator.userAgent.match(/Chrome\/[\d.]+/)?.[0],innerWidth,innerHeight,document.documentElement.style.cssText].join(' · ')));
ok(await p.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--st'))>0),'the page knows the status bar');
await p.click('#get');await rest(900);shot('download');for(const k of['ttf','otf','woff2','all']){await p.click(`.row[data-k=${k}] .main`);await p.waitForFunction(()=>document.querySelector('#toast.in')&&!document.querySelector('.row.busy'),null,{timeout:90000});await rest(300)}shot('saved');
const files=sh('ls -l /sdcard/Download/Fonts');console.log(files);ok(['Gavoha-Regular.ttf','Gavoha-Regular.otf','Gavoha-Regular.woff2','Gavoha.zip'].every(f=>files.includes(f)),'four files in Downloads/Fonts');
adb('pull','/sdcard/Download/Fonts/Gavoha-Regular.ttf',dir+'/phone.ttf');
sh('input keyevent BACK');await rest(900);ok(await p.evaluate(()=>!document.querySelector('.sheet')),'back closes the sheet');
await p.click('#shape');await rest(900);const t0=Date.now();for(const v of[20,40,60,80]){await p.$eval('.knobs [data-k=s]',(e,v)=>{e.value=v;e.dispatchEvent(new Event('input'))},v);await rest(60)}await p.$eval('.knobs [data-k=s]',e=>e.dispatchEvent(new Event('change')));await rest(700);shot('editor');
const box=await p.$eval('.knobs [data-k=w]',e=>{const r=e.getBoundingClientRect(),d=devicePixelRatio;return[r.left*d,r.right*d,(r.top+r.height/2)*d].map(Math.round)});sh(`input swipe ${Math.round((box[0]+box[1])/2)} ${box[2]} ${box[0]+60} ${box[2]} 500`);await rest(700);
const it=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('fonts.1')).items);ok((await it())[0].e.w>.2,'a finger moves the slider: '+JSON.stringify((await it())[0].e));shot('finger');
await p.click('.editor .view');await rest(1200);shot('keyboard');sh('input keyevent BACK');await rest(700);if(await p.evaluate(()=>!!document.querySelector('.sheet'))){sh('input keyevent BACK');await rest(900)}
sh('input keyevent BACK');await rest(1000);shot('mine');ok(await p.isVisible('#mine .card'),'back leads to my fonts');
await b.close();sh('am force-stop com.ohav.fonts');await rest(800);sh('am start -W -n com.ohav.fonts/.MainActivity');await rest(5000);shot('reopened');
const crash=sh('logcat -d -b crash | head -30');ok(!crash.includes('com.ohav.fonts'),'no crash '+crash.slice(0,400));
console.log(errs.length?errs.length+' problems':'all good');process.exit(errs.length?1:0);
