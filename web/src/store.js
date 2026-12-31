// Everything a person makes is saved by itself, with its versions.
import{family,FAMILIES}from'../../engine/styles.js';import{latinName}from'../../engine/pack.js';
const KEY='fonts.1',MAX=60;let S={items:[],text:'שלום 2027',wt:{},tab:'all',cur:0},timer;
try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&Array.isArray(o.items))S={...S,...o}}catch{}
export const state=S;
export function save(now){clearTimeout(timer);const go=()=>{for(;;)try{return localStorage.setItem(KEY,JSON.stringify(S))}catch{const big=S.items.filter(i=>i.v.length>2).sort((a,b)=>b.v.length-a.v.length)[0];if(!big)return;big.v.splice(1,1)}};if(now)go();else timer=setTimeout(go,120)}
const slim=e=>Object.fromEntries(Object.entries(e||{}).filter(([,v])=>v).map(([k,v])=>[k,Math.round(v*1000)/1000]).sort((a,b)=>a[0]<b[0]?-1:1));
export const sig=d=>JSON.stringify([d.base,slim(d.e),slim(d.alt)]);
export const snap=d=>({t:Date.now(),e:slim(d.e),alt:slim(d.alt)});
const free=(k,s)=>{let n=2;while(S.items.some(i=>i[k]===s+' '+n))n++;return s+' '+n};
// a private copy that joins the list with its first change
export const begin=(id,w)=>{const F=family(id);return{id:'f'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),base:id,name:free('name',F.n),en:free('en',F.en),e:{},alt:{},w:w||F.at,t:Date.now(),v:[snap({})]}};
export const touch=it=>{it.t=Date.now();if(!S.items.includes(it))S.items.unshift(it);save()};
// keep what is on screen as a version, once
export function keep(it){if(!S.items.includes(it))return false;const l=it.v[it.v.length-1];if(l&&sig({...l,base:it.base})===sig(it))return false;it.v.push(snap(it));if(it.v.length>MAX)it.v.splice(1,1);save(1);return true}
export const twin=it=>{const c=JSON.parse(JSON.stringify(it)),b=it.name.replace(/ \d+$/,''),n=begin(it.base,it.w);c.id=n.id;c.name=free('name',b);c.en=free('en',it.en.replace(/ \d+$/,''));c.t=Date.now();c.v=[snap(it)];S.items.unshift(c);save(1);return c};
export const drop=it=>{const i=S.items.indexOf(it);if(i<0)return()=>{};S.items.splice(i,1);save(1);return()=>{S.items.splice(i,0,it);save(1)}};
export const rename=(it,name,en)=>{it.name=name.trim().slice(0,40)||it.name;it.en=(en||'').replace(/[^A-Za-z0-9 ]/g,'').trim().slice(0,28)||latinName(it.name);touch(it)};
addEventListener('pagehide',()=>save(1));document.addEventListener('visibilitychange',()=>document.hidden&&save(1));
export{FAMILIES,family};
