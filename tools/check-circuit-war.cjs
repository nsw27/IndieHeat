const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm'), path=require('node:path');
const read=x=>fs.readFileSync(path.resolve(__dirname,'..',x),'utf8');
const html=read('index.html');
const cut=(a,b)=>{const start=html.indexOf(a),end=html.indexOf(b,start+a.length);assert.ok(start>=0&&end>start,a);return html.slice(start,end);};
const el=()=>({children:[],append(...xs){this.children.push(...xs);},replaceChildren(){this.children=[];}});
const nodes=Object.fromEntries(['choices','dialogue','speaker'].map(k=>[k,el()]));
let screens=0, endings=0;
const c=vm.createContext({$:(key)=>nodes[key],document:{createElement:el},hideRight(){},setLeft(){},setDesk(){},
 typeText(){},appendChoiceImpacts(){},renderQ(){screens++;},ending(){endings++;},s:null,curStage:()=>6,storyBaseStamina:()=>4,bumpFatigue:()=>false,
 matchStatAccess:args=>args,injuryRestrictions:()=>({}), R:row=>({t:'res',...row})});
vm.runInContext(read('bout.js')+cut('const CIRCUIT_MONTHS','const CIRCUIT_ROSTER')
 +cut('function circuitRunRead','/* =====================================================================')
 +cut('function makeBout','const ADULT_RINGSIDE')
 +'\napi={circuitRunRead,circuitKeptFinish,circuitRecordProof,makeCircuitTrial,circuitTrialRecap,renderCircuitWar,circuitWarContext,circuitTrialKeys,removeSavedTrialMirror,validCircuitRoad,circuitEnding,boutOptions,wrestleBeat,nextBoutPhase,matchBodyBill};',c);
const A=c.api;
const ready=(path)=>({wrestler:'cal',shows:4,venues:['av','awf','pcyc'],...(path?{path,worked:[],marks:[]}:{})});
for(const [path,b,wear] of [['craft',{trust:3,heat:1},6],['heat',{trust:1,heat:4},6],['grit',{trust:1,heat:1},4]]){
 const run=ready(path), state={circuit:run,monthN:3,mon:0,bod:35};
 const bout={opp:'Nate Vale',b:{...b,finish:'loss'}};
 assert.equal(A.circuitRunRead(state).goalMet,false);
 assert.equal(A.circuitRecordProof(run,bout,{won:true,changedFinish:true},wear),'');
 assert.equal(A.circuitRecordProof(run,bout,{won:false,method:'medical'},wear),'');
 assert.match(A.circuitRecordProof(run,bout,{won:false},wear),/proof 1\/2/);
 assert.equal(A.circuitRecordProof(run,bout,{won:false},wear),'','Same opponent cannot count twice');
 assert.match(A.circuitRecordProof(run,{...bout,opp:'Rocco Steel'},{won:false},wear),/proof 2\/2/);
 assert.equal(A.circuitRunRead(state).goalMet,true);
 for(const [key,value] of [['mon',-1],['bod',34]])assert.equal(A.circuitRunRead({...state,[key]:value}).goalMet,false);
 assert.equal(A.validCircuitRoad(JSON.parse(JSON.stringify(run)),state),true);
 assert.equal(A.validCircuitRoad({...run,marks:['Unknown']},state),false);
}
const legacy={circuit:ready(),monthN:3,mon:0,bod:35};
assert.equal(A.circuitRunRead(legacy).goalMet,true);
assert.equal(A.validCircuitRoad(legacy.circuit,legacy),true);
for(const key of ['bushido','merc']){
 c.s={...legacy,injuries:{},circuit:{...ready(),war:'wrestling',trial:key},bod:80};
 const it=A.makeCircuitTrial(key);
 assert.equal(it.b.format,'feature');assert.equal(it.b.finish,key==='bushido'?'loss':'win');
 assert.equal(A.validCircuitRoad(JSON.parse(JSON.stringify(c.s.circuit)),c.s),true);
 let solved=null, failed=null;
 const seen=new Set();
 function path(b,seq) {
   if(solved&&failed || seq.length>14 || seen.size>35000)return;
   const id=JSON.stringify(b);if(seen.has(id))return;seen.add(id);
   for(const [choice] of A.boutOptions(b)) {
     const next=JSON.parse(JSON.stringify(b));
     if(!A.wrestleBeat(next,choice,{random:()=>.05}) || !next.last)continue;
     const res=next.last.result;
     if(res){
       const local={circuit:{...c.s.circuit}};
       A.circuitTrialRecap(local,{...it,b:next},res,A.matchBodyBill(next,{result:res}));
       if(local.circuit.war==='signed')solved=solved||[...seq,choice];
       else failed=failed||[...seq,choice];
       continue;
     }
     next.phase=next.last.holdPhase?next.phase:A.nextBoutPhase(next);next.last=null;
     path(next,[...seq,choice]);
   }
 }
 path(it.b,[]);
 assert.ok(solved,key+' should be signable by actual ring choices');
 assert.ok(failed,key+' can miss its tryout');
 const good={won:key==='merc'};
 const accepted=A.circuitTrialRecap(c.s,{...it,b:{...it.b,heat:4,trust:3}},good,4);
 assert.equal(c.s.circuit.war,'signed');assert.equal(accepted.e.bod,-4);
 assert.equal(c.s.circuit.shows,4,'The tryout is not an ordinary booking');
 assert.equal(A.circuitEnding().title,'Booked at WAR');
 A.circuitTrialRecap(c.s,it,{won:false,method:'medical'},3);
 assert.equal(c.s.circuit.war,'passed-over');
 assert.match(A.circuitEnding().title,/locals/);
 console.log(key+' playable signing sequence: '+solved.join(' → '));
}
for(const [index,expected] of [[0,'bushido'],[1,'merc'],[2,'declined']]){
 const invitation={t:'circuit-war',ctx:A.circuitWarContext()};
 c.s={...legacy,circuit:{...ready(),war:'invited'},q:[invitation],qi:0,injuries:{}};
 A.renderCircuitWar(invitation);
 assert.equal(nodes.choices.children.length,3);
 nodes.choices.children[index].onclick();
 if(index<2){
   assert.notEqual(c.s.q[0],invitation);
   assert.equal(c.s.q[0].b.warTrial,expected);
   assert.equal(c.s.circuit.war,'wrestling');
 } else assert.equal(c.s.circuit.war,expected);
}
assert.equal(screens,2);assert.equal(endings,1);
for(const [wrestler,trialKeys] of [['original',['tex','merc']],['bushido',['tex','merc']],['merc',['bushido','rocco']],['tex',['bushido','merc']]]){
 c.s={...legacy,injuries:{},circuit:{...ready(),wrestler,war:'invited'}};
 assert.deepEqual([...A.circuitTrialKeys(c.s)],trialKeys);
 for(const key of ['bushido','merc','rocco','tex']){
   const bout=A.makeCircuitTrial(key);
   assert.equal(!!bout,trialKeys.includes(key));
   if(bout){
     assert.notEqual(bout.b.mask,true,'Circuit gear is not a hidden second booking');
     assert.equal(bout.b.finish,key==='tex'||key==='bushido'?'loss':'win');
   }
 }
}
const old={opp:'Bushido',t:'bout',b:{warTrial:'bushido',phase:2,trust:3,heat:5,finish:'loss'}};
c.s={...legacy,qi:0,q:[old],circuit:{...ready(),wrestler:'original',war:'wrestling',trial:'bushido'}};
A.removeSavedTrialMirror(c.s);
assert.equal(c.s.circuit.trial,'tex');assert.equal(old.opp,'Tex Wilde');assert.equal(old.b.phase,2);assert.equal(old.b.heat,5);
assert.equal(A.validCircuitRoad(c.s.circuit,c.s),true);
assert.ok(html.includes("s.circuit?.war==='signed' || !s.circuit"));
for(const [,js] of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi))new vm.Script(js);
console.log('Paths, venue/cash/Body gates, no repeat credit, both playable trial endings and legacy save shape passed.');
