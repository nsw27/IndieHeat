const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {resolve}=require('node:path');
const source=fs.readFileSync(resolve(__dirname,'../bout.js'),'utf8');
const c=vm.createContext({});
vm.runInContext(source+String.raw`
this.tests=()=>{
  const make=(over={})=>Object.assign(startBout({body:70,finish:'win',caller:'veteran'}),{sixBeat:true,wind:4,trust:3,...over});
  const step=(b,move)=>{
    if(!boutOptions(b).some(([key])=>key===move))throw Error('Missing '+move+' at '+b.phase+'; '+boutOptions(b).map(x=>x[0]));
    if(!wrestleBeat(b,move,{random:()=>.1}))throw Error('Rejected '+move);
    const snap=JSON.parse(JSON.stringify(b));
    return {phase:b.phase,move,motion:b.last.motion,result:b.last.result,heat:b.heat,wind:b.wind,trust:b.trust,wear:b.wear,
      next:b.last.result?null:nextBoutPhase(snap),text:b.last.text};
  };
  const trace=(b,calls)=>calls.map(move=>{
    const row=step(b,move);
    if(row.next!=null){b.last=null;b.phase=row.next;}
    return row;
  });
  const lawn={format:'sprint',carny:'party',production:'curfew',ring:'tight',heat:1};
  const birthday=trace(make(lawn),['lock','party-gentle','lawn-hope-reach','lawn-cut-breathe','lawn-comeback','safe-singles']);
  const short=trace(make({format:'sprint',production:'camera'}),['frame-open','ropes','hope-reach','cut-breathe','flash','safe-singles']);
  const feature=trace(make({format:'feature'}),['lock','ropes','hope-reach','cut-rest','flash','give-two','safe-singles']);
  const tag=make();startTag(tag,3,'steady');
  const tagTrace=trace(tag,['pair-johnny','pair-ref','pair-hope-signal','pair-cutoff-sell','pair-stay','pair-simple']);
  const injury=make({...lawn,phase:5,inRingInjury:{site:'back',kind:'modify'}});
  const now=step(injury,'injury-adjust');
  const bookedLoss=trace(make({...lawn,finish:'loss'}),['party-high-five','party-gentle','lawn-hope-reach','lawn-cut-breathe','wrap','safe-singles']);
  return {birthday,short,feature,tagTrace,now,bookedLoss,
    restricted:boutPhaseOrder(make({format:'sprint',careerAccess:{restricted:true}})),
    lowBodyLawn:boutPhaseOrder(make({...lawn,careerAccess:{restricted:true}})),
    medicalLawn:boutPhaseOrder(make({...lawn,restricted:true})),
    rumble:boutPhaseOrder(make({format:'rumble'})),
    legacy:boutPhaseOrder(make({...lawn,sixBeat:false})),
    authored:boutPhaseOrder(make({format:'sprint',storySpot:'recoveryHeel'})),
    legacyFinish:step(make({...lawn,phase:3}),'safe-singles')};
};`,c);
const r=JSON.parse(JSON.stringify(c.tests()));
for(const key of ['birthday','short','tagTrace','bookedLoss']){
  assert.deepEqual(r[key].map(x=>x.phase),[0,1,5,6,2,3],key);
  assert.equal(r[key].filter(x=>x.result).length,1,key+' only ends at finish');
}
assert.equal(r.birthday.at(-1).result.won,true);
assert.ok(r.birthday[2].heat>r.birthday[1].heat || r.birthday[2].trust>=r.birthday[1].trust);
assert.ok(r.birthday[3].wind>r.birthday[2].wind);
assert.equal(r.birthday[4].motion,'strike');
assert.equal(r.bookedLoss.at(-1).result.won,false);
assert.equal(r.legacyFinish.result.won,true);
assert.deepEqual(r.feature.map(x=>x.phase),[0,1,5,6,2,4,3]);
assert.equal(r.feature[5].motion,'near-you');
assert.ok(!r.feature[5].result,'A near fall is not a finish.');
for(const key of ['restricted','medicalLawn','rumble','authored','legacy'])assert.deepEqual(r[key],[0,1,3],key);
assert.deepEqual(r.lowBodyLawn,[0,1,5,6,2,3]);
assert.equal(r.now.result.won,true,'Injury adjustment preserves booked winner');
console.log('Short lawn, camera, standard tags and featured matches all play real exchanges; near fall, legacy, curfew and injury exits checked.');
