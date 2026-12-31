// All drawing and compiling happens here, away from the screen.
import init from'pathkit-wasm/bin/pathkit.js';import wasm from'pathkit-wasm/bin/pathkit.wasm?url';
import{setPathKit}from'../../engine/outline.js';import{build}from'../../engine/font.js';import{files,zip}from'../../engine/pack.js';
const ready=init({locateFile:()=>wasm}).then(setPathKit);let br;
const mime={ttf:'font/ttf',otf:'font/otf',woff2:'font/woff2',zip:'application/zip'};
self.onmessage=async({data:{id,op,a}})=>{try{await ready;
  if(op==='face'){const b=build(a.st,{en:'p',weight:400,wname:'Regular'},{chars:a.chars,fast:0});return postMessage({id,r:b},[b.buffer])}
  if(op==='pack'){let brotli;if(a.formats.includes('woff2')){br||=(await import('brotli-wasm')).default;const m=await br;brotli=b=>m.compress(b,{quality:9})}
    let n=0;const tot=a.formats.length*a.weights.length,l=files(a.design,{formats:a.formats,weights:a.weights,brotli,step:()=>postMessage({id,p:++n/tot})}),one=l.length===1,bytes=one?l[0].bytes:zip(l),ext=one?a.formats[0]:'zip';
    postMessage({id,r:{bytes,mime:mime[ext],name:one?l[0].name:`${a.design.en.replace(/[^A-Za-z0-9]/g,'')}${a.formats.length>1?'':'-'+a.formats[0].toUpperCase()}.zip`}},[bytes.buffer])}
}catch(e){postMessage({id,e:String(e&&e.stack||e)})}};
