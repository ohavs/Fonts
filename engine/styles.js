// The twenty families. s vertical stem, b horizontal bar, w width, R corner, Q round letters, H letter height, sl slant.
// wt: the weights of the family, as a share of the stem (and of the bar when it differs). at: the weight the drawing itself is.
export const FAMILIES=[
 {id:'gavoha',n:'גבוה',en:'Gavoha',hue:8,at:400,wt:{200:.52,300:.75,400:1,600:1.24,700:1.46},p:{s:94,b:84,w:.54,R:.42,H:640,cap:1.10,x:.84,asc:1.18,desc:.2,d:.7}},
 {id:'kaved',n:'כבד',en:'Kaved',hue:28,at:800,wt:{400:.50,500:.64,700:.84,800:1,900:1.17},p:{s:178,b:136,w:1.04,R:.7,sp:.72,asc:1.22,desc:.27,cap:1.12,x:.88}},
 {id:'hut',n:'חוט',en:'Hut',hue:212,at:100,wt:{100:1,300:1.75,400:2.6,500:3.5},p:{s:30,b:28,w:.68,R:.10,Q:.10,d:.2,sp:.62,k:.6,H:620,cap:1.12,x:.86}},
 {id:'rahav',n:'רחב',en:'Rahav',hue:168,at:400,wt:{200:.44,300:.70,400:1,500:1.3,700:1.72},p:{s:92,b:82,w:1.36,R:.62,Q:.48,H:540,k:.64,cap:1.08,x:.82,asc:1.24,desc:.28}},
 {id:'bama',n:'במה',en:'Bama',hue:262,at:800,wt:{400:.50,600:.74,800:1,900:1.15},p:{s:206,b:150,w:1.38,R:.62,Q:.46,H:600,k:.68,sp:.62,cap:1.04,x:.86,asc:1.16,desc:.22}},
 {id:'kraza',n:'כרזה',en:'Kraza',hue:335,at:800,wt:{400:.58,600:.79,800:1,900:1.16},p:{s:142,b:120,w:.54,R:.34,Q:.30,H:760,sp:.62,cap:1.0,x:.84,asc:1.10,desc:.12,d:.6,k:.62}},
 {id:'shihva',n:'שכבה',en:'Shihva',hue:48,at:700,wt:{400:[.62,.64],500:[.80,.82],700:1,900:[1.34,1.14]},p:{s:92,b:168,w:1.04,R:.55,Q:.40,H:620,k:.64,sp:.8,cap:1.08,x:.88,asc:1.14,desc:.2}},
 {id:'doher',n:'דוהר',en:'Doher',hue:0,at:700,wt:{300:.36,400:.52,500:.70,700:1,900:1.22},p:{s:168,b:128,w:1.10,R:.30,Q:.28,H:600,k:.62,sp:.66,sl:.21,cap:1.08,x:.88,asc:1.18,desc:.22,d:.5}},
 {id:'kav',n:'קו',en:'Kav',hue:195,at:400,wt:{200:.42,300:.70,400:1,500:1.2,600:1.42,700:1.68},p:{s:88,b:78,w:1.02,R:.22,Q:.36,H:600,cap:1.12,x:.86,d:.6,k:.62,asc:1.24,desc:.3}},
 {id:'blok',n:'סלע',en:'Sela',hue:112,at:900,wt:{500:.56,700:.78,900:1},p:{s:214,b:182,w:1.06,R:.10,Q:.12,d:.25,H:640,sp:.5,k:.62,cap:1.06,x:.90,asc:1.14,desc:.2,r0:10,rt:.12}},
 {id:'bahir',n:'בהיר',en:'Bahir',hue:235,at:400,wt:{200:.42,300:.68,400:1,500:1.2,600:1.42,700:1.68,900:2.12},p:{s:88,b:77,w:.98,R:.82,Q:.5,k:.56,H:590,cap:1.14,x:.87,asc:1.26,desc:.31}},
 {id:'karit',n:'כרית',en:'Karit',hue:352,at:700,wt:{300:.44,400:.62,500:.8,700:1,900:1.34},p:{s:134,b:118,w:1,R:.95,Q:.5,k:.5523,rt:1,r0:62,soft:1,H:590,cap:1.14,x:.9,asc:1.24,desc:.3,sp:.86}},
 {id:'metzula',n:'מצולע',en:'Metzula',hue:142,at:800,wt:{400:.5,600:.74,800:1,900:1.16},p:{s:158,b:126,w:.94,R:.40,Q:.33,k:0,H:640,cap:1.06,x:.86,asc:1.18,desc:.22,sp:.72,d:.5}},
 {id:'argaz',n:'ארגז',en:'Argaz',hue:78,at:700,wt:{400:.56,500:.74,700:1,900:1.26},p:{s:148,b:122,w:.90,R:.62,Q:.48,k:.6,H:640,cap:1.08,x:.86,asc:1.18,desc:.24,sp:.84,d:.7,slit:.31}},
 {id:'nativ',n:'נתיב',en:'Nativ',hue:292,at:800,wt:{600:.76,800:1,900:1.16},p:{s:198,b:164,w:1.2,R:.8,Q:.5,k:.58,H:640,cap:1.06,x:.9,asc:1.2,desc:.26,sp:.66,il:.14}},
 {id:'amud',n:'עמוד',en:'Amud',hue:22,at:600,wt:{300:.50,400:.70,500:.85,600:1,700:1.18,800:1.36},p:{s:106,b:96,w:.50,R:.30,Q:.32,k:.62,H:720,cap:1,x:.84,asc:1,desc:.13,d:.6,sp:.86,caps:1}},
 {id:'rova',n:'רובע',en:'Rova',hue:250,at:600,wt:{100:.22,200:.40,300:.60,400:.78,500:.90,600:1,700:1.18,800:1.36,900:1.55},p:{s:112,b:97,w:1.06,R:.70,Q:.56,k:.56,H:590,cap:1.18,x:.90,asc:1.24,desc:.29,sp:.86,geo:.07}},
 {id:'halalit',n:'חללית',en:'Halalit',hue:185,at:500,wt:{300:.54,400:.76,500:1,700:1.42,900:1.95},p:{s:96,b:90,w:1.22,R:.24,Q:.24,k:.64,H:600,cap:1.06,x:.86,asc:1.16,desc:.24,d:.3,sp:.9,sq:'אעצקשטaty0'}},
 {id:'masof',n:'מסוף',en:'Masof',hue:128,at:400,wt:{300:.72,400:1,500:1.2,600:1.4,700:1.62},p:{s:74,b:70,w:1,R:.44,Q:.46,k:.6,H:580,cap:1.16,x:.9,asc:1.24,desc:.3,mono:.96,sq:'01'}},
 {id:'gir',n:'גיר',en:'Gir',hue:62,at:700,wt:{300:.42,400:.6,500:.78,700:1,900:1.5},p:{s:104,b:98,w:.80,R:.8,Q:.5,k:.5523,rt:1,r0:50,soft:1,wob:.03,H:620,cap:1.1,x:.88,asc:1.22,desc:.28,sp:.84}}
];
export const WEIGHTS={100:['דק מאוד','Thin'],200:['דק','ExtraLight'],300:['קל','Light'],400:['רגיל','Regular'],500:['בינוני','Medium'],600:['חצי עבה','SemiBold'],700:['עבה','Bold'],800:['עבה מאוד','ExtraBold'],900:['שחור','Black']};
const byId=Object.fromEntries(FAMILIES.map(f=>[f.id,f]));
export const family=id=>byId[id]||FAMILIES[0];
const mix=(v,a,z)=>v<0?1+(1-a)*v:1+(z-1)*v;
// a design = {base, e:{s,w,R,sp,H,c,sl}, alt:{letter:shape}}; e holds slider positions from -1 to 1
export function style(design,weight){const F=family(design.base),e=design.e||{},p={...F.p},r=F.wt[weight]==null?1:F.wt[weight],[rs,rb]=Array.isArray(r)?r:[r,Math.pow(r,.94)];
  const w=F.p.w;
  if(e.w)p.w=w*mix(e.w,Math.max(.5/w,.55),Math.min(1.75/w,1.7));
  if(e.R){const R=F.p.R;p.R=e.R<0?R*(1+e.R):R+(1-R)*e.R;const Q=F.p.Q||.46;p.Q=e.R<0?Q*(1+e.R):Q+(.62-Q)*Math.max(0,e.R);p.d=e.R<0?(F.p.d??1)*(1+e.R*.8):(F.p.d??1)+(1-(F.p.d??1))*e.R;if(e.R>.55)p.rt=Math.max(F.p.rt||0,(e.R-.55)/.45);if(p.r0)p.r0=p.r0*(1+e.R)}
  if(e.H)p.H=(F.p.H||580)*mix(e.H,.84,1.2);
  let s=F.p.s*rs,b=F.p.b*rb;if(e.s){const m=e.s<0?1+(1-.34)*e.s:1+(Math.min(1.9,250/F.p.s)-1)*e.s;s*=m;b*=Math.pow(m,.96)}
  if(e.c){s*=1-e.c*.24;b*=1+e.c*(e.c>0?.5:.42)}
  if(p.mono)s=Math.min(s,(p.H||580)*p.mono*(.2+.8*p.w)*.205);p.s=Math.max(14,Math.min(290,s));p.b=Math.max(13,Math.min((p.H||580)*.36,b));
  if(e.sp)p.sp=(F.p.sp||1)*mix(e.sp,.2,2.6);
  if(e.sl)p.sl=(F.p.sl||0)+(e.sl<0?.25*e.sl:.27*e.sl);
  p.alt=design.alt||{};return p}
