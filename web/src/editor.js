// Shaping a font without knowing how letters are made: slide, choose the nicer one, or swap a letter.
import{h,ib,esc,layer,close,toast,top}from'./ui.js';import{icon}from'./icons.js';import{Stage}from'./stage.js';import{weights}from'./weights.js';import{style,wear,glide,undress}from'./engine.js';import{state,begin,touch,keep,snap,sig,drop,family,save}from'./store.js';import{getSheet,historySheet,nameSheet,textSheet}from'./sheets.js';import{tick}from'./native.js';
import{HEB_ALT}from'../../engine/hebrew.js';import{LAT_ALT}from'../../engine/latin.js';
const KNOBS=[['s','דק','עבה','עובי'],['w','צר','רחב','רוחב'],['R','ישר','עגול','עיגול'],['sp','צפוף','מרווח','ריווח'],['H','נמוך','גבוה','גובה'],['sl','שמאלה','ימינה','נטייה'],['c','עומד','שוכב','כיוון העובי']];
const SWAP=[...Object.entries(HEB_ALT),...Object.entries(LAT_ALT)].map(([k,v])=>[k,v.length+1]);
const clamp=v=>Math.max(-1,Math.min(1,v));
export function edit(it,onclose){const F=family(it.base),undo=[];let tab='knobs',idle,busy=0;
  const el=h(`<div class="editor" style="--h:${F.hue}"><header>${ib('back','חזרה','back')}<button class="name" data-a="name" aria-label="שינוי שם"><b></b>${icon('pen')}</button><span class="sp"></span>${ib('undo','ביטול הצעד האחרון','undo')}${ib('clock','גרסאות','vers')}${ib('down','הורדה','get')}</header>
   <div class="view"></div><div class="tools"><div class="wts" role="group" aria-label="משקל"></div><nav>${[['knobs','לכוון'],['pair','מה יפה יותר?'],['swap','אותיות']].map(([k,n])=>`<button data-t="${k}">${n}</button>`).join('')}</nav><div class="body"></div></div></div>`);
  const q=s=>el.querySelector(s),stage=new Stage(q('.view')),body=q('.body'),now=()=>style(it,it.w);
  const title=()=>{q('.name b').textContent=it.name};title();
  const draw=quick=>{stage.show(now(),state.text,quick);q('[data-a=undo]').disabled=!undo.length};
  const ws=()=>weights(q('.wts'),it,it.w,w=>{const a=now();it.w=w;if(state.items.includes(it))save();ws();move(a)});
  const move=a=>{const run=++busy,b=now();glide(a,b,s=>run===busy&&stage.show(s,state.text,1)).then(()=>run===busy&&draw())};
  // remember where we were, then change
  const mark=()=>{const s=snap(it);if(!undo.length||sig({...undo[undo.length-1],base:it.base})!==sig(it))undo.push(s);if(undo.length>80)undo.shift()};
  const changed=()=>{touch(it);clearTimeout(idle);idle=setTimeout(()=>keep(it),9000)};
  const put=v=>{const a=now();it.e={...v.e};it.alt={...v.alt};move(a);changed();ws();fill()};
  const panes={
   knobs(){body.replaceChildren(h(`<div class="knobs">${KNOBS.map(([k,a,b,n])=>`<label><span>${a}</span><input type="range" min="-100" max="100" step="1" data-k="${k}" aria-label="${n}"><span>${b}</span></label>`).join('')}</div>`));
    body.querySelectorAll('input').forEach(r=>{const k=r.dataset.k,paint=()=>r.style.setProperty('--v',r.value/100);r.value=(it.e[k]||0)*100;paint();let live=false;
      r.oninput=()=>{if(!live){live=true;mark()}let v=+r.value;if(Math.abs(v)<5){if(v&&it.e[k])tick();v=0;r.value=0}it.e={...it.e,[k]:v/100};paint();busy++;draw(1);touch(it)};r.onchange=()=>{live=false;changed();draw();ws()}})},
   pair(){const make=()=>{const ks=['s','w','R','sp','H','c','sl'].sort(()=>Math.random()-.5).slice(0,3),amt=.2+Math.random()*.22,dir=ks.map(()=>Math.random()<.5?-1:1),one=s=>{const e={...it.e},alt={...it.alt};ks.forEach((k,i)=>e[k]=clamp((e[k]||0)+dir[i]*s*amt*(k==='sl'?.5:1)));return{e,alt}},a=one(1),b=one(-1);if(Math.random()<.5){const[ch,n]=SWAP[Math.floor(Math.random()*10)];(Math.random()<.5?a:b).alt[ch]=((it.alt[ch]||0)+1)%n}return[a,b]};
     const box=h(`<div class="duel"><button></button><button></button></div>`),row=h(`<button class="again">${icon('dice')}שתיים אחרות</button>`);body.replaceChildren(box,row);const word=()=>(state.text.trim().split(/\s+/).sort((a,b)=>b.length-a.length)[0]||'שלום');
     const st=[...box.children].map(b=>new Stage(b,{lines:false,max:74}));let pr;const deal=()=>{pr=make();st.forEach((s,i)=>s.show(style({base:it.base,...pr[i]},it.w),word()))};
     [...box.children].forEach((b,i)=>b.onclick=()=>{mark();tick();b.classList.remove('won');void b.offsetWidth;b.classList.add('won');const a=now();it.e=pr[i].e;it.alt=pr[i].alt;move(a);changed();ws();deal()});row.onclick=deal;deal()},
   swap(){const list=F.p.caps?SWAP.filter(s=>!/[a-z]/.test(s[0])):SWAP,box=h(`<div class="swap">${list.map(([c,n])=>`<button data-c="${c}" aria-label="צורה אחרת לאות ${c}"><span>${c}</span><i>${'<u></u>'.repeat(n)}</i></button>`).join('')}</div>`);body.replaceChildren(box);const all=list.map(s=>s[0]).join('');
     const face=()=>{box.querySelectorAll('button').forEach(b=>{const c=b.dataset.c,n=it.alt[c]||0;b.querySelectorAll('u').forEach((u,i)=>u.classList.toggle('on',i===n))});wear(box,now(),all)};
     box.onclick=e=>{const b=e.target.closest('button');if(!b)return;const c=b.dataset.c,n=SWAP.find(s=>s[0]===c)[1];mark();tick();it.alt={...it.alt,[c]:((it.alt[c]||0)+1)%n};face();draw();changed();ws()};face()}};
  const fill=()=>{el.querySelectorAll('nav [data-t]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===tab));panes[tab]()};
  el.querySelectorAll('nav [data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;fill();body.scrollTop=0});
  const act={back:close,undo(){const v=undo.pop();if(v)put(v)},vers(){keep(it);historySheet(it,v=>{mark();keep(it);put(v)})},get(){keep(it);getSheet(it,it.w)},name(){nameSheet(it,{changed:title,gone(){close();const back=drop(it);setTimeout(()=>{onclose?.();toast(`${it.name} נמחק`,'ביטול',()=>{back();onclose?.()})},30)},open(c){close();setTimeout(()=>{onclose?.();edit(c,onclose)},320)}})}};
  el.querySelectorAll('header [data-a]').forEach(b=>b.onclick=()=>act[b.dataset.a]());q('.view').onclick=()=>textSheet(()=>{draw();if(tab==='pair')fill()});
  const L=layer(el,{onclose(){clearTimeout(idle);keep(it);ro.disconnect();undress(stage.big);undress(stage.abc);onclose?.()}});const ro=new ResizeObserver(()=>stage.fit());ro.observe(q('.view'));
  draw();ws();fill();return L}
export const editNew=(id,w,onclose)=>edit(begin(id,w),onclose);
