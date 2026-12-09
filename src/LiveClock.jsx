import React,{useEffect,useState} from 'react';
import {formatLiveMYT} from '../shared/live.mjs';
import {Icon} from './components';
export default function LiveClock(){
 const [now,setNow]=useState(()=>new Date());
 useEffect(()=>{const tick=()=>setNow(new Date());const timer=setInterval(tick,1000);const visible=()=>{if(!document.hidden)tick();};document.addEventListener('visibilitychange',visible);return()=>{clearInterval(timer);document.removeEventListener('visibilitychange',visible);};},[]);
 return <time className="date-label live-clock" dateTime={now.toISOString()} data-testid="live-clock" title="Live device clock, formatted in Malaysia time. Event setup times remain seeded demo data."><span className="live-clock-label"><i/>LIVE MYT</span><span className="live-clock-value">{formatLiveMYT(now)}</span></time>;
}
