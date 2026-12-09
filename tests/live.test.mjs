import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import {formatLiveMYT,acceptPushedState,inferenceSummary} from '../shared/live.mjs';
import {seedState,applyCommand} from '../shared/domain.mjs';
import {operationPlans} from '../shared/assistance.mjs';
test('Live MYT clock formats the actual date and rolls across Malaysia midnight',()=>{
 assert.match(formatLiveMYT(new Date('2026-12-09T07:30:12Z')),/Wed,? 09 Dec 2026 · 15:30:12 MYT/);
 assert.match(formatLiveMYT(new Date('2026-12-09T16:00:01Z')),/Thu,? 10 Dec 2026 · 00:00:01 MYT/);
 assert.throws(()=>formatLiveMYT('invalid'));
});
test('Pushed state cannot erase queued, busy, offline, or newer inventory',()=>{
 const s=seedState();s.revision=10;const next={...s,revision:11};
 assert(acceptPushedState(s,next));assert(!acceptPushedState(s,next,{pending:1}));assert(!acceptPushedState(s,next,{busy:true}));assert(!acceptPushedState(s,next,{online:false}));assert(!acceptPushedState(s,{...next,revision:9}));assert(!acceptPushedState(s,{schema:2,revision:20}));
});
test('AI proof requires a real saved inference record; visual counts never become physical stock',()=>{
 let s=seedState();assert.equal(inferenceSummary(s),null);
 s=applyCommand(s,{id:crypto.randomUUID(),epoch:s.epoch,type:'cameraEvidence',payload:{kind:'yolo',batchId:'C03',labels:[],inferenceMs:123,observations:[{class:'chair',score:.9},{class:'chair',score:.7},{class:'person',score:.8}]}});
 const result=inferenceSummary(s);assert.equal(result.visible,2);assert.equal(result.evidence.inferenceMs,123);assert.equal(result.evidence.actualCount,null);assert.equal(result.batch.qty,20);assert.match(result.decision,/Physical count/);const plan=operationPlans(s).find(p=>p.id.startsWith('vision-'));assert(plan);assert.match(plan.reason,/2 chair/);assert.match(plan.stop,/no automatic stock adjustment/);
});
test('Inference timing rejects invalid or non-YOLO metadata',()=>{
 const s=seedState(),p={batchId:'C03',labels:[],observations:[],inferenceMs:-1};
 for(const kind of ['yolo','photo'])assert.throws(()=>applyCommand(s,{id:crypto.randomUUID(),epoch:s.epoch,type:'cameraEvidence',payload:{...p,kind}}),/timing/);
});
test('Shared stream publishes actual state and measures a real peer ACK without changing inventory',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'eventloop-live-')),port=3228,base=`http://localhost:${port}`;
 const child=spawn(process.execPath,['server/index.mjs'],{env:{...process.env,PORT:String(port),DATA_FILE:join(dir,'state.json')},stdio:['ignore','pipe','pipe']});
 const controllers=[];
 const post=(path,data)=>fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
 const open=async session=>{
  const c=new AbortController();controllers.push(c);const r=await fetch(base+`/api/events?session=${session}`,{signal:c.signal});assert.equal(r.status,200);assert.match(r.headers.get('content-type'),/text\/event-stream/);const reader=r.body.getReader(),decoder=new TextDecoder();let buffer='';
  return async(name,predicate=()=>true)=>{const deadline=performance.now()+8000;while(performance.now()<deadline){let i=buffer.indexOf('\n\n');if(i<0){const part=await reader.read();if(part.done)throw new Error('Stream closed');buffer+=decoder.decode(part.value,{stream:true});continue;}const frame=buffer.slice(0,i);buffer=buffer.slice(i+2);const event=/event: (.+)/.exec(frame)?.[1],data=/data: (.+)/.exec(frame)?.[1];if(event===name&&data){const value=JSON.parse(data);if(predicate(value))return value;}}throw new Error('Stream event timed out');};
 };
 try{
  await new Promise((resolve,reject)=>{child.stdout.on('data',d=>{if(String(d).includes('"event":"ready"'))resolve();});child.on('error',reject);child.on('exit',code=>reject(new Error(`Exit ${code}`)));});
  let r=await fetch(base+'/api/events?session=x');assert.equal(r.status,422);
  const a=crypto.randomUUID(),b=crypto.randomUUID(),readA=await open(a);const initial=(await readA('state')).state;
  r=await post('/api/link-test',{session:a});assert.equal(r.status,409,'one session cannot prove peer delivery');
  const readB=await open(b);await readB('state');assert.equal((await readA('presence',p=>p.sessions===2)).sessions,2);
  r=await post('/api/commands',{id:crypto.randomUUID(),epoch:initial.epoch,type:'dispatch',payload:{batchId:'C03',bookingId:'B',qty:20}});assert.equal(r.status,200);const changed=await r.json();const pushed=await readB('state',p=>p.state.revision===changed.revision);assert.equal(pushed.state.tasks[0].status,'dispatched');
  r=await post('/api/link-test',{session:a});assert.equal(r.status,200);const handoff=await r.json();assert.equal(handoff.inventoryChanged,false);const packet=await readB('handoff');assert.equal(packet.id,handoff.id);
  r=await post('/api/link-ack',{id:packet.id,session:a});assert.equal(r.status,409,'sender cannot ACK as peer');
  r=await post('/api/link-ack',{id:packet.id,session:b});assert.equal(r.status,200);const result=await readA('handoff-result');assert(result.completed);assert.equal(result.acknowledged,1);assert(result.serverRoundTripMs>=0);
  const final=await(await fetch(base+'/api/state')).json();assert.equal(final.revision,changed.revision);assert.deepEqual(final.scans,changed.scans);
  const probe=await(await fetch(base+'/api/link-probe')).json();assert.equal(probe.sessions,2);assert.equal(probe.radioVerified,false);assert(Number.isFinite(Date.parse(probe.serverTime)));
  r=await fetch(base+'/api/link-test',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://unrelated.example'},body:JSON.stringify({session:a})});assert.equal(r.status,403);
 }finally{controllers.forEach(c=>c.abort());child.kill('SIGTERM');await once(child,'exit');rmSync(dir,{recursive:true,force:true});}
});
