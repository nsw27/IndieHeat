const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict'),path=require('node:path');
const source=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8');
const cut=(a,b)=>{const i=source.indexOf(a),z=source.indexOf(b,i+a.length);assert.ok(i>=0&&z>i,a);return source.slice(i,z);};
const c=vm.createContext({s:null,busy:false,typing:false,curStage:()=>6,R:r=>({t:'res',...r}),L:(who,txt)=>({t:'line',who,txt}),show(){},save(){},
 T:{board1:'Pick dates',board:['Board'],bills:['Bills'],idle:['Idle'],broke:'Short',monthDone:['Done']},NUMW:['one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'],
 pick:(_k,arr)=>arr[0],genOffers(){throw Error('Annual calendar must not use random offers');},CIRCUIT_TRAINEES:{},settleGymDues:()=>({dues:0,paid:0}),
 afterMatchContext:x=>x});
vm.runInContext(cut('const CIRCUIT_MONTHS','const CIRCUIT_ROSTER')+
 cut('function circuitRunRead','function gymDues')+
 cut('function openMonth','function offerLabel')+
 cut('function lockMonth','function closeMonth')+
 cut('function genMonthEnd','/* ---------- Sound ---------- */')+
 '\napi={circuitHeadline,validCircuitHeadline,openMonth,lockMonth,circuitYear,circuitMonths,circuitRunRead,circuitHeadlineEnvelope,genMonthEnd,validCircuitRoad};',c);
const A=c.api;
const state={monthN:0,mode:null,mon:140,bod:85,known:{},last:{},rel:{},rp:18,ca:8,f:{},log:[],tuition:0,
 circuit:{season:12,arrears:0,path:'craft',marks:['Cal Mercer','Rocco Steel'],worked:['Cal Mercer','Rocco Steel'],shows:0,venues:[]}};
c.s=state;
const names=new Set(), venues=new Set();
for(let month=1;month<=12;month++){
 A.openMonth();
 assert.equal(state.monthN,month);
 assert.equal(state.mo.offers.length,1);
 const card=state.mo.offers[0];
 assert.equal(card.headline,month);assert.ok(A.validCircuitHeadline(card,month));assert.equal(A.validCircuitHeadline({...card,pay:1},month),false);
 names.add(card.name);venues.add(card.v);
 // Exercise a skipped card as well as ordinary booked months.
 const booked=month!==5;
 if(booked)state.mo.picked.push(card.id);
 c.busy=false;A.lockMonth();
 assert.equal(state.mode,'month');
 assert.equal(state.q.filter(x=>x.t==='gap').length,4);
 assert.equal(state.q.filter(x=>x.t==='show').length,Number(booked));
 if(booked)assert.equal(state.q.find(x=>x.t==='show').w,card.w);
 assert.equal(state.q.at(-1).t,'monthEnd');
 const item={b:{circuitHeadline:month},venue:card.v,w:card.w,ctx:{loc:card.name}};
 assert.equal(A.circuitHeadlineEnvelope(item).e.mon,card.pay);
 assert.equal(A.circuitHeadlineEnvelope(item,true).paySlip.gross,card.pay);
 assert.ok(JSON.parse(JSON.stringify(state.mo)).offers[0].headline===month);
}
assert.equal(names.size,12);assert.ok(venues.size>=4);assert.equal(A.circuitHeadline(13),null);
state.mon=10;
assert.equal(A.genMonthEnd()[0].e.mon,-10);assert.equal(state.circuit.arrears,95);
state.mon=240;
assert.equal(A.genMonthEnd()[0].e.mon,-200);assert.equal(state.circuit.arrears,0);
state.circuit.venues=[...venues].slice(0,4);state.circuit.shows=8;
assert.equal(A.circuitRunRead(state).goalMet,false);
state.circuit.shows=9;assert.equal(A.circuitRunRead(state).goalMet,true);
state.circuit.arrears=1;assert.equal(A.circuitRunRead(state).goalMet,false);
assert.equal(A.circuitMonths({circuit:{}}),3);
assert.match(source,/e:s\.circuit \? \(circuitYear\(s\)\?\{sk:1\}/);
console.log('Twelve headline boards, four prep weeks each, skip/accept, envelopes, carried bills, nine-show WAR bar and legacy three-month saves passed.');
