import {randomUUID} from 'node:crypto';
export function registerLiveLink(app,getState){
 const clients=new Map(),tests=new Map();
 const emit=(res,event,data)=>{if(!res.writableEnded&&!res.destroyed)res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);};
 const broadcast=(event,data)=>{for(const c of clients.values())emit(c.res,event,data);};
 const presence=()=>broadcast('presence',{sessions:clients.size});
 const valid=id=>typeof id==='string'&&/^[a-zA-Z0-9-]{8,100}$/.test(id);
 const prune=()=>{for(const [id,t] of tests)if(performance.now()-t.started>60000)tests.delete(id);};
 app.get('/api/events',(req,res)=>{
  const id=req.query.session;if(!valid(id))return res.status(422).json({detail:'A valid session ID is required.'});
  if(clients.size>=40)return res.status(503).json({detail:'Demo stream capacity reached.'});
  if(clients.has(id))return res.status(409).json({detail:'This stream session is already connected.'});
  res.set({'Content-Type':'text/event-stream','Cache-Control':'no-store, no-transform','Connection':'keep-alive','X-Accel-Buffering':'no'});res.flushHeaders();
  clients.set(id,{res});emit(res,'state',{state:getState(),sentAt:new Date().toISOString()});presence();
  const heartbeat=setInterval(()=>{if(!res.writableEnded)res.write(': keepalive\n\n');},15000);
  req.on('close',()=>{clearInterval(heartbeat);clients.delete(id);presence();});
 });
 app.get('/api/link-probe',(req,res)=>res.json({serverTime:new Date().toISOString(),revision:getState().revision,transport:'SSE + HTTPS/HTTP',sessions:clients.size,radioVerified:false}));
 app.post('/api/link-test',(req,res)=>{
  prune();const sender=req.body?.session;
  if(!valid(sender)||!clients.has(sender))return res.status(409).json({detail:'Connect this browser to the live stream first.'});
  if(clients.size<2)return res.status(409).json({detail:'Open EventLoop in another browser session first. A second tab is a session, not proof of a second physical device.'});
  if(tests.size>=100)return res.status(429).json({detail:'Wait before running another handoff check.'});
  const peers=[...clients.keys()].filter(id=>id!==sender),id=randomUUID(),sentAt=new Date().toISOString();
  tests.set(id,{sender,peers:new Set(peers),acks:new Set(),started:performance.now()});
  // This is a diagnostic packet, not a fabricated inventory movement.
  broadcast('handoff',{id,sender,revision:getState().revision,sentAt,expectedPeers:peers.length,kind:'connectivity-check'});
  res.json({id,expectedPeers:peers.length,sentAt,inventoryChanged:false});
 });
 app.post('/api/link-ack',(req,res)=>{
  prune();const {id,session}=req.body||{},t=tests.get(id);
  if(!t||!valid(session)||!clients.has(session)||!t.peers.has(session))return res.status(409).json({detail:'Peer acknowledgement is unavailable or expired.'});
  if(!t.acks.has(session)){
   t.acks.add(session);broadcast('handoff-result',{id,sender:t.sender,acknowledged:t.acks.size,expectedPeers:t.peers.size,serverRoundTripMs:Math.round(performance.now()-t.started),completed:t.acks.size===t.peers.size,at:new Date().toISOString()});
  }
  res.json({ok:true});
 });
 return {publish:()=>broadcast('state',{state:getState(),sentAt:new Date().toISOString()}),close:()=>{for(const c of clients.values())c.res.end();clients.clear();}};
}
