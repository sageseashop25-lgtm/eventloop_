import React,{useState} from 'react';
import {LOCATIONS,ASSETS} from '../shared/domain.mjs';
import {Badge,Icon,Button} from './components';
export default function AssetMap({state,onInspect,selected,setSelected}){
 const [zoom,setZoom]=useState(false);const marker=LOCATIONS[selected]||LOCATIONS.A;
 const batches=state.batches.filter(b=>b.location===selected);
 const chairs=batches.filter(b=>b.asset==='chairs').reduce((n,b)=>n+b.qty,0);
 const pending=state.tasks.find(t=>t.status!=='delivered');
 return <div className={`asset-map ${zoom?'zoomed':''}`}>
  <div className="map-top"><div><Badge tone="success" dot>MANIFEST VIEW</Badge><span className="map-caption">KLANG VALLEY / SCHEMATIC</span></div><button className="icon-btn" aria-label={zoom?'Reset map zoom':'Zoom map'} onClick={()=>setZoom(!zoom)}><Icon name={zoom?'Minus':'Plus'}/></button></div>
  <svg viewBox="0 0 800 440" role="img" aria-label="Schematic showing warehouse and three venues. Select a location to inspect its asset manifest.">
   <defs><pattern id="mapgrid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M 24 0 L 0 0 0 24" fill="none" stroke="#d4d7d0" strokeWidth=".55"/></pattern><pattern id="mapdots" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="0" cy="0" r="1" fill="#b6bbb2"/></pattern></defs>
   <rect width="800" height="440" fill="#e9ece5"/><rect width="800" height="440" fill="url(#mapgrid)"/><rect width="800" height="440" fill="url(#mapdots)"/>
   <g className="map-transform" style={zoom?{transform:'scale(1.15)',transformOrigin:'center'}:{}}>
   <g fill="#dde2d8" stroke="#d3d9cd" strokeWidth="1"><path d="M5 80l140-55 67 61-45 95-108-11z"/><path d="M227 286l93-32 81 119-48 60-101-14z"/><path d="M435 30l128 16 39 73-89 62-103-71z"/><path d="M680 203l120 9v179l-117-59-34-67z"/></g>
   <path d="M-10 389C112 402 226 398 301 318S388 198 468 213 543 359 639 400 758 420 829 400" fill="none" stroke="#c7d8d5" strokeWidth="27"/>
   <path d="M-10 389C112 402 226 398 301 318S388 198 468 213 543 359 639 400 758 420 829 400" fill="none" stroke="#afc4bf" strokeWidth="1"/>
   <g stroke="#fafbf7" fill="none" strokeWidth="17"><path d="M-20 267L160 280 365 160 685 100 820 47"/><path d="M160 280L197 436M365 160L356-10M365 160L495 233 615 310 822 320"/><path d="M50-5L136 130 290 183 435 390M620-20L560 158 579 290 735 447"/></g>
   <g stroke="#b9c0b3" fill="none" strokeWidth="1"><path d="M-20 267L160 280 365 160 685 100 820 47"/><path d="M160 280L197 436M365 160L356-10M365 160L495 233 615 310 822 320"/><path d="M50-5L136 130 290 183 435 390M620-20L560 158 579 290 735 447"/></g>
   <g className="map-districts" fill="#697567" fontFamily="Space Mono, monospace" fontSize="10" letterSpacing="2"><text x="36" y="210">SHAH ALAM</text><text x="248" y="48">PETALING JAYA</text><text x="627" y="46">KUALA LUMPUR</text><text x="498" y="404">SUBANG JAYA</text><text x="74" y="403" transform="rotate(-5 74 403)" fill="#7d9691" fontSize="9">KLANG RIVER</text></g>
   <path d="M365 160L495 233 615 310" stroke="#D9006C" strokeWidth="4" fill="none" strokeDasharray={pending?'7 5':'none'} opacity=".85"/>
   <g transform="translate(461 213)"><rect x="-38" y="-14" width="99" height="27" rx="2" fill="#fafbf7" stroke="#D9006C"/><text x="12" y="3" textAnchor="middle" fill="#AC0054" fontFamily="Space Mono,monospace" fontSize="10">30 MIN / 20U</text></g>
   {Object.entries(LOCATIONS).filter(([k])=>k!=='VAN'||pending).map(([key,l])=><g key={key} role="button" tabIndex={0} aria-label={`Inspect ${l.name}`} onClick={()=>setSelected(key)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setSelected(key);}}} className={`map-marker ${selected===key?'selected':''}`} transform={`translate(${l.x} ${l.y})`}>
     <rect className="map-hit" x={key==='C'?-144:-72} y="-39" width={key==='C'?184:148} height="105" fill="transparent" stroke="none"/>
     {selected===key&&<><circle r="29" fill="none" stroke="#D9006C" strokeDasharray="2 4"/><path d="M-38-18v-16h16M38-18v-16H22M-38 18v16h16M38 18v16H22" fill="none" stroke="#D9006C" strokeWidth="2"/></>}
     <circle r="17" fill={key==='B'?'#D9006C':key==='W'?'#454745':'#f9faf6'} stroke={key==='B'?'#AC0054':'#5D5F5C'} strokeWidth="2"/>
     <text textAnchor="middle" y="4" fontFamily="Space Mono,monospace" fontSize="11" fontWeight="700" fill={key==='B'||key==='W'?'white':'#454745'}>{key==='VAN'?'02':key==='W'?'WH':key}</text>
     <rect x={key==='C'?-138:-64} y="28" width="134" height="29" rx="2" fill="#f9faf6" stroke="#b9beb4"/>
     <text textAnchor="middle" x={key==='C'?-71:3} y="46" fill="#454745" fontFamily="Ubuntu,sans-serif" fontSize="11">{l.short} · {state.batches.filter(b=>b.location===key).reduce((n,b)=>n+b.qty,0)} units</text>
    </g>)}
   </g>
   <g stroke="#8f9989" strokeWidth="1" transform="translate(753 386)"><path d="M0 18V-20M-4-15l4-5 4 5"/><text x="-4" y="-26" fill="#5D5F5C" stroke="none" fontSize="10" fontFamily="Space Mono">N</text></g>
  </svg>
  <div className="map-selected"><div className="map-location"><span className="location-code">{selected==='W'?'WH':selected}</span><div><h3>{marker.name}</h3><p>{batches.length} batches · {chairs} chairs · {selected==='A'?'20-chair surplus cleared':selected==='B'?'Wedding setup at 17:30':marker.address}</p></div></div><Button icon="ArrowUpRight" onClick={()=>onInspect(selected)}>Inspect manifest</Button></div>
  <div className="map-legend"><span><i className="legend-dot ready"/>Warehouse</span><span><i className="legend-dot"/>At venue</span><span><i className="legend-line"/>Recommended transfer</span><span className="map-note">Planning view · not GPS</span></div>
 </div>;
}
