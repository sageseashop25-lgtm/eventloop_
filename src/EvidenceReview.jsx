import React,{useState,useEffect} from 'react';
import {useNavigate} from 'react-router-dom';
import {ASSETS} from '../shared/domain.mjs';
import {evidenceAssessment} from '../shared/assistance.mjs';
import {Button,Badge,Icon} from './components';
export function EvidenceReview({state,act,busy,id,selectedBatch}){
 const navigate=useNavigate(),e=(state.evidence||[]).find(x=>x.id===id);
 const [decision,setDecision]=useState(''),[notes,setNotes]=useState(''),[count,setCount]=useState(''),[batch,setBatch]=useState(selectedBatch||''),[saved,setSaved]=useState(false);
 useEffect(()=>{setDecision(e?.status==='pending'?'':e?.status||'');setNotes(e?.notes||'');setCount(e?.actualCount==null?'':String(e.actualCount));setBatch(e?.batchId||selectedBatch||'');setSaved(e?.status&&e.status!=='pending');},[id]);
 useEffect(()=>{if(e?.status==='pending'&&selectedBatch){setBatch(selectedBatch);setCount('');setDecision('');setSaved(false);}},[selectedBatch]);
 if(!e)return null;
 const b=state.batches.find(x=>x.id===batch),assessment=evidenceAssessment(b,e.labels,e.observations,e.kind),valid=count!==''&&Number.isInteger(Number(count))&&Number(count)>=0&&Number(count)<=10000;
 const confirmAllowed=b&&valid&&Number(count)===b.qty&&!['camera-error','photo-error'].includes(e.kind)&&(!e.labels.length||e.labels.some(l=>l.known&&l.id===b.id));
 const submit=async()=>{if(await act('reviewEvidence',{evidenceId:e.id,batchId:batch,status:decision,notes,actualCount:valid?Number(count):null},'Camera notes saved. Inventory has not changed.'))setSaved(true);};
 const edit=()=>setSaved(false);
 return <div className="evidence-review" data-testid="evidence-review"><div className="evidence-review-top"><strong>{e.kind.toUpperCase()} / {e.id.slice(0,8)}</strong><time>{e.time}</time><Badge tone={e.status==='confirm'?'success':e.status==='fail'?'error':'warning'}>{e.movementId?'MOVEMENT LINKED':e.status==='pending'?'NOT REVIEWED':e.status.toUpperCase()}</Badge></div><div className={`evidence-assessment ${assessment.tone}`} role="status"><Icon name={assessment.tone==='error'?'AlertTriangle':'ShieldCheck'}/><div><strong>{assessment.title}</strong><p>{assessment.detail}</p></div></div>
 {e.summary&&<p className="evidence-summary">{e.summary}</p>}
 <ol className="evidence-instructions"><li>Check the printed batch code against the actual stack.</li><li>Count all units physically and inspect condition. Camera boxes are only supporting evidence.</li><li>Choose Confirm for a full matching check, or Fail for a discrepancy. Save notes, then record the real movement.</li></ol>
 <div className="form-grid"><label className="field">Evidence batch<select value={batch} disabled={!!e.movementId} onChange={v=>{setBatch(v.target.value);setCount('');setDecision('');edit();}}><option value="">Choose the physical batch</option>{state.batches.map(b=><option key={b.id} value={b.id}>{b.id} · {ASSETS[b.asset].name}</option>)}</select></label><label className="field">Physical count for this camera check<input aria-label="Physical count for this camera check" type="number" min="0" max="10000" step="1" value={count} placeholder="Count the whole stack" disabled={!!e.movementId} onChange={v=>{setCount(v.target.value);edit();}}/></label></div>
 <div className="review-choices" role="group" aria-label="Camera result decision"><Button disabled={!confirmAllowed||!!e.movementId} tone={decision==='confirm'?'primary':'secondary'} icon="CheckCircle2" onClick={()=>{setDecision('confirm');edit();}}>Confirm check</Button><Button disabled={!!e.movementId} tone={decision==='fail'?'primary':'secondary'} icon="AlertTriangle" onClick={()=>{setDecision('fail');edit();}}>Fail check</Button></div>
 {count!==''&&b&&Number(count)!==b.qty&&<p className="field-error">Count {count} / manifest {b.qty}. Choose Fail; the discrepancy is not an automatic stock loss.</p>}
 <label className="field">Confirmation / failure notes<textarea aria-label="Confirmation / failure notes" value={notes} disabled={!!e.movementId} maxLength={1000} placeholder={decision==='fail'?'What failed? State the discrepancy, location, and who will recheck.':'What did you check? State the batch, full count, condition, and location.'} onChange={v=>{setNotes(v.target.value);edit();}}/><small>Required: at least 3 characters. These notes remain attached to the movement record.</small></label>
 {!e.movementId&&<div className="evidence-actions"><Button disabled={busy||!b||!decision||notes.trim().length<3||(decision==='confirm'&&!confirmAllowed)} icon="Check" onClick={submit}>Save camera notes</Button><Button tone="primary" disabled={busy||!saved||e.status==='pending'||e.actualCount===null} icon="ArrowRight" onClick={()=>navigate(`/scan?batch=${e.batchId}&evidence=${e.id}`)}>Use in 02 / RECORD MOVEMENT</Button></div>}
 {saved&&!e.movementId&&<p className="fine-print">Notes saved. {e.actualCount===null?'Enter a physical count and save again to transfer this review to a movement.':'Open 02 / RECORD MOVEMENT to select the movement and actual location.'} No stock has moved yet.</p>}
 </div>;
}
export function EvidenceJournal({state,act,busy,selectedBatch,latestId}){
 const [expanded,setExpanded]=useState(latestId||null);
 useEffect(()=>setExpanded(latestId||null),[latestId]);
 const rows=(state.evidence||[]).slice(0,12);
 return <div className="evidence-journal"><p className="fine-print">Each photo, QR capture, and YOLO run has its own record. Confirming evidence does not record a movement.</p>{!rows.length?<p className="empty-evidence">Capture a label or upload a photo. Your Confirm / Fail notes will appear here.</p>:rows.map(e=><div key={e.id}><button className="evidence-journal-row" onClick={()=>setExpanded(expanded===e.id?null:e.id)} aria-expanded={expanded===e.id}><strong>{e.batchId||'Unidentified'}</strong><span>{e.kind} · {e.time}</span><Badge tone={e.status==='confirm'?'success':e.status==='fail'?'error':'warning'}>{e.movementId?'LINKED':e.status.toUpperCase()}</Badge><Icon name="ChevronDown"/></button>{expanded===e.id&&<EvidenceReview key={e.id} {...{state,act,busy,id:e.id,selectedBatch:e.id===latestId?selectedBatch:undefined}}/>}</div>)}</div>;
}
