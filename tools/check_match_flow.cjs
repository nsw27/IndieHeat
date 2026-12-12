// node tools/check_match_flow.cjs (no dependencies).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname,'..','bout.js'),'utf8');
const match = vm.runInNewContext(source+'\n({startBout, boutOptions, boutCue, wrestleBeat, nextBoutPhase, heelMayCut})');
const {startBout,boutOptions,boutCue,wrestleBeat,nextBoutPhase,heelMayCut} = match;
function step(b, key) {
  assert.ok(wrestleBeat(b,key), 'Unavailable '+key+' at phase '+b.phase);
  const last = b.last;
  if (!last.result) b.phase = last.holdPhase ? b.phase : nextBoutPhase(b);
  b.last = null;
  return last;
}
const options = b => boutOptions(b).map(([key])=>key);
const start = (extra={}) => Object.assign(startBout({body:75,finish:'loss',caller:'veteran'}), extra);

for (const [format,wanted] of [[null,[0,1,2,3]],['feature',[0,1,2,4,3]],['timed',[0,1,2,3]],['sprint',[0,1,3]]]) {
  const b = start({format,finish:format==='timed'?'draw':'loss'});
  const seen = [];
  for (const k of wanted) { seen.push(b.phase); assert.equal(b.phase,k); step(b,{0:'lock',1:format==='sprint'?'turn-sell':'sell',2:'flash',4:'give-two',3:format==='timed'?'bell':'booked'}[k]); }
  assert.deepEqual(seen,wanted);
  assert.equal(b.cutoffState,undefined);
}

for (const finish of ['loss','win']) {
  const regular = start({heelCut:true,format:'feature',finish});
  step(regular,'lock'); step(regular,'sell');
  assert.match(boutCue(regular), /finish already/);
  const interruption = step(regular,'give-hope');
  assert.equal(regular.phase,2);
  assert.equal(interruption.holdPhase,true);
  assert.equal(interruption.result,null);
  assert.match(interruption.text,/hope spot, not a comeback/);
  assert.doesNotMatch(options(regular).join(),/give-hope|trained|audible/);
  const recovered = step(regular,'ask-opening');
  assert.match(recovered.text,/gives it to you/);
  assert.equal(regular.phase,4);
  step(regular,'give-two');
  assert.equal(step(regular,'booked').result.won,finish==='win');
}

const tex = start({storySpot:'veteran',agreedAdjustment:true,heat:3,phase:2});
assert.equal(step(tex,'call-comeback').holdPhase,false);
assert.equal(tex.delivered,true);
assert.equal(tex.phase,3);

for (const recovery of ['quick-counter','ask-opening','concede-cut']) {
  const low = start({format:'feature',heelCut:true,phase:2,wind:0,trust:0});
  assert.equal(step(low,'call-comeback').holdPhase,true);
  assert.ok(options(low).includes(recovery));
  assert.equal(step(low,recovery).holdPhase,false);
  assert.equal(low.phase,3);
  assert.equal(low.delivered!==true,true);
  assert.equal(step(low,'booked').result.won,false);
}

for (const block of [{drill:true},{tag:{}},{mask:true},{politics:'title'},{liberty:true},
  {interruptions:'public'},{storySpot:'johnny'},{format:'sprint'},{format:'rumble'},{format:'timed'}]) {
  assert.equal(heelMayCut(start({phase:2,heelCut:true,...block})),false);
}
console.log('Match flow passed: classic, featured, timed, short, Tex, heel cut, poor recovery, and exclusions.');
