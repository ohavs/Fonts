// Letters whose slanted strokes meet, for styles with fully round ends: the strokes share the centre of one round end,
// so every joint is as round as the ends themselves. Points are centres, not edges.
// t 0: as thick as an upright stem, so a slanted stroke leaves its round end without a step
const ln=(g,p,t=1)=>{t||=g.s/Math.hypot(g.s*(p[1][1]-p[0][1]),g.b*(p[1][0]-p[0][0]))*Math.hypot(p[1][0]-p[0][0],p[1][1]-p[0][1]);const n=p.length,P=p.map(q=>[...q]),out=(i,j)=>{const dx=p[i][0]-p[j][0],dy=p[i][1]-p[j][1],d=Math.hypot(dx,dy)||1,h=Math.hypot(g.s*dy/d,g.b*dx/d)/2*t;P[i][0]+=dx/d*h;P[i][1]+=dy/d*h};out(0,1);out(n-1,n-2);return g.S(P,{t})};
const way=(g,p,t)=>p.slice(1).map((q,i)=>ln(g,[p[i],q],t));
const vee=(g,W,H,up,x=0)=>{const a=up?g.h:H-g.h,z=H-a;return way(g,[[x+g.h,a],[x+W/2,z],[x+W-g.h,a]])};
// a slanted stroke between two bars: it touches the same edges the bars touch
const hd=(g,x,y)=>Math.hypot(g.s*y,g.b*x)/Math.hypot(x,y)/2;
const zed=(g,W,H)=>{const e=hd(g,W-g.s,H-g.b)+1,B=g.b/2;return[ln(g,[[g.h,H-B],[W-g.h,H-B]]),ln(g,[[W-e,H-e],[e,e]]),ln(g,[[g.h,B],[W-g.h,B]])]};
const wide=(g,W,H)=>way(g,[[g.h,H-g.h],[W*.28+g.h*.1,g.h],[W/2,H-g.h],[W*.72-g.h*.1,g.h],[W-g.h,H-g.h]]);
const kay=(g,W,H,C)=>[ln(g,[[g.h,g.h],[g.h,C-g.h]]),ln(g,[[W-g.h,H-g.h],[g.h,H*.36]]),ln(g,[[W*.40,H*.56],[W-g.h,g.h]])];
export const SOFT={
 A:(g,W)=>{const y=g.C*.29,x=g.h+(W/2-g.h)*(y-g.h)/(g.C-g.s);return[...vee(g,W,g.C,1),g.S([[x,y],[W-x,y]],{butt:'01',t:.9})]},
 V:(g,W)=>vee(g,W,g.C,0),v:(g,W)=>vee(g,W,g.X,0),W:(g,W)=>wide(g,W,g.C),w:(g,W)=>wide(g,W,g.X),
 M:(g,W,X)=>[...way(g,[[g.h,g.h],[g.h,g.C-g.h],[W/2,g.C*.26],[X,g.C-g.h],[X,g.h]],0)],N:(g,W,X)=>way(g,[[g.h,g.h],[g.h,g.C-g.h],[X,g.h],[X,g.C-g.h]],0),
 K:(g,W)=>kay(g,W,g.C,g.C),k:(g,W)=>kay(g,W,g.X,g.C),Z:(g,W)=>zed(g,W,g.C),z:(g,W)=>zed(g,W,g.X),
 X:(g,W)=>[ln(g,[[g.h,g.C-g.h],[W-g.h,g.h]]),ln(g,[[W-g.h,g.C-g.h],[g.h,g.h]])],x:(g,W)=>[ln(g,[[g.h,g.X-g.h],[W-g.h,g.h]]),ln(g,[[W-g.h,g.X-g.h],[g.h,g.h]])],
 Y:(g,W)=>{const c=[W/2,g.C*.42];return[ln(g,[[g.h,g.C-g.h],c]),ln(g,[[W-g.h,g.C-g.h],c]),ln(g,[c,[W/2,g.h]])]},
 y:(g,W)=>{const c=[W/2,g.h],y=g.Dl-g.b/2+g.h,k=(W/2-g.h)/(g.X-g.s);return[ln(g,[[g.h,g.X-g.h],c]),ln(g,[[W-g.h,g.X-g.h],[W/2-k*(g.h-y),y]])]},
 1:(g,W,X)=>way(g,[[Math.min(g.h*1.1,X-g.h),g.C*.74],[X,g.C-g.h],[X,g.h]],0),
 2:(g,W,X)=>[g.S([[g.h,g.C*.70],[g.h,g.C-g.b/2,g.Rc],[X,g.C-g.b/2,g.Rc],[X,g.C*.54,g.rc],[g.h,g.b/2]],{butt:'1'}),ln(g,[[g.h,g.b/2],[W-g.h,g.b/2]])],
 4:(g,W)=>{const e=hd(g,W*.5,g.C*.6),y=g.C*.27;return[ln(g,[[W*.56,g.C-e],[e,y-g.b/2+e]]),ln(g,[[g.h,y],[W-g.h,y]]),ln(g,[[W*.74,g.h],[W*.74,g.C*.50]])]},
 7:(g,W)=>{const e=hd(g,W*.5,g.C)+1;return[ln(g,[[g.h,g.C-g.b/2],[W-g.h,g.C-g.b/2]]),ln(g,[[W-e,g.C-e],[W*.34,e]])]}
};
