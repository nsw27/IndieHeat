const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {resolve}=require('node:path');
const vm=require('node:vm');
const html=readFileSync(resolve(__dirname,'../index.html'),'utf8');
const start=html.indexOf('function matchWearScenarios(');
const end=html.indexOf('const COMIC_SIGNATURE_PLATES',start);
const c=vm.createContext({structuredClone,kayfabeRun:null});
vm.runInContext(readFileSync(resolve(__dirname,'../bout.js'),'utf8')+'\n'+html.slice(start,end)+
  '\napi={startBout,startTag,boutOptions,matchStatAccess,matchMoveRequirements,boutPhaseOrder,matchTimingKind,matchWearScenarios,matchChoiceReadout,wrestleBeat};',c);
const a=c.api;
const make=(cfg={})=>{
 const b=a.startBout({body:cfg.body??82,caller:cfg.caller??'veteran',finish:cfg.finish??'win'});
 return Object.assign(b,{format:'feature',sixBeat:true,phase:2,heat:2,wind:4,trust:3,skill:0,
  ring:'standard',position:'centre',production:'local',careerAccess:a.matchStatAccess({body:cfg.body??82,crowd:cfg.crowd??0,rep:cfg.rep??0,restricted:cfg.restricted??false}),...cfg});
};
const contains=(b,k)=>a.boutOptions(b).some(([key])=>key===k);
const clone=x=>structuredClone(x);
const now=(b,k,d=null,r=.999,pin=99)=>{
 const q=clone(b);q.pinRoll=pin;
 assert.equal(a.wrestleBeat(q,k,{delivery:d,random:()=>r}),true,k);
 return q;
};
const hilo=(forecast,name)=>{
 const ranged=forecast.varying.find(x=>x.name===name);
 if(ranged)return [ranged.min,ranged.max];
 const fixed=forecast.impacts.find(x=>x.name===name)?.value||0;
 return [fixed,fixed];
};
assert.ok(!contains(make({phase:0,crowd:14}),'known-chant'));
assert.ok(contains(make({phase:0,crowd:15}),'known-chant'));
assert.ok(!contains(make({phase:6,rep:21,trust:2}),'rep-cue'));
const rep=make({phase:6,rep:22,trust:2,wind:1});
assert.ok(contains(rep,'rep-cue'));
assert.deepEqual([now(rep,'rep-cue').wind,now(rep,'rep-cue').trust],[0,4]);
assert.ok(!contains({...rep,wind:0},'rep-cue'));
assert.ok(!contains(make({phase:1,skill:7}),'skill-redirect'));
assert.ok(contains(make({phase:1,skill:8}),'skill-redirect'));
assert.ok(!contains(make({phase:2,skill:17}),'skill-chain'));
assert.ok(contains(make({phase:2,skill:18}),'skill-chain'));
const thread=make({phase:2,wind:2,skill:18,payoffLoop:true,matchThread:'wrist',ringTrade:'shared'});
assert.ok(contains(thread,'body-rebound'),'A worked thread must not hide the Body payoff');
assert.deepEqual([now(thread,'body-rebound').wind,now(thread,'body-rebound').wear],[0,2]);
assert.ok(contains({...thread,wind:4},'skill-chain'),'A worked thread must not hide Skill');
assert.ok(!contains(make({body:71,wind:2}),'body-rebound'));
assert.ok(!contains(make({body:72,wind:2,regional:{hamstring:6}}),'body-rebound'));
assert.ok(!contains(make({phase:2,wind:6,heat:6,format:'standard'}),'wait-crowd'));
const fullTag=make({phase:2,wind:6,trust:4,heat:6});a.startTag(fullTag,4,'steady');
assert.ok(!contains(fullTag,'pair-stay'),'No gain at full Stamina and Teamwork');
for(const phase of [0,2])for(const [heat,gain] of [[0,2],[3,2],[5,1]]){
 const full=make({phase,wind:6,heat,format:'standard'});
 const hype=a.matchChoiceReadout(full,'fire-up-crowd');
 const played=now(full,'fire-up-crowd');
 assert.deepEqual(hilo(hype,'Crowd'),[gain,gain]);
 assert.deepEqual(hilo(hype,'Stamina'),[-1,-1]);
 assert.deepEqual([played.heat,played.wind,played.trust,played.wear,played.finish],
   [heat+gain,5,full.trust,full.wear,full.finish]);
 assert.ok(!contains(full,phase===0?'play':'wait-crowd'));
 assert.ok(!contains({...full,wind:5},'fire-up-crowd'));
 assert.ok(!contains({...full,heat:6},'fire-up-crowd'));
}
const freshTag=make({phase:2,wind:6,heat:3});a.startTag(freshTag,4,'steady');freshTag.tag.legal='johnny';freshTag.tag.wind=6;
assert.deepEqual(hilo(a.matchChoiceReadout(freshTag,'fire-up-crowd'),'Robby Stamina'),[-1,-1]);
const robbyHype=now(freshTag,'fire-up-crowd');
assert.deepEqual([robbyHype.wind,robbyHype.tag.wind,robbyHype.tag.legal,robbyHype.heat],[6,5,'johnny',5]);
assert.ok(!contains({...freshTag,tag:{...freshTag.tag,wind:5}},'fire-up-crowd'));
const exhaustedTag=make({phase:1,wind:4,heat:3});a.startTag(exhaustedTag,3,'open');exhaustedTag.tag.legal='johnny';exhaustedTag.tag.wind=0;
assert.ok(contains(exhaustedTag,'pair-wait'));
const partner=a.matchChoiceReadout(exhaustedTag,'pair-wait');
assert.deepEqual(hilo(partner,'Teamwork'),[-2,-1]);
const worn=make({phase:0,wind:1,heat:0,body:55});
const readRush=a.matchChoiceReadout(worn,'rush');
assert.equal(readRush.body.max,now(worn,'rush').wear-worn.wear,'Guaranteed overreach Body wear is not hidden');
const willing=make({phase:2,wind:2,heat:2,caller:'veteran'}), rough=make({phase:2,wind:2,heat:2,caller:'bully'});
assert.ok(hilo(a.matchChoiceReadout(willing,'wait-crowd'),'Stamina')[0]>hilo(a.matchChoiceReadout(rough,'wait-crowd'),'Stamina')[0],
 'A rough opponent can take away the promised breather');
const fin=make({phase:3,heat:2,wind:5});
const finRead=a.matchChoiceReadout(fin,'bushido-360',[{kind:'heel360',quality:'hit'},{kind:'heel360',quality:'miss'}]);
assert.deepEqual(hilo(finRead,'Base Rep'),[1,4]);
assert.deepEqual(hilo(finRead,'Crowd'),[-1,2]);

// These pairwise checks pin the reason to choose each action, not just its delta.
const opener=make({phase:0,wind:2,heat:0,trust:2,caller:'showboat',production:'local'});
const opening=['lock','opening-arm-drag','play'].map(key=>now(opener,key));
assert.deepEqual(opening.map(v=>[v.heat,v.wind,v.trust]),[[1,2,3],[2,1,2],[1,3,1]]);
const chantAtFour=make({...opener,crowd:30,heat:4,wind:4,careerAccess:a.matchStatAccess({body:80,crowd:30})});
assert.ok(contains(chantAtFour,'known-chant')&&!contains({...chantAtFour,heat:5},'known-chant'));
const cutoff=make({phase:6,wind:2,heat:2,trust:2,caller:'veteran'});
const negotiation=['cut-wrist-switch','cut-stick','vet-extend','cut-rest'].map(key=>now(cutoff,key));
assert.deepEqual(negotiation.map(v=>[v.heat,v.wind,v.trust,v.wear]),[[2,3,1,0],[3,2,1,1],[3,1,4,2],[1,4,3,1]]);
assert.ok(!contains({...cutoff,trust:0},'cut-wrist-switch'));
const building=make({phase:2,wind:4,heat:2,trust:2});
const waitQuote=a.matchChoiceReadout(building,'wait-crowd');
assert.deepEqual(['Crowd','Stamina','Trust'].map(x=>hilo(waitQuote,x)[0]),[2,1,-1]);
const short=make({phase:1,wind:4,heat:2,trust:2,format:'sprint'});
const exchanges=['sell','cutoff'].map(key=>now(short,key));
assert.ok(exchanges[0].trust>exchanges[1].trust&&exchanges[1].heat>exchanges[0].heat);
assert.deepEqual(exchanges.map(v=>v.ringTrade),['shared','took']);
const quiet=make({phase:2,wind:5,heat:0,trust:3});
assert.ok(now(quiet,'body-rebound').heat>now(quiet,'suplex').heat);
const crowded=make({phase:2,wind:5,heat:6,trust:3,format:'feature'});
const suplex=now(crowded,'suplex');
assert.deepEqual([suplex.wind,suplex.heat,suplex.wear,suplex.comebackStandout],[3,6,1,true]);
assert.ok(!contains({...crowded,comebackStandout:true},'suplex'));
assert.ok(contains({...crowded,comebackStandout:true,groundDropEnabled:true},'suplex'));
const tagHope=make({phase:5,wind:4,heat:4});a.startTag(tagHope,2,'signal');
assert.deepEqual(hilo(a.matchChoiceReadout(tagHope,'pair-hope-reach'),'Teamwork'),[1,1]);
assert.deepEqual(hilo(a.matchChoiceReadout(tagHope,'pair-hope-bait'),'Teamwork'),[-1,-1]);
assert.ok(!contains({...tagHope,heat:6,tag:{...tagHope.tag,sync:4}},'pair-hope-reach'));
assert.ok(!contains({...tagHope,phase:6,tag:{...tagHope.tag,lane:true}},'pair-cutoff-mark'));

// One phase, distinct goals: your crowd moment, their kick-out, or legs for the finish.
const cue={kind:'nearfall',quality:'hit'};
const late={kind:'nearfall',quality:'late'};
for(const finish of ['win','loss']) {
 const ready=make({phase:4,wind:5,heat:2,trust:3,finish});
 const yours=now(ready,'take-two',cue), theirs=now(ready,'give-two',cue), back=now(ready,'go-home');
 assert.deepEqual([yours.wind,yours.heat,yours.wear,yours.comebackStandout],[3,5,0,undefined]);
 assert.deepEqual([theirs.trust,theirs.wear,theirs.kickoutScramble],[4,1,true]);
 assert.deepEqual([back.wind,back.heat,back.wear,back.finish],[6,1,0,finish]);
 assert.equal(now({...ready,heat:6},'take-two',cue).comebackStandout,true);
 assert.equal(now({...ready,heat:6},'take-two',late).comebackStandout,undefined);
 const hot=make({phase:4,wind:0,heat:6,trust:0,finish,position:'ropes'});
 const recover=now(hot,'go-home'), tease=now(hot,'nearfall-show');
 assert.deepEqual([recover.wind,recover.heat,recover.position,recover.wear],[2,5,'centre',0]);
 assert.deepEqual([tease.wind,tease.heat,tease.position,tease.wear],[0,6,'centre',0]);
 const fullBreath=make({phase:4,wind:6,heat:5,trust:0,finish});
 assert.deepEqual([now(fullBreath,'go-home').trust,now(fullBreath,'nearfall-show').wind],[1,5]);
 const pin=make({phase:3,wind:5,heat:3,trust:2,finish});
 const fullPin=now(pin,'booked',{kind:'timing',quality:'hit'});
 const groundPin=now(pin,'technical-cover'), quickPin=now(pin,'safe-singles');
 const added=now(pin,'extra-finish',null,.999,0), botch=now(pin,'extra-finish',null,.999,99);
 assert.deepEqual([quickPin.wear,groundPin.wear,fullPin.wear,added.wear,botch.wear],[0,1,2,3,4]);
 assert.deepEqual([quickPin.last.result.rep,groundPin.last.result.rep,fullPin.last.result.rep],[1,2,3]);
 assert.equal(added.last.result.extraSpot,'landed');
 assert.equal(botch.last.result.fumbled,true);
 assert.ok([fullPin,groundPin,quickPin,added].every(v=>v.last.result.won===(finish==='win')));
}

const profiles=[
 {body:24,skill:0,crowd:0,rep:0,wind:1,heat:0,trust:1},
 {body:48,skill:7,crowd:14,rep:21,wind:2,heat:2,trust:2},
 {body:70,skill:8,crowd:15,rep:22,wind:3,heat:3,trust:3},
 {body:82,skill:18,crowd:30,rep:40,wind:5,heat:4,trust:4},
 {body:92,skill:30,crowd:45,rep:55,wind:6,heat:6,trust:4},
 {body:92,skill:30,crowd:45,rep:55,wind:6,heat:3,trust:4},
 {body:75,skill:18,crowd:30,rep:40,wind:4,heat:2,trust:3,regional:{back:6,shoulder:7,knee:5}},
 {body:40,skill:18,crowd:30,rep:40,wind:0,heat:1,trust:0,restricted:true},
 {body:68,skill:14,crowd:12,rep:20,wind:3,heat:1,trust:2,prep:{rested:true,staminaGain:1}}
];
let states=0,forecasts=0,plays=0,override=0;
const seen=new Set();
for(const profile of profiles)for(const format of ['standard','feature','sprint','timed','tag'])
 for(const caller of ['veteran','bully','showboat'])for(const finish of ['win','loss'])
 for(const phase of [0,1,2,3,4,5,6]){
 const b=make({...profile,format,caller,finish,phase});
 if(format==='tag'){
  a.startTag(b,Math.min(4,b.trust),b.trust>=3?'signal':'steady');
  if(profile.wind<3 && phase>0){b.tag.legal='johnny';b.tag.wind=profile.wind;}
 }
 if(!a.boutPhaseOrder(b).includes(phase))continue;
 const available=a.boutOptions(b);
 if(available.length===0 && (b.format==='timed' || b.format==='tag'))throw Error('No choice in '+JSON.stringify(b));
 states++;
 for(const [move] of available){
  const timing=a.matchTimingKind(b,move),ds=a.matchWearScenarios(b,timing), initial=JSON.stringify(b);
  const forecast=a.matchChoiceReadout(b,move,ds);
  assert.equal(JSON.stringify(b),initial,'Preview must not burn a roll or mutate the match');
  assert.ok(forecast.body && forecast.body.min<=forecast.body.max);
  forecasts++;seen.add(move);
  for(const d of ds.length?ds:[null])for(const roll of [0,.999]){
   const v=now(b,move,d,roll,roll===0?0:99),end=v.last.result;
   if(v.last.injuryAlert){override++;continue;} // Safety stoppages are outside a move's normal card outcome.
   const check=(name,actual)=>{
    const [lo,hi]=hilo(forecast,name);
    assert.ok(lo<=actual&&hi>=actual,move+' '+name+': '+actual+' outside '+[lo,hi]+' '+JSON.stringify({b,d,roll}));
   };
   check('Stamina',v.wind-b.wind);check('Crowd',v.heat-b.heat);check('Trust',v.trust-b.trust);
   if(b.tag){check('Robby Stamina',v.tag.wind-b.tag.wind);check('Teamwork',v.tag.sync-b.tag.sync);}
   const wear=v.wear-b.wear;assert.ok(wear>=forecast.body.min&&wear<=forecast.body.max,move+' Body '+wear+' outside '+JSON.stringify(forecast.body));
   if(end && !end.changedFinish && !end.fumbled && !end.method && !end.draw)assert.equal(end.won,b.finish==='win');
   plays++;
  }
 }
}
assert.ok(seen.size>=50&&states>=950,JSON.stringify({states,moves:seen.size}));
console.log(states+' wrestler/phase combinations, '+seen.size+' moves, '+forecasts+' previews, '+plays+' resolved outcomes, '+override+' safety overrides.');
