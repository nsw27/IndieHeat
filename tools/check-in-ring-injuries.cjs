const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const html=readFileSync(join(__dirname,'../index.html'),'utf8'), bout=readFileSync(join(__dirname,'../bout.js'),'utf8');
const section=(start,end)=>html.slice(html.indexOf(start),html.indexOf(end,html.indexOf(start)+1));
const f=new Function(bout+'\n'+section('const INJURIES =','function injuryChanges')+
 '\n'+section('function injuryRestrictions(', 'const FITNESS_RELEASE')+
 '\n'+section('function matchFinishInjuryImpact(','function conditioningMatchCost')+
 '\nfunction lingeringInjuries(state){return Object.keys(state.injuries).filter(k=>state.injuries[k]>=5);}' +
 '\nconst OPP_CALLERS={"Rocco Steel":"bully"};\n'+section('function medicalAccountFriction(', 'function appendMedicalAccountChoices(')+
 '\nreturn {applyMedicalAccount,startBout,boutOptions,wrestleBeat,matchStatAccess,injuryRestrictions,injuryRecoveryPlan,matchFinishInjuryImpact,ringInjuryFor};')();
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
assert.equal(head.last.injuryPressure,true);
assert.equal(head.last.forcedSpotWear,3);
assert.equal(head.last.npcAction,'slam');
assert.equal(head.last.moveStrain.shoulder,2);
assert.equal(head.last.moveStrain.neck,1);
assert.match(head.last.text,/crosses both arms in an X/);

assert.ok(head.last.text.includes('tries to haul you up anyway'));
const report={b:{...head,medicalAccount:'ref'},opp:'Rocco Steel',venue:'bcw'};
const quiet={b:{...head,medicalAccount:'later'},opp:'Rocco Steel',venue:'bcw'};
const fresh=()=>({peers:{},rel:{bcw:0}});
const speaks=fresh(), writes=fresh();
assert.ok(f.applyMedicalAccount(speaks,report).includes('ref writes down'));
assert.ok(f.applyMedicalAccount(writes,quiet).includes('gets their story out first') ||
  f.applyMedicalAccount(writes,quiet).includes('already said'));
assert.equal(speaks.peers['Rocco Steel'],'reported-pressure');
assert.equal(speaks.rel.bcw,-1);
assert.equal(writes.peers['Rocco Steel'],undefined);
assert.equal(writes.rel.bcw,0);
assert.equal(report.b.last.result.method,'medical');
assert.equal(quiet.b.last.result.method,'medical');
const staysProfessional=setup({head:2},{caller:'veteran',trust:4});
assert.ok(f.wrestleBeat(staysProfessional,'eat-stiff',{random:()=>.99}));
assert.equal(staysProfessional.last.result.method,'medical');
assert.equal(staysProfessional.last.injuryPressure,undefined);
assert.equal(staysProfessional.last.forcedSpotWear,undefined);
assert.equal(staysProfessional.last.moveStrain.shoulder,undefined);
assert.equal(head.wear,staysProfessional.wear+3);
assert.equal(head.takenBumps,staysProfessional.takenBumps+1);
assert.match(staysProfessional.last.text,/crosses both arms in an X/);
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
