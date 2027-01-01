// The pen: a skeleton of points in, a clean outline out. Vertical and horizontal thickness are separate.
export const V=(a,b)=>({x:b.x-a.x,y:b.y-a.y}),L=v=>Math.hypot(v.x,v.y)||1e-6,U=v=>({x:v.x/L(v),y:v.y/L(v)});
const hit=(p,u,q,w)=>{const d=u.x*w.y-u.y*w.x;if(Math.abs(d)<1e-6)return null;const t=((q.x-p.x)*w.y-(q.y-p.y)*w.x)/d;return{x:p.x+u.x*t,y:p.y+u.y*t}};
// polygon whose corners carry the length of the curve on each side -> path data
export function round(P,k){const n=P.length,o=[];
  const len=P.map((p,i)=>L(V(p,P[(i+1)%n])));
  const cut=P.map((p,i)=>{let a=p.a||0,b=p.b||0;const pv=(i+n-1)%n,nx=(i+1)%n;
    const la=len[pv],lb=len[i],na=P[pv].b||0,nb=P[nx].a||0;
    if(a+na>la)a=a*la/(a+na);if(b+nb>lb)b=b*lb/(b+nb);
    // straight cuts: the same length on both sides, and never up to the very end of a stroke
    if(k===0){if(!na)a=Math.min(a,la*.55);if(!nb)b=Math.min(b,lb*.55);a=b=Math.min(a,b)}return[a,b]});
  P.forEach((p,i)=>{const pv=P[(i+n-1)%n],nx=P[(i+1)%n],[a,b]=cut[i],u=U(V(p,pv)),w=U(V(p,nx));
    const s={x:p.x+u.x*a,y:p.y+u.y*a},e={x:p.x+w.x*b,y:p.y+w.y*b};
    o.push((i?'L':'M')+f(s.x)+' '+f(s.y));
    if(a+b>.5)o.push(k===0?'L'+f(e.x)+' '+f(e.y):'C'+[p.x+u.x*a*(1-k),p.y+u.y*a*(1-k),p.x+w.x*b*(1-k),p.y+w.y*b*(1-k),e.x,e.y].map(f).join(' '))});
  return o.join('')+'Z'}
export const f=n=>Math.round(n*10)/10;
// the middle line of a stroke with its corners already rounded, as short straight pieces
const spine=(p,o,k)=>{const n=p.length,out=[];p.forEach(([x,y,r=0],i)=>{const a=p[(i+n-1)%n],b=p[(i+1)%n];if(!r||!o.closed&&(!i||i===n-1))return out.push([x,y]);
  const go=q=>{const d=Math.hypot(q[0]-x,q[1]-y)||1,l=Math.min(r,d/2);return[(q[0]-x)/d*l,(q[1]-y)/d*l]},u=go(a),w=go(b);for(let j=0;j<=6;j++){const t=j/6,v=1-t,m=v*v*v+3*v*v*t*(1-k),z=t*t*t+3*v*t*t*(1-k);out.push([x+u[0]*m+w[0]*z,y+u[1]*m+w[1]*z])}});if(o.closed)out.push(out[0]);return out};
// thin lanes along the middle of every stroke. A free end keeps its distance from the edge; an end that runs into another stroke stops exactly on its lane
export function lanes(g,list){const li=Math.max(9,g.il*g.s);if(Math.min(g.s,g.b)-li<22)return'';const S=list.map(([p,o={}])=>spine(p,o,g.k));
  return list.map(([pts,o={}],me)=>{const n=pts.length,P=pts.map(p=>[...p]);
    if(!o.closed)for(const[i,j,k]of[[0,1,'0'],[n-1,n-2,'1']]){const[ax,ay]=pts[i],[bx,by]=pts[j],d=Math.hypot(ax-bx,ay-by)||1,ux=(ax-bx)/d,uy=(ay-by)/d;let m=null;
      if((o.butt||'').includes(k)){for(let s=0;s<S.length;s++)if(s!==me)for(let c=1;c<S[s].length;c++){const[x,y]=S[s][c-1],vx=S[s][c][0]-x,vy=S[s][c][1]-y,q=ux*vy-uy*vx;if(Math.abs(q)<Math.hypot(vx,vy)*.12)continue;const t=((x-ax)*vy-(y-ay)*vx)/q,z=((x-ax)*uy-(y-ay)*ux)/q;
          if(z>-.02&&z<1.02&&t<g.s*.3&&t>-Math.min(g.s*1.1,d*.8)&&(m===null||Math.abs(t)<Math.abs(m)))m=t}if(m!==null)m+=li*.3}
      else m=-Math.min(d*.8,(Math.hypot(g.s*uy,g.b*ux)*(o.t||1)-li)/2);
      if(m!==null){P[i][0]+=ux*m;P[i][1]+=uy*m}}
    return stroke({...g,s:li,b:li,rt:0,r0:0,ri:0},P.map(([x,y,r=0])=>[x,y,Math.max(0,r-((g.s+g.b)/2-li)/2)]),{closed:o.closed,butt:'01'})}).join('')}
export function stroke(g,pts,o={}){const{s,b,rt,k,ri}=g,n=pts.length,P=pts.map(([x,y,r=0])=>({x,y,r}));
  const m=o.closed?n:n-1,seg=[];
  for(let i=0;i<m;i++){const u=U(V(P[i],P[(i+1)%n])),N={x:-u.y,y:u.x},h=Math.hypot(s/2*N.x,b/2*N.y)*(o.t||1);
    seg.push({u,N,h,l:{x:P[i].x+N.x*h,y:P[i].y+N.y*h},r:{x:P[i].x-N.x*h,y:P[i].y-N.y*h},e:P[(i+1)%n]})}
  const A=[],B=[];
  const join=(p,q,c)=>{const l=hit(p.l,p.u,q.l,q.u)||q.l,r=hit(p.r,p.u,q.r,q.u)||q.r,turn=p.u.x*q.u.y-p.u.y*q.u.x;
    const D=V(l,r),da=Math.abs(D.x*p.u.x+D.y*p.u.y),db=Math.abs(D.x*q.u.x+D.y*q.u.y);
    const out={a:c.r,b:c.r},t=k===0?.586:1,inn={a:Math.max(ri,c.r-da*t),b:Math.max(ri,c.r-db*t)};if(!c.r){out.a=out.b=g.r0;inn.a=inn.b=Math.min(ri,g.r0)}
    A.push({...l,...(turn<0?out:inn)});B.push({...r,...(turn<0?inn:out)})};
  if(o.closed){for(let i=0;i<n;i++)join(seg[(i+n-1)%n],seg[i],P[i]);return round(A,k)+round(B.reverse().map(p=>({x:p.x,y:p.y,a:p.b,b:p.a})),k)}
  const cap=(sg,p,how,first)=>{if(g.soft&&(how==='h'||how==='v')&&!(o.butt||'').includes(first?'0':'1')){const d=Math.max(.35,Math.abs(how==='h'?sg.u.y:sg.u.x)),m=(sg.h/d-sg.h)*(first?1:-1);p={x:p.x+sg.u.x*m,y:p.y+sg.u.y*m};how=0}
    const w=how==='h'?{x:1,y:0}:how==='v'?{x:0,y:1}:how&&how.x!=null?how:sg.N;
    const far=q=>!q||L(V(p,q))>sg.h*3.2;let l=hit(sg.l,sg.u,p,w),r=hit(sg.r,sg.u,p,w);if(far(l)||far(r)){l=hit(sg.l,sg.u,p,sg.N);r=hit(sg.r,sg.u,p,sg.N)}const free=!(o.butt||'').includes(first?'0':'1'),t=free?g.soft&&rt?sg.h*.999:rt*Math.min(1,o.t||1):0;
    A.push({...l,a:t,b:t});B.push({...r,a:t,b:t})};
  cap(seg[0],P[0],o.c0,true);
  for(let i=1;i<n-1;i++)join(seg[i-1],seg[i],P[i]);
  cap(seg[m-1],P[n-1],o.c1,false);
  return round([...A,...B.reverse().map(p=>({x:p.x,y:p.y,a:p.b,b:p.a}))],k)}
