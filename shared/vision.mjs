export const YOLO_SIZE=640;
export const COCO_NAMES=['person','bicycle','car','motorcycle','airplane','bus','train','truck','boat','traffic light','fire hydrant','stop sign','parking meter','bench','bird','cat','dog','horse','sheep','cow','elephant','bear','zebra','giraffe','backpack','umbrella','handbag','tie','suitcase','frisbee','skis','snowboard','sports ball','kite','baseball bat','baseball glove','skateboard','surfboard','tennis racket','bottle','wine glass','cup','fork','knife','spoon','bowl','banana','apple','sandwich','orange','broccoli','carrot','hot dog','pizza','donut','cake','chair','couch','potted plant','bed','dining table','toilet','tv','laptop','mouse','remote','keyboard','cell phone','microwave','oven','toaster','sink','refrigerator','book','clock','vase','scissors','teddy bear','hair drier','toothbrush'];
export function letterbox(width,height,size=YOLO_SIZE){
 if(!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0)throw new Error('Invalid image dimensions.');
 const scale=Math.min(size/width,size/height),w=Math.round(width*scale),h=Math.round(height*scale);
 return {scale,width:w,height:h,padX:Math.floor((size-w)/2),padY:Math.floor((size-h)/2),sourceWidth:width,sourceHeight:height,size};
}
export function parseYolo(data,dims,transform,threshold=.25){
 if(dims.length!==3||dims[0]!==1||dims[2]!==6||data.length!==dims[1]*6)throw new Error('Unexpected YOLO26 output. Expected [1, detections, 6].');
 const hits=[],clip=(n,max)=>Math.min(max,Math.max(0,n));
 for(let i=0;i<data.length;i+=6){
  const [x1,y1,x2,y2,score,classId]=data.slice(i,i+6);
  if(![x1,y1,x2,y2,score,classId].every(Number.isFinite)||score<threshold||score>1||!Number.isInteger(classId)||!COCO_NAMES[classId])continue;
  const left=clip((x1-transform.padX)/transform.scale,transform.sourceWidth),top=clip((y1-transform.padY)/transform.scale,transform.sourceHeight);
  const right=clip((x2-transform.padX)/transform.scale,transform.sourceWidth),bottom=clip((y2-transform.padY)/transform.scale,transform.sourceHeight);
  if(right<=left||bottom<=top)continue;
  hits.push({class:COCO_NAMES[classId],score,bbox:[left,top,right-left,bottom-top]});
 }
 return hits;
}
export function identifyQR(raw,batches){
 const value=String(raw).trim(),match=/^EVENTLOOP:([A-Z0-9-]{2,96})$/i.exec(value);
 if(!match)return {raw:value,id:null,known:false,reason:'Not an EventLoop batch label'};
 const record=batches.find(b=>b.id.toUpperCase()===match[1].toUpperCase()),id=record?.id||match[1].toUpperCase();return {raw:value,id,known:!!record,reason:record?'Matched manifest':'Unknown batch: not in this manifest'};
}
export function uniqueQR(hits,batches){
 const seen=new Set();return hits.filter(h=>{const key=h.data.trim().toUpperCase();if(seen.has(key))return false;seen.add(key);return true;}).map(h=>({...identifyQR(h.data,batches),corners:h.corners}));
}
