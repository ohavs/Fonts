// Every letter at every slider position: the merged outline against the plain strokes, pixel by pixel.
// node tools/check_shapes.mjs s,w,R,sp,H,sl,c
import{kit}from'./kit.js';import{face,CHARS,ALTS}from'../engine/face.js';import{FAMILIES,style}from'../engine/styles.js';import{merge,svgPath}from'../engine/outline.js';import{chromium}from'playwright-core';import{existsSync}from'node:fs';await kit();
const KS=(process.argv[2]||'s,w,R,sp,H,sl,c').split(',');const data=[];
for(const f of FAMILIES)for(const k of KS)for(let v=-10;v<=10;v+=2){const e={[k]:v/10},w=f.at,F=face(style({base:f.id,e,alt:{}},w));for(const c of CHARS){const q=F.glyph(c);if(q?.d)data.push([f.id+w+c+JSON.stringify(e),q.d,svgPath(merge(q.d))])}}
const b=await chromium.launch(existsSync('/opt/pw-browsers/chromium')?{executablePath:'/opt/pw-browsers/chromium'}:{channel:'chrome'}),p=await b.newPage();let bad=[];
for(let i=0;i<data.length;i+=2500)bad.push(...await p.evaluate(data=>{const Z=150,c=new OffscreenCanvas(Z,Z),x=c.getContext('2d',{willReadFrequently:true}),px=d=>{x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,Z,Z);x.setTransform(.11,0,0,-.11,28,108);x.fill(new Path2D(d),'nonzero');return x.getImageData(0,0,Z,Z).data};const o=[];for(const[k,a,b]of data){const A=px(a),B=px(b);let n=0;for(let i=3;i<A.length;i+=4)if(Math.abs(A[i]-B[i])>110)n++;if(n>6)o.push([k,n])}return o},data.slice(i,i+2500)));
await b.close();console.log(data.length,'glyphs',bad.length,'bad');for(const x of bad.slice(0,12))console.log(x[1],x[0].slice(0,150));process.exit(bad.length?1:0);
