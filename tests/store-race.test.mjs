import test from 'node:test';
import assert from 'node:assert/strict';
import {seedState,applyCommand} from '../shared/domain.mjs';
test('A stale server read cannot erase an offline count or prevent its queued replay',async()=>{
 const storage=new Map(),events=new Map(),ticks=[];let server=seedState(),holdRead=false,resolveRead;
 const old={window:globalThis.window,navigator:Object.getOwnPropertyDescriptor(globalThis,'navigator'),localStorage:globalThis.localStorage,fetch:globalThis.fetch,setInterval:globalThis.setInterval};
 globalThis.window={addEventListener:(name,callback)=>events.set(name,callback)};
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:true}});
 globalThis.localStorage={getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value)};
 globalThis.setInterval=callback=>{ticks.push(callback);return 1;};
 const response=state=>({ok:true,status:200,json:async()=>state});
 globalThis.fetch=async(path,options)=>{
  if(path==='/api/commands'){server=applyCommand(server,JSON.parse(options.body));return response(structuredClone(server));}
  const current=structuredClone(server);
  if(holdRead){holdRead=false;return new Promise(resolve=>{resolveRead=()=>resolve(response(current));});}
  return response(current);
 };
 const settle=()=>new Promise(resolve=>setImmediate(resolve));
 try{
  const store=await import('../src/store.js?offline-race-test');await store.initialize();
  holdRead=true;ticks[0]();await settle();assert.equal(typeof resolveRead,'function');
  events.get('offline')();await store.execute('scan',{batchId:'L03',qty:50,location:'A',action:'verified'});
  assert.equal(JSON.parse(storage.get('eventloop-state-v1')).batches.find(b=>b.id==='L03').condition,'clean');
  assert.equal(JSON.parse(storage.get('eventloop-queue-v1')).length,1);
  resolveRead();await settle();
  assert.equal(JSON.parse(storage.get('eventloop-state-v1')).batches.find(b=>b.id==='L03').condition,'clean','stale read must not erase optimistic count');
  events.get('online')();await settle();await settle();
  assert.equal(server.batches.find(b=>b.id==='L03').condition,'clean');assert.equal(JSON.parse(storage.get('eventloop-queue-v1')).length,0);
 }finally{
  globalThis.window=old.window;if(old.navigator)Object.defineProperty(globalThis,'navigator',old.navigator);else delete globalThis.navigator;
  globalThis.localStorage=old.localStorage;globalThis.fetch=old.fetch;globalThis.setInterval=old.setInterval;
 }
});
