// Walks through the built app like a person would: node tools/check_app.mjs [folder for pictures] [width] [height]
import{chromium}from'playwright-core';import{createServer}from'node:http';import{readFileSync,existsSync,mkdirSync}from'node:fs';import{join,extname}from'node:path';
const[,,pics,W=412,H=892]=process.argv,types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.wasm':'application/wasm','.woff2':'font/woff2','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.png':'image/png'};
const srv=createServer((q,r)=>{const p=join('dist',q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!existsSync(p)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':types[extname(p)]||'application/octet-stream'});r.end(readFileSync(p))});await new Promise(o=>srv.listen(0,o));const url=`http://localhost:${srv.address().port}/`;
if(pics)mkdirSync(pics,{recursive:true});const exe=['/opt/pw-browsers/chromium'].find(existsSync),b=await chromium.launch(exe?{executablePath:exe}:{channel:'chrome'}),cx=await b.newContext({viewport:{width:+W,height:+H},hasTouch:true,locale:'he-IL',acceptDownloads:true}),p=await cx.newPage(),errs=[];
p.on('pageerror',e=>errs.push('page: '+e.message));p.on('console',m=>m.type()==='error'&&errs.push('console: '+m.text().slice(0,300)));p.setDefaultTimeout(8000);
let n=0;const shot=async k=>{if(pics)await p.screenshot({path:`${pics}/${String(++n).padStart(2,'0')}-${k}.png`})},ok=(c,t)=>{if(!c)errs.push('check: '+t)},rest=(ms=450)=>p.waitForTimeout(ms),face=s=>p.$eval(s,e=>e.style.fontFamily),items=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('fonts.1')||'{"items":[]}').items);
await p.goto(url);await p.waitForFunction(()=>document.querySelector('#deck .big')?.textContent).catch(()=>{console.log(errs.join('\n')||'nothing appeared');process.exit(1)});await rest(700);await shot('home');
const side=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);ok(side<=0,'sideways scroll '+side);
for(const i of[3,6])await p.evaluate(i=>document.querySelectorAll('#deck section')[i].scrollIntoView({behavior:'instant',inline:'center',block:'nearest'}),i).then(()=>rest(600)).then(()=>shot('family'+i));
await p.evaluate(()=>document.querySelectorAll('#deck section')[1].scrollIntoView({behavior:'instant',inline:'center',block:'nearest'}));await rest(500);
await p.click('#wts [data-w="400"]');await rest(600);ok(await p.getAttribute('#wts [data-w="400"]','aria-pressed')==='true','weight picked');await shot('weight');
await p.click('#type');await rest();await shot('text');await p.click('.tiles [data-i="1"]');await rest(700);ok((await p.textContent('#deck section:nth-child(2) .big')).includes('קפה'),'text changed');await shot('sentence');
await p.click('#get');await rest();await shot('download');
const down=async(sel)=>{const[d]=await Promise.all([p.waitForEvent('download',{timeout:40000}),p.click(sel)]);const f=await d.path();return[d.suggestedFilename(),readFileSync(f)]};
for(const[k,sig]of[['ttf','00010000'],['otf','4f54544f'],['woff2','774f4632']]){const[nm,by]=await down(`.row[data-k=${k}] .main`);ok(nm.endsWith('.'+k)&&by.subarray(0,4).toString('hex')===sig,`${k} file (${nm})`)}
const[zn,zb]=await down('.row[data-k=all] .main');ok(zn==='Kaved.zip'&&zb.length>2e5,`zip ${zn} ${zb.length}`);await shot('downloaded');
await p.keyboard.press('Escape');await rest();
await p.click('#shape');await rest(800);await shot('editor');ok((await items()).length===0,'nothing saved before a change');
const f0=await face('.editor .big'),slide=async(k,v)=>{await p.$eval(`.knobs [data-k=${k}]`,(e,v)=>{e.value=v;e.dispatchEvent(new Event('input'));e.dispatchEvent(new Event('change'))},v);await rest(420)};
await slide('s',60);await slide('R',90);await slide('w',-50);ok(await face('.editor .big')!==f0,'the font changed');await shot('edited');
ok((await items()).length===1,'saved by itself');
await p.click('.editor [data-t=swap]');await rest();await p.click('.swap [data-c="ש"]');await p.click('.swap [data-c="ל"]');await rest();await shot('letters');
await p.click('.editor [data-t=pair]');await rest(600);await shot('pair');await p.click('.duel button:first-child');await rest(700);
await p.click('[data-a=undo]');await rest(500);
await p.click('[data-a=vers]');await rest(800);await shot('versions');const v=(await items())[0].v.length;ok(v>=2,'versions '+v);
await p.click('.vers button:last-child');await rest(900);const it=(await items())[0];ok(Object.keys(it.e).length===0&&Object.keys(it.alt).length===0,'back to the first version');ok(it.v.length>=v,'no version was lost');await shot('restored');
await p.click('[data-a=undo]');await rest(500);ok(Object.keys((await items())[0].e).length>0,'undo after going back');
await p.click('[data-a=name]');await rest();await p.fill('[data-f=he]','מגדל');await shot('name');await p.keyboard.press('Enter');await rest(500);ok((await items())[0].name==='מגדל'&&(await items())[0].en==='Mgdl','renamed '+(await items())[0].en);
await p.evaluate(()=>{const big=document.querySelector('.editor .big');window.bare=0;const look=()=>{if(!big.isConnected)return;if(![...document.fonts].some(f=>f.family.replace(/"/g,'')===big.style.fontFamily.replace(/"/g,'')))window.bare++;requestAnimationFrame(look)};look()});
await p.goBack();await rest(700);ok(await p.isVisible('#mine .card'),'back button leads to my fonts');ok(await p.evaluate(()=>window.bare)===0,'the word keeps its font while the editor closes');await shot('mine');
await p.reload();await rest(900);ok(await p.isVisible('#mine .card'),'still there after reopening');
await p.click('#mine .card');await rest(700);await p.click('[data-a=name]');await rest();await p.click('[data-a=twin]');await rest(1100);ok((await items()).length===2,'copied');
await p.click('[data-a=name]');await rest();await p.click('[data-a=drop]');await rest(900);ok((await items()).length===1,'deleted');await shot('deleted');await p.click('#toast button');await rest(400);ok((await items()).length===2,'delete undone');
await p.click('#tabs [data-t=all]');await rest(500);ok(await p.isVisible('#deck'),'back to the families');
// inside the phone app: the update question, its three answers, and the phone's back button
{const c2=await b.newContext({viewport:{width:+W,height:+H},deviceScaleFactor:2}),a=await c2.newPage();a.on('pageerror',e=>errs.push('app page: '+e.message));await a.addInitScript(()=>{window.said=[];window.Android={version:()=>'1.0.1',tick(){},save:()=>'x',share(){},check:()=>said.push('check'),install:()=>said.push('install')}});await a.goto(p.url().split('#')[0]);await a.waitForSelector('#deck .big');await rest(600);
const pic=async k=>pics&&a.screenshot({path:`${pics}/app-${k}.png`}),toast=()=>a.$eval('#toast',e=>e.classList.contains('in')?e.textContent:'');
await a.click('#tabs [data-t=mine]');await rest(400);await pic('mine');await a.click('[data-a=check]');ok(await a.evaluate(()=>said.join())==='check'&&await a.isDisabled('[data-a=check]'),'asks for a newer version');
await a.evaluate(()=>onUpdate(null,true));await rest(300);ok((await toast()).includes('לא הצליחה')&&!await a.isDisabled('[data-a=check]'),'no answer: says so');await a.evaluate(()=>onUpdate('',true));await rest(300);ok((await toast()).includes('האחרונה'),'newest: says so');
await a.evaluate(()=>onUpdate('',false));await a.evaluate(()=>onUpdate('1.0.9',true));await rest(700);await pic('update');ok((await a.textContent('.sheet')).includes('1.0.9'),'newer: offers it');await a.click('.sheet .btn');ok((await a.evaluate(()=>said.join())).endsWith('install'),'installs');
ok(await a.evaluate(()=>onBack())===true,'back closes the sheet');await rest(500);ok(!await a.isVisible('.sheet')&&await a.evaluate(()=>onBack())===false,'back with nothing open leaves');await c2.close()}
for(const e of errs)console.log('✗',e);console.log(errs.length?errs.length+' problems':'all good');await b.close();srv.close();process.exit(errs.length?1:0);
