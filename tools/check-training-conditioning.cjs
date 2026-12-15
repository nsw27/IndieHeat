const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=n=>fs.readFileSync(path.join(__dirname,'..',n),'utf8');
const html=read('index.html'), bout=read('bout.js');
const block=(from,to)=>html.slice(html.indexOf(from),html.indexOf(to,html.indexOf(from)+1));
const f=new Function(bout+'\n'+[
 block('const ACTIVE_CONDITIONING','const STORY_REST_GAIN'),
 block('function matchPrepFor','function hasPull'),
 block('function conditioningMatchCost','function finishBout'),
 'return {weekRoutine,routineLoad,matchPrepFor,applyMatchRoutine,conditioningMatchCost,matchMoveRequirements,matchStatAccess};'
].join('\n'))();
const b=()=>({sixBeat:true,wind:5,trust:3,heat:3,finish:'loss',position:'centre',ring:'standard',
 careerAccess:f.matchStatAccess({crowd:33,rep:40,body:60})});
const rest={gap:'rest'}, shift={gap:'work'}, promo={gap:'promo'}, watch={gap:'gym',ringWatch:true,ringLight:true};
const load=(prior,cal)=>f.routineLoad(prior,cal,cal.length-1);
assert.equal(load([], [rest,shift]).conditioningSlip,false,'Do not penalize the first two weeks');
assert.equal(load(['work','rest'], [promo]).conditioningSlip,true,'Consecutive weeks carry across months');
assert.equal(load(['rest','rest'], [watch]).conditioningSlip,true,'Watching is not exercise');
assert.equal(f.matchPrepFor([watch],0).timing,true,'Watching still prepares the calls');
for(const gap of ['mobility','weights','gym','light']){
 const recovered=load(['work','rest'],[{gap}]);
 assert.equal(recovered.conditioningSlip,false,gap+' maintains conditioning');
 const bout=b();f.applyMatchRoutine(bout,recovered);
 assert.ok(!f.matchMoveRequirements(bout,'rush').some(s=>s.includes('Conditioning')));
}
const flat=b();f.applyMatchRoutine(flat,load([], [shift,rest,promo]));
assert.equal(flat.careerAccess.condition,55);
assert.equal(flat.wind,4);assert.equal(flat.finish,'loss');
for(const move of ['rush','body-rebound','heel-call-big'])
 assert.match(f.matchMoveRequirements(flat,move).join(' '),/Conditioning slipped/);
assert.deepEqual(f.matchMoveRequirements(flat,'lock'),[],'A basic exchange remains available');
assert.deepEqual(f.conditioningMatchCost(flat,{won:false},2),{wear:1,appeal:1});
assert.deepEqual(f.conditioningMatchCost(flat,{won:true},0),{wear:1,appeal:0});
assert.deepEqual(f.conditioningMatchCost(flat,{method:'countout'},3),{wear:0,appeal:0});
const bumps=b();bumps.bumpFatigue=true;f.applyMatchRoutine(bumps,load([], [rest,rest,rest]));
assert.equal(bumps.wind,5,'No second stamina penalty on top of accumulated bumps');
console.log('Conditioning across months, exercise versus watching or rest, move locks, safe choices and actual match costs passed.');
