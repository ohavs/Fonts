// The phone app offers a bridge; in a browser the same calls use the browser's own ways.
const N=window.Android,b64=b=>{let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(s)};
export const isApp=!!N;
export function saveFile({name,mime,bytes}){if(N)return N.save(name,mime,b64(bytes))!=='';const a=document.createElement('a'),u=URL.createObjectURL(new Blob([bytes],{type:mime}));a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),30000);return true}
export const canShare=isApp||!!navigator.canShare?.({files:[new File(['x'],'a.ttf',{type:'font/ttf'})]});
export async function shareFile({name,mime,bytes}){if(N)return N.share(name,mime,b64(bytes));try{await navigator.share({files:[new File([bytes],name,{type:mime})]})}catch{}}
export const tick=()=>{try{N?N.tick():navigator.vibrate?.(6)}catch{}};
export const appVersion=()=>N?.version?.()||'';export const install=()=>N?.install?.();export const check=()=>N?.check?.();
