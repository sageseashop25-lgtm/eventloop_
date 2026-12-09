import jsQR from 'jsqr';
import {uniqueQR,YOLO_SIZE} from '../shared/vision.mjs';
import {parseConvertedYOLO} from '../shared/yolo-converted.mjs';
let sessionPromise,runBusy=false;
export function scanQR(canvas,batches){
 const ctx=canvas.getContext('2d',{willReadFrequently:true}),w=canvas.width,h=canvas.height,hits=[];
 // Whole-image decoding can confuse finder patterns from neighboring symbols.
 // Overlapping horizontal/vertical crops isolate them without a YOLO QR class.
 const regions=[[0,0,w,h]];
 if(w>450||h>450){
  const cw=Math.ceil(w*.62),ch=Math.ceil(h*.62);
  regions.push([0,0,cw,h],[w-cw,0,cw,h],[0,0,w,ch],[0,h-ch,w,ch]);
  for(const x of [0,w-cw])for(const y of [0,h-ch])regions.push([x,y,cw,ch]);
 }
 for(const [offsetX,offsetY,width,height] of regions){
  const image=ctx.getImageData(offsetX,offsetY,width,height),data=new Uint8ClampedArray(image.data);
  for(let n=0;n<6;n++){
   const qr=jsQR(data,width,height,{inversionAttempts:'attemptBoth'});if(!qr)break;
   const corners=[qr.location.topLeftCorner,qr.location.topRightCorner,qr.location.bottomRightCorner,qr.location.bottomLeftCorner];
   hits.push({data:qr.data,corners:corners.map(p=>({x:p.x+offsetX,y:p.y+offsetY}))});
   const x0=Math.max(0,Math.floor(Math.min(...corners.map(p=>p.x))-8)),x1=Math.min(width,Math.ceil(Math.max(...corners.map(p=>p.x))+8));
   const y0=Math.max(0,Math.floor(Math.min(...corners.map(p=>p.y))-8)),y1=Math.min(height,Math.ceil(Math.max(...corners.map(p=>p.y))+8));
   for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=(y*width+x)*4;data[i]=data[i+1]=data[i+2]=255;data[i+3]=255;}
  }
 }
 return uniqueQR(hits,batches);
}
export async function photoCanvas(file,maxDimension=2048){
 if(!file||!file.type.startsWith('image/')||file.size>12*1024*1024)throw new Error('Choose a JPEG, PNG or WebP image smaller than 12 MB.');
 const url=URL.createObjectURL(file);
 try{
  const img=await new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(new Error('Image could not be decoded. Convert HEIC to JPEG or PNG and try again.'));image.src=url;});
  if(img.naturalWidth*img.naturalHeight>40000000)throw new Error('Image exceeds 40 megapixels. Resize it before uploading.');
  const scale=Math.min(1,maxDimension/Math.max(img.naturalWidth,img.naturalHeight)),canvas=document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);return canvas;
 }finally{URL.revokeObjectURL(url);}
}
function visionURL(name){return new URL(`/vision/${name}`,window.location.href).href;}
async function loadYOLO(notify){
 if(location.protocol==='file:')throw new Error('YOLO26 needs the deployed website or a local HTTP server. QR photo reading still works in this offline file.');
 if(!sessionPromise){sessionPromise=(async()=>{
  notify('Loading bundled YOLO26n and the local WebAssembly runtime…');
  const ort=await import(/* @vite-ignore */ visionURL('ort.wasm.bundle.min.mjs'));
  ort.env.wasm.numThreads=1;ort.env.wasm.proxy=false;
  ort.env.wasm.wasmPaths={mjs:visionURL('ort-wasm-simd-threaded.mjs'),wasm:visionURL('ort-wasm-simd-threaded.wasm')};
  const response=await fetch(visionURL('yolo26n.onnx'),{signal:AbortSignal.timeout(45000)});
  if(!response.ok)throw new Error('YOLO26 model is missing. Deploy the complete dist folder, including vision/.');
  const buffer=await response.arrayBuffer();if(buffer.byteLength<1000000||buffer.byteLength>24000000)throw new Error('YOLO26 model download is invalid. Check the deployed vision folder.');
  const session=await ort.InferenceSession.create(buffer,{executionProviders:['wasm'],graphOptimizationLevel:'all'});
  return {session,ort};
 })().catch(error=>{sessionPromise=undefined;throw error;});}
 return sessionPromise;
}
export async function detectYOLO(source,notify=()=>{}){
 if(runBusy)throw new Error('YOLO26 is already processing a photo. Please wait.');runBusy=true;
 let input,output;
 try{
  const {session,ort}=await loadYOLO(notify),image=document.createElement('canvas');image.width=image.height=YOLO_SIZE;
  const ctx=image.getContext('2d',{willReadFrequently:true});ctx.drawImage(source,0,0,YOLO_SIZE,YOLO_SIZE);
  const rgba=ctx.getImageData(0,0,YOLO_SIZE,YOLO_SIZE).data,plane=YOLO_SIZE*YOLO_SIZE,tensor=new Float32Array(3*plane);
  for(let i=0;i<plane;i++){tensor[i]=rgba[i*4]/255;tensor[i+plane]=rgba[i*4+1]/255;tensor[i+plane*2]=rgba[i*4+2]/255;}
  input=new ort.Tensor('float32',tensor,[1,3,YOLO_SIZE,YOLO_SIZE]);notify('YOLO26 is analysing visible objects on this device…');
  const start=performance.now();output=await session.run({[session.inputNames[0]]:input});const logits=output.logits,boxes=output.pred_boxes;
  if(!logits||!boxes)throw new Error('Bundled YOLO26 output names are incompatible.');
  return {hits:parseConvertedYOLO(logits.data,logits.dims,boxes.data,boxes.dims,source.width,source.height),milliseconds:Math.round(performance.now()-start),model:'YOLO26n · COCO · ONNX · CPU/WASM'};
 }catch(error){throw new Error(error.message||'YOLO26 could not run on this device. QR lookup and manual count remain available.');}
 finally{input?.dispose();if(output)Object.values(output).forEach(t=>t.dispose());runBusy=false;}
}
export function drawEvidence(canvas,source,labels=[],hits=[]){
 canvas.width=source.width;canvas.height=source.height;const ctx=canvas.getContext('2d');ctx.drawImage(source,0,0);
 ctx.lineWidth=Math.max(2,source.width/450);ctx.font=`${Math.max(14,Math.round(source.width/65))}px monospace`;
 hits.forEach(h=>{const [x,y,w,height]=h.bbox;ctx.strokeStyle='#D9006C';ctx.fillStyle='#AC0054';ctx.strokeRect(x,y,w,height);ctx.fillText(`${h.class} ${Math.round(h.score*100)}%`,x,Math.max(18,y-5));});
 labels.forEach(l=>{if(!l.corners)return;ctx.strokeStyle=l.known?'#197A51':'#A65F00';ctx.beginPath();l.corners.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.stroke();});
}
