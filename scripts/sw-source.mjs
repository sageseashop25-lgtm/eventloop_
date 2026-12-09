export function serviceWorkerSource({cache,core,optional}){
 return `const CACHE=${JSON.stringify(cache)};const CORE=${JSON.stringify(core)};const OPTIONAL=${JSON.stringify(optional)};
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const name of await caches.keys())if(name.startsWith('eventloop-')&&name!==CACHE)await caches.delete(name);await self.clients.claim();const c=await caches.open(CACHE);await Promise.allSettled(OPTIONAL.map(path=>c.add(path)));})()));
self.addEventListener('message',event=>{if(event.data?.type==='EVENTLOOP_RELEASE')event.ports?.[0]?.postMessage({cache:CACHE});});
self.addEventListener('fetch',event=>{const u=new URL(event.request.url);if(event.request.method!=='GET'||u.origin!==self.location.origin||u.pathname.startsWith('/api')||['/health','/ready'].includes(u.pathname)||u.pathname.endsWith('/release.json'))return;
if(event.request.mode==='navigate'){event.respondWith(fetch(event.request,{cache:'no-store'}).catch(async()=>{const c=await caches.open(CACHE);return (await c.match('./index.html'))||Response.error();}));return;}
event.respondWith((async()=>{const c=await caches.open(CACHE),hit=await c.match(event.request);if(hit)return hit;const response=await fetch(event.request);if(response.ok&&(u.pathname.includes('/assets/')||u.pathname.includes('/vision/')))await c.put(event.request,response.clone());return response;})());});`;
}
