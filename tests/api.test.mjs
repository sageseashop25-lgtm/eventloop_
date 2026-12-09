import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
test('API validation, persistence, idempotency, security headers, and static entry',async()=>{
 const temp=mkdtempSync(join(tmpdir(),'eventloop-test-'));
 let child;let port=3128;const url=`http://localhost:${port}`;
 async function start(){child=spawn(process.execPath,['server/index.mjs'],{env:{...process.env,PORT:String(port),DATA_FILE:join(temp,'state.json')},stdio:['ignore','pipe','pipe']});await new Promise((resolve,reject)=>{child.stdout.on('data',d=>{if(String(d).includes('"event":"ready"'))resolve();});child.on('error',reject);child.on('exit',code=>reject(new Error(`server exited ${code}`)));});}
 async function stop(){child.kill('SIGTERM');await once(child,'exit');}
 try{
  await start();let r=await fetch(url+'/health');assert.equal(r.status,200);assert.equal((await r.json()).status,'ok');assert.ok(r.headers.get('x-content-type-options'));assert.ok(r.headers.get('x-request-id'));
  const state=await (await fetch(url+'/api/state')).json();const c={id:crypto.randomUUID(),epoch:state.epoch,type:'dispatch',payload:{batchId:'C03',bookingId:'B',qty:20}};
  const post=body=>fetch(url+'/api/commands',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  r=await post(c);assert.equal(r.status,200);assert.equal((await r.json()).tasks.length,1);
  r=await post(c);assert.equal((await r.json()).revision,1);
  r=await post({...c,id:crypto.randomUUID(),payload:{batchId:'T02',bookingId:'B',qty:20}});assert.equal(r.status,409);assert.match((await r.json()).detail,/10 remaining/);
  r=await post({type:'scan'});assert.equal(r.status,422);
  r=await fetch(url+'/api/commands',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://unrelated.example'},body:JSON.stringify(c)});assert.equal(r.status,403);
  r=await fetch(url+'/');assert.equal(r.status,200);assert.match(await r.text(),/assets\/index-/);
  r=await fetch(url+'/api/not-here');assert.equal(r.status,404);
  await stop();await start();const persisted=await (await fetch(url+'/api/state')).json();assert.equal(persisted.tasks.length,1);assert.equal(persisted.revision,1);
 }finally{if(child&&child.exitCode===null)await stop();rmSync(temp,{recursive:true,force:true});}
});
