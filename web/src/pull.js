// Pulling a sheet down, from anywhere on it: it stays under the finger, and when let go it goes on at the finger's own speed.
export function pull(box,el,done){let on=0,x0,y0,from=0,d=0,H=1,track=[];
  const put=v=>{d=Math.max(0,v);el.style.transform=d?`translateY(${d}px)`:'';box.style.setProperty('--pull',Math.min(1,d/H).toFixed(3))};
  const start=(x,y,free)=>{x0=x;y0=y;on=free?2:1;track=[]};
  // true when the pull is ours and the page must not scroll
  const move=(x,y,t)=>{if(!on)return false;if(on<3){const dx=x-x0,dy=y-y0;if(Math.hypot(dx,dy)<3)return false;if(dy<=Math.abs(dx)||on===1&&el.scrollTop>0){on=0;return false}
      on=3;H=el.offsetHeight;from=Math.max(0,new DOMMatrix(getComputedStyle(el).transform).m42);y0=y;el.style.transition='none';box.classList.add('pulling')}
    track=track.filter(p=>t-p[1]<90);track.push([y,t]);put(from+y-y0);return true};
  const end=t=>{const mine=on===3;on=0;if(!mine)return;const a=track[0],b=track.at(-1),v=b[1]>a[1]&&t-b[1]<90?(b[0]-a[0])/(b[1]-a[1]):0;box.classList.remove('pulling');
    if(v>.3&&d>8||d>Math.min(110,H*.28)&&v>-.2){const ms=Math.max(110,Math.min(250,(H-d)/Math.max(v,1.4)));el.style.transition=`transform ${ms}ms cubic-bezier(.3,.6,.5,1),opacity ${ms}ms`;el.style.transform=`translateY(${H+24}px)`;done()}
    else{el.style.transition='';put(0)}};
  el.addEventListener('touchstart',e=>{const g=e.target;if(e.touches.length>1||g.matches('input')&&g===document.activeElement){on=0;return}const t=e.touches[0];start(t.clientX,t.clientY,g.matches('.grip'))},{passive:true});
  el.addEventListener('touchmove',e=>{const t=e.touches[0];if(move(t.clientX,t.clientY,e.timeStamp)&&e.cancelable)e.preventDefault()},{passive:false});
  for(const k of['touchend','touchcancel'])el.addEventListener(k,e=>end(e.timeStamp));
  // a mouse pulls by the grip
  const grip=el.querySelector('.grip');grip.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;grip.setPointerCapture(e.pointerId);start(e.clientX,e.clientY,true)});grip.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')move(e.clientX,e.clientY,e.timeStamp)});for(const k of['pointerup','pointercancel'])grip.addEventListener(k,e=>{if(e.pointerType==='mouse')end(e.timeStamp)})}
