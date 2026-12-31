// Vowel points. Every mark is drawn around x=0 and hangs from y=0, so it can be placed under, over or inside a letter.
// d is the dot size and t the bar thickness of this style. at: where on the letter it sits.
const dots=(g,p,d=g.d)=>p.map(([x,y])=>g.dotAt(x*d,y*d-d/2,d/2));
const bar=(g,w,x=0,y=0,t=g.t)=>g.rect(x*g.d-w*g.d/2,y*g.d-t,x*g.d+w*g.d/2,y*g.d);
const qamats=(g,x)=>[bar(g,3.1,x),g.rect(x*g.d-g.t/2,-g.t-g.d*.95,x*g.d+g.t/2,-g.t*.5)];
const sheva=(g,x)=>dots(g,[[x,0],[x,-1.62]]),segol=(g,x)=>dots(g,[[x-.85,0],[x+.85,0],[x,-1.45]]);
export const MARKS={
 '\u05B0':['low',g=>sheva(g,0)],'\u05B1':['low',g=>[...segol(g,-.95),...sheva(g,1.9)]],'\u05B2':['low',g=>[bar(g,2.7,-.85),...sheva(g,1.75)]],'\u05B3':['low',g=>[...qamats(g,-.9),...sheva(g,1.9)]],
 '\u05B4':['low',g=>dots(g,[[0,0]])],'\u05B5':['low',g=>dots(g,[[-.9,0],[.9,0]])],'\u05B6':['low',g=>segol(g,0)],'\u05B7':['low',g=>[bar(g,3.1)]],'\u05B8':['low',g=>qamats(g,0)],'\u05C7':['low',g=>[bar(g,3.1),g.rect(-g.t/2,-g.t-g.d*1.6,g.t/2,-g.t*.5)]],
 '\u05BB':['low',g=>dots(g,[[-1.35,0],[0,-.95],[1.35,-1.9]])],'\u05BD':['side',g=>[g.rect(-g.t/2,-g.d*2.3,g.t/2,0)]],
 '\u05B9':['holam',g=>[g.dotAt(0,g.d/2,g.d/2)]],'\u05BA':['holam',g=>[g.dotAt(0,g.d/2,g.d/2)]],'\u05C1':['shin',g=>[g.dotAt(0,g.d/2,g.d/2)]],'\u05C2':['sin',g=>[g.dotAt(0,g.d/2,g.d/2)]],
 '\u05BF':['roof',g=>[g.rect(-g.d*1.2,0,g.d*1.2,g.t)]],'\u05BC':['heart',g=>[g.dotAt(0,0,g.d/2)]]
};
// letters that take a dot inside, as one ready glyph each
export const DAGESH={'א':0xFB30,'ב':0xFB31,'ג':0xFB32,'ד':0xFB33,'ה':0xFB34,'ו':0xFB35,'ז':0xFB36,'ט':0xFB38,'י':0xFB39,'ך':0xFB3A,'כ':0xFB3B,'ל':0xFB3C,'מ':0xFB3E,'נ':0xFB40,'ס':0xFB41,'ף':0xFB43,'פ':0xFB44,'צ':0xFB46,'ק':0xFB47,'ר':0xFB48,'ש':0xFB49,'ת':0xFB4A};
