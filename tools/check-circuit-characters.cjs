const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path');
const html=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8');
const cut=(a,b)=>{const start=html.indexOf(a),end=html.indexOf(b,start+a.length);assert.ok(start>=0&&end>start,a);return html.slice(start,end);};
const c=vm.createContext({s:null,billedName:s=>s.ringName||s.name,boutLimit:(x,max)=>Math.max(0,Math.min(max,x))});
vm.runInContext(cut('const CIRCUIT_MONTHS','const CIRCUIT_UNLOCK_KEY')+
 cut('function circuitWrestlerStand','function circuitWrestlerDown')+
 cut('function circuitRunRead','/* =====================================================================')+
 cut('const CIRCUIT_APPROACHES','function showCallChoiceRead')+
 '\napi={CIRCUIT_ROSTER,circuitEnding,circuitPersona,recordCircuitApproach,validCircuitRoad};',c);
const A=c.api;
const state=()=>({circuit:{season:12,arrears:0,shows:9,venues:['bcw','awf','av','pcyc'],wrestler:'original',path:'heat',marks:['Nate Vale','Cal Mercer'],worked:['Nate Vale','Cal Mercer']},peers:{},name:'River',ringName:'Hard Reset',monthN:12,mon:80,bod:70});
const s=state();const b={circuitHeadline:1,trust:2,heat:5,finish:'loss'};
assert.equal(A.recordCircuitApproach(s,b,'Tex Wilde','circuit-heel').persona,'heel');
assert.deepEqual([b.heat,b.trust,b.finish],[6,1,'loss']);
assert.equal(A.recordCircuitApproach(s,b,'Tex Wilde','circuit-selfish'),null);
assert.equal(A.circuitPersona(s),'heel');
const selfish=A.recordCircuitApproach(s,{...b,circuitHeadline:2},'Tex Wilde','circuit-selfish');
assert.deepEqual([selfish.appeal,selfish.rep,s.peers['Tex Wilde']],[2,-1,'overruled']);
assert.equal(A.circuitPersona(s),'selfish','most recent breaks ties');
A.recordCircuitApproach(s,{...b,circuitHeadline:3},'Tex Wilde','fire');
A.recordCircuitApproach(s,{...b,circuitHeadline:4},'Tex Wilde','fire');
assert.equal(A.circuitPersona(s),'face');
A.recordCircuitApproach(s,{...b,circuitHeadline:5},'Tex Wilde','talk');
assert.deepEqual([s.circuit.personas[1],s.circuit.personas[5]],['heel','pro']);
assert.ok(A.validCircuitRoad(JSON.parse(JSON.stringify(s.circuit)),s));
assert.equal(A.validCircuitRoad({...s.circuit,personas:{13:'heel'}},s),false);
assert.equal(A.validCircuitRoad({...s.circuit,personas:{1:'bogus'}},s),false);
for(const persona of ['face','heel','selfish','pro']){
  const assets=new Set(), goodLines=new Set(), localLines=new Set();
  for(const [key,entry] of Object.entries(A.CIRCUIT_ROSTER)){
    c.s=state();c.s.circuit.wrestler=key;c.s.name=entry.name;c.s.ringName=key==='original'?'Hard Reset':'';
    const base=()=>A.circuitEnding();
    c.s.circuit.personas={12:persona};Object.assign(c.s.circuit,{war:'signed',trial:'merc'});
    const signed=base();
    assert.equal(signed.title,'Booked at WAR');assert.match(signed.circuitGraphic.status,/WAR/);
    assert.equal(signed.circuitGraphic.name,c.s.ringName||entry.name);
    assets.add(signed.art);goodLines.add(signed.kick+' '+signed.text);
    Object.assign(c.s.circuit,{war:'passed-over'});
    const local=base();assert.notEqual(local.text,signed.text);localLines.add(local.kick+' '+local.text);
  }
  for(const unique of [assets,goodLines,localLines])assert.equal(unique.size,Object.keys(A.CIRCUIT_ROSTER).length);
}
assert.ok(html.includes("angle?.appeal?{ca:angle.appeal,rp:angle.rep}"));
assert.ok(html.includes("b.circuitPersona==='heel'"));
console.log('All seventeen character posters and ending pairs, earned alignment, no duplicate credit, booking protection, caps, and selfish consequences passed.');
