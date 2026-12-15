const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const html=readFileSync(join(__dirname,'../index.html'),'utf8'), bout=readFileSync(join(__dirname,'../bout.js'),'utf8');
const section=(start,end)=>html.slice(html.indexOf(start),html.indexOf(end,html.indexOf(start)+1));
const f=new Function(bout+'\n'+section('const INJURIES =','function injuryChanges')+
 '\n'+section('function injuryRestrictions(', 'const FITNESS_RELEASE')+
 '\n'+section('function matchFinishInjuryImpact(','function conditioningMatchCost')+
 '\nfunction lingeringInjuries(state){return Object.keys(state.injuries).filter(k=>state.injuries[k]>=5);}' +
 '\nreturn {startBout,boutOptions,wrestleBeat,matchStatAccess,injuryRestrictions,injuryRecoveryPlan,matchFinishInjuryImpact,ringInjuryFor};')();
function setup(regional={},extra={}) {
 return Object.assign(f.startBout({body:80,finish:'loss',caller:'bully',drill:false}),{
   sixBeat:true,phase:1,wind:5,trust:3,heat:3,liberty:true,production:'local',regional,
   careerAccess:f.matchStatAccess({crowd:20,rep:35,body:80})},extra);
}
const minor=setup();assert.ok(f.wrestleBeat(minor,'eat-stiff',{random:()=>.13}));
assert.equal(minor.last.result,null);assert.equal(minor.inRingInjury.site,'nose');assert.equal(minor.inRingInjury.kind,'modify');
minor.phase=2;minor.last=null;
assert.ok(f.boutOptions(minor).some(([key])=>key==='injury-adjust'));
assert.ok(!f.boutOptions(minor).some(([key])=>key==='slam'));
assert.ok(f.wrestleBeat(minor,'injury-adjust'));
assert.equal(minor.last.result.won,false);
assert.equal(minor.last.result.method,undefined);
assert.equal(minor.finish,'loss');
const nose=setup();assert.ok(f.wrestleBeat(nose,'eat-stiff',{random:()=>.01}));
assert.equal(nose.last.result.method,'medical');assert.equal(nose.inRingInjury.site,'nose');
const head=setup({head:2});assert.ok(f.wrestleBeat(head,'eat-stiff',{random:()=>.99}));
assert.equal(head.last.result.method,'medical');assert.equal(head.inRingInjury.site,'head');
head.last=null;
assert.equal(f.boutOptions(head).length,0);
const muscle=setup({hamstring:6},{strain:{hamstring:2}});
assert.equal(f.ringInjuryFor(muscle,{hamstring:2}).kind,'stop');
assert.equal(f.ringInjuryFor({...muscle,awardCard:'cup'},{hamstring:2}),null);
const state={bod:80,injuries:{nose:5,shoulder:6},f:{ringMedicalSite:'nose'}};
assert.ok(f.injuryRestrictions(state).forced);
assert.equal(f.injuryRecoveryPlan(state,'rest').nose,undefined);
assert.equal(f.injuryRecoveryPlan(state,'physio').nose,undefined);
assert.equal(f.injuryRestrictions({bod:80,injuries:{nose:2},f:{ringMedicalSite:'nose'}}).forced,false);
console.log('In-ring cuts and stoppages, the booked short finish, no unsafe continue, and persistent contact hold passed.');
