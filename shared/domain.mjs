import {evidenceDraft,movementGuard} from './evidence.mjs';
export class DomainError extends Error {
  constructor(message, code = 'VALIDATION', status = 422) { super(message); this.code = code; this.status = status; }
}
export const LOCATIONS = {
  W: {name:'Central warehouse', short:'Warehouse', address:'Shah Alam · Loading bay 02', x:160, y:280},
  A: {name:'Hotel Ballroom A', short:'Venue A', address:'Petaling Jaya · Service entrance', x:365, y:160},
  B: {name:'Garden Pavilion B', short:'Venue B', address:'Subang Jaya · East gate', x:615, y:310},
  C: {name:'Convention Hall C', short:'Venue C', address:'Kuala Lumpur · Dock 03', x:685, y:100},
  VAN: {name:'Van 02 · in transit', short:'Van 02', address:'Driver Hafiz · transfer route', x:495, y:233}
};
export const ASSETS = {chairs:{name:'Gold Chiavari chairs',unit:'chairs',icon:'Armchair',rate:30},tables:{name:'Round banquet tables',unit:'tables',icon:'Table',rate:45},linens:{name:'White table linens',unit:'pieces',icon:'Layers',rate:12},tents:{name:'Canopy tent kits',unit:'kits',icon:'Tent',rate:180},lights:{name:'Fairy light crates',unit:'crates',icon:'Lightbulb',rate:40},av:{name:'PA systems',unit:'systems',icon:'Speaker',rate:120},trolleys:{name:'Delivery trolleys',unit:'trolleys',icon:'Truck',rate:25}};
export const SCENARIOS = [{id:'saved',name:'Saved wedding',detail:'Recover 20 chairs without affecting the donor.'},{id:'unsafe',name:'Unsafe transfer',detail:'Block a table move that would leave Venue C short.'},{id:'missing',name:'Unconfirmed return',detail:'Investigate L03; camera evidence is not a manifest.'}];
const batch = (id,asset,qty,location,condition='clean',booking=null,extra={}) => ({id,asset,qty,location,condition,booking,lastScan:'15:12',lastAction:'Manifest verified',...extra});
export function seedState() {
 return {schema:1,revision:0,epoch:crypto.randomUUID(),scenario:'saved',
  batches:[batch('C01','chairs',80,'W','clean','B'),batch('C02','chairs',20,'B','clean','B'),batch('C03','chairs',20,'A'),batch('C04','chairs',80,'C','clean','C'),batch('C05','chairs',40,'A','clean','D'),batch('C06','chairs',40,'W','cleaning'),batch('C07','chairs',20,'W','repair'),batch('T01','tables',20,'B','clean','B'),batch('T02','tables',30,'C','clean','C'),batch('T03','tables',20,'A','clean','D'),batch('T04','tables',10,'W','repair'),batch('L01','linens',100,'B','clean','B'),batch('L02','linens',50,'W','clean','C'),batch('L03','linens',50,'A','unconfirmed',null,{lastScan:'Fri 23:20',lastAction:'Delivered · return overdue'}),batch('K01','tents',8,'W'),batch('K02','tents',2,'W','repair'),batch('K03','tents',10,'C','clean','C'),batch('D01','lights',6,'W'),batch('AV01','av',4,'W'),batch('R01','trolleys',8,'W')],
  bookings:[
   {id:'B',name:'Maya & Adam',type:'Wedding',location:'B',day:'Saturday',start:1*1440+18*60,end:2*1440+1*60,setup:'17:30',time:'18:00–01:00',demand:{chairs:120,tables:40,linens:100},status:'confirmed'},
   {id:'A',name:'Meridian annual dinner',type:'Corporate dinner',location:'A',day:'Friday',start:19*60,end:23*60,setup:'18:00',time:'19:00–23:00',demand:{chairs:100},status:'completed'},
   {id:'C',name:'Design council gala',type:'Gala dinner',location:'C',day:'Sunday',start:2*1440+12*60,end:2*1440+23*60,setup:'11:00',time:'12:00–23:00',demand:{chairs:80,tables:30,linens:50,tents:10},status:'confirmed'},
   {id:'D',name:'Hotel Sunday brunch',type:'Private event',location:'A',day:'Sunday',start:2*1440+9*60,end:2*1440+15*60,setup:'08:00',time:'09:00–15:00',demand:{chairs:40,tables:20},status:'confirmed'}
  ],tasks:[],subrent:[],scans:[],evidence:[],processed:[],activity:[{id:'seed-1',time:'15:12',title:'Weekend clearance checked',detail:'Wedding B: 20 chairs and 20 tables still unallocated.',kind:'warning'},{id:'seed-2',time:'14:40',title:'C03 remains at Venue A',detail:'20 clean chairs · pickup window opens at 16:00.',kind:'info'},{id:'seed-3',time:'Fri 23:20',title:'L03 return not confirmed',detail:'50 linens · check loading bay with Crew 3.',kind:'warning'}]};
}
export function allocated(state,bookingId,asset) {
 return state.batches.filter(b=>b.booking===bookingId&&b.asset===asset&&b.condition==='clean').reduce((n,b)=>n+b.qty,0)+state.subrent.filter(r=>r.booking===bookingId&&r.asset===asset&&r.status!=='requested').reduce((n,r)=>n+r.qty,0);
}
export function delivered(state,bookingId,asset) {
 const booking=state.bookings.find(b=>b.id===bookingId);
 return state.batches.filter(b=>b.booking===bookingId&&b.asset===asset&&b.condition==='clean'&&b.location===booking?.location).reduce((n,b)=>n+b.qty,0)+state.subrent.filter(r=>r.booking===bookingId&&r.asset===asset&&r.status==='delivered').reduce((n,r)=>n+r.qty,0);
}
export function shortage(state,bookingId,asset){const b=state.bookings.find(b=>b.id===bookingId);return Math.max(0,(b?.demand[asset]||0)-allocated(state,bookingId,asset));}
export function risks(state){return state.bookings.filter(b=>b.status==='confirmed').flatMap(b=>Object.keys(b.demand).filter(a=>shortage(state,b.id,a)>0).map(a=>({booking:b,asset:a,qty:shortage(state,b.id,a)})));}
export function evaluateMove(state,{batchId,bookingId,qty,driver='driver2',eta=16*60+55}) {
 const source=state.batches.find(b=>b.id===batchId), target=state.bookings.find(b=>b.id===bookingId);
 const checks=[]; const check=(name,pass,detail)=>checks.push({name,pass,detail});
 if(!source||!target) return {safe:false,checks:[{name:'Records exist',pass:false,detail:'Batch or booking is unavailable.'}]};
 check('Quantity',Number.isInteger(qty)&&qty>0&&qty<=source.qty,`${qty} requested / ${source.qty} in batch ${source.id}`);
 check('Condition clearance',source.condition==='clean',source.condition==='clean'?'Clean and manifest-verified.':`Batch is ${source.condition}; not cleared for deployment.`);
 check('Destination demand',target.status==='confirmed'&&source.booking!==bookingId&&shortage(state,bookingId,source.asset)>=qty,`${target.name} requires ${target.demand[source.asset]||0} ${ASSETS[source.asset].unit}; ${shortage(state,bookingId,source.asset)} still short. Stock already reserved to this event cannot be dispatched again.`);
 const donor=state.bookings.find(b=>b.id===source.booking);
 const need=donor?.status==='confirmed'?(donor.demand[source.asset]||0):0;
 const after=donor?allocated(state,donor.id,source.asset)-(source.booking===bookingId?0:qty):0;
 check('Donor-event safety',source.booking===bookingId||!donor||donor.status!=='confirmed'||after>=need,donor&&donor.status==='confirmed'?`${donor.name}: ${after} remaining / ${need} required.`:'Unallocated surplus. Venue A’s brunch retains its own 40 chairs.');
 const conflict=state.tasks.some(t=>t.batchId===batchId&&!['delivered','cancelled'].includes(t.status));
 check('Batch not in another transfer',!conflict,conflict?'This batch is already locked in an active task.':'No competing transfer.');
 check('Van capacity',qty<=40,`${qty} / 40 unit spaces in Van 02.`);
 const busy=state.tasks.some(t=>t.driver===driver&&!['delivered','cancelled'].includes(t.status));
 check('Driver availability',driver==='driver2'&&!busy,driver==='driver2'&&!busy?'Hafiz · Driver 2 is available.':'Driver is not available for another route.');
 const setup=Number(target.setup.split(':')[0])*60+Number(target.setup.split(':')[1]);
 check('Arrival before setup',Number.isFinite(eta)&&eta>=16*60+45&&eta<=setup,`Pickup 16:00 + load 15 min + route 30 min; ETA ${fmtMinutes(eta)} / setup ${target.setup}. Demo planning times, not live traffic.`);
 return {safe:checks.every(c=>c.pass),checks,source,target,qty,donorAfter:after,donorRequired:need,costAvoided:qty*(ASSETS[source.asset]?.rate||0)};
}
export function fmtMinutes(m){return `${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;}
function assert(pass,message,code='VALIDATION',status=422){if(!pass)throw new DomainError(message,code,status);}
export function applyCommand(current,command){
 assert(command&&typeof command.type==='string'&&typeof command.id==='string'&&command.id.length<=100,'Invalid command envelope.');
 if(current.processed.includes(command.id))return current;
 if(command.type!=='reset')assert(command.epoch===current.epoch,'Demo was reset on another screen. Refresh before retrying.','STALE_DEMO',409);
 let s=structuredClone(current); const p=command.payload||{}; const time=new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Kuala_Lumpur'});
 const log=(title,detail,kind='info')=>s.activity.unshift({id:command.id,time,title,detail,kind});
 switch(command.type){
  case 'reset':s=seedState();s.scenario=SCENARIOS.some(x=>x.id===p.scenario)?p.scenario:'saved';log('Demo restored',`${SCENARIOS.find(x=>x.id===s.scenario).name} · all stock and tasks reset.`);break;
  case 'dispatch':{
    const e=evaluateMove(s,p);assert(e.safe,e.checks.filter(x=>!x.pass).map(x=>x.detail).join(' '),'UNSAFE_MOVE',409);
    const source=e.source; let moving=source;
    if(p.qty<source.qty){source.qty-=p.qty;moving={...source,id:`${source.id}-${command.id.slice(0,6)}`,qty:p.qty};s.batches.push(moving);}
    moving.booking=p.bookingId;
    s.tasks.push({id:`TR-${String(s.tasks.length+1).padStart(3,'0')}`,batchId:moving.id,asset:moving.asset,qty:p.qty,from:source.location,to:e.target.location,booking:p.bookingId,driver:'driver2',status:'dispatched',eta:fmtMinutes(p.eta??1015),deadline:e.target.setup,costAvoided:e.costAvoided,created:time});
    log('Transfer locked · Driver 2 assigned',`${p.qty} ${ASSETS[moving.asset].unit} · ${LOCATIONS[source.location].short} → ${LOCATIONS[e.target.location].short}. Donor booking protected.`,'success');break;
  }
  case 'taskStep':{
    const t=s.tasks.find(t=>t.id===p.taskId);assert(t,'Task not found.','NOT_FOUND',404);
    const next={dispatched:'accepted',accepted:'collected',collected:'delivered'}[t.status];
    assert(p.step===next,'Complete the previous step first.','TASK_ORDER',409);
    const b=s.batches.find(b=>b.id===t.batchId);assert(b,'Transfer batch not found.');
    if(p.step==='collected'||p.step==='delivered')assert(Number(p.qty)===t.qty,`Manifest requires ${t.qty}. A mismatch needs crew review; delivery was not confirmed.`,'COUNT_MISMATCH',409);
    t.status=p.step;t.updated=time;
    if(p.step==='collected')b.location='VAN';if(p.step==='delivered')b.location=t.to;
    b.lastScan=time;b.lastAction=`Transfer ${p.step}`;
    log(`Transfer ${p.step}`,`${t.id} · ${t.qty} ${ASSETS[t.asset].unit} · Hafiz / Driver 2`,p.step==='delivered'?'success':'info');break;
  }
  case 'issue':{
    const t=s.tasks.find(t=>t.id===p.taskId);assert(t,'Task not found.');assert(typeof p.note==='string'&&p.note.trim().length>=3&&p.note.length<=500,'Describe the issue (3–500 characters).');
    t.issue=p.note.trim();log('Crew issue reported',`${t.id}: ${t.issue}`,'warning');break;
  }
  case 'subrent':{
    assert(s.bookings.some(b=>b.id===p.bookingId),'Booking not found.');assert(ASSETS[p.asset],'Invalid asset.');const qty=shortage(s,p.bookingId,p.asset);assert(qty>0,'This shortage is already covered.','COVERED',409);assert(!s.subrent.some(r=>r.booking===p.bookingId&&r.asset===p.asset),'A partner request for this shortage already exists.','DUPLICATE_REQUEST',409);
    s.subrent.push({id:`SR-${s.subrent.length+1}`,booking:p.bookingId,asset:p.asset,qty,cost:qty*ASSETS[p.asset].rate,status:'requested',supplier:'Partner rental · demo quote',eta:'17:15'});
    log('Sub-rental requested',`${qty} ${ASSETS[p.asset].unit} · RM ${qty*ASSETS[p.asset].rate}. Supplier and delivery still need confirmation.`,'warning');break;
  }
  case 'subrentStep':{
    const r=s.subrent.find(r=>r.id===p.id);assert(r,'Sub-rental not found.');const next={requested:'confirmed',confirmed:'delivered'}[r.status];assert(p.step===next,'Confirm the supplier before receiving the stock.');r.status=p.step;log(`Sub-rental ${p.step}`,`${r.qty} ${ASSETS[r.asset].unit} · ${r.id}`,p.step==='delivered'?'success':'info');break;
  }
  case 'cameraEvidence':{
    let entry;try{entry=evidenceDraft(s,p);}catch(error){assert(false,error.message);}
    s.evidence=s.evidence||[];
    assert(s.evidence.length<1000,'Evidence journal is full. Export a backup and reset the demo before continuing.');
    s.evidence.unshift({...entry,id:command.id,time,epoch:s.epoch});
    log('Camera check awaiting review',`${entry.batchId||'Unidentified batch'} · ${entry.kind} · Confirm or Fail with crew notes.`, 'info');break;
  }
  case 'reviewEvidence':{
    const e=(s.evidence||[]).find(e=>e.id===p.evidenceId);assert(e,'Camera evidence not found. Rescan after reset.');
    assert(!e.movementId,'Evidence already attached to a saved movement.');
    assert(['confirm','fail'].includes(p.status),'Choose Confirm or Fail.');
    assert(typeof p.notes==='string'&&p.notes.trim().length>=3&&p.notes.length<=1000,'Write crew notes (3–1000 characters).');
    const b=s.batches.find(b=>b.id===p.batchId);assert(b,'Choose a registered batch before saving notes.');
    const matching=e.labels.filter(l=>l.known&&l.id===b.id);
    if(p.status==='confirm'){
      assert(!['camera-error','photo-error'].includes(e.kind),'Camera failure cannot be confirmed. Retake or use a manual check.');
      assert(!e.labels.length||matching.length,'Selected batch does not match any QR in this evidence.');
      assert(Number.isInteger(p.actualCount)&&p.actualCount>=0&&p.actualCount<=10000,'Enter the actual physical count before confirming.');
      assert(p.actualCount===b.qty,'Count differs from manifest. Choose Fail and record a discrepancy; do not confirm.');
    }
    assert(p.actualCount==null||(Number.isInteger(p.actualCount)&&p.actualCount>=0&&p.actualCount<=10000),'Invalid physical count.');
    e.batchId=b.id;e.manifest=b.qty;e.status=p.status;e.notes=p.notes.trim();e.actualCount=p.actualCount??null;e.reviewed=time;
    log(p.status==='confirm'?'Camera evidence confirmed by crew':'Camera evidence failed — review needed',`${b.id} · ${e.notes}`,p.status==='confirm'?'success':'warning');break;
  }
  case 'scan':{
    const b=s.batches.find(b=>b.id===p.batchId);assert(b,'Batch not found. Check the printed code.','NOT_FOUND',404);
    assert(LOCATIONS[p.location]&&['packed','loaded','delivered','setup','collected','returned','cleaning','repair','verified'].includes(p.action),'Choose a valid location and movement.');
    assert(Number.isInteger(p.qty)&&p.qty>=0&&p.qty<=10000,'Enter a non-negative whole count.');
    const permitted={packed:['W'],loaded:['VAN'],delivered:['A','B','C'],setup:['A','B','C'],returned:['W'],cleaning:['W'],repair:['W']};
    assert(!permitted[p.action]||permitted[p.action].includes(p.location),'Movement and location do not match. Use the warehouse for returns/cleaning, Van 02 for loading, or a venue for delivery.');
    if(['delivered','setup'].includes(p.action)&&b.booking){const target=s.bookings.find(x=>x.id===b.booking);assert(p.location===target?.location,'This batch is reserved for a different venue. Use the assigned destination.','WRONG_DESTINATION',409);}
    assert(p.notes==null||(typeof p.notes==='string'&&p.notes.length<=1000),'Movement notes exceed 1000 characters.');
    let evidence;try{evidence=movementGuard(s,b.id,p.qty,p.evidenceId,p.action);}catch(error){assert(false,error.message,'EVIDENCE_REVIEW',409);}
    const mismatch=p.qty!==b.qty;
    if(!mismatch&&p.action==='returned'&&b.booking){const booking=s.bookings.find(x=>x.id===b.booking);assert(booking?.status!=='confirmed','This batch protects an active booking. Return blocked until the booking is completed.','RESERVED',409);}
    const activeTask=s.tasks.find(t=>t.batchId===b.id&&!['delivered','cancelled'].includes(t.status));
    assert(!activeTask,'This batch is in an active transfer. Use the Crew app to record pickup or delivery.','ACTIVE_TRANSFER',409);
    if(mismatch){b.condition='unconfirmed';b.review=`Count ${p.qty} / manifest ${b.qty}. Awaiting crew confirmation.`;}
    else {b.location=p.location;b.condition=p.action==='cleaning'?'cleaning':p.action==='repair'?'repair':p.action==='returned'?'cleaning':p.action==='verified'?'clean':b.condition;if(p.action==='verified')delete b.review;}
    b.lastScan=time;b.lastAction=mismatch?'Count mismatch · awaiting crew confirmation':p.action;
    s.scans.unshift({id:command.id,time,batchId:b.id,qty:p.qty,manifest:b.qty,location:p.location,action:p.action,mismatch,notes:(p.notes||'').trim(),evidenceId:evidence?.id||null,evidenceStatus:evidence?.status||null,evidenceNotes:evidence?.notes||''});
    if(evidence)evidence.movementId=command.id;
    log(mismatch?'Count mismatch · review required':'Batch movement recorded',`${b.id} · counted ${p.qty} / manifest ${b.qty} · ${LOCATIONS[p.location].short}`,mismatch?'warning':'success');break;
  }
  case 'createBooking':{
    assert(typeof p.name==='string'&&p.name.trim().length>=2&&p.name.length<=100,'Event name must be 2–100 characters.');assert(['A','B','C'].includes(p.location),'Select a venue.');
    assert(Number.isInteger(p.start)&&Number.isInteger(p.end)&&p.start>=0&&p.end>p.start&&p.end<=7*1440,'Invalid event window.');
    assert(Object.keys(p.demand||{}).length>0&&Object.entries(p.demand).every(([a,q])=>ASSETS[a]&&Number.isInteger(q)&&q>0&&q<=10000),'Enter a positive whole quantity.');
    const allocation=[];
    for(const [a,q] of Object.entries(p.demand)){
      const free=s.batches.filter(b=>b.asset===a&&b.condition==='clean'&&b.location==='W'&&!b.booking&&!s.tasks.some(t=>t.batchId===b.id&&!['delivered','cancelled'].includes(t.status)));
      assert(free.reduce((n,b)=>n+b.qty,0)>=q,`${ASSETS[a].name}: only ${free.reduce((n,b)=>n+b.qty,0)} uncommitted warehouse units. Booking blocked; existing reservations stay protected.`,'BOOKING_CONFLICT',409);
      allocation.push({a,q,free});
    }
    const id=`E-${command.id.slice(0,6)}`;const start=p.start%1440; const days=['Friday','Saturday','Sunday','Monday','Tuesday','Wednesday','Thursday'];
    s.bookings.push({id,name:p.name.trim(),location:p.location,type:'Private event',day:days[Math.floor(p.start/1440)],start:p.start,end:p.end,setup:fmtMinutes(Math.max(0,start-60)),time:`${fmtMinutes(start)}–${fmtMinutes(p.end%1440)}`,demand:p.demand,status:'confirmed'});
    for(const {q,free} of allocation){let remain=q;for(const b of free){if(!remain)break;const take=Math.min(remain,b.qty);if(take===b.qty)b.booking=id;else{b.qty-=take;s.batches.push({...b,id:`${b.id}-${id}`,qty:take,booking:id});}remain-=take;}}
    log('Booking confirmed',`${p.name.trim()} · stock reserved without reusing another booking’s batches.`,'success');break;
  }
  default:throw new DomainError('Unknown command.');
 }
 s.processed=[...s.processed,command.id].slice(-5000);s.revision=current.revision+1;s.activity=s.activity.slice(0,300);return s;
}
