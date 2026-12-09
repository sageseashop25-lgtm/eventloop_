import test from 'node:test';
import assert from 'node:assert/strict';
import {seedState,applyCommand} from '../shared/domain.mjs';
test('An action waits for initial backend lookup and cannot commit to a provisional local epoch',async()=>{
 const storage=new Map(),events=new Map(),old={window:globalThis.window,navigator:Object.getOwnPropertyDescriptor(globalThis,'navigator'),localStorage:globalThis.localStorage,fetch:globalThis.fetch,setInterval:globalThis.setInterval};let server=seedState(),resolveFirst,posts=0;
 globalThis.window={addEventListener:(name,cb)=>events.set(name,cb)};Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:true}});globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};globalThis.setInterval=()=>1;
 const response=state=>({ok:true,status:200,json:async()=>structuredClone(state)});
 let initial=true;globalThis.fetch=async(path,options)=>{if(path==='/api/commands'){posts++;server=applyCommand(server,JSON.parse(options.body));return response(server);}if(initial){initial=false;return new Promise(resolve=>{resolveFirst=()=>resolve(response(server));});}return response(server);};
 try{const store=await import('../src/store.js?initialization-race');const init=store.initialize(),action=store.execute('scan',{batchId:'L03',qty:50,location:'A',action:'verified'});await new Promise(r=>setImmediate(r));assert.equal(posts,0);assert.equal(storage.has('eventloop-state-v1'),false);resolveFirst();await init;await action;assert.equal(posts,1);assert.equal(server.batches.find(b=>b.id==='L03').condition,'clean');assert.equal(JSON.parse(storage.get('eventloop-state-v1')).epoch,server.epoch);}
 finally{globalThis.window=old.window;if(old.navigator)Object.defineProperty(globalThis,'navigator',old.navigator);else delete globalThis.navigator;globalThis.localStorage=old.localStorage;globalThis.fetch=old.fetch;globalThis.setInterval=old.setInterval;}
});
