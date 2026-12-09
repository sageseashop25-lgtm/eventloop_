import {existsSync,mkdirSync,copyFileSync,readFileSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';
const dir='public/vision';mkdirSync(dir,{recursive:true});
if(!existsSync(`${dir}/yolo26n.onnx`)||!existsSync(`${dir}/model-info.json`))throw new Error('Missing bundled YOLO26 model. Keep public/vision/ from the complete app archive.');
const info=JSON.parse(readFileSync(`${dir}/model-info.json`,'utf8')),sha=createHash('sha256').update(readFileSync(`${dir}/yolo26n.onnx`)).digest('hex');
if(sha!==info.sha256)throw new Error('YOLO26 model checksum mismatch. Restore the supplied model.');
for(const file of ['ort.wasm.bundle.min.mjs','ort-wasm-simd-threaded.mjs','ort-wasm-simd-threaded.wasm'])copyFileSync(`node_modules/onnxruntime-web/dist/${file}`,`${dir}/${file}`);
for(const file of ['yolo26n.onnx','ort-wasm-simd-threaded.wasm'])if(statSync(`${dir}/${file}`).size>=25*1024*1024)throw new Error(`${file} exceeds the Cloudflare Pages single-file limit.`);
console.log('Verified YOLO26 model; copied same-origin ONNX WebAssembly runtime.');
