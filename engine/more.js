// Shapes that only some styles use.
import{T}from'./latin.js';
// one height for everything: the roof of the lamed drops, so its mast ends where the other letters end
export const ONE={'ל':(g,W,X)=>[g.S([[g.h,g.H],[g.h,g.H*.72-g.b/2],[X,g.H*.72-g.b/2,g.R],[X,g.H*.36,g.q*1.2],[W*.34,0]],{c1:'h'})]};
// letters that are too thin to fill a fixed cell get bars
const base=(g,W)=>g.S([[0,g.B],[W,g.B]]),dot=(g,x)=>g.S([[x,g.dot],[x,g.dot+Math.max(g.b,g.s*.75)]]);
export const MONO={
 i:(g,W)=>[g.S([[W*.06,T(g)],[W*.52,T(g)],[W*.52,g.B]],{butt:'1'}),base(g,W),dot(g,W*.52)],
 l:(g,W)=>[g.S([[W*.06,g.C-g.b/2],[W*.52,g.C-g.b/2],[W*.52,g.B]],{butt:'1'}),base(g,W)],
 j:(g,W,X)=>[g.S([[W*.12,T(g)],[X,T(g)],[X,g.Dl,g.rx],[0,g.Dl]]),dot(g,X)],
 I:(g,W)=>[g.S([[0,g.C-g.b/2],[W,g.C-g.b/2]]),g.S([[W/2,g.C-g.b/2],[W/2,g.B]],{butt:'01'}),base(g,W)],
 r:(g,W)=>[g.S([[W*.34,0],[W*.34,g.X]],{butt:'0'}),g.S([[W*.34,g.X*.5],[W*.34,T(g),g.Rx],[W,T(g)]],{butt:'0'}),g.S([[W*.04,g.B],[W*.66,g.B]]),g.S([[W*.04,T(g)],[W*.34,T(g)]],{butt:'1'})]
};
// a hand that is never quite straight: a soft field of small moves, the same for strokes that meet, and a lean of its own for every letter
export function hand(g,pts,o){const{wob,seed,H}=g,a=wob*H,w=5.2/H,n=(x,y,k)=>Math.sin(x*w+y*w*.7+seed*(1.7+k))*.6+Math.sin(y*w*1.6-x*w*.5+seed*(2.9+k))*.4,lean=Math.sin(seed*3.3)*wob*1.5,lift=Math.sin(seed*5.1)*a*.55;
  const mv=(x,y)=>[x+a*n(x,y,0)+lean*(y-H/2),y+a*.75*n(y,x,1.3)+lift-lean*(x-H*.4)*.6],P=[],m=pts.length;
  pts.forEach((p,i)=>{const[x,y,r=0]=p;P.push([...mv(x,y),r]);const q=pts[(i+1)%m];if(!o?.closed&&i===m-1)return;const d=Math.hypot(q[0]-x,q[1]-y)-r-(q[2]||0);if(d>H*.34&&!r&&!(q[2]>0)){const[u,v]=mv((x+q[0])/2,(y+q[1])/2);P.push([u,v,Math.max(0,d*.5-g.h*1.15)*.95])}});
  // strokes that lean on another one stay a touch thinner, so they never stick out of it
  const t=o?.closed?1:o?.butt?.96:1+wob*(1+Math.sin(seed*7.7+(g.nth=(g.nth||0)+1)*2.3));return[P,{...o,t:(o?.t||1)*t}]}
