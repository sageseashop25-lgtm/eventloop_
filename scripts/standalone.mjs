import {build} from 'esbuild';
import postcss from 'postcss';
import tailwind from 'tailwindcss';
import autoprefixer from 'autoprefixer';
import {writeFileSync,readFileSync,readdirSync,statSync,mkdirSync,copyFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
const result=await build({entryPoints:['src/main.jsx'],bundle:true,write:false,outdir:'virtual-output',minify:true,loader:{'.woff2':'dataurl','.woff':'dataurl'},define:{'process.env.NODE_ENV':'"production"','import.meta.env.PROD':'false'},target:['es2020']});
const js=result.outputFiles.find(f=>f.path.endsWith('.js')).text.replace(/<\/script/gi,'<\\/script');
const rawCss=result.outputFiles.find(f=>f.path.endsWith('.css')).text;
const css=(await postcss([tailwind(),autoprefixer()]).process(rawCss,{from:undefined})).css;
const html=`<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#EDEEEA"><title>EventLoop · Offline demo</title><style>${css}</style></head><body><div id="root"></div><script>window.EVENTLOOP_STANDALONE=true;${js}</script></body></html>`;
writeFileSync('dist/code.html',html);writeFileSync('../EventLoop-Offline-Demo.html',html);
function list(dir,base=''){return readdirSync(dir).flatMap(f=>statSync(join(dir,f)).isDirectory()?list(join(dir,f),`${base}${f}/`):[`${base}${f}`]);}
const files=list('dist').filter(f=>f!=='_redirects'&&f!=='sw.js'&&f!=='code.html').map(f=>'./'+f);
const version=readFileSync('dist/index.html','utf8').match(/index-[\w-]+\.js/)?.[0]||'v1';
writeFileSync('dist/sw.js',`const CACHE='eventloop-${version}';const SHELL=${JSON.stringify(files)};self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));});self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('eventloop-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin||u.pathname.startsWith('/api')||u.pathname==='/health'||u.pathname==='/ready')return;if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.match('./index.html')));return;}e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request)));});`);
console.log(`Standalone demo: ${Math.round(html.length/1024)} KB. Offline shell: ${files.length} resources.`);
