import React,{useState,useEffect,useRef} from 'react';
import {ASSETS} from '../shared/domain.mjs';
import {Icon,Badge,Button,Panel,Heading} from './components';
import {photoCanvas,scanQR,detectYOLO,drawEvidence} from './vision';
export function QRMatches({labels,onChoose}){
 return <div className="qr-matches">{labels.map((label,i)=><div className={`qr-match ${label.known?'known':'unknown'}`} key={`${label.raw}-${i}`}><div><strong>{label.id||'Unrelated QR code'}</strong><small>{label.reason}</small></div>{label.known?<Button icon="ArrowRight" onClick={()=>onChoose(label.id)}>Use {label.id}</Button>:<Badge tone="warning">NOT SELECTED</Badge>}</div>)}</div>;
}
export function PhotoQR({state,onChoose}){
 const [labels,setLabels]=useState([]),[message,setMessage]=useState(''),[loading,setLoading]=useState(false);const canvas=useRef(),alive=useRef(true);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;};},[]);
 const upload=async e=>{const file=e.target.files?.[0];e.target.value='';if(!file)return;setLoading(true);setLabels([]);setMessage('Reading QR labels in your photo…');
  try{const source=await photoCanvas(file);if(!alive.current)return;const hits=scanQR(source,state.batches);drawEvidence(canvas.current,source,hits);setLabels(hits);setMessage(hits.length?`${hits.length} unique QR label(s) read. Choose the batch explicitly before recording a movement.`:'No readable QR found. Photograph the label closer, without glare, or enter the printed code.');}
  catch(error){if(alive.current)setMessage(error.message);}finally{if(alive.current)setLoading(false);}
 };
 return <div className="photo-qr"><label className={`btn secondary ${loading?'disabled':''}`}><Icon name="Image"/><span>{loading?'Reading photo…':'Read QR from stack photo'}</span><input aria-label="Upload QR stack photo" type="file" accept="image/*" className="sr-only" onChange={upload} disabled={loading}/></label><canvas ref={canvas} className={labels.length||message?'qr-photo-preview':'hidden'} aria-label="QR photo preview"/>{message&&<p className="fine-print" role="status">{message}</p>}<QRMatches labels={labels} onChoose={onChoose}/></div>;
}
export function CameraPage({state,act,busy}){
 const [batchId,setBatchId]=useState('C03'),[status,setStatus]=useState('idle'),[message,setMessage]=useState(''),[predictions,setPredictions]=useState([]),[labels,setLabels]=useState([]),[hasImage,setHasImage]=useState(false),[camera,setCamera]=useState(false),[manual,setManual]=useState(''),[elapsed,setElapsed]=useState(null);
 const canvas=useRef(),video=useRef(),stream=useRef(),original=useRef(),alive=useRef(true),generation=useRef(0);
 const b=state.batches.find(b=>b.id===batchId)||state.batches[0],loading=status==='loading';
 useEffect(()=>{setManual('');},[batchId,state.epoch]);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;generation.current++;stream.current?.getTracks().forEach(t=>t.stop());};},[]);
 const stop=()=>{stream.current?.getTracks().forEach(t=>t.stop());stream.current=null;setCamera(false);};
 const start=async()=>{try{setCamera(true);setMessage('');const media=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'},audio:false});if(!alive.current){media.getTracks().forEach(t=>t.stop());return;}stream.current=media;video.current.srcObject=media;await video.current.play();}catch{stop();setMessage('Camera unavailable or permission denied. Upload a photo or enter a manual count.');}};
 const choose=id=>{setBatchId(id);setManual('');setMessage(`QR identifies ${id}. Manifest quantity is ${state.batches.find(b=>b.id===id).qty}; this is not a visual count. Enter the actual crew-confirmed count.`);};
 const load=source=>{generation.current++;original.current=source;setHasImage(true);setStatus('idle');setPredictions([]);setElapsed(null);setManual('');const hits=scanQR(source,state.batches);setLabels(hits);drawEvidence(canvas.current,source,hits);
  // Never auto-select when a photograph contains multiple distinct labels.
  if(hits.length===1&&hits[0].known)choose(hits[0].id);
  else setMessage(hits.length?'Multiple or unknown QR labels found. Choose a known batch below; nothing has been recorded.':'Photo loaded; no readable EventLoop QR. Retake closer, select the batch manually, or run YOLO26.');
 };
 const capture=()=>{if(!video.current.videoWidth)return;const source=document.createElement('canvas'),scale=Math.min(1,2048/Math.max(video.current.videoWidth,video.current.videoHeight));source.width=Math.round(video.current.videoWidth*scale);source.height=Math.round(video.current.videoHeight*scale);source.getContext('2d').drawImage(video.current,0,0,source.width,source.height);stop();load(source);};
 const upload=async e=>{const file=e.target.files?.[0];e.target.value='';if(!file)return;setMessage('Loading photo and reading QR labels locally…');try{const source=await photoCanvas(file);if(alive.current)load(source);}catch(error){if(alive.current)setMessage(error.message);}};
 const detect=async()=>{const id=generation.current;setStatus('loading');setMessage('Starting real YOLO26n inference…');
  try{const result=await detectYOLO(original.current,m=>{if(alive.current&&id===generation.current)setMessage(m);});if(!alive.current||id!==generation.current)return;setPredictions(result.hits);setElapsed(result.milliseconds);drawEvidence(canvas.current,original.current,labels,result.hits);setStatus('ready');setMessage('YOLO26 finished. Boxes show visible objects, not the total hidden inside a stack. QR quantities come from the manifest.');}
  catch(error){if(alive.current&&id===generation.current){setStatus('failed');setMessage(error.message);}}
 };
 const chairHits=predictions.filter(p=>p.class==='chair').length,tableHits=predictions.filter(p=>p.class==='dining table').length,validCount=manual!==''&&Number.isInteger(Number(manual))&&Number(manual)>=0&&Number(manual)<=10000;
 const classCount=b.asset==='chairs'?chairHits:b.asset==='tables'?tableHits:null;
 return <><Heading code="VISION / QR + YOLO26" title="Identify the stack. Verify the stock." description="Read a batch QR from a photo; use real YOLO26 as secondary visual evidence." action={<Badge tone="neutral">YOLO26n / LOCAL INFERENCE</Badge>}/>
 <div className="camera-grid"><Panel id="01 / IMAGE INPUT" title="Stack photo or live camera"><div className="vision-stage"><video ref={video} playsInline muted className={camera?'':'hidden'}/><canvas ref={canvas} className={hasImage&&!camera?'':'hidden'} aria-label="YOLO26 and QR evidence image"/>{!hasImage&&!camera&&<div className="vision-empty"><Icon name="Camera" size={50}/><h3>Photograph the stack and its QR label</h3><p>Real model. Local photo processing. No invented counts.</p></div>}</div>
 <div className="camera-actions"><label className="btn secondary"><Icon name="Plus"/><span>Upload photo</span><input aria-label="Upload warehouse photo" type="file" accept="image/*" onChange={upload} className="sr-only" disabled={loading||camera}/></label><Button icon="Camera" disabled={loading} onClick={camera?capture:start}>{camera?'Capture frame':'Open camera'}</Button>{camera&&<Button onClick={stop}>Stop</Button>}<Button tone="primary" icon="ScanLine" disabled={!hasImage||loading||camera} onClick={detect}>{loading?'Running YOLO26…':'Run detection'}</Button></div>
 {message&&<div className={`vision-message ${status==='failed'?'warning-text':''}`} role="status"><Icon name="Info" size={16}/>{message}</div>}<QRMatches labels={labels} onChoose={choose}/></Panel>
 <Panel id="02 / MANIFEST CROSS-CHECK" title="Human confirmation stays in control"><div className="vision-result"><label className="field">Compare with batch<select value={b.id} onChange={e=>setBatchId(e.target.value)}>{state.batches.map(b=><option value={b.id} key={b.id}>{b.id} · {ASSETS[b.asset].name}</option>)}</select></label>
 <div className="vision-counts"><div><small>MANIFEST QUANTITY</small><strong>{b.qty}</strong><span>{ASSETS[b.asset].unit} · registered, not detected</span></div><div><small>YOLO26 OBSERVATIONS</small><strong>{status==='ready'&&classCount!==null?classCount:'—'}</strong><span>{status==='ready'?(classCount===null?'unsupported asset class':'visible instances only'):'not run'}</span></div></div>
 <div className="inline-warning"><Icon name="AlertTriangle"/><span>QR identifies a registered batch; it does not prove the current count. YOLO26 has no QR or chair-stack class. Hidden chairs and folded stock may be missed. Never auto-confirm or mark stock lost.</span></div>
 <label className="field">Manual crew count<input aria-label="Manual crew count" required type="number" min="0" max="10000" step="1" value={manual} placeholder="Enter actual observed count" onChange={e=>setManual(e.target.value)}/></label>
 <Button tone="primary" icon="Check" className="full" disabled={busy||!validCount} onClick={()=>act('scan',{batchId:b.id,qty:Number(manual),location:b.location,action:'verified'},'Crew-confirmed count recorded in the movement log.')}>Record manual count</Button>
 <p className="fine-print">Photos stay on your device and are not uploaded. YOLO26n ONNX and its runtime are bundled with the website. First use must finish downloading them; after successful caching they can run offline. The single-file fallback supports QR reading, not YOLO inference.</p></div></Panel></div>
 {status==='ready'&&<Panel id="03 / REAL MODEL OUTPUT" title="YOLO26 detection diagnostics"><div className="diagnostics"><Badge>CHAIRS {chairHits}</Badge><Badge>TABLES {tableHits}</Badge><Badge>{elapsed} MS / CPU</Badge><Badge>YOLO26n · COCO · ONNX</Badge><p>{predictions.length?predictions.map(p=>`${p.class} (${Math.round(p.score*100)}%)`).join(' · '):'No objects met the 25% confidence threshold. This does not prove stock is absent.'}</p></div></Panel>}
 </>;
}
