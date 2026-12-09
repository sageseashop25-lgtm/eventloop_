export const APP_VERSION=typeof __EVENTLOOP_VERSION__==='string'?__EVENTLOOP_VERSION__:'development';
export const BUILD_ID=typeof __EVENTLOOP_BUILD__==='string'?__EVENTLOOP_BUILD__:'development';
export async function checkRelease(){
 if(window.EVENTLOOP_STANDALONE)return {standalone:true};
 const response=await fetch(new URL('./release.json',window.location.href),{cache:'no-store',signal:AbortSignal.timeout(8000)});
 if(!response.ok)throw new Error('The deployed release could not be checked. Your saved data is unchanged.');
 const release=await response.json();
 if(typeof release.version!=='string'||typeof release.buildId!=='string')throw new Error('This site is not serving a valid EventLoop release.');
 return {...release,available:release.buildId!==BUILD_ID};
}
export async function reloadLatest(){
 // Remove app caches, never localStorage, queued commands, or other apps' caches.
 if('serviceWorker' in navigator){const registrations=await navigator.serviceWorker.getRegistrations();await Promise.all(registrations.filter(r=>[r.active,r.waiting,r.installing].some(w=>w&&new URL(w.scriptURL).pathname===new URL('./sw.js',window.location.href).pathname)).map(r=>r.unregister()));}
 if('caches' in window){const names=await caches.keys();await Promise.all(names.filter(n=>n.startsWith('eventloop-')).map(n=>caches.delete(n)));}
 const url=new URL(window.location.href);url.searchParams.set('eventloop-refresh',crypto.randomUUID());window.location.replace(url.href);
}
