import'./style.css';
import{$,h,esc,ago,toast,stepIn,close}from'./ui.js';import{icon}from'./icons.js';import{state,save,FAMILIES,family}from'./store.js';import{Stage}from'./stage.js';import{weights}from'./weights.js';import{style,glide,undress,wear,calm}from'./engine.js';import{edit,editNew}from'./editor.js';import{getSheet,textSheet,updateSheet,legalSheet}from'./sheets.js';import{isApp,install,check,appVersion}from'./native.js';
$('type').innerHTML=icon('type');
const deck=$('deck'),pages=FAMILIES.map(f=>{const s=h(`<section style="--h:${f.hue}" aria-label="${f.n}"><h2>${f.n}</h2><div class="view"></div></section>`);deck.append(s);return{f,s,stage:new Stage(s.querySelector('.view')),on:false}});
const wOf=f=>f.wt[state.wt[f.id]]?state.wt[f.id]:f.at,design=f=>({base:f.id,name:f.n,en:f.en,e:{},alt:{}});
// how many families are ahead: one mark each, and the marks behind fade away
const ticks=FAMILIES.map(()=>{const i=document.createElement('i');$('ticks').append(i);return i}),turns=[...document.querySelectorAll('.turn')];
let cur=Math.min(state.cur||0,pages.length-1),run=0;
const paint=p=>{p.on=true;p.stage.show(style(design(p.f),wOf(p.f)),state.text)};
function panel(){const p=pages[cur],f=p.f;for(const b of turns)b.disabled=!pages[cur+ +b.dataset.d];document.documentElement.style.setProperty('--h',f.hue);weights($('wts'),design(f),wOf(f),w=>{const a=style(design(f),wOf(f)),r=++run;state.wt[f.id]=w;save();panel();glide(a,style(design(f),w),s=>r===run&&p.stage.show(s,state.text,1)).then(()=>r===run&&paint(p))})}
const near=()=>{for(const i of[cur,cur+1,cur-1])if(pages[i]&&!pages[i].on)paint(pages[i])};
function mine(){const box=$('mine');box.querySelectorAll('b').forEach(undress);if(!state.items.length){box.innerHTML=`<div class="none"><b>עוד אין כאן פונטים</b><p>בחרו פונט, לחצו "לעצב", וכל שינוי נשמר כאן לבד.</p><button class="btn">לפונטים</button></div>`;box.querySelector('button').onclick=()=>show('all');about(box);return}
  const word=(state.text.trim()||'שלום').slice(0,24);box.replaceChildren(h('<div class="grid"></div>'));box.firstElementChild.append(...state.items.map(it=>{const c=h(`<button class="card" style="--h:${family(it.base).hue}"><span class="view"></span><strong>${esc(it.name)}</strong><small>${ago(it.t)}${it.v.length>1?` · ${it.v.length} גרסאות`:''}</small></button>`);c.onclick=()=>edit(it,mine);const s=new Stage(c.querySelector('.view'),{lines:false,max:80});requestAnimationFrame(()=>s.show(style(it,it.w),word));return c}));about(box)}
// the licences, and in the phone app also which version this is and a way to ask for a newer one
function about(box){const a=h(`<div class="about">${isApp?`<span>גרסה ${esc(appVersion())}</span><button data-a="check">בדיקת עדכונים</button>`:''}<button data-a="legal">רישיונות</button></div>`),b=a.querySelector('[data-a=check]');if(b)b.onclick=()=>{b.textContent='בודק…';b.disabled=true;check()};a.querySelector('[data-a=legal]').onclick=legalSheet;box.append(a)}
// the names layout: every family by its name, written in itself. A tap opens its screen, and back returns to the names
const rows=FAMILIES.map((f,i)=>{const r=h(`<button style="--h:${f.hue}" aria-label="${f.n}"><span>${f.n}</span><span dir="ltr">${f.en}</span></button>`);r.onclick=()=>{cur=state.cur=i;inside=true;stepIn(()=>{inside=false;show('all');enter($('names'));rows[cur].scrollIntoView({block:'nearest'});rows[cur].focus({preventScroll:true})});show('all');enter(deck);enter($('panel'))};$('names').append(r);return r});let inside=false;
const names=()=>rows.forEach((r,i)=>{const f=FAMILIES[i];wear(r,style(design(f),wOf(f)),[...new Set(f.n+f.en)].join(''),()=>r.classList.add('in'))});
const enter=el=>calm.matches||el.animate([{opacity:0,transform:'scale(.965)'},{opacity:1,transform:'none'}],{duration:300,easing:'cubic-bezier(.22,1,.36,1)'});
function show(t){state.tab=t;save();for(const b of $('tabs').children)b.setAttribute('aria-pressed',b.dataset.t===t);const m=t==='mine',l=!m&&!!state.list&&!inside;$('mine').hidden=!m;$('names').hidden=!l;deck.hidden=$('panel').hidden=m||l;$('type').hidden=l;$('lay').hidden=m;$('lay').innerHTML=icon(l?'deck':'list');$('lay').ariaLabel=$('lay').title=l?'פונט אחד על כל המסך':'רשימת השמות';document.body.classList.toggle('nodeck',m||l);if(m)mine();else if(l)names();else{jump();near();panel()}}
$('lay').onclick=()=>{if(inside)return close();state.list=!state.list;show('all');enter(state.list?$('names'):deck)};
const jump=()=>{const s=pages[cur].s;deck.scrollTo({left:s.offsetLeft-deck.offsetLeft,behavior:'instant'});breathe(cur)};
for(const b of $('tabs').children)b.onclick=()=>inside&&state.tab==='all'&&b.dataset.t==='all'?close():show(b.dataset.t);
// the word grows as it reaches the middle
const breathe=x=>{ticks.forEach((t,i)=>{const d=Math.min(1,Math.abs(x-i));t.style.height=(20-d*14).toFixed(1)+'px';t.style.opacity=(1-d*(i>x?.38:.8)).toFixed(2)});pages.forEach((p,i)=>{const d=Math.min(1,Math.abs(x-i)),v=p.stage.el.style;if(p.d===d)return;p.d=d;v.opacity=d?(1-d*1.1).toFixed(3):'';v.transform=d&&!calm.matches?`scale(${(1-d*.3).toFixed(4)})`:''})};
let st;deck.addEventListener('scroll',()=>{const x=Math.abs(deck.scrollLeft)/deck.clientWidth,i=Math.min(pages.length-1,Math.max(0,Math.round(x)));breathe(x);if(i!==cur&&!deck.hidden){cur=i;state.cur=i;near();panel();clearTimeout(st);st=setTimeout(save,300)}},{passive:true});
const step=d=>{const p=pages[cur+d];p?.s.scrollIntoView({behavior:calm.matches?'instant':'smooth',inline:'center',block:'nearest'})};
deck.addEventListener('keydown',e=>{const d=e.key==='ArrowLeft'?1:e.key==='ArrowRight'?-1:0;if(d){e.preventDefault();step(d)}});
turns.forEach(b=>{b.innerHTML=icon('back');b.onclick=()=>step(+b.dataset.d)});
const retext=()=>{pages.forEach(p=>p.on=false);if(state.tab==='mine')mine();else near()};
$('type').onclick=()=>textSheet(retext);pages.forEach(p=>p.s.querySelector('.view').onclick=()=>textSheet(retext));
$('shape').onclick=()=>{const f=pages[cur].f,n=state.items.length;editNew(f.id,wOf(f),()=>{if(state.items.length>n)show('mine')})};
$('get').onclick=()=>{const f=pages[cur].f;getSheet(design(f),wOf(f))};
new ResizeObserver(()=>{if(!deck.hidden)jump();pages.forEach(p=>p.on&&p.stage.fit())}).observe(deck);
show(state.tab==='mine'&&state.items.length?'mine':'all');
// the phone app calls this when a newer version is ready to install
window.onUpdate=(v,asked)=>{if(asked){const b=document.querySelector('[data-a=check]');if(b){b.textContent='בדיקת עדכונים';b.disabled=false}}if(v)asked?updateSheet(v,install):toast(`גרסה ${v} מוכנה`,'התקנה',()=>updateSheet(v,install),12000);else if(asked)toast(v===''?'זו הגרסה האחרונה':'הבדיקה לא הצליחה. אולי אין רשת')};
if(!isApp&&import.meta.env.PROD&&'serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js');
navigator.storage?.persist?.();
