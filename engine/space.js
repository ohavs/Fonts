// Reads the finished outlines: where vowel points belong, and which pairs need to move closer or apart.
import{flat,inside,bounds}from'./outline.js';
// left and right profile of a glyph in horizontal bands
export function profile(cs,w,y0,y1,n){const L=Array(n).fill(1e4),R=Array(n).fill(1e4),h=(y1-y0)/n;
  for(const c of cs){const p=flat(c,6);for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],lo=Math.min(a[1],b[1]),hi=Math.max(a[1],b[1]);
    for(let k=Math.max(0,Math.floor((lo-y0)/h));k<=Math.min(n-1,Math.floor((hi-y0)/h));k++){const u=y0+k*h,v=u+h,at=y=>hi-lo<1e-6?a[0]:a[0]+(b[0]-a[0])*(Math.min(hi,Math.max(lo,y))-a[1])/(b[1]-a[1]);
      for(const x of hi-lo<1e-6?[a[0],b[0]]:[at(u),at(v)]){L[k]=Math.min(L[k],x);R[k]=Math.min(R[k],w-x)}}}}
  return{L,R}}
// optical distance: the mean gap, where far parts count only up to a limit
export function kernPairs(G,chars,ref,o){const{y0,y1,cap,min,pull,max}=o,n=26,P={};for(const c of chars)P[c]=profile(G[c].cs,G[c].w,y0,y1,n);
  const read=(a,b)=>{let s=0,m=1e4;for(let i=0;i<n;i++){const d=P[a].R[i]+P[b].L[i];if(d<m)m=d;s+=Math.min(d,cap)}
    for(let i=0;i<n-1;i++){const d=Math.min(P[a].R[i]+P[b].L[i+1],P[a].R[i+1]+P[b].L[i])+10;if(d<m)m=d}return[s/n,m]};
  const goal=ref.reduce((t,[a,b])=>t+read(a,b)[0],0)/ref.length,out=[];
  for(const a of chars)for(const b of chars){const[s,m]=read(a,b);let k=(goal-s)*pull;if(k>0)k=0;k=Math.max(k,-max);if(m+k<min)k=Math.min(min-m,max);k=Math.round(k);if(Math.abs(k)>=Math.max(5,o.skip||0))out.push([a,b,k])}
  return out}
// the roomiest spot for the inner dot; may open space at the left of narrow letters
export function heart(cs,W,H,want,room,open,from){const ps=cs.map(c=>flat(c,5)),bb=bounds(cs),pts=ps.flatMap(p=>p.flatMap((a,i)=>{const b=p[(i+1)%p.length],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/9)),o=[];for(let k=0;k<n;k++)o.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]);return o}));
  let best=null;const x0=open?bb[0]-want*2.1-room:from??bb[0],cx=(bb[0]+bb[2])/2;
  for(let i=0;i<=34;i++)for(let j=0;j<=20;j++){const x=x0+(bb[2]-x0)*i/34,y=H*(.24+.44*j/20);let k=0;for(const p of ps)if(inside(p,x,y))k++;if(k%2)continue;
    let d=1e9;for(const[a,b]of pts){const q=(a-x)*(a-x)+(b-y)*(b-y);if(q<d)d=q}d=Math.sqrt(d);const r=Math.min(want,d-room);
    const outL=Math.max(0,bb[0]-(x-want)),score=r-Math.abs(y-H*.46)*.05-Math.abs(x-cx)*.02-outL*.16;
    if(!best||score>best.score)best={x,y,r,score}}
  return best}
