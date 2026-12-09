import { useSyncExternalStore } from 'react';
import { seedState, applyCommand } from '../shared/domain.mjs';
const KEY='eventloop-state-v1', QUEUE='eventloop-queue-v1';
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};
let initial=read(KEY,null);if(initial?.schema!==1)initial=seedState();
let snapshot={state:initial,mode:'starting',pending:read(QUEUE,[]).length,error:null,busy:false};
let queue=read(QUEUE,[]), remote=false, online=navigator.onLine, syncing=false;
const listeners=new Set();
const update=(patch)=>{snapshot={...snapshot,...patch};listeners.forEach(f=>f());};
function persist(){try{localStorage.setItem(KEY,JSON.stringify(snapshot.state));localStorage.setItem(QUEUE,JSON.stringify(queue));}catch{update({error:'Browser storage is unavailable. Keep this tab open; export a backup before closing.'});}}
async function request(path,body){const r=await fetch(path,{method:body?'POST':'GET',headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(2500),cache:'no-store'});const json=await r.json();if(!r.ok){const e=new Error(json.detail||'Request failed.');e.status=r.status;throw e;}return json;}
export async function initialize(){
 if(window.EVENTLOOP_STANDALONE){update({mode:'local'});return;}
 try{const state=await request('/api/state');if(state.schema!==1)throw new Error('No EventLoop server');remote=true;try{localStorage.setItem('eventloop-server-seen','true');}catch{}update({state,mode:'connected'});if(queue.length)await sync();persist();}catch{remote=read('eventloop-server-seen',false)===true;update({mode:remote?'offline':'local'});}
 setInterval(()=>{if(remote&&online)sync();},2000);
}
async function sync(){if(syncing||!remote||!online)return;syncing=true;
 try{
  while(queue.length){const c=queue[0];try{const state=await request('/api/commands',c);queue.shift();update({state,pending:queue.length,mode:queue.length||!online?'offline':'connected'});persist();}catch(e){if(e.status&&e.status<500){queue.shift();update({error:`Queued action needs review: ${e.message}`,pending:queue.length});persist();}else throw e;}}
  const before=snapshot.state,state=await request('/api/state');
  // A read started before an offline write must never erase the queued,
  // optimistic state or briefly advertise a connection before its flush.
  if(queue.length||!online){update({mode:'offline'});persist();return;}
  const sameEpoch=state.epoch===snapshot.state.epoch;
  if((sameEpoch&&state.revision>=snapshot.state.revision)||(!sameEpoch&&before.epoch===snapshot.state.epoch))update({state});
  update({mode:'connected'});persist();
 }catch{update({mode:'offline'});}finally{syncing=false;}
}
let commandChain=Promise.resolve();
export function execute(type,payload={}){
 const run=async()=>{
  update({busy:true,error:null});
  const c={id:crypto.randomUUID(),type,payload,epoch:snapshot.state.epoch};
  try{
   const candidate=applyCommand(snapshot.state,c);
   if(remote&&online&&!queue.length){
    try{const state=await request('/api/commands',c);update({state,mode:'connected'});persist();return state;}
    catch(e){if(e.status)throw e;}
   }
   if(remote){queue.push(c);update({pending:queue.length,mode:'offline'});}
   update({state:candidate});persist();return candidate;
  }catch(e){update({error:e.message});throw e;}finally{update({busy:false});}
 };
 const result=commandChain.then(run,run);commandChain=result.catch(()=>{});return result;
}
export const dismissError=()=>update({error:null});
export function useStore(){return useSyncExternalStore(f=>{listeners.add(f);return()=>listeners.delete(f);},()=>snapshot);}
export function downloadBackup(){const blob=new Blob([JSON.stringify(snapshot.state,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='eventloop-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
window.addEventListener('online',()=>{online=true;if(remote)sync();});
window.addEventListener('offline',()=>{online=false;if(remote)update({mode:'offline'});});
window.addEventListener('storage',e=>{if(e.key===KEY&&!remote){const state=read(KEY,null);if(state?.schema===1)update({state});}});
