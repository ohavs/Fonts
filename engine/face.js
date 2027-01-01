// A style becomes a face: measures first, then glyphs on demand.
import{stroke,round,lanes}from'./pen.js';
import{HEB,HEB_ALT}from'./hebrew.js';
import{LAT,LAT_ALT}from'./latin.js';
import{SIG}from'./signs.js';
import{SOFT}from'./soft.js';
import{ONE,MONO,hand}from'./more.js';
import{MARKS,DAGESH}from'./marks.js';
export{MARKS,DAGESH};
const YID={'װ':['ו','ו'],'ױ':['ו','י'],'ײ':['י','י']};
export const LETTERS=Object.keys(HEB),CHARS=[' ',...LETTERS,...Object.keys(LAT),...Object.keys(SIG),...Object.keys(YID),...Object.keys(MARKS)];
export const ALTS=Object.fromEntries([...Object.entries(HEB_ALT),...Object.entries(LAT_ALT)].map(([k,v])=>[k,v.length+1]));
// s stem, b bar, w width, R corner, k curve tension, rt round ends, H hebrew height, cap/x latin heights, sl slant
function measures(st,b=st.b,s=st.s,H=st.H||580){
  const w=st.w,h=s/2,C=H*(st.cap||1.16),X=H*(st.x||.9);
  const g={s,b,H,w,h,C,X,T:H-b/2,B:b/2,A:H*(st.asc||1.27),D:-H*(st.desc||.33),in:26*w,tail:46*w,k:st.k??.58,il:st.il||0,soft:st.soft||0,caps:st.caps||0,wob:st.wob||0,seed:0,rt:(st.rt||0)*Math.min(s,b)/2,r0:st.r0||0,ri:0,ox:0,oy:0};
  const n=Math.min(1.12,.35+w*.65);
  g.R=st.R*H*.62*Math.min(1,n);g.Q=Math.max(g.R,H*(st.Q||.46)*Math.min(1,.4+w*.6));g.q=H*.30*Math.max(.12,st.d==null?1:st.d)*Math.min(1,.4+w*.6);
  g.ra=st.rt?s*.9:st.r0?s*.5:0;g.rb=(st.rb==null?(st.rt?.45*Math.min(1,st.rt*3):0):st.rb)*g.R;g.Rv=Math.min(g.R,s*.95+46*w);g.Rg=Math.min(g.R,s+90*w);
  if(st.soft)g.tail=s*.62;
  g.gap=H-b-Math.max(H*.105,Math.min(b*.75,H*.17));
  g.nt=Math.min(1,(H-2*b)*.44/b);g.N=b+(H-2*b)*.47;
  g.Rc=g.Q*C/H;g.rc=Math.min(g.Rc,C*.27);g.Rx=g.Q*X/H;g.rx=Math.min(g.Rx,X*.3);g.Dl=-Math.max(Math.min(C*.24,H*(st.desc||.33)*.85),b*1.32)+b/2;g.dot=X+Math.max(34,C*.05);
  // vowel points: size follows the weight, but slower
  const z=H/600*(.62+.38*Math.min(1,w));g.d=Math.max(38,Math.min(96,34+s*.42))*z;g.t=Math.max(24,Math.min(62,18+b*.35))*z;
  const round1=st.rt>.3||st.R>=.4?.5:Math.max(0,st.R*.5);
  g.S=(p,o)=>{if(g.wob)[p,o]=hand(g,p,o);if(g.reach&&o?.butt)p=deeper(p,['0','1'].filter(k=>o.butt.includes(k)&&o['c'+k]!=='h').join(''),g.reach);const q=g.ox||g.oy?p.map(([x,y,r])=>[x+g.ox,y+g.oy,r]):p;if(g.il&&g.cuts)g.cuts.push([q,o]);return stroke(g,q,o)};
  g.shift=(fn,x,y=0)=>{const p=g.ox,q=g.oy;g.ox=p+x;g.oy=q+y;const d=fn().join('');g.ox=p;g.oy=q;return d};
  g.rect=(x0,y0,x1,y1,r=Math.min(g.rt,(x1-x0)/2,(y1-y0)/2),k=.5523)=>round([[x0,y0],[x0,y1],[x1,y1],[x1,y0]].map(([x,y])=>({x:x+g.ox,y:y+g.oy,a:r,b:r})),k);
  g.dotAt=(x,y,r)=>g.k===0?g.rect(x-r,y-r,x+r,y+r,r*.58,0):g.rect(x-r,y-r,x+r,y+r,r*2*round1);
  return g}
const N2=new Set('אבגדהחטכלםמנסעפףצץקרתabdeghknopquvxyABCDEGHJKNOPQRSUVXY0235689#$&€£¥^'),N3=new Set('שmMwW'),WIDE=new Set('אמשצעmwMW'),SLANT=new Set('אמצעKkRXxVvYywW&^'),ROUND=new Set('abdeghopqs');
const ONEPIECE=/^[א-תA-Za-z0-9]$/;
// push the ends that lean on another stroke further into it
const deeper=(p,k,d)=>{p=p.map(x=>[...x]);const go=(a,b)=>{const x=a[0]-b[0],y=a[1]-b[1],l=Math.hypot(x,y)||1;a[0]+=x/l*d;a[1]+=y/l*d};if(k.includes('0'))go(p[0],p[1]);if(k.includes('1'))go(p[p.length-1],p[p.length-2]);return p};
export function face(st){const g=measures(st),w=st.w,c={},sl=st.sl||0,alt=st.alt||{},lo=(v,a,m)=>v<a?v*.94:a*.94+(v-a)*m;
  const Ls=lo(st.s,96,.40),Lb=lo(st.b,86,.42),mH=g.H*.47,mw=v=>Math.max(12,v*.60);
  const pens={C:measures(st,Math.min(st.b,g.C*.225)),X:measures(st,Math.min(st.b,g.X*.225)),L:measures(st,Lb,Ls)};
  const M=measures(st,mw(Lb),mw(Ls),mH);M.L=measures(st,Lb*.5,Ls*.5);
  for(const q of[g,...Object.values(pens)]){q.M=M;q.L=pens.L}
  const pick=ch=>{const a=alt[ch]||0;return a<2&&st.sq?.includes(ch)?1-a:a},own=(l,d)=>Object.assign([...l],{3:d});
  const entry=ch=>{const a=pick(ch),h=HEB[ch];if(h)return a&&HEB_ALT[ch]?.[a-1]||(st.caps&&ONE[ch]?own(h,ONE[ch]):st.soft&&SOFT[ch]?own(h,SOFT[ch]):h);if(st.mono&&MONO[ch])return own(Object.assign([...LAT[ch]],{5:0}),MONO[ch]);const l=a&&LAT_ALT[ch]?.[a-1]||LAT[ch]||SIG[ch];return st.soft&&!a&&SOFT[ch]?own(l,SOFT[ch]):l};
  // a fixed cell for every character
  const cell=st.mono?g.H*st.mono*(.2+.8*w)+(Math.min(1.6,st.sp||1)-1)*70:0,THIN=new Set('וזין'),geo=st.geo||0,RING=new Set('סכפטםOCGQD0'),SLIM=new Set('גנדרEFLBSPRTJKXsftrjk');
  const glyph=(ch,more=0,reach=0)=>{if(!more&&!reach&&c[ch])return c[ch];if(st.caps&&ch>='a'&&ch<='z')return c[ch]=glyph(ch.toUpperCase());
    if(ch===' ')return c[ch]={d:'',x:0,w:cell||(190+g.s*.15)*Math.min(1.25,.35+w*.65)};
    if(MARKS[ch])return c[ch]={d:MARKS[ch][1](g).join(''),x:0,w:0,mark:MARKS[ch][0]};
    if(YID[ch]){const[a,b]=YID[ch].map(x=>glyph(x)),x=b.w*.96-b.x*.0;if(cell)return c[ch]={d:null,parts:[[b,0],[a,cell*.5]],x:0,w:cell};return c[ch]={d:null,parts:[[b,b.x],[a,x+a.x]],x:0,w:x+a.w}}
    const l=entry(ch);if(!l)return null;
    const heb=!!HEB[ch],q=!heb&&l[4]?pens[l[4]]:g,s=q.s,wf=l[5]&&!heb?l[5]:heb?l[4]:null;
    let W=wf?wf(q):l[0]*w*(RING.has(ch)?1+geo:SLIM.has(ch)?1-geo:1)*(WIDE.has(ch)?1+(1-Math.min(1,w))*.32:1)+(s-88)*('wW'.includes(ch)?1.5:'שmM₪@'.includes(ch)?1.25:'מא'.includes(ch)?.72:heb?.55:.62);
    if(!wf){const n=ch==='₪'||ch==='@'?4:N3.has(ch)||ch==='ט'&&pick(ch)?3:N2.has(ch)?2:0,air=(ch==='₪'?46:N3.has(ch)?74:ROUND.has(ch)?76:66)*(.6+.4*Math.min(1,w));
      if(n)W=Math.max(W,s*(n*.94)+air*(n-1)+(SLANT.has(ch)?s*.25:0)+('wW'.includes(ch)?s*.7:0));if(ch==='ת')W=Math.max(W,(2*s+air)/.84);if(ch==='ק')W=Math.max(W,2*s+air+g.in*.4);W=Math.max(W,s*1.5);if(ch==='4'&&w<.8)W=Math.max(W,(s*1.525+34)/.68)}
    const sb=(st.sp||1)*(74-g.s*.13)*(.30+Math.min(w,1.25)*.70),cl=[w<.7?.4:.08,w<.7?.6:.42,w<.7?.75:.62,1],k=heb?1:.9;W+=more;if(cell){const lim=cell-Math.max(20,46-g.s*.16)*2;W=THIN.has(ch)?cell*.5:wf?Math.min(W,lim):/[a-zA-Z0-9א-ת]/.test(ch)?Math.min(Math.max(W,cell*.66),lim):Math.min(W,lim)}
    if(g.wob){let z=7;for(const k of ch)z=(z*31+k.codePointAt(0))%997;for(const p of[g,...Object.values(pens),M,M.L]){p.seed=z;p.nth=0}}
    q.cuts=[];q.reach=reach;const d=l[3](q,W,W-q.h).join(''),cut=q.il?lanes(q,q.cuts):'';q.cuts=null;q.reach=0;const o={d,cut,b:q.b,rim:Math.max(12,(Math.min(q.s,q.b)*.88-Math.max(9,g.il*q.s))/2*.9),ch,x:sb*cl[l[1]]*k,w:W+sb*(cl[l[1]]+cl[l[2]])*k,W};if(!reach&&ONEPIECE.test(ch)){o.n='הקij'.includes(ch)?2:1;o.mend=k=>glyph(ch,more,k);if(ch==='מ'&&!g.wob)o.top=g.H}if(!more&&!reach)c[ch]=o;if(cell){o.x=(cell-W)/2;o.w=cell}return o};
  return{g,st,sl,cell,glyph,asc:Math.max(g.A,g.C*1.06),desc:Math.min(g.D,g.Dl-g.b/2)}}
