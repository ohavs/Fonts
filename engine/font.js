// glyphs -> font file. TrueType, OpenType (CFF) and WOFF2, written byte by byte.
import{draw,CLASSES}from'./glyphs.js';
import{bounds,map,turn}from'./outline.js';
import{MARKS}from'./face.js';
class W{constructor(){this.b=[]}u8(...v){for(const x of v)this.b.push(x&255);return this}u16(...v){for(const x of v)this.b.push(x>>8&255,x&255);return this}u32(...v){for(const x of v)this.b.push(x>>>24&255,x>>>16&255,x>>>8&255,x&255);return this}
  tag(s){for(const c of s)this.b.push(c.charCodeAt(0));return this}add(a){const x=a.b||a;for(let i=0;i<x.length;i++)this.b.push(x[i]);return this}get n(){return this.b.length}pad(k=4){while(this.b.length%k)this.b.push(0);return this}}
const r=Math.round;
// a table that holds 16-bit offsets to parts that follow it
const offs=(head,parts,size=2)=>{const o=new W().add(head);let at=head.n+parts.length*size;const uniq=[],idx=[];for(const p of parts){const key=p.b.join();let k=uniq.findIndex(q=>q.key===key);if(k<0){k=uniq.push({key,p,at})-1;at+=p.n}idx.push(uniq[k].at)}for(const a of idx)size===2?o.u16(a):o.u32(a);for(const q of uniq)o.add(q.p);if(at>65535&&size===2)throw Error('offset');return o};
const cover=ids=>{ids=[...new Set(ids)].sort((a,b)=>a-b);const w=new W(),rs=[];for(const i of ids){const l=rs[rs.length-1];if(l&&l[1]===i-1)l[1]=i;else rs.push([i,i])}if(rs.length*3<ids.length){w.u16(2,rs.length);let c=0;for(const[a,b]of rs){w.u16(a,b,c);c+=b-a+1}return w}return w.u16(1,ids.length,...ids)};
// curves of the design to curves of TrueType
function quads(p,c,tol){const dx=c[4]-3*c[2]+3*c[0]-p[0],dy=c[5]-3*c[3]+3*c[1]-p[1],n=Math.max(1,Math.ceil(Math.cbrt(Math.hypot(dx,dy)*.0481/tol))),o=[];
  const P=t=>{const u=1-t;return[u*u*u*p[0]+3*u*u*t*c[0]+3*u*t*t*c[2]+t*t*t*c[4],u*u*u*p[1]+3*u*u*t*c[1]+3*u*t*t*c[3]+t*t*t*c[5]]},T=t=>{const u=1-t;return[u*u*(c[0]-p[0])+2*u*t*(c[2]-c[0])+t*t*(c[4]-c[2]),u*u*(c[1]-p[1])+2*u*t*(c[3]-c[1])+t*t*(c[5]-c[3])]};
  for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,A=P(a),B=P(b),u=T(a),v=T(b),h=1/n,c1=[A[0]+u[0]*h,A[1]+u[1]*h],c2=[B[0]-v[0]*h,B[1]-v[1]*h];o.push([(3*(c1[0]+c2[0])-A[0]-B[0])/4,(3*(c1[1]+c2[1])-A[1]-B[1])/4,B[0],B[1]])}return o}
function ttGlyph(cs,S){if(!cs.length)return{w:new W(),pts:0,cts:0};const all=[],ends=[];
  for(const c0 of cs){const c=turn(c0),P=[];let p=c.s;const push=(x,y,on)=>{const q=[r(x*S),r(y*S),on],l=P[P.length-1];if(l&&l[2]&&on&&l[0]===q[0]&&l[1]===q[1])return;P.push(q)};push(...p,1);
    for(const g of c.g){if(g.length===6){for(const q of quads(p,g,.45)){push(q[0],q[1],0);push(q[2],q[3],1)}p=[g[4],g[5]]}else{push(...g,1);p=g}}
    const a=P[0],z=P[P.length-1];if(P.length>1&&z[2]&&a[0]===z[0]&&a[1]===z[1])P.pop();
    // an on-curve point halfway between two off-curve points is implied
    for(let i=P.length-1;i>=0;i--){const a=P[(i+P.length-1)%P.length],m=P[i],b=P[(i+1)%P.length];if(m[2]&&!a[2]&&!b[2]&&a[0]+b[0]===2*m[0]&&a[1]+b[1]===2*m[1]&&P.length>3)P.splice(i,1)}
    if(P.length<3)continue;all.push(...P);ends.push(all.length-1)}
  if(!all.length)return{w:new W(),pts:0,cts:0};
  const xs=all.map(p=>p[0]),ys=all.map(p=>p[1]),bb=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)],w=new W().u16(ends.length,...bb,...ends,0),fl=[],X=new W(),Y=new W();let px=0,py=0;
  for(const[x,y,on]of all){let f=on;const dx=x-px,dy=y-py;px=x;py=y;if(!dx)f|=16;else if(Math.abs(dx)<256){f|=2|(dx>0?16:0);X.u8(Math.abs(dx))}else X.u16(dx);if(!dy)f|=32;else if(Math.abs(dy)<256){f|=4|(dy>0?32:0);Y.u8(Math.abs(dy))}else Y.u16(dy);fl.push(f)}
  for(let i=0;i<fl.length;){let n=1;while(fl[i+n]===fl[i]&&n<256)n++;if(n>2)w.u8(fl[i]|8,n-1);else for(let k=0;k<n;k++)w.u8(fl[i]);i+=n}
  return{w:w.add(X).add(Y).pad(4),bb,pts:all.length,cts:ends.length}}
// CFF
const num=(w,v)=>{v=r(v);if(v>=-107&&v<=107)w.u8(v+139);else if(v>=108&&v<=1131){v-=108;w.u8(247+(v>>8),v)}else if(v<=-108&&v>=-1131){v=-v-108;w.u8(251+(v>>8),v)}else w.u8(28).u16(v)};
const dnum=(w,v)=>{if(Number.isInteger(v)){if(v>=-107&&v<=107)w.u8(v+139);else if(v>=-32768&&v<=32767)w.u8(28).u16(v);else w.u8(29).u32(v)}else{const s=[...String(v).replace(/^(-?)0\./,'$1.')].map(c=>c==='.'?10:c==='-'?14:+c);s.push(15);if(s.length%2)s.push(15);w.u8(30);for(let i=0;i<s.length;i+=2)w.u8(s[i]<<4|s[i+1])}return w},fix=(w,v)=>w.u8(29).u32(v);
const index=a=>{const w=new W();if(!a.length)return w.u16(0);const tot=a.reduce((t,x)=>t+x.n,1),z=tot<256?1:tot<65536?2:3;w.u16(a.length).u8(z);let o=1;const p=v=>{for(let i=z-1;i>=0;i--)w.u8(v>>>8*i)};p(o);for(const x of a)p(o+=x.n);for(const x of a)w.add(x);return w};
function csGlyph(cs,adv){const w=new W();num(w,adv);let x=0,y=0,first=1;for(const c of cs){const s=[r(c.s[0]),r(c.s[1])];num(w,s[0]-x);num(w,s[1]-y);w.u8(21);first=0;[x,y]=s;let run=[];const go=(op,k)=>{if(run.length){for(const v of run)num(w,v);w.u8(op);run=[]}};let kind=0;
    for(const g of c.g){const q=g.map(r),k=q.length;if(k===2&&q[0]===x&&q[1]===y)continue;if(kind!==k||run.length+k>48){go(kind===6?8:5);kind=k}for(let i=0;i<k;i+=2){run.push(q[i]-x,q[i+1]-y);x=q[i];y=q[i+1]}}
    go(kind===6?8:5)}
  return w.u8(14)}
function cff(ps,full,fam,weight,names,chars,upm,bb){const str=[],sid=s=>391+(str.includes(s)?str.indexOf(s):str.push(s)-1),S=s=>new W().tag(s),cset=new W().u8(0);for(const n of names.slice(1))cset.u16(sid(n));
  const sFull=sid(full),sFam=sid(fam),sW=sid(weight),priv=new W();dnum(priv,0).u8(20);dnum(priv,0).u8(21);
  const top=(a,b,c)=>{const w=new W();dnum(w,sFull).u8(2);dnum(w,sFam).u8(3);dnum(w,sW).u8(4);for(const v of bb)dnum(w,v);w.u8(5);if(upm!==1000){dnum(w,1/upm);dnum(w,0);dnum(w,0);dnum(w,1/upm);dnum(w,0);dnum(w,0);w.u8(12,7)}fix(w,a).u8(15);fix(w,b).u8(17);dnum(w,priv.n);fix(w,c).u8(18);return w};
  const h=new W().u8(1,0,4,2),nm=index([S(ps)]),si=index(str.map(S)),gs=index([]),cs=index(chars),tl=index([top(0,0,0)]).n,a=h.n+nm.n+tl+si.n+gs.n,b=a+cset.n,c=b+cs.n;
  return h.add(nm).add(index([top(a,b,c)])).add(si).add(gs).add(cset).add(cs).add(priv)}
// layout: pairs, vowel points, inner dot
const lookup=(type,flag,subs,set)=>{const h=new W().u16(type,flag,subs.length),o=offs(h,subs);if(set==null)return o;const w=new W().u16(type,flag,subs.length);let at=6+subs.length*2+2;for(const s of subs){w.u16(at);at+=s.n}w.u16(set);for(const s of subs)w.add(s);return w};
function layout(lookups,feats){const scripts=['DFLT','hebr','latn'],fl=[...feats].sort((a,b)=>a[0]<b[0]?-1:1),lang=new W().u16(0,0xFFFF,fl.length,...fl.map((_,i)=>i)),script=new W().u16(4,0).add(lang);
  const rec=(tags,parts)=>{const w=new W().u16(tags.length);let at=2+tags.length*6;tags.forEach((t,i)=>{w.tag(t).u16(at);at+=parts[i].n});parts.forEach(p=>w.add(p));return w};
  const S=rec(scripts,scripts.map(()=>script)),Fe=rec(fl.map(f=>f[0]),fl.map(f=>new W().u16(0,f[1].length,...f[1]))),Lk=offs(new W().u16(lookups.length),lookups);
  return new W().u16(1,0,10,10+S.n,10+S.n+Fe.n).add(S).add(Fe).add(Lk)}
const pairSubs=(list,id,S,rtl)=>{const by=new Map();for(const p of list){const a=id[rtl?p.r:p.l],b=id[rtl?p.l:p.r],k=r(p.k*S);if(a==null||b==null||!k)continue;(by.get(a)||by.set(a,[]).get(a)).push([b,k])}
  const ks=[...by.keys()].sort((a,b)=>a-b),out=[];let cur=[],size=0;const flush=()=>{if(!cur.length)return;const parts=cur.map(k=>{const w=new W(),l=by.get(k).sort((a,b)=>a[0]-b[0]);w.u16(l.length);for(const[b,v]of l)rtl?w.u16(b,v,v):w.u16(b,v);return w}),cov=cover(cur),head=new W().u16(1),n=cur.length;let at=10+n*2;const o=new W().u16(1,at,rtl?5:4,0,n);let q=at+cov.n;for(const p of parts){o.u16(q);q+=p.n}o.add(cov);parts.forEach(p=>o.add(p));out.push(o);cur=[];size=0};
  for(const k of ks){const z=2+by.get(k).length*(rtl?6:4);if(size+z>40000)flush();cur.push(k);size+=z}flush();return out};
const anchor=(x,y)=>new W().u16(1,r(x),r(y));
function tables(D,meta,S,cffMode){const{G,order,kern,g}=D,names=['.notdef',...order],id=Object.fromEntries(names.map((n,i)=>[n,i])),N=names.length,T={};
  const marks=order.filter(k=>G[k].mark&&G[k].mark!=='heart'),bases=order.filter(k=>G[k].a),ligs=order.filter(k=>G[k].lig),allMarks=order.filter(k=>G[k].mark);
  // GDEF
  if(allMarks.length){const cls=new W(),rs=[];names.forEach((n,i)=>{const c=i===0?0:G[n].mark?3:1,l=rs[rs.length-1];if(!c)return;if(l&&l[2]===c&&l[1]===i-1)l[1]=i;else rs.push([i,i,c])});cls.u16(2,rs.length);for(const q of rs)cls.u16(...q);
    const sets=new W().u16(1,1).u32(8).add(cover(allMarks.filter(k=>G[k].mark==='heart').map(k=>id[k])));T.GDEF=new W().u16(1,2,14,0,0,0,14+cls.n).add(cls).add(sets)}
  // GSUB: letter + inner dot
  if(ligs.length){const fs=ligs.map(k=>[id[G[k].lig[0]],id[G[k].lig[1]],id[k]]).sort((a,b)=>a[0]-b[0]),cov=cover(fs.map(f=>f[0])),n=fs.length,w=new W().u16(1,6+n*2,n);let at=6+n*2+cov.n;const sets=fs.map(([,d,l])=>new W().u16(1,4,l,2,d));for(const s of sets){w.u16(at);at+=s.n}w.add(cov);sets.forEach(s=>w.add(s));T.GSUB=layout([lookup(4,0x10,[w],0)],[['ccmp',[0]]])}
  // GPOS
  const lk=[],ft=[];const heb=pairSubs(kern.filter(k=>k.rtl),id,S,1),lat=pairSubs(kern.filter(k=>!k.rtl),id,S,0),kl=[];if(heb.length)kl.push(lk.push(lookup(2,8,heb))-1);if(lat.length)kl.push(lk.push(lookup(2,8,lat))-1);if(kl.length)ft.push(['kern',kl]);
  if(marks.length&&bases.length){const used=CLASSES.filter(c=>marks.some(m=>G[m].mark===c)),mid=marks.sort((a,b)=>id[a]-id[b]),bid=bases.sort((a,b)=>id[a]-id[b]),mc=cover(mid.map(m=>id[m])),bc=cover(bid.map(m=>id[m]));
    const zero=anchor(0,0),ma=new W().u16(mid.length);mid.forEach(m=>ma.u16(used.indexOf(G[m].mark),2+mid.length*4));ma.add(zero);
    const ba=new W().u16(bid.length);let at=2+bid.length*used.length*2;const an=[];for(const b of bid)for(const c of used){ba.u16(at);const q=anchor(G[b].a[c][0]*S,G[b].a[c][1]*S);an.push(q);at+=q.n}an.forEach(q=>ba.add(q));
    const h=12,w=new W().u16(1,h,h+mc.n,used.length,h+mc.n+bc.n,h+mc.n+bc.n+ma.n).add(mc).add(bc).add(ma).add(ba);ft.push(['mark',[lk.push(lookup(4,0,[w]))-1]])}
  if(lk.length)T.GPOS=layout(lk,ft);
  // outlines and widths
  const upm=1000*S,adv=[],lsb=[];let bb=[1e5,1e5,-1e5,-1e5],mp=0,mc=0;const nd=[[60,0],[60,g.H],[60+g.H*.55,g.H],[60+g.H*.55,0]],box=(k)=>({s:[nd[0][0]+k,nd[0][1]+k],g:[[nd[3][0]-k,k],[nd[2][0]-k,g.H-k],[60+k,g.H-k],[60+k,k]]}),notdef=[box(0),turn(box(Math.max(20,Math.min(60,g.s*.4))))];
  const cs=names.map((n,i)=>i?G[n].cs:notdef),wd=names.map((n,i)=>i?G[n].w:120+g.H*.55);
  if(cffMode){const ch=cs.map((c,i)=>{const q=S===1?c:c.map(x=>map(x,(a,b)=>[a*S,b*S]));adv.push(r(wd[i]*S));const b=bounds(q);if(b){lsb.push(Math.floor(b[0]));bb=[Math.min(bb[0],Math.floor(b[0])),Math.min(bb[1],Math.floor(b[1])),Math.max(bb[2],Math.ceil(b[2])),Math.max(bb[3],Math.ceil(b[3]))]}else lsb.push(0);return csGlyph(q,adv[i])});
    T['CFF ']=cff(meta.ps,meta.full,meta.en,meta.wname,names.map((n,i)=>i?gname(n):n),ch,upm,bb);T.maxp=new W().u32(0x5000).u16(N)}
  else{const gl=new W(),lo=new W();const parts=cs.map((c,i)=>{const q=ttGlyph(c,S);adv.push(r(wd[i]*S));lsb.push(q.bb?q.bb[0]:0);if(q.bb)bb=[Math.min(bb[0],q.bb[0]),Math.min(bb[1],q.bb[1]),Math.max(bb[2],q.bb[2]),Math.max(bb[3],q.bb[3])];mp=Math.max(mp,q.pts);mc=Math.max(mc,q.cts);return q.w});
    for(const p of parts){lo.u32(gl.n);gl.add(p)}lo.u32(gl.n);T.glyf=gl;T.loca=lo;T.maxp=new W().u32(0x10000).u16(N,mp,mc,0,0,2,0,0,0,0,512,0,0,0);T.prep=new W().u8(0xB8,1,0xFF,0x85,0xB0,4,0x8D)}
  const hm=new W();adv.forEach((a,i)=>hm.u16(a,lsb[i]));T.hmtx=hm;
  const cm=order.filter(k=>G[k].u).map(k=>[G[k].u,id[k]]);if(id[' '])cm.push([0xA0,id[' ']]);if(id['-'])cm.push([0x2010,id['-']],[0xAD,id['-']],[0x2212,id['–']??id['-']]);if(id['·'])cm.push([0x2219,id['·']]);cm.sort((a,b)=>a[0]-b[0]);
  const sg=[];for(const[u,i]of cm){const l=sg[sg.length-1];if(l&&l[1]===u-1&&i-u===l[2])l[1]=u;else sg.push([u,u,i-u])}sg.push([0xFFFF,0xFFFF,1]);const n=sg.length,e=Math.floor(Math.log2(n)),f4=new W().u16(4,16+n*8,0,n*2,2**(e+1),e,n*2-2**(e+1));sg.forEach(s=>f4.u16(s[1]));f4.u16(0);sg.forEach(s=>f4.u16(s[0]));sg.forEach(s=>f4.u16(s[2]&0xFFFF));sg.forEach(()=>f4.u16(0));
  T.cmap=new W().u16(0,2,0,3).u32(20).u16(3,1).u32(20).add(f4);
  const asc=Math.max(bb[3],r((g.H*1.32)*S)),desc=Math.min(bb[1],r(-g.H*.34*S)),it=meta.italic?1:0,bold=meta.weight===700?1:0,ang=it?-Math.atan(D.F.sl)*180/Math.PI:0;
  const mac=Math.max(0,Math.floor((meta.time||Date.now())/1000)+2082844800),hi=Math.floor(mac/2**32);
  T.head=new W().u32(0x10000,Math.round(meta.version*65536),0,0x5F0F3CF5).u16(0b1011,upm).u32(hi,mac>>>0,hi,mac>>>0).u16(...bb,bold|it<<1,8,2,1,0);
  T.hhea=new W().u32(0x10000).u16(asc,desc,0,Math.max(...adv),Math.min(...lsb),Math.min(...adv.map((a,i)=>a-lsb[i])),bb[2],it?1000:1,it?r(D.F.sl*1000):0,0,0,0,0,0,0,N);
  const av=r(adv.filter(a=>a).reduce((a,b)=>a+b,0)/Math.max(1,adv.filter(a=>a).length)),us=cm.map(c=>c[0]);
  T['OS/2']=new W().u16(4,av,meta.weight,Math.max(1,Math.min(9,r(5+(g.w-1)*5))),0,r(upm*.65),r(upm*.6),0,r(upm*.075),r(upm*.65),r(upm*.6),0,r(upm*.35),r(g.b*.8*S),r((g.H*.48+g.b*.4)*S),0).u8(2,0,0,D.F.cell?9:0,0,0,0,0,0,0).u32(0x80000803,0x4000000A,0,0).tag('FNTS').u16((bold?32:0)|(it?1:0)|(!bold&&!it&&meta.weight===400?64:0)|128,Math.min(...us),Math.min(0xFFFF,Math.max(...us)),asc,desc,0,Math.max(0,asc),Math.max(0,-desc)).u32(0x21,0).u16(r(g.X*S),r(g.C*S),0,32,3);
  T.post=new W().u32(0x30000,Math.round(ang*65536)|0).u16(r(-g.H*.2*S),r(Math.max(14,g.b*.7)*S)).u32(D.F.cell?1:0,0,0,0,0);
  T.gasp=new W().u16(1,1,0xFFFF,15);if(cffMode)delete T.gasp;
  T.name=nameTable(meta);return{T,upm}}
const AG={' ':'space','\u05BC':'dagesh'};const gname=n=>AG[n]||(n.length===2&&n[1]==='\u05BC'?gname(n[0])+'dagesh':'uni'+n.codePointAt(0).toString(16).toUpperCase().padStart(4,'0'));
function nameTable(m){const ribbi=m.weight===400||m.weight===700,sub=(m.weight===700?'Bold':'Regular')+(m.italic?(m.weight===700?' Italic':''):''),rs=[];const put=(l,i,s)=>s&&rs.push([l,i,s]),wn=m.wname+(m.italic&&m.weight!==400?' Italic':m.italic?' Italic':'').trimEnd();
  const s2=m.weight===700?(m.italic?'Bold Italic':'Bold'):(m.italic?'Italic':'Regular'),f1=ribbi?m.en:m.en+' '+m.wname,typo=m.wname==='Regular'&&m.italic?'Italic':m.wname+(m.italic?' Italic':'');
  put(1033,0,m.copyright);put(1033,1,f1);put(1033,2,ribbi?s2:(m.italic?'Italic':'Regular'));put(1033,3,m.version.toFixed(3)+';FNTS;'+m.ps);put(1033,4,m.full);put(1033,5,'Version '+m.version.toFixed(3));put(1033,6,m.ps);put(1033,8,m.brand);put(1033,9,m.owner);put(1033,13,m.license);if(!ribbi){put(1033,16,m.en);put(1033,17,typo)}
  if(m.he){put(1037,1,ribbi?m.he:m.he+' '+m.whe);put(1037,4,m.he+' '+m.whe);if(!ribbi)put(1037,16,m.he)}
  rs.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const w=new W().u16(0,rs.length,6+rs.length*12),d=new W();for(const[l,i,s]of rs){const o=d.n;for(let k=0;k<s.length;k++)d.u16(s.charCodeAt(k));w.u16(3,1,l,i,s.length*2,o)}return w.add(d)}
const sum=a=>{let s=0;for(let i=0;i<a.length;i+=4)s=(s+((a[i]<<24|a[i+1]<<16|a[i+2]<<8|a[i+3])>>>0))>>>0;return s};
function sfnt(T,flavor){const tags=Object.keys(T).sort((a,b)=>a<b?-1:1),n=tags.length,e=Math.floor(Math.log2(n)),h=new W().u32(flavor).u16(n,16*2**e,e,16*(n-2**e)),lens={},pad={};let at=12+n*16;
  for(const t of tags){lens[t]=T[t].n;pad[t]=Uint8Array.from(T[t].pad(4).b);h.tag(t).u32(sum(pad[t]),at,lens[t]);at+=pad[t].length}
  const out=new Uint8Array(at);out.set(h.b);let o=h.n,hd;for(const t of tags){if(t==='head')hd=o;out.set(pad[t],o);o+=pad[t].length}const adj=(0xB1B0AFBA-sum(out))>>>0;out.set([adj>>>24,adj>>>16&255,adj>>>8&255,adj&255],hd+8);return{bytes:out,tags,lens,pad,hd}}
const KNOWN=['cmap','head','hhea','hmtx','maxp','name','OS/2','post','cvt ','fpgm','glyf','loca','prep','CFF ','VORG','EBDT','EBLC','gasp','hdmx','kern','LTSH','PCLT','VDMX','vhea','vmtx','BASE','GDEF','GPOS','GSUB'];
function woff2(F,flavor,brotli){const{tags,lens,pad,bytes,hd}=F,order=tags.filter(t=>t!=='loca');const gi=order.indexOf('glyf');if(gi>=0)order.splice(gi+1,0,'loca');
  const b128=(w,v)=>{const o=[v&127];while(v>>>=7)o.unshift(v&127|128);return w.u8(...o)},dir=new W();let tot=0;const head=bytes.slice(hd,hd+pad.head.length);
  for(const t of order){dir.u8(KNOWN.indexOf(t)|(t==='glyf'||t==='loca'?0xC0:0));b128(dir,lens[t]);tot+=lens[t]}
  const raw=new Uint8Array(tot);let o=0;for(const t of order){raw.set((t==='head'?head:pad[t]).subarray(0,lens[t]),o);o+=lens[t]}
  const z=brotli(raw),len=48+dir.n+z.length,w=new W().tag('wOF2').u32(flavor,len+3&~3).u16(tags.length,0).u32(bytes.length,z.length).u16(1,0).u32(0,0,0,0,0).add(dir).add(z).pad(4);return Uint8Array.from(w.b)}
export const describe=(d)=>{const wn=d.wname+(d.italic&&d.wname!=='Regular'?'Italic':''),ps=(d.en.replace(/[^A-Za-z0-9]/g,'')+'-'+(d.italic&&d.wname==='Regular'?'Italic':wn)).slice(0,63),full=d.en+' '+(d.italic&&d.wname==='Regular'?'Italic':d.wname+(d.italic?' Italic':''));const o=(d.owner||'').trim(),b=(d.brand||'').trim()||o,y=new Date(d.time||Date.now()).getFullYear();return{version:1,copyright:o&&`© ${y} ${o}. All rights reserved.`,license:o&&`This font belongs to ${o}${b===o?'':` (${b})`}. Using, copying or sharing it requires a licence from ${o}.`,...d,owner:o,brand:b,ps,full}};
// st: style, meta: {en, he, weight, wname, whe, italic}, o: {format:'ttf'|'otf'|'woff2', chars, fast, brotli}
export function build(st,meta,o={}){const D=draw(st,o),m=describe(meta),otf=o.format==='otf',S=otf||o.fast?1:2,{T}=tables(D,m,S,otf),fl=otf?0x4F54544F:0x10000,F=sfnt(T,fl);return o.format==='woff2'?woff2(F,fl,o.brotli):F.bytes}
