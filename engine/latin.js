// Latin letters and digits: [width, left side, right side, draw(g, W, X), three-bars limit, own width]
// C cap height, X lowercase height, r* corner sizes that fit each height
export const LAT={};
const add=(k,w,l,r,fn,three)=>LAT[k]=[w,l,r,fn,three];
export const box=(g,x0,x1,y0,y1,r)=>g.S([[x0,y1,r],[x1,y1,r],[x1,y0,r],[x0,y0,r]],{closed:1});
export const dx=(g,run,rise)=>run?Math.hypot(g.h,g.b/2*run/rise):g.h*1.08;                                  // half width of a slanted stem
export const cs=(g,W,H,r,a=.70,b=.30)=>[g.S([[W-g.h,H*a],[W-g.h,H-g.b/2,r],[g.h,H-g.b/2,r],[g.h,g.B,r],[W-g.h,g.B,r],[W-g.h,H*b]])];
export const ess=(g,W,H,r,m)=>[g.S([[W-g.h,H*.74],[W-g.h,H-g.b/2,r],[g.h,H-g.b/2,r],[g.h,H*m,r],[W-g.h,H*m,r],[W-g.h,g.B,r],[g.h,g.B,r],[g.h,H*.26]])];
const vee=(g,W,H,up)=>{const c=W/2,o=g.s*.18,e=dx(g,W/2-g.h-o,H);return[g.S([[e,up?0:H],[c-o,up?H:0]],{c0:'h',c1:'h',butt:'1'}),g.S([[W-e,up?0:H],[c+o,up?H:0]],{c0:'h',c1:'h',butt:'1'})]};
// capitals
add('A',600,1,1,(g,W)=>{const c=W/2,y=g.C*.27,o=g.s*.18,e=dx(g,c-g.h-o,g.C),x=Math.min(W*.2,e+(c-o-e)*(y-g.b*.45)/g.C+e*.94-3);return[...vee(g,W,g.C,1),g.S([[x,y],[W-x,y]],{butt:'01',t:.9})]});
add('B',545,3,2,(g,W,X)=>{const m=g.C*.52,t=g.C-g.b/2;return[g.S([[g.h,t],[X-14*g.w,t,g.rc],[X-14*g.w,m,g.rc],[g.h,m]],{closed:1}),g.S([[g.h,m],[X,m,g.rc],[X,g.B,g.rc],[g.h,g.B]],{closed:1})]},'C');
add('C',560,2,1,(g,W)=>cs(g,W,g.C,g.Rc));
add('D',580,3,2,(g,W,X)=>[g.S([[g.h,g.C-g.b/2],[X,g.C-g.b/2,g.Rc],[X,g.B,g.Rc],[g.h,g.B]],{closed:1})]);
add('E',480,3,1,(g,W)=>[g.S([[W,g.C-g.b/2],[g.h,g.C-g.b/2],[g.h,g.B],[W,g.B]]),g.S([[g.h,g.C*.51],[W*.93,g.C*.51]],{butt:'0'})],'C');
add('F',460,3,0,(g,W)=>[g.S([[W,g.C-g.b/2],[g.h,g.C-g.b/2],[g.h,0]]),g.S([[g.h,g.C*.48],[W*.92,g.C*.48]],{butt:'0'})]);
add('G',590,2,2,(g,W,X)=>[g.S([[X,g.C*.72],[X,g.C-g.b/2,g.Rc],[g.h,g.C-g.b/2,g.Rc],[g.h,g.B,g.Rc],[X,g.B,g.Rc],[X,g.C*.46],[W*.56,g.C*.46]])],'C');
add('H',590,3,3,(g,W,X)=>[g.S([[g.h,0],[g.h,g.C]]),g.S([[X,0],[X,g.C]]),g.S([[g.h,g.C*.51],[X,g.C*.51]],{butt:'01'})]);
add('I',0,3,3,(g)=>[g.S([[g.h,0],[g.h,g.C]])]);LAT.I[5]=g=>g.s;
add('J',460,1,3,(g,W,X)=>[g.S([[X,g.C],[X,g.B,g.Rc],[g.h,g.B,g.Rc],[g.h,g.C*.32]])]);
// the leg of the K; a thin one is cut along the arm it hangs from
const foot=(g,W,k,H,a,e)=>g.s<46?g.S([[W-dx(g)*k,0],[W*.42,H*a+(W*.42-g.h)/(W-e-g.h)*H*(1-a)]],{c0:'h',butt:'1',t:.98,c1:{x:W-e-g.h,y:H*(1-a)}}):g.S([[W-dx(g)*k,0],[W*.42,H*.58]],{c0:'h',butt:'1',t:.98});
add('K',560,3,0,(g,W)=>[g.S([[g.h,0],[g.h,g.C]]),g.S([[W-dx(g,W-g.s,g.C*.62),g.C],[g.h,g.C*.34]],{c0:'h',c1:'v',butt:'1'}),foot(g,W,1.1,g.C,.34,dx(g,W-g.s,g.C*.62))]);
add('L',460,3,0,(g,W)=>[g.S([[g.h,g.C],[g.h,g.B],[W,g.B]])]);
add('M',710,3,3,(g,W,X)=>{const w=W/2-dx(g),y=Math.max(g.C*.16,g.h*.86*Math.hypot(1,g.C*.75/w));if(g.caps){const o=g.s*.15,z=g.C*.2,e=dx(g,w,g.C-z);return[g.S([[g.h,0],[g.h,g.C]]),g.S([[X,0],[X,g.C]]),g.S([[e,g.C],[W/2-o,z]],{c0:'h',c1:'h',butt:'01',t:.86}),g.S([[W-e,g.C],[W/2+o,z]],{c0:'h',c1:'h',butt:'01',t:.86})]}   // caps only: a flat point, high above the line
  return[g.S([[g.h,0],[g.h,g.C]]),g.S([[X,0],[X,g.C]]),g.S([[dx(g),g.C],[W/2,y]],{c0:'h',c1:'v',butt:'01',t:.86}),g.S([[W-dx(g),g.C],[W/2,y]],{c0:'h',c1:'v',butt:'01',t:.86})]});
add('N',600,3,3,(g,W,X)=>[g.S([[g.h,0],[g.h,g.C]]),g.S([[X,0],[X,g.C]]),g.S([[dx(g,W-g.s,g.C),g.C],[W-dx(g,W-g.s,g.C),0]],{c0:'h',c1:'h',butt:'01',t:.96})]);
add('O',620,2,2,(g,W,X)=>[box(g,g.h,X,g.B,g.C-g.b/2,g.Rc)]);
add('P',530,3,1,(g,W,X)=>[g.S([[g.h,g.C-g.b/2],[X,g.C-g.b/2,g.rc],[X,g.C*.42,g.rc],[g.h,g.C*.42]],{closed:1}),g.S([[g.h,g.C*.5],[g.h,0]],{butt:'0'})]);
add('Q',620,2,2,(g,W,X)=>[box(g,g.h,X,g.B,g.C-g.b/2,g.Rc),g.S([[W*.60,g.C*.24],[W-dx(g)*.7,-g.C*.06]],{t:.92})]);
add('R',560,3,1,(g,W,X)=>[g.S([[g.h,g.C-g.b/2],[X-6,g.C-g.b/2,g.rc],[X-6,g.C*.45,g.rc],[g.h,g.C*.45]],{closed:1}),g.S([[g.h,g.C*.5],[g.h,0]],{butt:'0'}),g.S([[W*.52,g.C*.46],[W-dx(g),0]],{c1:'h',butt:'0',c0:'h',t:.98})]);
add('S',530,1,1,(g,W)=>ess(g,W,g.C,g.Rc,.51),'C');
add('T',540,0,0,(g,W)=>[g.S([[0,g.C-g.b/2],[W,g.C-g.b/2]]),g.S([[W/2,g.C-g.b/2],[W/2,0]],{butt:'0'})]);
add('U',580,3,3,(g,W,X)=>[g.S([[g.h,g.C],[g.h,g.B,g.Rc],[X,g.B,g.Rc],[X,g.C]])]);
add('V',590,0,0,(g,W)=>vee(g,W,g.C,0));
add('W',900,0,0,(g,W)=>[[0,.5],[.5,1]].flatMap(([a,b])=>{const w=W*(b-a)+g.h*.9,x=a?W-w:0,q=vee(g,w,g.C,0);return a?[g.shift(()=>vee(g,w,g.C,0),x)]:q}));
add('X',580,0,0,(g,W)=>{const e=dx(g,W-g.s,g.C);return[g.S([[e,g.C],[W-e,0]],{c0:'h',c1:'h'}),g.S([[W-e,g.C],[e,0]],{c0:'h',c1:'h'})]});
add('Y',570,0,0,(g,W)=>[g.S([[dx(g),g.C],[W/2,g.C*.40],[W/2,0]],{c0:'h'}),g.S([[W-dx(g),g.C],[W/2,g.C*.40]],{c0:'h',butt:'1',c1:'v'})]);
add('Z',530,1,1,(g,W)=>[g.S([[g.h*.2,g.C-g.b/2],[W,g.C-g.b/2]]),g.S([[0,g.B],[W,g.B]]),g.S([[W-dx(g,W-g.s,g.C),g.C],[dx(g,W-g.s,g.C),0]],{c0:'h',c1:'h',butt:'01'})],'C');
// lowercase
export const T=g=>g.X-g.b/2;
// in heavy weights a round corner barely clears its stem and leaves a tiny step: close it. A deep notch stays.
const flush=(g,x,dir,y,r=g.Rx)=>{const t=(r-g.s)/r;return!g.soft&&t>0&&r*(1-Math.sqrt(1-t*t))<g.X*.05?g.S([[x,y],[x+dir*(r-g.h),y]],{butt:'01'}):''};
const bowl=(g,W,side)=>{const x=side<0?g.h:W-g.h;return[box(g,g.h,W-g.h,g.B,T(g),g.Rx),flush(g,x,-side,T(g)),flush(g,x,-side,g.B)]};
const arch=(g,x0,x1,first=1)=>g.S([g.wob&&!first?[x0+g.s*.02,g.X*.5]:[x0,g.X*.5],[x0,T(g),g.Rx],[x1,T(g),g.Rx],[x1,0]],{butt:g.wob?'':'0',lean:1})+(first?flush(g,x0,1,T(g)):''),stem=(g,x,a,b)=>g.S([[x,a],[x,b]]);
add('a',500,1,3,(g,W,X)=>[g.S([[W*.13,T(g)],[X,T(g),g.rx],[X,0]]),g.S([[X,g.X*.57],[g.h,g.X*.57,g.rx],[g.h,g.B,g.rx],[X,g.B]],{butt:'01'})],'X');
add('b',540,3,2,(g,W,X)=>[stem(g,g.h,0,g.C),...bowl(g,W,-1)]);
add('c',480,2,1,(g,W)=>cs(g,W,g.X,g.Rx,.68,.32));
add('d',540,2,3,(g,W,X)=>[stem(g,X,0,g.C),...bowl(g,W,1)]);
add('e',515,2,1,(g,W,X)=>[g.S([[W*.90,g.B],[g.h,g.B,g.Rx],[g.h,T(g),g.Rx],[X,T(g),g.Rx],[X,g.X*.49],[g.h,g.X*.49]],{butt:'1'})],'X');
add('f',310,0,0,(g,W)=>[g.S([[W,g.C-g.b/2],[W*.42,g.C-g.b/2,g.rx],[W*.42,0]]),g.S([[0,T(g)],[W*.94,T(g)]])]);
add('g',540,2,3,(g,W,X)=>[box(g,g.h,X,g.B,T(g),g.Rx),flush(g,X,-1,T(g)),g.S([[X,g.X],[X,g.Dl,g.Rx],[W*.12,g.Dl]])]);
add('h',530,3,3,(g,W,X)=>[stem(g,g.h,0,g.C),arch(g,g.h,X)]);
add('i',0,3,3,(g)=>[stem(g,g.h,0,g.X),g.S([[g.h,g.dot],[g.h,g.dot+Math.max(g.b,g.s*.75)]])]);LAT.i[5]=g=>g.s;
add('j',0,1,3,(g,W,X)=>[g.S([[X,g.X],[X,g.Dl,g.rx],[0,g.Dl]]),g.S([[X,g.dot],[X,g.dot+Math.max(g.b,g.s*.75)]])]);LAT.j[5]=g=>g.s+60*g.w;
add('k',500,3,0,(g,W)=>[stem(g,g.h,0,g.C),g.S([[W-dx(g,W-g.s,g.X*.66),g.X],[g.h,g.X*.30]],{c0:'h',c1:'v',butt:'1'}),foot(g,W,1.05,g.X,.30,dx(g,W-g.s,g.X*.66))]);
add('l',0,3,3,(g)=>[stem(g,g.h,0,g.C)]);LAT.l[5]=g=>g.s;
add('m',800,3,3,(g,W,X)=>[stem(g,g.h,0,g.X),arch(g,g.h,W/2),arch(g,W/2,X,0)]);
add('n',530,3,3,(g,W,X)=>[stem(g,g.h,0,g.X),arch(g,g.h,X)]);
add('o',540,2,2,(g,W,X)=>[box(g,g.h,X,g.B,T(g),g.Rx)]);
add('p',540,3,2,(g,W,X)=>[stem(g,g.h,g.Dl-g.b/2,g.X),...bowl(g,W,-1)]);
add('q',540,2,3,(g,W,X)=>[stem(g,X,g.Dl-g.b/2,g.X),...bowl(g,W,1)]);
add('r',330,3,0,(g,W)=>[stem(g,g.h,0,g.X),g.S([[g.h,g.X*.5],[g.h,T(g),g.Rx],[W,T(g)]],{butt:'0'}),flush(g,g.h,1,T(g))]);
add('s',465,1,1,(g,W)=>ess(g,W,g.X,g.Rx,.5),'X');
add('t',330,0,0,(g,W)=>[g.S([[W*.42,g.X*1.27],[W*.42,g.B,g.rx],[W,g.B]]),g.S([[0,T(g)],[W*.94,T(g)]])]);
add('u',530,3,3,(g,W,X)=>[stem(g,X,0,g.X),g.S([[g.h,g.X],[g.h,g.B,g.Rx],[X,g.B,g.Rx],[X,g.X*.5]],{butt:g.wob?'':'1',lean:1}),flush(g,X,-1,g.B)]);
add('v',490,0,0,(g,W)=>vee(g,W,g.X,0));
add('w',750,0,0,(g,W)=>[[0,.5],[.5,1]].flatMap(([a,b])=>{const w=W*(b-a)+g.h*.9,x=a?W-w:0;return a?[g.shift(()=>vee(g,w,g.X,0),x)]:vee(g,w,g.X,0)}));
add('x',490,0,0,(g,W)=>{const e=dx(g,W-g.s,g.X);return[g.S([[e,g.X],[W-e,0]],{c0:'h',c1:'h'}),g.S([[W-e,g.X],[e,0]],{c0:'h',c1:'h'})]});
add('y',490,0,0,(g,W)=>{const o=g.s*.18,yb=g.Dl-g.b/2,xe=W-dx(g)-(W/2-dx(g)-o)*(g.X-yb)/g.X;return[g.S([[dx(g),g.X],[W/2-o,0]],{c0:'h',c1:'h',butt:'1'}),g.S([[W-dx(g),g.X],[xe,yb]],{c0:'h',c1:'h'})]});
add('z',460,1,1,(g,W)=>[g.S([[0,T(g)],[W,T(g)]]),g.S([[0,g.B],[W,g.B]]),g.S([[W-dx(g,W-g.s,g.X),g.X],[dx(g,W-g.s,g.X),0]],{c0:'h',c1:'h',butt:'01'})],'X');
// digits
add('0',550,2,2,(g,W,X)=>[box(g,g.h,X,g.B,g.C-g.b/2,g.Rc)]);
add('1',0,0,3,(g,W,X)=>[stem(g,X,0,g.C),g.S([[g.h*.35,g.C*.74],[X,g.C*.93-g.b*.35]],{c0:'v',c1:'v',butt:'1',t:.92})]);LAT['1'][5]=g=>g.s+130*g.w;
add('2',520,1,1,(g,W,X)=>[g.S([[g.h,g.C*.70],[g.h,g.C-g.b/2,g.Rc],[X,g.C-g.b/2,g.Rc],[X,g.C*.54,g.rc],g.il?[dx(g,W*.7,g.C*.54),0]:[dx(g)*1.15,g.b*.6]],g.il?{butt:'1',c1:'h'}:{butt:'1'}),g.S([[0,g.B],[W,g.B]])],'C');
add('3',530,1,2,(g,W,X)=>{const m=g.C*.52,x=X-12*g.w;return[g.S([[g.h,g.C*.75],[g.h,g.C-g.b/2,g.Rc],[x,g.C-g.b/2,g.rc],[x,m,g.rc],[W*.34,m]]),g.S([[W*.4,m],[X,m,g.rc],[X,g.B,g.rc],[g.h,g.B,g.Rc],[g.h,g.C*.26]],{butt:'0'})]},'C');
add('4',570,0,0,(g,W)=>[g.S([[W*.58,g.C],[dx(g),g.C*.25],[W,g.C*.25]],{c0:'h'}),stem(g,W*.75,0,g.C*.52)]);
add('5',530,2,2,(g,W,X)=>[g.S([[W*.93,g.C-g.b/2],[g.h,g.C-g.b/2],[g.h,g.C*.56],[X,g.C*.56,g.Rc],[X,g.B,g.Rc],[g.h,g.B,g.Rc],[g.h,g.C*.25]])],'C');
add('6',545,2,2,(g,W,X)=>[g.S([[X,g.C*.76],[X,g.C-g.b/2,g.Rc],[g.h,g.C-g.b/2,g.Rc],[g.h,g.B,g.Rc],[X,g.B,g.Rc],[X,g.C*.55,g.Rc],[g.h,g.C*.55]],{butt:'1'})],'C');
add('7',500,0,0,(g,W)=>[g.S([[0,g.C-g.b/2],[W-dx(g)*.9,g.C-g.b/2],[W*.30,0]],{c1:'h'})]);
add('8',550,2,2,(g,W,X)=>{const m=g.C*.53;return[box(g,g.h+12*g.w,X-12*g.w,m,g.C-g.b/2,g.rc),box(g,g.h,X,g.B,m,g.rc)]},'C');
add('9',545,2,2,(g,W,X)=>[g.S([[g.h,g.C*.24],[g.h,g.B,g.Rc],[X,g.B,g.Rc],[X,g.C-g.b/2,g.Rc],[g.h,g.C-g.b/2,g.Rc],[g.h,g.C*.45,g.Rc],[X,g.C*.45]],{butt:'1'})],'C');
// other shapes of the same character
export const LAT_ALT={};
const alt=(k,w,l,r,fn,three,wf)=>(LAT_ALT[k]=LAT_ALT[k]||[]).push([w,l,r,fn,three,wf]);
alt('a',540,2,3,(g,W,X)=>[stem(g,X,0,g.X),...bowl(g,W,1)]);
alt('y',530,3,3,(g,W,X)=>[g.S([[g.h,g.X],[g.h,g.B,g.Rx],[X,g.B,g.Rx],[X,g.X*.5]],{butt:'1'}),g.S([[X,g.X],[X,g.Dl,g.Rx],[W*.12,g.Dl]])]);
alt('t',350,0,1,(g,W)=>[g.S([[W/2,g.X*1.27],[W/2,0]]),g.S([[0,T(g)],[W,T(g)]])]);
alt('0',550,2,2,(g,W,X)=>[box(g,g.h,X,g.B,g.C-g.b/2,g.Rc),g.S([[W/2,g.C*.5-g.b*.5],[W/2,g.C*.5+g.b*.5]],{t:Math.min(1,(W-2*g.s)*.42/g.s)})]);
alt('1',470,1,1,(g,W)=>[g.S([[W/2,g.B],[W/2,g.C]],{butt:'0'}),g.S([[W*.5-g.h*.6-110*g.w,g.C*.74],[W/2,g.C*.93-g.b*.35]],{c0:'v',c1:'v',butt:'1',t:.92}),g.S([[0,g.B],[W,g.B]])]);
alt('7',500,0,0,(g,W)=>[g.S([[0,g.C-g.b/2],[W-dx(g)*.9,g.C-g.b/2],[W*.30,0]],{c1:'h'}),g.S([[W*.18,g.C*.47],[W*.84,g.C*.47]],{t:.8})],'C');
