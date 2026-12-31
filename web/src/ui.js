// Layers (full screens and sheets), the back button and small messages.
import{icon}from'./icons.js';import{isApp}from'./native.js';
export const $=i=>document.getElementById(i);
export const h=(html)=>{const t=document.createElement('template');t.innerHTML=html.trim();return t.content.firstElementChild};
export const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export const ib=(k,label,id='')=>`<button class="ib" ${id&&`data-a="${id}"`} aria-label="${label}" title="${label}">${icon(k)}</button>`;
const open=[];
export const top=()=>open[open.length-1];
export function layer(el,{sheet,onclose,small}={}){hush();const box=h(`<div class="${sheet?'wrap':'full'}"></div>`),back=document.activeElement;box.append(el);if(sheet){el.classList.add('sheet');if(small)el.classList.add('small');el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.prepend(h('<i class="grip"></i>'));box.addEventListener('pointerdown',e=>{if(e.target===box)close()});drag(el,()=>close())}
  const under=top()?.box||$('home');under.inert=true;$('layers').append(box);if(!isApp)history.pushState({n:open.length+1},'');const L={box,el,under,shut(){box.classList.add('out');box.inert=true;under.inert=false;onclose?.();const end=()=>box.remove();setTimeout(end,260);back?.focus?.({preventScroll:true})}};open.push(L);requestAnimationFrame(()=>box.classList.add('in'));return L}
const pop=()=>{open.pop()?.shut();const f=after;after=null;f&&setTimeout(f,0)};
export const close=()=>{if(open.length)isApp?pop():history.back()};
// the phone's back button: true when there was something to close
window.onBack=()=>{const n=open.length;if(n)pop();return n>0};
// close the top one and go on once the history has settled
export const closeThen=fn=>{after=fn;close()};let after;
addEventListener('popstate',pop);
addEventListener('keydown',e=>{if(e.key==='Escape'&&open.length)close()});
function drag(el,done){const grip=el.querySelector('.grip');let y0=null,d=0,t0;grip.addEventListener('pointerdown',e=>{y0=e.clientY;t0=e.timeStamp;d=0;grip.setPointerCapture(e.pointerId);el.style.transition='none'});grip.addEventListener('pointermove',e=>{if(y0==null)return;d=Math.max(0,e.clientY-y0);el.style.transform=`translateY(${d}px)`});
  const up=e=>{if(y0==null)return;el.style.transition='';const fast=d/(e.timeStamp-t0+1)>.6;y0=null;if(d>90||fast&&d>20)done();else el.style.transform=''};grip.addEventListener('pointerup',up);grip.addEventListener('pointercancel',up)}
let tt;export function toast(text,act,fn,ms=4200){const t=$('toast');t.innerHTML=`<span>${esc(text)}</span>${act?`<button>${esc(act)}</button>`:''}`;t.classList.add('in');if(act)t.querySelector('button').onclick=()=>{t.classList.remove('in');fn()};clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('in'),act?ms+1800:ms)}
const hush=()=>{$('toast').classList.remove('in')};$('toast').addEventListener('click',hush);
export const ago=t=>{const d=new Date(t),n=new Date(),m=(n-d)/6e4,hm=d.toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit'});if(m<1)return'עכשיו';if(m<60)return`לפני ${m<2?'דקה':Math.floor(m)+' דקות'}`;if(d.toDateString()===n.toDateString())return'היום '+hm;const y=new Date(n);y.setDate(y.getDate()-1);if(d.toDateString()===y.toDateString())return'אתמול '+hm;return d.toLocaleDateString('he-IL',{day:'numeric',month:'numeric',year:d.getFullYear()===n.getFullYear()?undefined:'2-digit'})+' '+hm};
