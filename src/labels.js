import QRCode from 'qrcode';
import {ASSETS} from '../shared/domain.mjs';
export const QR_OPTIONS={width:280,margin:4,errorCorrectionLevel:'H',color:{dark:'#111111',light:'#FFFFFF'}};
export const batchPayload=id=>`EVENTLOOP:${id}`;
export const batchSVG=id=>QRCode.toString(batchPayload(id),{...QR_OPTIONS,type:'svg'});
export const batchPNG=id=>QRCode.toDataURL(batchPayload(id),QR_OPTIONS);
export function downloadData(url,name){const a=document.createElement('a');a.href=url;a.download=name;a.click();}
export async function downloadPNG(id){downloadData(await batchPNG(id),`eventloop-qr-${id}.png`);}
export async function labelDocument(batches){
 const escape=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const parts=await Promise.all(batches.map(async b=>`<section><b>EVENTLOOP / BATCH LABEL</b>${await batchSVG(b.id)}<h1>${escape(b.id)}</h1><p>${escape(ASSETS[b.asset].name)}<br>${b.qty} ${escape(ASSETS[b.asset].unit)} · manifest at printing<br><strong>${escape(batchPayload(b.id))}</strong></p><small>Count physically. Scan the entire QR, including its white border.</small></section>`));
 return `<!doctype html><html lang="en"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>EventLoop batch labels</title><style>body{font:16px sans-serif;padding:24px;color:#111;background:#fff;display:flex;flex-wrap:wrap;gap:20px}section{box-sizing:border-box;width:330px;border:2px solid #333;text-align:center;padding:14px;break-inside:avoid}svg{width:280px;height:280px;max-width:100%}h1{margin:8px;font-size:28px}p{line-height:1.6;overflow-wrap:anywhere}small{font-size:12px}@media print{body{padding:0}section{width:85mm}svg{width:65mm;height:65mm}}</style>${parts.join('')}</html>`;
}
export async function downloadLabels(batches){const html=await labelDocument(batches),url=URL.createObjectURL(new Blob([html],{type:'text/html'}));downloadData(url,batches.length===1?`eventloop-label-${batches[0].id}.html`:'eventloop-all-labels.html');setTimeout(()=>URL.revokeObjectURL(url),1000);}
