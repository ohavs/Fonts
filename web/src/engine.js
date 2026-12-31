// The screen's side of the engine: live faces for elements, and finished files.
import{style}from'../../engine/styles.js';
const spawn=()=>new Worker(new URL('./engine.worker.js',import.meta.url),{type:'module'});
const W=spawn(),wait=new Map();let seq=0,W2;
const hear=w=>{w.onmessage=({data:{id,r,e,p}})=>{const q=wait.get(id);if(!q)return;if(p!=null)return q.step?.(p);wait.delete(id);e?q.no(Error(e)):q.ok(r)};return w};hear(W);
const ask=(op,a,step,w=W)=>new Promise((ok,no)=>{const id=++seq;wait.set(id,{ok,no,step});w.postMessage({id,op,a})});
export const pack=(a,step)=>ask('pack',a,step,W2||=hear(spawn()));
// dress an element in a style; while one request runs only the newest one waits
const on=new WeakMap();let names=0;
export function wear(el,st,chars,then){const o=on.get(el)||on.set(el,{}).get(el);o.next={st,chars,then};if(!o.run)o.run=go(el,o);return o.run}
async function go(el,o){await null;while(o.next){const{st,chars,then}=o.next;o.next=null;const key=JSON.stringify(st)+chars;if(key!==o.key){let ff;try{const name='g'+ ++names,bytes=await ask('face',{st,chars});ff=new FontFace(name,bytes);await ff.load();document.fonts.add(ff);el.style.fontFamily=name;if(o.ff)document.fonts.delete(o.ff);o.ff=ff;o.key=key}catch(e){console.error(e);continue}}then?.()}o.run=null}
// the font goes only after the closing screen is gone, or its words would flash in the system font
export const undress=el=>{const o=on.get(el);on.delete(el);if(o){o.next=null;setTimeout(()=>o.ff&&document.fonts.delete(o.ff),900)}};
// glide from one style to another: every step is a real font
const NUM=['s','b','w','R','Q','H','cap','x','asc','desc','d','sp','sl','k','rt','r0'],DEF={sl:0,rt:0,r0:0,d:1,sp:1,Q:.46,k:.58,H:580};
export function between(a,b,t){const o={...b};for(const k of NUM){const x=a[k]??DEF[k],y=b[k]??DEF[k];if(x!=null&&y!=null)o[k]=x+(y-x)*t}return o}
export const calm=matchMedia('(prefers-reduced-motion:reduce)');
export async function glide(a,b,frame,ms=280){if(calm.matches)return frame(b);const t0=performance.now();for(;;){const t=Math.min(1,(performance.now()-t0)/ms),e=1-(1-t)**3;await frame(t<1?between(a,b,e):b);if(t>=1)return;await new Promise(requestAnimationFrame)}}
export{style};
