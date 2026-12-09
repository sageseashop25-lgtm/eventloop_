export const MYT_ZONE='Asia/Kuala_Lumpur';
export function formatLiveMYT(value=new Date()){
 const date=value instanceof Date?value:new Date(value);
 if(!Number.isFinite(date.getTime()))throw new Error('Invalid clock date.');
 const calendar=new Intl.DateTimeFormat('en-GB',{timeZone:MYT_ZONE,weekday:'short',day:'2-digit',month:'short',year:'numeric'}).format(date);
 const clock=new Intl.DateTimeFormat('en-GB',{timeZone:MYT_ZONE,hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(date);
 return `${calendar} · ${clock} MYT`;
}
export function inferenceSummary(state){
 const evidence=(state.evidence||[]).find(e=>e.kind==='yolo');
 if(!evidence)return null;
 const b=state.batches.find(b=>b.id===evidence.batchId),observations=evidence.observations||[];
 const categories=Object.entries(observations.reduce((a,o)=>{a[o.class]=(a[o.class]||0)+1;return a;},{})).map(([name,count])=>({name,count}));
 const expected=b?.asset==='chairs'?'chair':b?.asset==='tables'?'dining table':null;
 return {evidence,batch:b,categories,visible:expected?observations.filter(o=>o.class===expected).length:null,expected,topScore:observations.length?Math.max(...observations.map(o=>o.score)):null,decision:evidence.status==='pending'?'Physical count and review needed':evidence.status==='fail'?'Crew reported a failed check — investigate':'Crew confirmed a matching count — select the real movement',note:'Model observations support review; they do not infer hidden units, loss, condition, or delivery.'};
}
export function acceptPushedState(current,incoming,{pending=0,busy=false,online=true}={}){
 return !!incoming&&incoming.schema===1&&Number.isInteger(incoming.revision)&&incoming.revision>=current.revision&&!pending&&!busy&&online;
}
