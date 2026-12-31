// The pen: a skeleton of points in, a clean outline out. Vertical and horizontal thickness are separate.
export const V=(a,b)=>({x:b.x-a.x,y:b.y-a.y}),L=v=>Math.hypot(v.x,v.y)||1e-6,U=v=>({x:v.x/L(v),y:v.y/L(v)});
const hit=(p,u,q,w)=>{const d=u.x*w.y-u.y*w.x;if(Math.abs(d)<1e-6)return null;const t=((q.x-p.x)*w.y-(q.y-p.y)*w.x)/d;return{x:p.x+u.x*t,y:p.y+u.y*t}};
// polygon whose corners carry the length of the curve on each side -> path data
export function round(P,k){const n=P.length,o=[];
  const len=P.map((p,i)=>L(V(p,P[(i+1)%n])));
  const cut=P.map((p,i)=>{let a=p.a||0,b=p.b||0;const pv=(i+n-1)%n,nx=(i+1)%n;
    const la=len[pv],lb=len[i],na=P[pv].b||0,nb=P[nx].a||0;
    if(a+na>la)a=a*la/(a+na);if(b+nb>lb)b=b*lb/(b+nb);return[a,b]});
  P.forEach((p,i)=>{const pv=P[(i+n-1)%n],nx=P[(i+1)%n],[a,b]=cut[i],u=U(V(p,pv)),w=U(V(p,nx));
    const s={x:p.x+u.x*a,y:p.y+u.y*a},e={x:p.x+w.x*b,y:p.y+w.y*b};
    o.push((i?'L':'M')+f(s.x)+' '+f(s.y));
    if(a+b>.5)o.push('C'+[p.x+u.x*a*(1-k),p.y+u.y*a*(1-k),p.x+w.x*b*(1-k),p.y+w.y*b*(1-k),e.x,e.y].map(f).join(' '))});
  return o.join('')+'Z'}
export const f=n=>Math.round(n*10)/10;
export function stroke(g,pts,o={}){const{s,b,rt,k,ri}=g,n=pts.length,P=pts.map(([x,y,r=0])=>({x,y,r}));
  const m=o.closed?n:n-1,seg=[];
  for(let i=0;i<m;i++){const u=U(V(P[i],P[(i+1)%n])),N={x:-u.y,y:u.x},h=Math.hypot(s/2*N.x,b/2*N.y)*(o.t||1);
    seg.push({u,N,h,l:{x:P[i].x+N.x*h,y:P[i].y+N.y*h},r:{x:P[i].x-N.x*h,y:P[i].y-N.y*h},e:P[(i+1)%n]})}
  const A=[],B=[];
  const join=(p,q,c)=>{const l=hit(p.l,p.u,q.l,q.u)||q.l,r=hit(p.r,p.u,q.r,q.u)||q.r,turn=p.u.x*q.u.y-p.u.y*q.u.x;
    const D=V(l,r),da=Math.abs(D.x*p.u.x+D.y*p.u.y),db=Math.abs(D.x*q.u.x+D.y*q.u.y);
    const out={a:c.r,b:c.r},inn={a:Math.max(ri,c.r-da),b:Math.max(ri,c.r-db)};if(!c.r){out.a=out.b=g.r0;inn.a=inn.b=Math.min(ri,g.r0)}
    A.push({...l,...(turn<0?out:inn)});B.push({...r,...(turn<0?inn:out)})};
  if(o.closed){for(let i=0;i<n;i++)join(seg[(i+n-1)%n],seg[i],P[i]);return round(A,k)+round(B.reverse().map(p=>({x:p.x,y:p.y,a:p.b,b:p.a})),k)}
  const cap=(sg,p,how,first)=>{const w=how==='h'?{x:1,y:0}:how==='v'?{x:0,y:1}:how&&how.x!=null?how:sg.N;
    const far=q=>!q||L(V(p,q))>sg.h*3.2;let l=hit(sg.l,sg.u,p,w),r=hit(sg.r,sg.u,p,w);if(far(l)||far(r)){l=hit(sg.l,sg.u,p,sg.N);r=hit(sg.r,sg.u,p,sg.N)}const free=!(o.butt||'').includes(first?'0':'1'),t=free?rt*Math.min(1,o.t||1):0;
    A.push({...l,a:t,b:t});B.push({...r,a:t,b:t})};
  cap(seg[0],P[0],o.c0,true);
  for(let i=1;i<n-1;i++)join(seg[i-1],seg[i],P[i]);
  cap(seg[m-1],P[n-1],o.c1,false);
  return round([...A,...B.reverse().map(p=>({x:p.x,y:p.y,a:p.b,b:p.a}))],k)}
