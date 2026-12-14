const assert=require('node:assert/strict');
const {test}=require('node:test');
const {readFileSync}=require('node:fs');
const {resolve}=require('node:path');
const vm=require('node:vm');
const ctx={};
vm.runInNewContext(readFileSync(resolve(__dirname,'../bout.js'),'utf8'),ctx);
const make=(options={})=>({phase:0,format:'sprint',carny:'party',sixBeat:true,caller:'showboat',position:'centre',
  finish:'loss',heat:4,wind:3,trust:3,wear:0,takenBumps:0,...options});
const choose=(key,options={})=>{
  const b=make(options);
  assert.ok(ctx.boutOptions(b).some(([id])=>id===key));
  assert.ok(ctx.wrestleBeat(b,key,{random:()=>.99}));
  return b;
};
test('the birthday screenshot has three different payoffs, not a free better option',()=>{
  const lock=choose('lock'), cheer=choose('party-chop'), breathe=choose('party-high-five');
  assert.deepEqual([lock.heat,lock.wind,lock.trust],[5,3,4]);
  assert.deepEqual([cheer.heat,cheer.wind,cheer.trust],[6,2,3]);
  assert.deepEqual([breathe.heat,breathe.wind,breathe.trust],[3,5,3]);
  assert.equal(cheer.partyOpenedWithKid,true);assert.equal(lock.partyOpenedWithKid,undefined);
  assert.equal(breathe.takenBumps,0);
  const forecast=key=>Object.fromEntries(ctx.matchChoiceReadout(make(),key).impacts.map(i=>[i.name,i.value]));
  assert.deepEqual(forecast('lock'),{Crowd:1,Trust:1});
  assert.deepEqual(forecast('party-chop'),{Stamina:-1,Crowd:2});
  assert.deepEqual(forecast('party-high-five'),{Stamina:2,Crowd:-1});
});
test('the breather warms a quiet lawn, and the full-trust exception is only for the party opener',()=>{
  const breathe=choose('party-high-five',{heat:1,wind:2});
  assert.deepEqual([breathe.heat,breathe.wind],[2,4]);
  const normal=choose('lock',{carny:null});
  assert.equal(normal.trust,3);
  assert.equal(choose('lock').finish,'loss');
});
