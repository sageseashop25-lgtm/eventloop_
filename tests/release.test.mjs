import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {releaseInfo} from '../scripts/release-info.mjs';
import {serviceWorkerSource} from '../scripts/sw-source.mjs';
import {formatLiveMYT} from '../shared/live.mjs';
test('Release fingerprint is repeatable and identifies the corrected source',()=>{const a=releaseInfo();assert.deepEqual(a,releaseInfo());assert.equal(a.version,'1.1.2');assert.match(a.buildId,/^[a-f0-9]{12}$/);});
test('Clock changes each second independently of seeded event deadlines',()=>{const a=formatLiveMYT(new Date('2026-12-09T20:00:00Z')),b=formatLiveMYT(new Date('2026-12-09T20:00:01Z'));assert.notEqual(a,b);assert.match(b,/10 Dec 2026.*04:00:01 MYT/);});
test('New shell installs even when optional model caching fails, preserving unrelated caches',async()=>{
 const listeners={},removed=[],cached=[];let skipped=false,claimed=false;
 const cache={addAll:async paths=>cached.push(...paths),add:async()=>{throw new Error('Model download offline');}};
 const self={location:{origin:'https://example.test'},addEventListener:(n,f)=>listeners[n]=f,skipWaiting:async()=>{skipped=true;},clients:{claim:async()=>{claimed=true;}}};
 const caches={open:async()=>cache,keys:async()=>['eventloop-old','eventloop-new','other-app'],delete:async n=>removed.push(n)};
 vm.runInNewContext(serviceWorkerSource({cache:'eventloop-new',core:['./index.html'],optional:['./vision/model.onnx']}),{self,caches,URL,Response,fetch});
 let work;listeners.install({waitUntil:p=>work=p});await work;assert.equal(skipped,true);assert.deepEqual(cached,['./index.html']);
 listeners.activate({waitUntil:p=>work=p});await work;assert.equal(claimed,true);assert.deepEqual(removed,['eventloop-old']);
 let identity;listeners.message({data:{type:'EVENTLOOP_RELEASE'},ports:[{postMessage:x=>identity=x}]});assert.equal(identity.cache,'eventloop-new');
});
test('Release checks bypass the service worker; navigation bypasses HTTP cache and can fall back offline',async()=>{
 const listeners={};let result,options;
 const self={location:{origin:'https://example.test'},addEventListener:(n,f)=>listeners[n]=f};
 const caches={open:async()=>({match:async()=>new Response('offline-shell')})};
 vm.runInNewContext(serviceWorkerSource({cache:'eventloop-new',core:[],optional:[]}),{self,caches,URL,Response,fetch:async(request,opts)=>{options=opts;throw new Error('offline');}});
 listeners.fetch({request:{method:'GET',url:'https://example.test/release.json',mode:'cors'},respondWith:()=>assert.fail('Release must bypass SW')});
 listeners.fetch({request:{method:'GET',url:'https://example.test/',mode:'navigate'},respondWith:p=>result=p});assert.equal(await(await result).text(),'offline-shell');assert.equal(options.cache,'no-store');
});
test('Cloudflare sends no-store release/worker headers and immutable hashed assets',()=>{const text=readFileSync('public/_headers','utf8');assert.match(text,/\/sw\.js\n  Cache-Control: no-store/);assert.match(text,/\/release\.json\n  Cache-Control: no-store/);assert.match(text,/immutable/);});
