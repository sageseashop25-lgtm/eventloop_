import { useSyncExternalStore } from 'react';
import { seedState, applyCommand } from '../shared/domain.mjs';
import {acceptPushedState} from '../shared/live.mjs';
const KEY='eventloop-state-v1', QUEUE='eventloop-queue-v1';
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};
let initial=read(KEY,null);if(initial?.schema!==1)initial=seedState();
let snapshot={state:initial,mode:'starting',pending:read(QUEUE,[]).length,error:null,busy:false,link:{transport:'local',sessions:0,stateMessages:0,lastUpdate:null,probe:null,handoff:null,received:null}};
const sessionId=crypto.randomUUID();let eventStream=null;
let queue=read(QUEUE,[]), remote=false, online=navigator.onLine, syncing=false;
const listeners=new Set();
const update=(patch)=>{snapshot={...snapshot,...patch};listeners.forEach(f=>f());};
function persist(){try{localStorage.setItem(KEY,JSON.stringify(snapshot.state));localStorage.setItem(QUEUE,JSON.stringify(queue));}catch{update({error:'Browser storage is unavailable. Keep this tab open; export a backup before closing.'});}}
const updateLink=patch=>update({link:{...snapshot.link,...patch}});
function connectStream(){
 if(eventStream||!remote||!online||typeof EventSource==='undefined')return;
 const source=new EventSource(`/api/events?session=${sessionId}`);eventStream=source;
 const listen=(name,fn)=>source.addEventListener(name,event=>{if(eventStream!==source||!online)return;try{fn(JSON.parse(event.data));}catch{}});
 source.onopen=()=>{if(eventStream===source)updateLink({transport:'live stream'});};
 source.onerror=()=>{if(eventStream===source)updateLink({transport:'polling fallback',sessions:0});};
 listen('presence',data=>updateLink({sessions:data.sessions}));
 listen('state',data=>{
  updateLink({transport:'live stream',stateMessages:snapshot.link.stateMessages+1,lastUpdate:new Date().toISOString()});
  if(acceptPushedState(snapshot.state,data.state,{pending:queue.length,busy:snapshot.busy,online})){update({state:data.state,mode:'connected'});persist();}
 });
 listen('handoff',data=>{
  updateLink({received:{...data,receivedAt:new Date().toISOString()}});
  if(data.sender===sessionId&&snapshot.link.handoff?.pending)updateLink({handoff:{...snapshot.link.handoff,id:data.id,expectedPeers:data.expectedPeers}});
  if(data.sender!==sessionId)request('/api/link-ack',{id:data.id,session:sessionId}).catch(()=>{});
 });
 listen('handoff-result',data=>{if(data.sender===sessionId&&snapshot.link.handoff?.id===data.id)updateLink({handoff:{...snapshot.link.handoff,...data}});});
}
function disconnectStream(){eventStream?.close();eventStream=null;updateLink({transport:remote?'offline':'local',sessions:0});}
export async function probeLink(){
 if(!remote||!online)throw new Error('A reachable shared backend is required. Local Pages mode cannot measure a shared-device link.');
 const started=performance.now(),data=await request('/api/link-probe');
 if(!data.serverTime)throw new Error('The backend does not support the live connectivity check.');
 const probe={milliseconds:Math.round(performance.now()-started),at:new Date().toISOString(),serverTime:data.serverTime,revision:data.revision,sessions:data.sessions};updateLink({probe});return probe;
}
export async function sendHandoff(){
 if(!remote||!online||snapshot.link.transport!=='live stream')throw new Error('Connect to the shared live stream first.');
 updateLink({handoff:{pending:true,acknowledged:0}});
 try{const data=await request('/api/link-test',{session:sessionId});updateLink({handoff:{...data,...(snapshot.link.handoff?.id===data.id?snapshot.link.handoff:{}),pending:false}});return data;}
 catch(e){updateLink({handoff:null});throw e;}
}
async function request(path,body){const r=await fetch(path,{method:body?'POST':'GET',headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(2500),cache:'no-store'});const json=await r.json();if(!r.ok){const e=new Error(json.detail||'Request failed.');e.status=r.status;throw e;}return json;}
let initializationPromise;
export function initialize(){return initializationPromise||(initializationPromise=initializeStore());}
async function initializeStore(){
 if(window.EVENTLOOP_STANDALONE){update({mode:'local'});return;}
 try{const state=await request('/api/state');if(state.schema!==1)throw new Error('No EventLoop server');remote=true;try{localStorage.setItem('eventloop-server-seen','true');}catch{}update({state,mode:online?'connected':'offline'});if(queue.length)await sync();persist();}catch{remote=read('eventloop-server-seen',false)===true;update({mode:remote?'offline':'local'});}
 if(remote){updateLink({transport:online?'polling fallback':'offline'});connectStream();}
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
  // Never commit against a provisional local epoch while the backend lookup is in flight.
  await initialize();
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
window.addEventListener('online',()=>{online=true;if(remote){connectStream();sync();}});
window.addEventListener('offline',()=>{online=false;disconnectStream();if(remote)update({mode:'offline'});});
window.addEventListener('pagehide',disconnectStream);
window.addEventListener('pageshow',()=>{if(remote&&online)connectStream();});
window.addEventListener('storage',e=>{if(e.key===KEY&&!remote){const state=read(KEY,null);if(state?.schema===1)update({state});}});
