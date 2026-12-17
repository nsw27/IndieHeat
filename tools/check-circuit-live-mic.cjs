const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
function cut(a,b){
 const i=source.indexOf(a),z=source.indexOf(b,i+a.length);assert.ok(i>=0&&z>i,a);return source.slice(i,z);
}
class El{
 constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.style={};}
 append(...nodes){this.children.push(...nodes);}
 replaceChildren(...nodes){this.children=nodes;}
 setAttribute(k,v){this[k]=v;}
 querySelector(tag){return this.children.find(n=>n.tag===tag)||this.children.map(n=>n.querySelector?.(tag)).find(Boolean)||null;}
 focus(){}
}
const box=new El('main'), dialogue=new El('p');
const c=vm.createContext({s:null,CIRCUIT_PATHS:{},CIRCUIT_TRIALS:{},OPP_CALLERS:{'Shane Danger':'showboat','The Accountant':'veteran','Rocco Steel':'bully','Nate Vale':'veteran',Connor:'showboat','Cal Mercer':'showboat'},
 OPPS:['Shane Danger','The Accountant','Rocco Steel'],
 circuitMirror:(name,state)=>name===state.circuit.mirror, boutLimit:(x,n)=>Math.max(0,Math.min(n,x)),playCues(){},
 R:it=>it,L:it=>it,curStage:()=>6,countryArrivalCosts:()=>({money:40,body:0,wind:0}),
 showTripPaidLine:()=>'',showCallPrepRead:()=>'',applyShowCallPrep:()=>'',recordCircuitApproach:()=>null,
 settlePolitics:()=>({head:'The agreed result',txt:'You both know the call.'}),entranceMicQueue:()=>[],partyScreenContext:x=>x.ctx,
 contButton:(name,fn)=>Object.assign(new El('button'),{textContent:name,onclick:fn}), nextQ(){},updateBars(){},
 renderQ:()=>c.api.renderCircuitMic(c.s.q[c.s.qi]), choiceStatLabels:()=>[],appendChoiceImpacts(){},
 document:{createElement:tag=>new El(tag)},$:(id)=>id==='choices'?box:dialogue,stopTyping(){},hideRight(){},
 billedName:()=> 'Wrestler Name',portraitPath:()=> 'assets/player.webp',opponentArtwork:()=> 'assets/opp.webp',
 opponentFace:()=> 'opp',artworkURL:x=>x});
vm.runInContext(cut('const CIRCUIT_MONTHS','const CIRCUIT_PATHS')+
 cut('function circuitRunRead','function circuitRecordProof')+
 cut('const CIRCUIT_MIC_CHOICES','const CIRCUIT_PERSONAS')+
 cut('function circuitReturnOpponent','/* ---------- Text pools')+
 cut('function takeShowCall','// Live mic battles')+
 cut('function entranceMicChips','function validMicQueueItem')+
 '\napi={takeShowCall,renderCircuitMic,circuitMicQueue,validCircuitMicQueueItem,applyCircuitMicChoice,validCircuitRoad,bookingOpponentPool,circuitReturnOpponent,circuitMicFallout,circuitRunRead};',c);
const A=c.api;
const newState=(month=4)=>({
 monthN:month,mode:'month',mon:175,bod:63,ca:99,rp:25,peers:{},f:{},log:[],mo:{cal:[{},{},{},{}],played:0},
 q:[],qi:0,circuit:{season:12,seed:931,shows:3,venues:['awf','av','bcw'],arrears:0}
});
const newBout=(month=4,opp='Shane Danger')=>({t:'bout',opp,w:2,venue:'av',vague:false,ctx:{loc:'Framehouse',bg:'show'},
 b:{circuitHeadline:month,caller:'showboat',finish:'loss',heat:2,trust:2}});
const clean={won:false,fumbled:false,changedFinish:false};
const row=(key)=>box.children[0].children[3].children.find(b=>b.dataset.circuitMicChoice===key);
for (const key of ['respect','rival','selfish']){
 const st=newState(); const b=newBout(); const call={t:'call',bout:b,w:b.w,ctx:b.ctx,fare:15};
 st.q=[call];c.s=st;
 // Respect the real entry point; renderQ's first call still displays the ordinary arrival receipt.
 c.renderQ=()=>{if(st.q[st.qi].t==='circuit-mic')A.renderCircuitMic(st.q[st.qi]);};
 A.takeShowCall(call,'talk');
 assert.deepEqual(st.q.map(it=>it.t),[undefined,'circuit-mic','bout']);
 assert.equal(st.mo.played,1);
 st.qi=1; c.renderQ();
 const it=st.q[1];
 assert.ok(A.validCircuitMicQueueItem(it,st));assert.equal(box.children[0].className,'circuit-live-mic');
 const initial=[b.b.heat,b.b.trust];
 const button=row(key);assert.ok(button);button.onclick();
 const arc=st.circuit.micArc;assert.equal(arc.tone,key);assert.equal(arc.started,4);
 assert.equal(st.peers[arc.opponent],key==='respect'?'trusted':'overruled');
 assert.deepEqual([b.b.heat-initial[0],b.b.trust-initial[1]],{respect:[0,1],rival:[2,-1],selfish:[1,-2]}[key]);
 assert.equal(st.ca,key==='selfish'?100:99);assert.equal(st.rp,key==='selfish'?24:25);
 assert.equal(A.applyCircuitMicChoice(st,it,b,key),false,'double clicks cannot award twice');
 assert.ok(A.validCircuitMicQueueItem(it,st));assert.ok(A.validCircuitRoad(st.circuit,st));
 const reload=JSON.parse(JSON.stringify(st));assert.ok(A.validCircuitMicQueueItem(reload.q[1],reload));
 assert.equal(A.validCircuitMicQueueItem({...reload.q[1],answer:'invented'},reload),false);
 assert.match(A.circuitRunRead(st).micLine,/Shane Danger/);
 assert.equal(b.b.finish,'loss','promo must not change a booked finish');
 box.children[0].children[3].children[0].onclick();
 assert.equal(st.q[st.qi],b);assert.match(A.circuitMicFallout(st,b,clean),/again|clip/i);
 st.monthN=9;
 assert.equal(A.circuitReturnOpponent(st,A.bookingOpponentPool(st,'av'),'Tex Wilde'),'');
 // A player who skipped month ten can still get the advertised return.
 st.monthN=11;
 assert.equal(A.circuitReturnOpponent(st,A.bookingOpponentPool(st,'av'),arc.opponent),arc.opponent);
 const late=newBout(11);
 const newMic=A.circuitMicQueue(late)[0];
 assert.ok(newMic);assert.equal(newMic.beat,'return');st.q=[newMic,late];st.qi=0;
 c.renderQ();row('respect').onclick();
 assert.equal(arc.returned,11);assert.equal(arc.answer,'respect');
 assert.ok(A.validCircuitMicQueueItem(newMic,st));assert.ok(A.validCircuitRoad(st.circuit,st));
 const after=A.circuitMicFallout(st,late,clean);
 assert.match(after,/hand/);assert.equal(arc.resolved,'clean');assert.equal(st.peers[arc.opponent],'trusted');
 assert.equal(A.circuitMicQueue(late).length,0);
 assert.equal(late.b.finish,'loss');
 assert.ok(A.validCircuitRoad(st.circuit,st));
 assert.equal(A.validCircuitRoad({...st.circuit,micArc:{...arc,returned:6}},st),false);
}
const legacy=newState(3);legacy.circuit={shows:3,venues:['awf']};c.s=legacy;
assert.equal(A.circuitMicQueue(newBout(3)).length,0);
const story={...newState(),circuit:undefined};c.s=story;assert.equal(A.circuitMicQueue(newBout()).length,0);
const state=newState(10);state.circuit.mirror='Shane Danger';state.circuit.micArc={opponent:'Shane Danger',started:4,tone:'rival'};
assert.equal(A.validCircuitRoad(state.circuit,state),false);
assert.ok(!A.bookingOpponentPool(state,'av').includes('Shane Danger'));
assert.equal(A.circuitReturnOpponent({...state,peers:{},circuit:{...state.circuit,worked:[]}},A.bookingOpponentPool(state,'av'),'Tex Wilde'),'');
assert.match(source,/\bgenShow\(w\)[\s\S]*?circuitReturnOpponent\(s,opponents,previous\)/);
assert.match(source,/validCircuitMicQueueItem\(i,x\)/);
console.log('Circuit live mic: entry via actual pre-show call; all three choices, capped effects, save/reload, booked finish, late return after missed date, character mirror and legacy isolation passed.');
