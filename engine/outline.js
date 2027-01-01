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
const read=cm=>{const cs=[];let c;for(const[v,...a]of cm){if(v===0)cs.push(c={s:a,g:[]});else if(v===1||v===4)c.g.push(a);else if(v===2)c.g.push(quad(c,a))}return cs};
const quad=(c,[x,y,X,Y])=>{const[a,b]=c.g.length?end(c.g[c.g.length-1]):c.s;return[a+(x-a)*2/3,b+(y-b)*2/3,X+(x-X)*2/3,Y+(y-Y)*2/3,X,Y]};
const unite=d=>{const p=PK.FromSVGString(d);p.simplify();const cm=p.toCmds();p.delete();return read(cm)};
// the raw strokes as polygons, straight from the path text
const raw=d=>d.split('Z').filter(Boolean).map(t=>{let c;for(const[,k,v]of t.matchAll(/([MLC])([^MLC]+)/g)){const n=v.trim().split(/\s+/).map(Number);if(k==='M')c={s:n,g:[]};else c.g.push(n)}return flat(c,4)});
const wind=(P,x,y)=>{let w=0;for(const q of P)for(let i=0,j=q.length-1;i<q.length;j=i++){const[a,b]=q[j],[c,d]=q[i];if(b<=y!==d<=y&&x<(c-a)*(y-b)/(d-b)+a)w+=d>b?1:-1}return w};
const chain=d=>{const l=d.split('Z').filter(Boolean).map(t=>PK.FromSVGString(t+'Z')),a=l.shift();a.simplify();for(const p of l){p.simplify();a.op(p,PK.PathOp.UNION);p.delete()}const cs=read(a.toCmds());a.delete();return cs};
// how many sample points changed between ink and paper, or are circled twice by one line
function lost(P,cs){const Q=cs.map(c=>flat(c,4)),X=P.flat().map(p=>p[0]),Y=P.flat().map(p=>p[1]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y);let n=0;
  for(let i=0;i<11;i++)for(let j=0;j<13;j++){const x=x0+(x1-x0)*(i+.47)/11,y=y0+(y1-y0)*(j+.53)/13;if((wind(P,x,y)!==0)!==(Q.reduce((k,q)=>k+inside(q,x,y),0)%2===1)||Q.some(q=>Math.abs(wind([q],x,y))>1))n++}return n}
// lines that almost coincide can trip the merge; it is checked, and tried again with the strokes moved by a hair
const nudge=(d,k)=>d.split('Z').map((t,i)=>t.replace(/-?\d+(\.\d+)?/g,v=>(+v+k*(i%5+1)).toFixed(3))).join('Z');
// the finished letter: its strokes as one outline, then whatever the style cuts out of it. solid is the letter before the cut
const box=(x,y,X,Y)=>`M${f(x)} ${f(y)}L${f(x)} ${f(Y)}L${f(X)} ${f(Y)}L${f(X)} ${f(y)}Z`,op=(cs,d,o)=>{const p=PK.FromSVGString(svgPath(cs)),r=PK.FromSVGString(d);p.op(r,o);const c=p.toCmds();p.delete();r.delete();return tidy(read(c))};
// the roof of a black mem: nothing sticks out above it, and the dent beside the arm is either clear to see or closed
function roof(cs,top){if(!top||!cs.length)return cs;let[x,y,X,Y]=bounds(cs);if(Y>top+10)cs=op(cs,box(x-9,top,X+9,Y+9),PK.PathOp.DIFFERENCE);
  const P=cs.map(c=>flat(c,10));let a=0,b=0,deep=0;for(let q=x+4;q<x+(X-x)*.55;q+=2){let t=-1e9;for(const p of P)for(let i=0,j=p.length-1;i<p.length;j=i++){const[u,v]=p[i],[w,z]=p[j];if(u>q!==w>q)t=Math.max(t,(z-v)*(q-u)/(w-u)+v)}if(t<top-.3){a||=q;b=q;deep=Math.max(deep,top-t)}}
  return deep>.3&&deep<13?op(cs,box(a-5,top-deep-2,b+5,top),PK.PathOp.UNION):cs}
// how many pieces lie apart: a letter that should be one piece and is not has a stroke that stops a hair short, so its joints reach deeper
export const pieces=cs=>{const F=cs.map(c=>flat(c,4));return cs.filter((c,i)=>!F.some((p,j)=>j!==i&&inside(p,(F[i][0][0]+F[i][1][0])/2,(F[i][0][1]+F[i][1][1])/2))).length};
function whole(q,dx){const a=roof(merge(q.d,dx),q.top);if(!q.mend||pieces(a)<=q.n)return a;for(const k of[3,7,12,18,26,36,48]){const t=merge(q.mend(k).d,dx);if(pieces(t)<=q.n){const u=merge(q.mend(k+3).d,dx);return pieces(u)<=q.n?u:t}}return a}
export function finish(q,dx=0,st={}){const solid=whole(q,dx),cut=(q.cut||'')+(st.slit?slits(solid,q,st):'');if(!cut)return{solid,cs:solid};
  const a=PK.FromSVGString(svgPath(solid)),b=PK.FromSVGString(st.slit?cut:svgPath(merge(cut,dx)));
  // a lane stays inside: a rim of ink is kept along the whole edge
  if(!st.slit){const e=a.copy();e.stroke({width:q.rim*2,miter_limit:4,join:PK.StrokeJoin.MITER,cap:PK.StrokeCap.BUTT});b.op(e,PK.PathOp.DIFFERENCE);e.delete()}
  const big=c=>{const[x,y,X,Y]=bounds([c]);return Math.max(X-x,Y-y)>q.rim*1.6};let c=b;if(!st.slit){const l=tidy(read(b.toCmds())).filter(big);b.delete();if(!l.length){a.delete();return{solid,cs:solid}}c=PK.FromSVGString(svgPath(l))}
  const gone=c.toSVGString();a.op(c,PK.PathOp.DIFFERENCE);const cm=a.toCmds();a.delete();c.delete();return{solid,gone,cs:tidy(read(cm))}}
// stencil bridges: an upright slit where the letter has nothing but thin bars above each other. AT: where in that stretch (0 none); MOST: bars it may cross
const AT={'ב':.9,'ד':.96,'ה':.96,'ר':1,'ך':1,'ק':1,'כ':.8,'ת':.9,'ח':.9,'ם':.5,'מ':1,'פ':.3,'ף':.5,'ט':.5,'ס':.5,'ש':.5,E:.1,F:.1,L:.1,P:.2,R:.2,B:.2,D:.3,H:.5,T:0,J:0,'ג':0,'ז':0,'ו':0,'י':0,'ן':0,'נ':0,'ע':0,'ץ':0,'צ':0,'א':0,'@':0,'?':0,'&':0,'$':0,'€':0,'£':0,r:0,f:0,t:0,i:0,j:0,l:0,I:0,'1':0,'3':.95,z:0,Z:0,'7':0,'-':0,'–':0,'—':0,'־':0,'_':0,'=':0,'+':0,'.':0,',':0,'/':0,'%':0,'*':0,'#':0};
const MOST={'ק':1,'פ':2,'ף':1};
function slits(cs,q,st){const at=AT[q.ch],most=MOST[q.ch]||9;if(at===0||!cs.length)return'';const P=cs.map(c=>flat(c,8)),[x0,y0,x1,y1]=bounds(cs),sw=Math.max(16,st.slit*st.b),pad=Math.max(6,sw*.35),lim=q.b*1.34,step=4,ok=[];
  for(let x=x0+2;x<x1;x+=step){const ys=[];for(const p of P)for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[c,d]=p[j];if(a>x!==c>x)ys.push((d-b)*(x-a)/(c-a)+b)}ys.sort((a,b)=>a-b);let good=ys.length>=2?ys.length:0;for(let i=0;i<ys.length;i+=2)if(ys[i+1]-ys[i]>lim)good=0;ok.push(good)}
  // a run keeps one number of bars, so no arm is cut into crumbs
  const runs=[];let a=-1;ok.forEach((g,i)=>{if(a>=0&&(g!==ok[a]||i===ok.length-1)){runs.push([x0+2+a*step,x0+2+i*step,ok[a]]);a=-1}if(g&&a<0)a=i});const r=runs.filter(r=>r[2]/2<=most&&(r[1]-r[0]>=sw+pad*2&&r[0]>x0+st.s*.25&&r[1]<x1-st.s*.25||r[1]-r[0]>=sw+pad*2+st.s*.9)).sort((a,b)=>a[2]-b[2]||(b[1]-b[0])-(a[1]-a[0]))[0];if(!r)return'';
  const c=r[0]+pad+sw/2+(r[1]-r[0]-sw-pad*2)*(at??.5);return`M${f(c-sw/2)} ${f(y0-9)}L${f(c-sw/2)} ${f(y1+9)}L${f(c+sw/2)} ${f(y1+9)}L${f(c+sw/2)} ${f(y0-9)}Z`}
function sound(d){let best=unite(d);const P=raw(d);if(P.length<2)return best;let n=lost(P,best);for(const k of[.07,-.11,.19,-.27,.4]){if(n<2)break;const t=unite(nudge(d,k)),m=lost(P,t);if(m<n){n=m;best=t}}
  // a whole shape is still missing: join the strokes one after the other
  if(n>5){const t=chain(d),m=lost(P,t);if(m<n)best=t}return best}
// crumbs out, and every contour turned the way fonts want it
function tidy(cs){let o=cs.map(clean).filter(c=>c&&Math.abs(area(c))>12);const fl=o.map(c=>flat(c,4));
  o=o.map((c,i)=>{let n=0;const[x,y]=(q=>[(q[0][0]+q[1][0])/2,(q[0][1]+q[1][1])/2])(fl[i]);fl.forEach((q,j)=>{if(i!==j&&inside(q,x,y))n++});return(area(c)>0)===(n%2===0)?c:turn(c)});return o.filter(c=>area(c)>0||area(c)<-260)}   // a hole too small to read is closed
export function merge(d,dx=0,sl=0){if(!d)return[];let o=tidy(sound(d));
  if(dx||sl)o=o.map(c=>map(c,(x,y)=>[x+dx+sl*y,y]));return o}
export const turn=c=>{const P=[c.s,...c.g.map(end)],o=[];for(let i=c.g.length-1;i>=0;i--){const g=c.g[i],to=P[i];o.push(g.length===6?[g[2],g[3],g[0],g[1],...to]:[...to])}return{s:P[P.length-1],g:o}};
export const map=(c,fn)=>({s:fn(...c.s),g:c.g.map(g=>g.length===6?[...fn(g[0],g[1]),...fn(g[2],g[3]),...fn(g[4],g[5])]:fn(...g))});
export const bounds=cs=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const q of cs)for(const[x,y]of flat(q,8)){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}return a>1e8?null:[a,b,c,d]};
export const svgPath=cs=>cs.map(c=>'M'+c.s.map(f).join(' ')+c.g.map(g=>(g.length===6?'C':'L')+g.map(f).join(' ')).join('')+'Z').join('');
