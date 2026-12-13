// node tools/check_match_flow.cjs (no dependencies).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname,'..','bout.js'),'utf8');
const match = vm.runInNewContext(source+'\n({startBout, boutOptions, boutCue, wrestleBeat, nextBoutPhase, heelMayCut, boutPhaseOrder, matchStatAccess})');
const {startBout,boutOptions,boutCue,wrestleBeat,nextBoutPhase,heelMayCut,boutPhaseOrder,matchStatAccess} = match;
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

for (const [variant, expected, choices] of [
  [{}, [0,1,5,6,2,3], ['lock','sell','hope-flurry','cut-sell','flash','booked']],
  [{format:'feature'}, [0,1,5,6,2,4,3], ['lock','sell','hope-reach','cut-breathe','flash','give-two','booked']],
  [{format:'timed',finish:'draw'}, [0,1,5,6,2,3], ['lock','sell','hope-flurry','cut-sell','flash','bell']],
  [{drill:true,tutorial:true}, [0,1,5,6,2,3], ['lock','sell','hope-flurry','cut-sell','flash','booked']],
  [{format:'feature',mask:true,heelCharacter:true}, [0,1,5,6,2,4,3],
    ['heel-handshake','heel-feed','hope-feed','cut-visible','heel-take-come-back','give-two','booked']],
  [{format:'sprint'}, [0,1,3], ['lock','turn-sell','booked']]
]) {
  const b = start({sixBeat:true,...variant});
  assert.deepEqual(Array.from(boutPhaseOrder(b)),expected);
  for (const [i,move] of choices.entries()) {
    assert.equal(b.phase,expected[i]);
    const result = step(b,move);
    assert.equal(!!result.result,i===choices.length-1);
  }
}
assert.deepEqual(Array.from(boutPhaseOrder(start({sixBeat:true,interruptions:'public'}))),[0,1,2,3]);
assert.deepEqual(Array.from(boutPhaseOrder(start({sixBeat:true,tag:{},format:'tag'}))),[0,1,2,3]);
assert.deepEqual(Array.from(boutPhaseOrder(start({sixBeat:true,format:'feature',skippedNearFall:true}))),[0,1,5,6,2,3]);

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

for (const [heat,after] of [[0,0],[1,0],[2,4],[3,5],[4,2],[6,4]]) {
  const b = start({sixBeat:true,phase:2,wind:2,heat});
  assert.ok(options(b).includes('wait-crowd'));
  assert.equal(step(b,'wait-crowd').holdPhase,true);
  assert.equal(b.phase,2);
  assert.equal(b.heat,after);
  assert.equal(b.wind,3);
  assert.ok(!options(b).includes('wait-crowd'), 'Waiting cannot be farmed');
  step(b,'steady-comeback');
  assert.equal(b.phase,3);
}
const tired = start({sixBeat:true,phase:2,wind:0,heat:4});
assert.equal(options(tired).join(','),'steady-comeback,wait-crowd,audible');
assert.equal(step(tired,'steady-comeback').holdPhase,false);
const hot = start({sixBeat:true,phase:2,wind:3,heat:4});
step(hot,'flash'); assert.equal(hot.heat,6);
const cold = start({sixBeat:true,phase:2,wind:4,heat:1});
step(cold,'slam'); assert.equal(cold.heat,2);
const locked = start({sixBeat:true,phase:2,wind:4,heat:2,storySpot:'veteran'});
assert.ok(!options(locked).includes('wait-crowd'));

const below = matchStatAccess({crowd:14,rep:21,body:71});
const eligible = matchStatAccess({crowd:15,rep:22,body:72});
assert.deepEqual({...below},{crowd:false,rep:false,body:false});
assert.deepEqual({...eligible},{crowd:true,rep:true,body:true});
assert.equal(matchStatAccess({body:100,restricted:true}).body,false);
const opener = start({sixBeat:true,careerAccess:eligible});
assert.ok(options(opener).includes('known-chant'));
assert.ok(!options(start({sixBeat:true,careerAccess:below,heat:4})).includes('known-chant'));
step(opener,'known-chant');
assert.equal(opener.heat,2); assert.equal(opener.phase,1);
const signal = start({sixBeat:true,careerAccess:eligible,phase:6,storySpot:'veteran'});
step(signal,'rep-cue');
assert.ok(signal.agreedAdjustment);
assert.equal(signal.phase,2);
assert.equal(step(signal,'call-comeback').holdPhase,false);
const standing = start({sixBeat:true,careerAccess:eligible,phase:2,cutoffState:'cut',storySpot:'veteran',heat:1});
step(standing,'rep-opening');
assert.equal(standing.delivered,true); assert.equal(standing.finish,'loss');
const nobodyTrusts = start({sixBeat:true,careerAccess:eligible,phase:2,cutoffState:'cut',storySpot:'veteran',trust:0});
assert.ok(!options(nobodyTrusts).includes('rep-opening'));
for (const [wind,position,expected] of [[2,'centre',false],[3,'ropes',false],[3,'centre',true]]) {
  const b = start({sixBeat:true,careerAccess:eligible,phase:2,wind,position});
  assert.equal(options(b).includes('body-rebound'),expected);
  if (expected) {
    step(b,'body-rebound'); assert.equal(b.phase,3); assert.equal(b.wind,1); assert.equal(b.wear,0);
    assert.equal(step(b,'booked').result.won,false);
  }
}
for (const mode of [{sixBeat:false},{drill:true,tutorial:true},{mask:true,heelCharacter:true}]) {
  assert.ok(!options(start({sixBeat:true,phase:0,careerAccess:eligible,...mode})).includes('known-chant'));
}

for (const block of [{drill:true},{tag:{}},{mask:true},{politics:'title'},{liberty:true},
  {interruptions:'public'},{storySpot:'johnny'},{format:'sprint'},{format:'rumble'},{format:'timed'}]) {
  assert.equal(heelMayCut(start({phase:2,heelCut:true,...block})),false);
}
console.log('Match flow passed: six planned beats, featured near falls, short bouts, older saves, Tex, denied comebacks, crowd timing and stat-gated options.');
