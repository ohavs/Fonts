// The weights of a design, shown as the letter itself in every weight.
import{wear,style}from'./engine.js';import{weightsOf}from'../../engine/pack.js';import{WEIGHTS}from'../../engine/styles.js';import{h}from'./ui.js';
export function weights(host,design,cur,pick){const ws=weightsOf(design),key=design.base+ws.join();if(host.dataset.k!==key){host.dataset.k=key;host.replaceChildren(...ws.map(w=>h(`<button data-w="${w}" aria-label="${WEIGHTS[w][0]}"><span>א</span></button>`)))}
  for(const b of host.children){const w=+b.dataset.w;b.setAttribute('aria-pressed',w===cur);b.onclick=()=>pick(w);wear(b.firstElementChild,style(design,w),'א')}}
