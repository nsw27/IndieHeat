const assert=require('node:assert/strict'),{test}=require('node:test'),vm=require('node:vm');
const {readFileSync}=require('node:fs'),{resolve}=require('node:path');
const root=resolve(__dirname,'..'), html=readFileSync(resolve(root,'index.html'),'utf8');
const segment=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const c={};
vm.runInNewContext(readFileSync(resolve(root,'bout.js'),'utf8')+
 segment('const INJURIES =','function hasCoaching(')+segment('function injuryRestrictions(','const FITNESS_RELEASE')+
 segment('function matchFinishInjuryImpact(','function finishBout('),c);
const plain=x=>JSON.parse(JSON.stringify(x));
const bout=opts=>({phase:0,sixBeat:true,caller:'regular',position:'centre',format:'feature',
  production:'camera',finish:'loss',heat:4,trust:3,wind:2,wear:0,takenBumps:0,
  careerAccess:{body:true,crowd:true,rep:true,condition:84,restricted:false},regional:{},...opts});
function pick(move,extra={},roll=.99){
 const b=bout(extra);
 assert.ok(c.boutOptions(b).some(([k])=>k===move),move);
 const choice=c.matchChoiceReadout(b,move);
 assert.equal(b.strain,undefined,'Preview applied injury');
 assert.ok(c.wrestleBeat(b,move,{random:()=>roll}));
 return {b,choice};
}
test('tired dropkick landing and existing hamstring load stress different regions',()=>{
 const knee=pick('rush'), fresh=pick('rush',{wind:5});
 assert.deepEqual(plain(knee.choice.regional),{site:'knee',load:1});
 assert.deepEqual(plain(knee.b.last.moveStrain),{knee:1});
 assert.equal(fresh.b.strain,undefined);
 const ham=pick('body-rebound',{phase:2,wind:3,production:null,regional:{hamstring:2}});
 assert.deepEqual(plain(ham.b.strain),{hamstring:1});
 assert.deepEqual(plain(c.matchFinishInjuryImpact(ham.b,{},2)),{hamstring:1});
 const restricted=bout({regional:{knee:4},strain:{knee:1}});
 assert.match(c.matchMoveRequirements(restricted,'rush').join(' '),/Knee strain 5\/12/);
 assert.ok(c.boutOptions(restricted).some(([k])=>k==='lock'));
});
test('heavy lift, existing shoulder strain and hard landings have distinct payoffs',()=>{
 const lift=pick('extra-finish',{phase:3,wind:3,pinRoll:99});
 assert.deepEqual(plain(lift.b.last.moveStrain),{groin:2});
 assert.deepEqual(plain(c.matchFinishInjuryImpact(lift.b,lift.b.last.result,6)),{back:2,groin:2});
 const shoulder=pick('slam',{phase:2,wind:4,regional:{shoulder:2}});
 assert.equal(shoulder.b.last.moveStrain.shoulder,1);
 const lawn=pick('party-big-bump',{phase:1,carny:'party',format:'sprint',wind:4});
 assert.equal(lawn.b.last.moveStrain.tailbone,2);
});
test('authored rough moments affect head or neck; working safely avoids that extra impact',()=>{
 const ash=pick('give-ash-finisher',{phase:1,storySpot:'ash',wind:4});
 assert.equal(ash.b.strain.neck,3);
 const head=pick('eat-stiff',{phase:1,liberty:true,wind:4});
 assert.equal(head.b.strain.head,3);
 const ref=pick('tell-ref',{phase:1,liberty:true,wind:4});
 assert.equal(ref.b.strain,undefined);
});
test('head hold is not cleared by an ordinary rest or physio action',()=>{
 const state={bod:95,injuries:{head:7,shoulder:5,hamstring:2,knee:2,groin:1,neck:3}};
 assert.equal(c.injuryRestrictions(state).forced,true);
 assert.equal(c.injuryRecoveryPlan(state,'rest').head,undefined);
 assert.deepEqual(plain(c.injuryRecoveryPlan(state,'physio')),{shoulder:4});
 assert.equal(c.injuryRestrictions({bod:95,injuries:{head:4}}).forced,false);
 assert.ok(c.validInjuryChanges(c.injuryChanges({},state.injuries)),'new multi-site receipts load');
 assert.ok(c.validInjuryChanges([['elbow',2,0]]),'old receipts still load');
});
