const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const from=(name)=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const src=from('index.html');
const c=vm.createContext({});
vm.runInContext(from('bout.js')+'\napi={startBout,boutOptions,nextBoutPhase,boutPhaseOrder,matchChoiceReadout,wrestleBeat};',c);
const E=c.api;
const make=(over={})=>Object.assign(E.startBout({body:80,caller:'veteran',finish:'win'}),{
  phase:2,sixBeat:true,ropeRunEnabled:true,format:'feature',ring:'standard',wind:5,heat:2,trust:3,
  position:'centre',bushidoGear:true,...over
});
const preview=(b,key)=>E.matchChoiceReadout(b,key);
const change=(readout,name)=>readout.impacts.find(i=>i.name===name)?.value??0;
const advance=b=>{b.phase=b.last.holdPhase?b.phase:E.nextBoutPhase(b);b.last=null;};
const go=(b,key)=>{assert.ok(E.wrestleBeat(b,key,{random:()=>.99}));advance(b);};
for(const key of ['rebound-catch','rebound-clothesline','rebound-dropkick']){
  const b=make();
  const before=JSON.stringify(b);
  assert.equal(preview(b,'rebound-send').next,'rebound');
  assert.equal(JSON.stringify(b),before);
  go(b,'rebound-send');assert.equal(b.phase,2);assert.equal(b.reboundRun,'incoming');
  const read=preview(b,key);
  const catchHold=key==='rebound-catch',line=key==='rebound-clothesline', grounded=catchHold||line;
  assert.equal(read.next,grounded?'near-fall':'skip-near-fall');
  assert.equal(change(read,'Crowd'),catchHold?1:line?2:3);
  assert.equal(change(read,'Stamina'),catchHold?1:line?-1:-2);
  assert.equal(change(read,'Trust'),catchHold?1:0);
  assert.equal(read.body.max,grounded?0:1);
  go(b,key);assert.equal(b.wear,read.body.max);assert.equal(b.phase,grounded?4:3);
  assert.equal(E.boutPhaseOrder(b).includes(4),grounded);
  assert.equal(b.finish,'win');
  if(line)assert.equal(b.position,'centre');
  if(!grounded) {
    assert.equal(change(preview(b,'safe-singles'),'Base Rep'),1);
    assert.deepEqual(Array.from(E.boutOptions(b),([key])=>key),['centre-cover','safe-singles']);
    const full=JSON.parse(JSON.stringify(b));
    assert.ok(E.wrestleBeat(full,'centre-cover'));assert.equal(full.position,'centre');
    assert.equal(full.wind,b.wind-1);assert.equal(full.last.result,null);
    assert.ok(E.wrestleBeat(b,'safe-singles'));assert.equal(b.last.result.won,true);
    assert.equal(b.position,'centre');assert.equal(b.wind,2);
  }
}
const locked=make({trust:2,reboundRun:'incoming'});
assert.deepEqual(Array.from(E.boutOptions(locked),([key])=>key),['rebound-catch','rebound-clothesline']);
assert.match(E.boutOptions(locked,{includeLocked:true}).find(([key])=>key==='rebound-dropkick')[2].join(' '),/Trust 2\/3/);
assert.deepEqual(Array.from(E.boutOptions(make({restricted:true,reboundRun:'incoming'})),([key])=>key),['rebound-catch']);
const capped=make({heat:6,trust:4,wind:6,reboundRun:'incoming'});
assert.equal(change(preview(capped,'rebound-catch'),'Crowd'),-1);
assert.equal(change(preview(capped,'rebound-catch'),'Trust'),0);
assert.equal(change(preview(capped,'rebound-catch'),'Stamina'),0);
const index=src.indexOf('function ringSpriteBeat('),end=src.indexOf('function resultIsHeelKick',index);
vm.runInContext(src.slice(index,end)+'\nsprite=ringSpriteBeat;',c);
for(const [move,beat] of [['rebound-send','to-far-ropes'],['rebound-catch','rebound-catch']]){
 const last={move,motion:'lock'};
 assert.equal(c.sprite({},last,{animate:true}),beat);
 for(const opts of [{animate:true,quiet:true},{animate:true,turn:true},{animate:false}]){
   assert.equal(c.sprite({},last,opts),'');
 }
 assert.equal(c.sprite({},{...last,injuryAlert:true},{animate:true}),'');
 assert.ok(src.includes('data-sprite-beat="'+beat+'"'));
}
assert.match(src,/move-next-beat[\s\S]*?Next: finish · Skip the near fall/);
assert.match(src,/Skipped to go straight to the finish/);
const art=fs.readFileSync(path.join(__dirname,'../assets/comic-moves/bushido-rebound-catch.webp'));
assert.equal(art.toString('ascii',8,12),'WEBP');
assert.match(from('comic-hud.js'),/bushido && key==='rebound-catch'\) panel='bushido-rebound-catch'/);
for(const [,js] of src.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi))new vm.Script(js);
console.log('Rebound routes, read-only preview, exact stats, cap handling, booked winner, art and animation guards passed.');
