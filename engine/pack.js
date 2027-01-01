// A design -> the files a person downloads.
import{build,describe}from'./font.js';
import{family,style,WEIGHTS}from'./styles.js';
const HL={א:'a',ב:'b',ג:'g',ד:'d',ה:'h',ו:'o',ז:'z',ח:'h',ט:'t',י:'i',כ:'k',ך:'kh',ל:'l',מ:'m',ם:'m',נ:'n',ן:'n',ס:'s',ע:'a',פ:'p',ף:'f',צ:'tz',ץ:'tz',ק:'k',ר:'r',ש:'sh',ת:'t'};
// whose fonts these are: the person who holds the rights and designs, and the brand that publishes. Written into every file
export const OWNER='Ohav Eden',BRAND='Ohavstudio';
// a Latin name for a Hebrew one, because font files need it
export const latinName=s=>[...s].map(c=>HL[c]??(/[A-Za-z0-9 ]/.test(c)?c:'')).join('').replace(/\s+/g,' ').trim().replace(/(^| )([a-z])/g,(m,a,b)=>a+b.toUpperCase()).slice(0,28)||'My Font';
export const weightsOf=d=>Object.keys(family(d.base).wt).map(Number);
export const metaOf=(d,w)=>{const st=style(d,w);return{en:(d.en||latinName(d.name||'')).replace(/[^A-Za-z0-9 ]/g,''),he:d.name,weight:w,wname:WEIGHTS[w][1],whe:WEIGHTS[w][0],italic:(st.sl||0)>.03,time:d.time,owner:d.owner||OWNER,brand:d.brand||BRAND}};
const css=(d,fs)=>fs.map(f=>`@font-face{font-family:"${f.m.en}";src:url("${f.name}") format("woff2");font-weight:${f.m.weight};font-style:normal;font-display:swap}`).join('\n')+`\n\n/* font-family: "${fs[0].m.en}", sans-serif; */\n`;
export function files(d,{formats=['ttf'],weights,brotli,step}={}){const out=[],ws=weights||weightsOf(d);
  for(const format of formats){const set=ws.map(w=>{const m=metaOf(d,w),bytes=build(style(d,w),m,{format,brotli});step?.();return{name:describe(m).ps+'.'+format,bytes,m}}),dir=formats.length>1?format.toUpperCase()+'/':'';
    out.push(...set.map(f=>({name:dir+f.name,bytes:f.bytes})));if(format==='woff2'&&(ws.length>1||formats.length>1))out.push({name:dir+'fonts.css',bytes:new TextEncoder().encode(css(d,set))})}
  return out}
const TB=(()=>{const t=new Uint32Array(256);for(let i=0;i<256;i++){let c=i;for(let k=0;k<8;k++)c=c&1?0xEDB88320^c>>>1:c>>>1;t[i]=c>>>0}return t})();
const crc=b=>{let c=~0;for(let i=0;i<b.length;i++)c=TB[(c^b[i])&255]^c>>>8;return~c>>>0};
export function zip(list){const parts=[],dir=[];let at=0,dn=0;const le=(...a)=>{const o=[];for(const[v,n]of a)for(let i=0;i<n;i++)o.push(v>>>8*i&255);return Uint8Array.from(o)},D=new Date(),dt=[(D.getHours()<<11|D.getMinutes()<<5|D.getSeconds()>>1),2],dd=[(D.getFullYear()-1980<<9|D.getMonth()+1<<5|D.getDate()),2];
  for(const f of list){const n=new TextEncoder().encode(f.name),c=crc(f.bytes),core=[[20,2],[0x800,2],[0,2],dt,dd,[c,4],[f.bytes.length,4],[f.bytes.length,4],[n.length,2],[0,2]],h=le([0x04034b50,4],...core);parts.push(h,n,f.bytes);const e=le([0x02014b50,4],[20,2],...core,[0,2],[0,2],[0,2],[0,4],[at,4]);dir.push(e,n);dn+=e.length+n.length;at+=h.length+n.length+f.bytes.length}
  const all=[...parts,...dir,le([0x06054b50,4],[0,2],[0,2],[list.length,2],[list.length,2],[dn,4],[at,4],[0,2])],out=new Uint8Array(all.reduce((t,p)=>t+p.length,0));let o=0;for(const p of all){out.set(p,o);o+=p.length}return out}
