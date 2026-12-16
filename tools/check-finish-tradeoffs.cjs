const assert=require('node:assert/strict');
const {test}=require('node:test');
const {readFileSync}=require('node:fs'),{resolve}=require('node:path');
const vm=require('node:vm');
const html=readFileSync(resolve(__dirname,'../index.html'),'utf8');
const segment=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const ctx={INJURIES:{back:{name:'Back'},elbow:{name:'Elbow'}}};
vm.runInNewContext(readFileSync(resolve(__dirname,'../bout.js'),'utf8')+'\n'+
 segment('function finishChoiceNote(','/* The bell:')+segment('function matchFinishInjuryImpact(','function finishBout('),ctx);
const make=opts=>({phase:3,sixBeat:true,caller:'regular',position:'centre',format:'sprint',
  production:'curfew',finish:'loss',heat:4,trust:3,wind:2,wear:0,takenBumps:0,
  careerAccess:{condition:14,restricted:true},flare:'back',...opts});
const pick=(b,key,extras={})=>{
  assert.ok(ctx.boutOptions(b).some(([id])=>id===key),key);
  assert.ok(ctx.wrestleBeat(b,key,{random:()=>.99,...extras}));
  return b;
};
const plain=x=>JSON.parse(JSON.stringify(x));
test('three practical covers keep the booked finish at different wear, crowd and rep costs',()=>{
  for(const finish of ['loss','win']) {
    const raw=make({finish});
    const options=ctx.boutOptions(raw).map(([key])=>key);
    assert.ok(!options.includes('refuse-finish'));
    assert.match(ctx.finishChoiceNote({b:raw},'safe-singles'),/Protect your back/);
    assert.match(ctx.finishChoiceNote({b:raw},'booked'),/flare your back/);
    const keys=['safe-singles','technical-cover','booked'];
    const resolved=keys.map(k=>pick(make({finish}),k));
    assert.deepEqual(resolved.map(b=>b.last.result.won),[finish==='win',finish==='win',finish==='win']);
    assert.deepEqual(resolved.map(b=>b.last.result.rep),[1,2,3]);
    assert.deepEqual(resolved.map(b=>b.heat),[3,4,4]);
    assert.deepEqual(resolved.map(b=>b.wear),[0,1,3]);
    assert.deepEqual(resolved.map(b=>b.takenBumps),[0,0,finish==='loss'?1:0]);
    assert.deepEqual(resolved.map(b=>ctx.matchBodyBill(b)),[2,3,5]);
    assert.equal(ctx.matchFinishInjuryImpact(resolved[0],resolved[0].last.result,2),undefined);
    assert.deepEqual(plain(ctx.matchFinishInjuryImpact(resolved[2],resolved[2].last.result,5)),{back:1});
    assert.ok(resolved.every(b=>b.delivered),'all three covers honour the curfew');
    assert.deepEqual(keys.map(k=>plain(ctx.matchChoiceReadout(raw,k).body)),[{min:0,max:0},{min:1,max:1},{min:3,max:3}]);
    assert.equal(raw.wear,0,'preview does not apply wear');
  }
});
test('a fit wrestler can bank Body; a rested wrestler absorbs the first point',()=>{
  const fit=make({flare:null,careerAccess:{condition:75,restricted:false}});
  assert.ok(ctx.boutOptions(fit).some(([k])=>k==='safe-singles'));
  assert.equal(pick(fit,'booked').wear,2);
  const tired=make({flare:null,wind:0,trust:0,careerAccess:{condition:75,restricted:false}});
  assert.ok(ctx.boutOptions(tired).some(([k])=>k==='safe-singles'));
  assert.ok(!ctx.boutOptions(tired).some(([k])=>k==='technical-cover'));
  assert.equal(pick(tired,'safe-singles').wear,0);
  const rested=pick(make({prep:{rested:true}}),'booked');
  assert.equal(rested.wear,2);
  assert.deepEqual(plain(ctx.matchFinishInjuryImpact(rested,rested.last.result,4)),{back:1});
});
test('timed and tag finishes have conserving choices that still do the job',()=>{
  const timed=()=>make({format:'timed',wind:3,heat:2,flare:null,finish:'draw'});
  const end=pick(timed(),'bell'), hold=pick(timed(),'bell-hold');
  assert.deepEqual([end.wear,hold.wear,end.last.result.draw,hold.last.result.draw],[1,0,true,true]);
  assert.deepEqual([end.last.result.rep,hold.last.result.rep],[3,1]);
  for(const legal of ['you','johnny']){
    const tag=()=>make({format:'tag',wind:3,tag:{legal,wind:3,sync:3,lane:true},flare:null});
    const clean=pick(tag(),'pair-finish'), safe=pick(tag(),'pair-simple');
    assert.equal(clean.last.result.won,false);
    assert.equal(safe.last.result.won,false);
    assert.equal(clean.wear,legal==='you'?1:0);
    assert.equal(safe.wear,0);
    assert.equal(safe.heat,clean.heat-1);
  }
});
test('wear is a choice from the opening onward; risky preview displays both roll outcomes',()=>{
  const state=p=>make({phase:p,format:'feature',production:'local',heat:p===3?3:1,trust:4,wind:6,flare:null,
    checked:true,conditioned:true,opponentStyle:'tex',careerAccess:{condition:90,body:true,restricted:false},caller:'veteran'});
  const wear=(phase,key)=>ctx.matchChoiceReadout(state(phase),key).body?.max;
  assert.equal(wear(0,'lock'),0);assert.equal(wear(0,'rush'),2);
  assert.equal(wear(1,'ropes'),0);assert.equal(wear(1,'sell'),1);assert.equal(wear(1,'npc-receive-slam'),2);
  assert.equal(wear(2,'slam'),1);
  assert.deepEqual(plain(ctx.matchChoiceReadout(state(3),'extra-finish').body),{min:3,max:4});
});
test('Cal’s full retry can earn a clean-finish bonus, unlike the safer shortened spot',()=>{
  const cal=opts=>make({phase:1,caller:'regular',botchedSpot:true,format:'feature',cobraReset:true, ...opts});
  const full=pick(cal(),'retry-spot'), short=pick(cal(),'shorten-spot');
  assert.equal(full.fullSpotSaved,true);assert.equal(short.fullSpotSaved,undefined);
  assert.equal(full.heat,short.heat);
  assert.equal(full.takenBumps,1);assert.equal(short.takenBumps,0);
  assert.equal(full.wind,short.wind-1);
  const unready=cal({wind:1,trust:1});
  assert.match(ctx.matchChoiceHint(unready,'retry-spot'),/Awkward bump/);
  assert.equal(pick(unready,'retry-spot').fullSpotSaved,undefined);
  assert.match(html,/savedCalSpot=it\.opp==='Cal Mercer'.*!result\.fumbled/);
  assert.match(html,/\+ \(savedCalSpot \? 1 : 0\)/);
});
test('move cards stay honest across the regular, sprint, timed, tag, rumble, heel and trainee rules',()=>{
  const rows=[
    ['regular',{caller:'veteran',format:null,production:'local'}],
    ['feature',{format:'feature',production:'local'}],
    ['sprint',{format:'sprint',production:'curfew',carny:'party'}],
    ['timed',{format:'timed',finish:'draw'}],
    ['tag',{format:'tag',tag:{legal:'you',wind:4,sync:3,lane:true}}],
    ['rumble',{format:'rumble'}],
    ['heel',{format:'feature',mask:true,heelLed:true,heelCharacter:true,heelSupport:3}],
    ['coach',{format:'feature',faceCoach:true,rookie:true}],
  ];
  let actionCount=0;
  for(const [name,format] of rows) for(const phase of ctx.boutPhaseOrder({...make({}),...format})) {
    for(const wind of [1,5]) for(const trust of [0,3]){
      const state={...make({flare:null,heat:4,ring:'standard',checked:true,skill:20,
        careerAccess:{condition:72,restricted:false,body:true,crowd:true,rep:true}}),
        caller:'veteran',...plain(format),phase,wind,trust};
      const legal=ctx.boutOptions(state).map(([key])=>key);
      assert.ok(legal.length>0,name+' stranded in phase '+phase);
      assert.ok(!legal.includes('refuse-finish'));
      for(const move of legal){
        const preview=ctx.matchChoiceReadout(state,move);
        const spent=[0,99].map(pinRoll=>{
          const live={...plain(state),pinRoll};
          assert.equal(ctx.wrestleBeat(live,move,{random:()=>.99}),true);
          assert.ok(live.wear>=state.wear,name+' '+move+' healed wear unexpectedly');
          return live.wear-state.wear-(live.last.overreach?.partner?0:live.last.overreach?.wear||0);
        }).sort((a,z)=>a-z);
        assert.deepEqual(plain(preview.body),{min:spent[0],max:spent[1]},name+' '+move);
        actionCount++;
      }
    }
  }
  assert.ok(actionCount>350);
});
test('wear can put a big move out of reach later in the match',()=>{
  const ready=make({phase:2,format:'feature',wear:0,careerAccess:{
    condition:61,restricted:false,body:false,crowd:false,rep:false
  }});
  const lift=ctx.matchMoveRequirements(ready,'slam');
  assert.deepEqual(plain(lift),[]);
  assert.match(ctx.matchMoveRequirements({...ready,wear:8},'slam').join(' '),/Body 53\//);
  assert.equal(ctx.currentRingBody({...ready,wear:8}),53);
});
