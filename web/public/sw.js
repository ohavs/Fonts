// Works without a network: the page is refreshed when there is one, hashed files never change.
const C='fonts-1';
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;const keep=r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(C).then(k=>k.put(e.request,c)))}return r};
  e.respondWith(u.pathname.includes('/assets/')?caches.match(e.request).then(r=>r||fetch(e.request).then(keep)):fetch(e.request).then(keep).catch(()=>caches.match(e.request)))});
