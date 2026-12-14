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
test('an injured worker can trade two base Rep and one Crowd for protecting the back and avoiding a fall',()=>{
  for(const finish of ['loss','win']){
    const raw=make({finish});
    assert.match(ctx.finishChoiceNote({b:raw},'safe-singles'),/Protect your back/);
    assert.match(ctx.finishChoiceNote({b:raw},'booked'),/Back strain \+1/);
    const safer=pick(make({finish}),'safe-singles'), full=pick(make({finish}),'booked');
    assert.deepEqual(plain([safer.last.result.won,full.last.result.won]),[finish==='win',finish==='win']);
    assert.equal(safer.last.result.rep,1);assert.equal(full.last.result.rep,3);
    assert.equal(safer.heat,3);assert.equal(full.heat,4);
    assert.equal(safer.wear,0);assert.equal(full.wear,2);
    assert.equal(safer.takenBumps,0);assert.equal(full.takenBumps,finish==='loss'?1:0);
    assert.equal(ctx.matchFinishInjuryImpact(safer,safer.last.result,2),undefined);
    assert.deepEqual(plain(ctx.matchFinishInjuryImpact(full,full.last.result,4)),{back:1});
    assert.ok(safer.delivered && full.delivered,'both honour the curfew');
    assert.equal(ctx.matchChoiceReadout(raw,'booked').impacts.find(x=>x.name==='Body wear').value,-2);
    assert.equal(raw.wear,0,'preview must not apply wear');
  }
});
test('healthy matches are unchanged; on the final breath a no-wear finish is offered',()=>{
  const fit=make({flare:null,careerAccess:{condition:75,restricted:false}});
  assert.ok(!ctx.boutOptions(fit).some(([k])=>k==='safe-singles'));
  assert.equal(pick(fit,'booked').wear,0);
  const tired=make({flare:null,wind:1,careerAccess:{condition:75,restricted:false}});
  assert.ok(ctx.boutOptions(tired).some(([k])=>k==='safe-singles'));
  assert.equal(pick(tired,'booked').wear,1);
  const rested=pick(make({prep:{rested:true}}),'booked');
  assert.equal(rested.wear,1);
  assert.deepEqual(plain(ctx.matchFinishInjuryImpact(rested,rested.last.result,3)),{back:1});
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
