// Strokes overlap; a font needs one clean outline. Skia's path operations merge them, then directions are set.
import{f}from'./pen.js';
let PK;export const setPathKit=k=>{PK=k};
const area=c=>{let a=0,p=c.s;const add=q=>{a+=p[0]*q[1]-q[0]*p[1];p=q};for(const g of c.g){if(g.length===6){const q=p;for(const t of[.25,.5,.75]){const u=1-t;add([u*u*u*q[0]+3*u*u*t*g[0]+3*u*t*t*g[2]+t*t*t*g[4],u*u*u*q[1]+3*u*u*t*g[1]+3*u*t*t*g[3]+t*t*t*g[5]])}add([g[4],g[5]])}else add(g)}add(c.s);return a/2};
export const flat=(c,n=6)=>{const o=[c.s];let p=c.s;for(const g of c.g){if(g.length===6){for(let i=1;i<=n;i++){const t=i/n,u=1-t;o.push([u*u*u*p[0]+3*u*u*t*g[0]+3*u*t*t*g[2]+t*t*t*g[4],u*u*u*p[1]+3*u*u*t*g[1]+3*u*t*t*g[3]+t*t*t*g[5]])}p=[g[4],g[5]]}else{o.push(g);p=g}}return o};
export const inside=(poly,x,y)=>{let k=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const[a,b]=poly[i],[c,d]=poly[j];if(b>y!==d>y&&x<(c-a)*(y-b)/(d-b)+a)k=!k}return k};
const end=g=>g.length===6?[g[4],g[5]]:g,near=(a,b,e)=>Math.abs(a[0]-b[0])<e&&Math.abs(a[1]-b[1])<e;
// drop crumbs and points that lie on a straight line
function clean(c){let g=c.g.slice(),p=c.s;const o=[];for(const q of g){const e=end(q);if(near(p,e,.6)){if(o.length&&o[o.length-1].length===2)o[o.length-1]=e;else if(o.length)o[o.length-1].splice(4,2,...e);else c.s=e;p=e;continue}o.push(q.slice());p=e}
  if(!o.length)return null;if(!near(end(o[o.length-1]),c.s,.6))o.push([...c.s]);else o[o.length-1].splice(-2,2,...c.s);
  const straight=(a,b,d)=>Math.abs((b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]))<.35*Math.hypot(d[0]-a[0],d[1]-a[1])&&(b[0]-a[0])*(d[0]-b[0])+(b[1]-a[1])*(d[1]-b[1])>0;
  for(let i=0;i<o.length&&o.length>2;){const j=(i+1)%o.length,a=i?end(o[i-1]):c.s;if(o[i].length===2&&o[j].length===2&&straight(a,o[i],o[j])){if(j===0)c.s=a,o.pop();else o.splice(i,1)}else i++}
  return{s:c.s,g:o}}
const unite=d=>{const p=PK.FromSVGString(d);p.simplify();const cm=p.toCmds();p.delete();const cs=[];let c;
  for(const[v,...a]of cm){if(v===0)cs.push(c={s:a,g:[]});else if(v===1||v===4)c.g.push(a)}return cs};
// the raw strokes as polygons, straight from the path text
const raw=d=>d.split('Z').filter(Boolean).map(t=>{let c;for(const[,k,v]of t.matchAll(/([MLC])([^MLC]+)/g)){const n=v.trim().split(/\s+/).map(Number);if(k==='M')c={s:n,g:[]};else c.g.push(n)}return flat(c,4)});
const wind=(P,x,y)=>{let w=0;for(const q of P)for(let i=0,j=q.length-1;i<q.length;j=i++){const[a,b]=q[j],[c,d]=q[i];if(b<=y!==d<=y&&x<(c-a)*(y-b)/(d-b)+a)w+=d>b?1:-1}return w};
// how many sample points changed between ink and paper
function lost(P,cs){const Q=cs.map(c=>flat(c,4)),X=P.flat().map(p=>p[0]),Y=P.flat().map(p=>p[1]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y);let n=0;
  for(let i=0;i<11;i++)for(let j=0;j<13;j++){const x=x0+(x1-x0)*(i+.47)/11,y=y0+(y1-y0)*(j+.53)/13;if((wind(P,x,y)!==0)!==(Q.reduce((k,q)=>k+inside(q,x,y),0)%2===1))n++}return n}
// lines that almost coincide can trip the merge; it is checked, and tried again with the strokes moved by a hair
const nudge=(d,k)=>d.split('Z').map((t,i)=>t.replace(/-?\d+(\.\d+)?/g,v=>(+v+k*(i%5+1)).toFixed(3))).join('Z');
function sound(d){let best=unite(d);const P=raw(d);if(P.length<2)return best;let n=lost(P,best);for(const k of[.07,-.11,.19,-.27,.4]){if(n<2)break;const t=unite(nudge(d,k)),m=lost(P,t);if(m<n){n=m;best=t}}return best}
export function merge(d,dx=0,sl=0){if(!d)return[];const cs=sound(d);
  let o=cs.map(clean).filter(c=>c&&Math.abs(area(c))>12);const fl=o.map(c=>flat(c,4));
  o=o.map((c,i)=>{let n=0;const[x,y]=(q=>[(q[0][0]+q[1][0])/2,(q[0][1]+q[1][1])/2])(fl[i]);fl.forEach((q,j)=>{if(i!==j&&inside(q,x,y))n++});return(area(c)>0)===(n%2===0)?c:turn(c)});
  if(dx||sl)o=o.map(c=>map(c,(x,y)=>[x+dx+sl*y,y]));return o}
export const turn=c=>{const P=[c.s,...c.g.map(end)],o=[];for(let i=c.g.length-1;i>=0;i--){const g=c.g[i],to=P[i];o.push(g.length===6?[g[2],g[3],g[0],g[1],...to]:[...to])}return{s:P[P.length-1],g:o}};
export const map=(c,fn)=>({s:fn(...c.s),g:c.g.map(g=>g.length===6?[...fn(g[0],g[1]),...fn(g[2],g[3]),...fn(g[4],g[5])]:fn(...g))});
export const bounds=cs=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const q of cs)for(const[x,y]of flat(q,8)){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}return a>1e8?null:[a,b,c,d]};
export const svgPath=cs=>cs.map(c=>'M'+c.s.map(f).join(' ')+c.g.map(g=>(g.length===6?'C':'L')+g.map(f).join(' ')).join('')+'Z').join('');
