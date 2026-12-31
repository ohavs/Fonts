// The big word, always as large as its place allows, in a real font made for it.
import{wear}from'./engine.js';
const cv=document.createElement('canvas').getContext('2d');
const uniq=s=>[...new Set(s)].sort().join('');
export const LINES=['אבגדהוזחטיכלמנסעפצקרשתםןץףך','ABCDEFG Hamburg','0123456789 ₪!?&@'],ALL=uniq(LINES.join(''));
export function fit(el,text,W,H,st,max=190){const fam=el.style.fontFamily;if(!fam)return;cv.font=`100px ${fam}`;const lh=((st.H||580)*(1+Math.max(.27,(st.asc||1.27)-1)+(st.desc||.33)*.75))/1000+.03,sp=cv.measureText(' ').width/100,ws=text.split(/\s+/).filter(Boolean).map(w=>cv.measureText(w).width/100);
  const pad=/[\u05B0-\u05C7]/.test(text)?.16:0;let z=max;for(;z>12;z*=.96){let rows=1,x=0,ok=true;for(const w of ws){const a=w*z;if(a>W){ok=false;break}if(x&&x+sp*z+a>W){rows++;x=a}else x+=(x?sp*z:0)+a}if(ok&&rows*(lh+pad)*z<=H)break}
  el.style.fontSize=z.toFixed(1)+'px';el.style.lineHeight=(lh+pad).toFixed(3)}
export class Stage{constructor(host,{lines=true,max}={}){this.el=host;this.max=max;host.classList.add('stage');this.big=document.createElement('div');this.big.className='big';this.big.dir='auto';host.append(this.big);if(lines){this.abc=document.createElement('div');this.abc.className='abc';this.abc.innerHTML=LINES.map((l,i)=>`<p dir="auto">${i?l.replace('&','&amp;'):l.slice(0,14)+'<wbr>'+l.slice(14)}</p>`).join('');host.append(this.abc)}}
  show(st,text,quick){this.st=st;this.text=text;const t=text.trim()||'שלום';const p=wear(this.big,st,uniq(t),()=>{if(this.big.textContent!==t)this.big.textContent=t;this.fit();window.firstWord??=Math.round(performance.now())});
    if(this.abc){clearTimeout(this.tm);const go=()=>wear(this.abc,st,ALL,()=>{this.abc.classList.add('in');this.fit()});quick?this.tm=setTimeout(go,140):go()}return p}
  fit(){const t=this.text?.trim()||'שלום',W=this.el.clientWidth,cs=getComputedStyle(this.el),w=W-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight),h=this.el.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);if(w<20||h<20)return;
    fit(this.big,t,w,this.abc?h*.60:h,this.st,this.max||Math.min(230,W*.52));
    if(this.abc&&this.abc.style.fontFamily){cv.font=`100px ${this.abc.style.fontFamily}`;const m=Math.max(...LINES.map((l,i)=>cv.measureText(l).width/(i?1:1.86)));this.abc.style.fontSize=Math.max(12,Math.min(30,h*.052,w/m*100)).toFixed(1)+'px'}}}
