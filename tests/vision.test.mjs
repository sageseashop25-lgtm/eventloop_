import test from 'node:test';
import assert from 'node:assert/strict';
import {identifyQR,uniqueQR,COCO_NAMES} from '../shared/vision.mjs';
import {parseConvertedYOLO} from '../shared/yolo-converted.mjs';
const batches=[{id:'C03',qty:20},{id:'T03',qty:30}];
test('Photo QR resolves a registered EventLoop batch, never a visual quantity',()=>{
 const found=identifyQR('EVENTLOOP:C03',batches);assert.equal(found.id,'C03');assert.equal(found.known,true);assert.equal(found.qty,undefined);
});
test('Unknown and unrelated QR values cannot select an inventory batch',()=>{
 assert.equal(identifyQR('EVENTLOOP:X99',batches).known,false);assert.equal(identifyQR('https://example.com',batches).known,false);assert.equal(identifyQR('C03',batches).known,false);assert.equal(identifyQR('EVENTLOOP:C03; DROP TABLE',batches).known,false);
});
test('Repeated QR labels deduplicate; multiple distinct batch labels remain explicit',()=>{
 const hits=uniqueQR([{data:'EVENTLOOP:C03'},{data:'eventloop:c03'},{data:'EVENTLOOP:T03'}],batches);assert.deepEqual(hits.map(h=>h.id),['C03','T03']);
});
test('YOLO26 converted output uses sigmoid logits and normalized center boxes',()=>{
 const logits=new Float32Array(80).fill(-20);logits[56]=Math.log(9);const hits=parseConvertedYOLO(logits,[1,1,80],new Float32Array([.5,.5,.5,.5]),[1,1,4],1000,400);
 assert.equal(hits.length,1);assert.equal(hits[0].class,'chair');assert.ok(Math.abs(hits[0].score-.9)<1e-6);assert.deepEqual(hits[0].bbox,[250,100,500,200]);
});
test('Low confidence, invalid boxes and incompatible layouts are rejected',()=>{
 const logits=new Float32Array(80).fill(-20);assert.equal(parseConvertedYOLO(logits,[1,1,80],new Float32Array([.5,.5,.5,.5]),[1,1,4],640,640).length,0);
 logits[60]=3;assert.equal(parseConvertedYOLO(logits,[1,1,80],new Float32Array([.5,.5,-1,.5]),[1,1,4],640,640).length,0);
 assert.throws(()=>parseConvertedYOLO(logits,[1,1,6],new Float32Array(4),[1,1,4],640,640),/layout/);
});
test('Pretrained model has chairs and tables but not QR, stack or linens classes',()=>{
 assert.equal(COCO_NAMES[56],'chair');assert.equal(COCO_NAMES[60],'dining table');for(const name of ['qr code','chair stack','linens'])assert.equal(COCO_NAMES.includes(name),false);
});
