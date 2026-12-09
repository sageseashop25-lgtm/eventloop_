import {COCO_NAMES} from './vision.mjs';
// Pinned onnx-community YOLO26n export: raw logits [1,300,80] and
// normalized center-x/center-y/width/height boxes [1,300,4].
// This is NOT the Ultralytics [1,300,6] export contract.
export function parseConvertedYOLO(logits,logitDims,boxes,boxDims,width,height,threshold=.25){
 if(logitDims.length!==3||logitDims[0]!==1||logitDims[2]!==80||boxDims.length!==3||boxDims[0]!==1||boxDims[1]!==logitDims[1]||boxDims[2]!==4||logits.length!==logitDims[1]*80||boxes.length!==logitDims[1]*4)throw new Error('Unexpected bundled YOLO26 tensor layout. Restore the supplied model.');
 const hits=[],clip=(v,max)=>Math.max(0,Math.min(max,v));
 for(let i=0;i<logitDims[1];i++){
  let max=-Infinity,classId=0;for(let c=0;c<80;c++){const value=logits[i*80+c];if(value>max){max=value;classId=c;}}
  const score=1/(1+Math.exp(-max));if(!Number.isFinite(score)||score<threshold)continue;
  const [cx,cy,w,h]=boxes.slice(i*4,i*4+4);if(![cx,cy,w,h].every(Number.isFinite)||w<=0||h<=0)continue;
  const x1=clip((cx-w/2)*width,width),x2=clip((cx+w/2)*width,width),y1=clip((cy-h/2)*height,height),y2=clip((cy+h/2)*height,height);
  if(x2>x1&&y2>y1)hits.push({class:COCO_NAMES[classId],score,bbox:[x1,y1,x2-x1,y2-y1]});
 }
 return hits;
}
