// Hebrew letters: [width, left side, right side, draw(g, W, X)]
export const hw=(g,run)=>Math.hypot(g.h,g.b/2*run/g.H),dg=(g,W,e)=>({x:e-g.h*1.1,y:-g.H});
// where a rounded corner really passes
// the middle arm of the shin: slides along its own line until both corners of its end are inside the stem or the round corner
const sink=(g,a,p,cut,t,W)=>{const cy=Math.max(g.b,Math.min(g.R*1.2,W/2)),r=cy-g.b,d=Math.hypot(p[0]-a[0],p[1]-a[1]),u=[(p[0]-a[0])/d,(p[1]-a[1])/d],c=cut==='v'?[0,1]:[-.7071,.7071],l=Math.hypot(g.s*u[1],g.b*u[0])/2*t/Math.max(.2,Math.abs(u[0]*c[1]-u[1]*c[0]));
  const edge=y=>{if(!g.k)return Math.max(g.s,cy+g.s*.78-y);if(y>=cy)return g.s;let n=0,m=1;for(let i=0;i<14;i++){const t=(n+m)/2,q=1-t;(3*q*t*t+t*t*t+3*q*q*t*g.k)*r>cy-y?m=t:n=t}const t=n,q=1-t;return g.s+(3*q*t*t*(1-g.k)+t*t*t)*r},ink=(x,y)=>x<=edge(y)-2.5;let[x,y]=p;for(let i=0;i<16&&!(ink(x+c[0]*l,y+c[1]*l)&&ink(x-c[0]*l,y-c[1]*l));i++){x+=u[0]*1.5;y+=u[1]*1.5}return[x,y]};
const THIN=46;
const mid=(g,t)=>t*(.125+.375*(1-g.k));
export const HEB={
 'א':[590,2,2,(g,W,X)=>[g.S([[hw(g,W-g.s),g.H],[W-hw(g,W-g.s),0]],{c0:'h',c1:'h'}),g.S([[X,g.H],[X,g.H*.60,g.q],[W*.56,g.H*.44]],{butt:'1',t:.96,c1:dg(g,W,W-g.h*1.1)}),g.S([[g.h,0],[g.h,g.H*.40,g.q],[W*.44,g.H*.56]],{butt:'1',t:.96,c1:dg(g,W,W-g.h*1.1)})]],
 'ב':[530,2,1,(g,W)=>{const x=W-g.h-g.tail;return[g.S([[g.in,g.T],[x,g.T,g.R],[x,g.B]],{butt:'1'}),g.S([[0,g.B],[W,g.B]])]}],
 'ג':[385,2,3,(g,W,X)=>[g.S([[W*.2-g.rt*.4,g.T],[X,g.T,g.Rg],[X,0]]),g.S([[X,g.H*.40],[g.h*.9,0]],{c1:'h',butt:'0',t:.95})]],
 'ד':[500,1,1,(g,W)=>{const x=W-g.h-g.tail;return[g.S([[0,g.T],[W,g.T]]),g.S([[x,g.T],[x,0]],{butt:'0'})]}],
 'ה':[540,3,3,(g,W,X)=>[g.S([[0,g.T],[X,g.T,g.R],[X,0]]),g.S([[g.h+g.in*.4,g.gap],[g.h+g.in*.4,0]])]],
 'ו':[0,2,3,(g,W,X)=>[g.S([[0,g.T],[X,g.T,g.Rv],[X,0]])],g=>g.s+(88+g.rt*.5)*(.45+g.w*.55)],
 'ז':[0,1,1,(g,W)=>[g.S([[0,g.T],[W,g.T]]),g.S([[W*.56,g.T],[W*.56,0]],{butt:'0'})],g=>g.s+155*g.w],
 'ח':[545,2,3,(g,W,X)=>[g.S([[g.h,0],[g.h,g.T,g.rb*.6],[X,g.T,g.R],[X,0]])]],
 'ט':[560,3,3,(g,W,X)=>[g.S([[g.h,g.H],[g.h,g.B,g.R*1.1],[X,g.B,g.R*1.1],[X,g.T,g.R],[W*.50,g.T]])]],
 'י':[0,2,3,(g,W,X)=>[g.S([[0,g.T],[X,g.T,g.Rv],[X,g.H*.44]])],g=>g.s+(88+g.rt*.5)*(.45+g.w*.55)],
 'כ':[495,2,2,(g,W,X)=>[g.S([[g.in*.7,g.T],[X,g.T,g.Q],[X,g.B,g.Q],[0,g.B]])]],
 'ך':[485,1,3,(g,W,X)=>[g.S([[0,g.T],[X,g.T,g.R],[X,g.D]])]],
 'ל':[470,2,2,(g,W,X)=>[g.S([[g.h,g.A],[g.h,g.T],[X,g.T,g.R],[X,g.H*.46,g.q*1.3],[W*.36,0]],{c1:'h'})]],
 'ם':[560,3,3,(g,W,X)=>[g.S([[g.h,g.T,g.rb],[X,g.T,Math.max(g.rb,g.R*.8)],[X,g.B,g.rb],[g.h,g.B,g.rb]],{closed:1})]],
 'מ':[600,2,3,(g,W,X)=>[g.S([[g.h*1.05,0],[W*.31,g.T,g.q],[X,g.T,g.R*1.15],[X,g.B],[W*.44,g.B]],{c0:'h'}),g.S([[g.h*1.05,g.H],[W*.245+g.h*.15,g.H*.65]],{c0:'h',butt:'1',t:.96,c1:{x:W*.31-g.h*1.05,y:g.T}})]],
 'נ':[345,1,3,(g,W,X)=>[g.S([[W*.30-g.rt*.4,g.T],[X,g.T,g.Rv],[X,g.B,g.rb],[0,g.B]])]],
 'ן':[0,2,3,(g,W,X)=>[g.S([[0,g.T],[X,g.T,g.Rv],[X,g.D]])],g=>g.s+(88+g.rt*.5)*(.45+g.w*.55)],
 'ס':[575,1,1,(g,W,X)=>[g.S([[g.h,g.T+6,g.Q*1.05],[X,g.T+6,g.Q*1.05],[X,g.B-6,g.Q*1.05],[g.h,g.B-6,g.Q*1.05]],{closed:1})]],
 'ע':[545,2,3,(g,W,X)=>[g.S([[X,g.H],[X,g.H*.34,g.q*1.5],[0,g.B*.55-g.H*.04]],{c1:'v'}),g.s<THIN?(y=>g.S([[g.h*1.1,g.H],[W*.44,y+W*.44/X*(g.H*.34-y)]],{c0:'h',butt:'1',t:.97,c1:{x:X,y:g.H*.34-y}}))(g.B*.55-g.H*.04):g.S([[g.h*1.1,g.H],[W*.44,g.H*.17]],{c0:'h',butt:'1',t:.97})]],
 'פ':[530,2,2,(g,W,X)=>[g.S([[g.h+g.in*.3,g.N-g.b*g.nt/2],[g.h+g.in*.3,g.T,g.R*.5],[X,g.T,g.Q],[X,g.B,g.Q],[0,g.B]],{butt:'0'}),g.S([[g.in*.3,g.N],[Math.max(W*.56,g.s*1.35),g.N]],{butt:'0',t:g.nt})]],
 'ף':[520,2,3,(g,W,X)=>[g.S([[g.h,g.N-g.b*g.nt/2],[g.h,g.T,g.R*.5],[X,g.T,g.R*1.1],[X,g.D]],{butt:'0'}),g.S([[0,g.N],[Math.max(W*.56,g.s*1.35),g.N]],{butt:'0',t:g.nt})]],
 'צ':[530,1,2,(g,W,X)=>[g.S([[hw(g,W-g.s),g.H],[W-g.h*1.35,g.B,g.ra],[0,g.B]],{c0:'h'}),g.S([[X,g.H],[X,g.H*.60,g.q],[W*.5,g.H*.46]],{butt:'1',t:.96,c1:dg(g,W,W-g.h*1.35)})]],
 'ץ':[500,3,2,(g,W,X)=>[g.S([[g.h,g.H],[g.h,g.D]]),g.S([[X,g.H],[X,g.H*.50,g.q*1.3],[g.h,g.H*.20]],{butt:'1',t:.96,c1:'v'})]],
 'ק':[530,2,2,(g,W,X)=>[g.S([[0,g.T],[X,g.T,g.R],[X,g.H*.46,g.q*1.3],[Math.max(W*.52,g.s*1.55+g.in*.4+42*(.4+g.w*.6)),0]],{c1:'h'}),g.S([[g.h+g.in*.4,g.gap],[g.h+g.in*.4,g.D]])]],
 'ר':[480,1,3,(g,W,X)=>[g.S([[0,g.T],[X,g.T,g.R],[X,0]])]],
 'ש':[700,3,3,(g,W,X)=>[g.S([[g.h,g.H],[g.h,g.B,g.R*1.2],[X,g.B,g.R*1.2],[X,g.H]]),g.S([[W*.5,g.H],[W*.5,g.H*.44,g.q*1.2],sink(g,[W*.5,g.H*.44],[g.h+mid(g,Math.min(g.R*1.2,W/2-g.h)),Math.max(g.H*.2,g.B+mid(g,g.R*1.2))],g.R>120?0:'v',.95,W)],{butt:'1',t:.95,c1:g.R>120?{x:-1,y:1}:'v'})]],
 'ת':[570,1,3,(g,W,X)=>{const x=W*.16+g.h;return[g.S([[0,g.B],[x,g.B,g.R*.3],[x,g.T,g.rb*.6],[X,g.T,g.R],[X,0]])]}]
};
// The same letter in another shape. Index 1 is the first alternative; 0 is the letter above.
const like=(ch,fn,w)=>{const l=HEB[ch];return[w||l[0],l[1],l[2],fn,l[4]]};
export const HEB_ALT={
 'א':[like('א',(g,W,X)=>[g.S([[hw(g,W-g.s),g.H],[W-hw(g,W-g.s),0]],{c0:'h',c1:'h'}),g.S([[X,g.H],[X,g.H*.52],[W*.5,g.H*.52]],{butt:'1',t:.94,c1:dg(g,W,W-g.h*1.1)}),g.S([[g.h,0],[g.h,g.H*.48],[W*.5,g.H*.48]],{butt:'1',t:.94,c1:dg(g,W,W-g.h*1.1)})])],
 'ט':[like('ט',(g,W,X)=>[g.S([[g.h,g.H],[g.h,g.B,g.R*1.1],[X,g.B,g.R*1.1],[X,g.T,g.R],[W*.52,g.T],[W*.52,g.H*.5]])],600)],
 'ל':[like('ל',(g,W,X)=>[g.S([[g.h,g.A],[g.h,g.T],[X,g.T,g.R],[X,g.B,g.R],[W*.24,g.B]])])],
 'מ':[like('מ',(g,W,X)=>[g.S([[g.h,0],[g.h,g.T,g.R*.8],[X,g.T,g.R],[X,g.B,g.rb],[W*.47,g.B]])],570)],
 'ע':[like('ע',(g,W,X)=>[g.S([[X,g.H],[X,g.B,g.R*1.2],[0,g.B]]),g.S([[g.h+W*.10,g.H],[g.h+W*.10,g.B]],{butt:'1'})],560)],
 'פ':[like('פ',(g,W,X)=>[g.S([[g.h+g.in*.3,g.N-g.b*.3],[g.h+g.in*.3,g.T,g.R*.7],[X,g.T,g.Q],[X,g.B,g.Q],[0,g.B]])])],
 'ף':[like('ף',(g,W,X)=>[g.S([[g.h,g.N-g.b*.3],[g.h,g.T,g.R*.7],[X,g.T,g.R*1.1],[X,g.D]])])],
 'צ':[like('צ',(g,W,X)=>[g.S([[hw(g,W-g.s),g.H],[W-g.h*1.35,g.B,g.ra],[0,g.B]],{c0:'h'}),g.S([[X,g.H],[X,g.H*.52],[W*.5,g.H*.52]],{butt:'1',t:.94,c1:dg(g,W,W-g.h*1.35)})])],
 'ק':[like('ק',(g,W,X)=>[g.S([[0,g.T],[X,g.T,g.R],[X,0]]),g.S([[g.h+g.in*.4,g.gap],[g.h+g.in*.4,g.D]])])],
 'ש':[like('ש',(g,W,X)=>[g.S([[g.h,g.H],[g.h,g.B,g.R*1.2],[X,g.B,g.R*1.2],[X,g.H]]),g.S([[W*.5,g.H],[W*.5,g.B]],{butt:'1',t:.96})])]
};
