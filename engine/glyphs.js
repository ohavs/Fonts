// style -> every glyph as a finished outline, with anchors for the vowel points
import{face,CHARS,LETTERS,MARKS,DAGESH}from'./face.js';
import{merge,bounds,map,finish}from'./outline.js';
import{heart,kernPairs}from'./space.js';
export const CLASSES=['low','side','holam','shin','sin','roof'];
const OPEN='וזיגנךר';
export function draw(st,o={}){const F=face(st),{g,sl}=F,G={},order=[],want=o.chars?new Set([...o.chars,...' החםnHh08']):null,d=g.d;
  const put=(k,v)=>{G[k]=v;order.push(k)};
  for(const ch of CHARS){if(want&&!want.has(ch))continue;const q=F.glyph(ch);if(!q)continue;
    const F2=q.parts?q.parts.map(([p,x])=>finish(p,x,st)):[q.mark?{cs:merge(q.d,q.x)}:finish(q,q.x,st)],cs=F2.flatMap(f=>f.cs);put(ch,{cs,solid:F2.flatMap(f=>f.solid||f.cs),w:q.w,u:ch.codePointAt(0),mark:q.mark,ink:q.x,W:q.W})}
  const gapL=Math.max(d*.62,g.H*.075),gapU=Math.max(d*.45,g.H*.06);
  const anchors=(k,ch)=>{const q=G[k],b=bounds(q.cs);if(!b)return;const c=(b[0]+b[2])/2,tall=ch==='ל'?g.H:Math.min(g.H,b[3]);let low=c,y=-gapL;
    if(ch==='ק'){const x=b[0]+g.s+g.H*.03,room=b[2]-x;low=x+room/2;if(room<d*2.5){low=c;y=g.D-gapL*.7}}else if(ch==='ך'){low=b[0]+(b[2]-g.s-b[0])*.46;y=g.H*.55}else if(ch==='ן'||ch==='ף'||ch==='ץ')y=-gapL;
    else if('דרהת'.includes(ch)&&ch!=='ת'&&ch!=='ה')low=b[2]-g.s*.5-(b[2]-b[0])*.12;else if(ch==='ע')low=c+(b[2]-b[0])*.06;
    const hx=ch==='ו'||ch==='ן'?c:ch==='ל'?b[0]-d*.62:b[0]+d*.55;
    q.a={low:[low,y],side:[low-d*2.6,y],holam:[hx,tall+gapU],shin:[b[2]-g.h,g.H+gapU],sin:[b[0]+g.h,g.H+gapU],roof:[c,tall+gapU]}};
  for(const ch of LETTERS)if(G[ch])anchors(ch,ch);
  // letters with the inner dot, each with a dot that fits it
  const need=!want||want.has('\u05BC');
  if(need)for(const[ch,u]of Object.entries(DAGESH)){let q=G[ch];if(!q)continue;const r=d*.56,room=Math.max(g.H*.028,Math.min(d*.42,g.s*.3)),open=OPEN.includes(ch),look=q=>heart(q.solid,q.w,g.H,r,room,open,ch==='ת'?q.ink+q.W*.16+g.s:null);let h=look(q);if(!h)continue;
    // too tight inside: the same letter, drawn wider
    if(!open&&!F.cell&&h.r<r*.9){const o=F.glyph(ch,Math.min(d*2.2,(r-Math.max(h.r,-room))*('שפ'.includes(ch)?4:2.2)+4)),t={...finish(o,o.x,st),w:o.w,ink:o.x,W:o.W},k=look(t);if(k&&k.r>h.r){q=t;h=k}}
    if(h.r<d*.16)continue;
    const grow=F.cell?0:Math.max(0,-(h.x-h.r-Math.max(6,q.ink*.6))),dot=merge(g.dotAt(h.x+grow,h.y,h.r));
    put(ch+'\u05BC',{cs:[...q.cs.map(c=>map(c,(x,y)=>[x+grow,y])),...dot],w:q.w+grow,u,lig:[ch,'\u05BC'],ink:q.ink});anchors(ch+'\u05BC',ch)}
  const kern=[];if(!o.fast&&!F.cell){const has=s=>[...s].filter(c=>G[c]),cap=g.H*.20,base={y0:0,cap,pull:.62,max:Math.min(90,g.H*.13)*(.5+.5*Math.min(1,g.w)),min:Math.max(14,Math.min(G['ה'].ink*1.15,g.H*.05))};
    const heb=[...LETTERS.filter(c=>G[c]),...LETTERS.map(c=>c+'\u05BC').filter(c=>G[c]&&!'וי'.includes(c[0]))];
    kern.push(...kernPairs(G,heb,[['ה','ה'],['ח','ח'],['ם','ה']],{...base,y0:g.D,y1:g.A}).map(([l,r,k])=>({l,r,k,rtl:1})));
    const lat=has('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.,-’'),dig=has('0123456789.,-/%');
    kern.push(...kernPairs(G,lat,[['n','n'],['H','H'],['n','h']],{...base,y0:g.Dl-g.b/2,y1:g.C,skip:7}).map(([l,r,k])=>({l,r,k})));
    kern.push(...kernPairs(G,dig,[['0','0'],['8','8']],{...base,y0:0,y1:g.C,max:base.max*.6,skip:7}).filter(([a,b])=>!'.,-'.includes(a)||!'.,-'.includes(b)).map(([l,r,k])=>({l,r,k})))}
  if(sl)for(const k of order){const q=G[k],sh=(x,y)=>[x+sl*(y-(q.mark?0:g.H*.5)),y];q.cs=q.cs.map(c=>map(c,sh));if(q.a)for(const a in q.a)q.a[a]=sh(...q.a[a])}
  return{G,order,kern,g,F}}
