import {identifyQR} from './vision.mjs';
export function evidenceDraft(state,p){
 const fail=message=>{throw new Error(message);};
 if(!['photo','live-qr','yolo','camera-error','photo-error','manual'].includes(p.kind))fail('Invalid evidence type.');
 if(p.batchId!=null&&!state.batches.some(b=>b.id===p.batchId))fail('Evidence batch is not registered.');
 if(!Array.isArray(p.labels)||p.labels.length>24||!Array.isArray(p.observations)||p.observations.length>300)fail('Invalid detection evidence.');
 const labels=p.labels.map(l=>{if(typeof l.raw!=='string'||l.raw.length>500)fail('Invalid QR evidence.');const identified=identifyQR(l.raw,state.batches);return {raw:l.raw,id:identified.id,known:identified.known};});
 const observations=p.observations.map(h=>{if(typeof h.class!=='string'||h.class.length>40||!Number.isFinite(h.score)||h.score<0||h.score>1)fail('Invalid object observation.');return {class:h.class,score:h.score};});
 if(p.inferenceMs!=null&&(p.kind!=='yolo'||!Number.isFinite(p.inferenceMs)||p.inferenceMs<0||p.inferenceMs>600000))fail('Invalid inference timing.');
 const b=state.batches.find(b=>b.id===p.batchId);
 return {kind:p.kind,batchId:b?.id||null,manifest:b?.qty??null,labels,observations,summary:String(p.summary||'').slice(0,1000),status:'pending',notes:'',actualCount:null,...(p.kind==='yolo'&&p.inferenceMs!=null?{inferenceMs:p.inferenceMs,model:'YOLO26n / COCO / ONNX CPU-WASM'}:{})};
}
export function movementEvidence(state,id){return (state.evidence||[]).find(e=>e.id===id);}
export function movementGuard(state,batchId,qty,evidenceId,action){
 if(!evidenceId)return null;
 const e=movementEvidence(state,evidenceId),b=state.batches.find(b=>b.id===batchId);
 if(!e)throw new Error('Camera evidence is unavailable or belongs to an older demo. Rescan before recording.');
 if(e.movementId)throw new Error('This camera evidence already has a movement record. Rescan for a new movement.');
 if(e.status==='pending')throw new Error('Choose Confirm or Fail and save camera notes first.');
 if(e.batchId!==batchId)throw new Error('Camera evidence belongs to a different batch.');
 if(e.manifest!==b.qty)throw new Error('Manifest quantity changed after camera review. Rescan and recount.');
 if(e.actualCount===null||e.actualCount!==qty)throw new Error('Movement count must match the physical count in the camera review.');
 if(e.status==='fail'&&qty===b.qty&&!['repair','cleaning'].includes(action))throw new Error('Failed evidence cannot confirm a matching clean movement. Recheck and Confirm, or send the stock to repair/cleaning.');
 return e;
}
