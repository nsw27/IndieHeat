const {readFileSync}=require('node:fs'),{resolve}=require('node:path');
const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const file=p=>readFileSync(resolve(__dirname,'..',p),'utf8');
const html=file('index.html'), bout=file('bout.js');
const box={};
vm.runInNewContext(bout+'\n'+html.slice(html.indexOf('function applyBankedWeekPrep('),html.indexOf('function genShow(')),box);
const prep={timing:true,rested:true,promo:true,drilled:true,scout:true};
test('the match shows the exact bonuses banked even when capped',()=>{
  const b={trust:3,wind:6,heat:2,tapeScout:true};
  box.applyBankedWeekPrep(b,prep);
  assert.deepEqual([b.trust,b.wind,b.heat],[4,6,3]);
  assert.deepEqual(Array.from(box.openingPrepNotes(b)),[
    'Rehearsal: +1 starting Trust','Rest: Stamina was already full',
    'Promo or post: +1 opening Crowd','Training drill ready','Opponent scouted'
  ]);
  assert.equal(prep.trustGain,undefined,'Do not mutate the shared planner record');
  const full={trust:4,wind:6,heat:6};
  box.applyBankedWeekPrep(full,prep);
  assert.deepEqual([full.prep.trustGain,full.prep.staminaGain,full.prep.crowdGain],[0,0,0]);
});
test('old and unprepared matches do not invent numerical bonuses',()=>{
  assert.deepEqual(Array.from(box.openingPrepNotes({prep:{timing:true,rested:true,promo:true}})),
    ['Timing rehearsed','Fresh legs','Promo brought people in']);
  const no={trust:2,wind:3,heat:1};
  box.applyBankedWeekPrep(no,{scout:true});
  assert.deepEqual(Array.from(box.openingPrepNotes(no)),[]);
});
test('travel receipt uses the actual fare and never charges a crew ride',()=>{
  const packet={fare:70,bout:{venue:'av',b:{earnedFeature:true}}};
  assert.match(box.showTripPaidLine(packet,false),/\$70.*\$20/);
  assert.equal(box.showTripPaidLine(packet,true),'');
  packet.bout.b.earnedFeature=false;packet.fare=50;
  assert.match(box.showTripPaidLine(packet,false),/\$50.*fuel/);
  assert.match(html,/showTripPaidLine\(it,lift\)/);
  assert.match(html,/applyBankedWeekPrep\(bout\.b,prep\)/);
});
