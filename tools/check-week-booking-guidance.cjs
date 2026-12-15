const assert=require('node:assert/strict');
const {test}=require('node:test');
const {readFileSync}=require('node:fs');
const {resolve}=require('node:path');
const html=readFileSync(resolve(__dirname,'../index.html'),'utf8');
const read=(from,to)=>html.slice(html.indexOf('function '+from+'('),html.indexOf('function '+to+'('));
const state={mon:20,bod:60,injuries:{},f:{},monthN:2};
const box = {s:state,INJURY_THRESHOLD:5,WEEKW:['First','Second','Third','Fourth'],
  injuryRestrictions:s=>({forced:!!s.forced}),VENUES:{hall:{fuel:12},expo:{fuel:0,parking:50},widebay:{fuel:80}},
  CARNY:{party:{setupCosts:18}},dueFare:o=>box.offerFare(o)};
require('node:vm').runInNewContext(
  read('offerFare','framehouseExpenses')+read('bookerHold','finishWarning')+
  read('bookingExtra','bookingPlan')+read('bumpFatigue','recordBumps')+
  read('weekTripCost','storyWeekBrief'),box);
const party={v:'hall',carny:'party'}, away={v:'widebay'}, expo={v:'expo'}, prep={};
const prompt=(o,cash,options={},p=prep)=>box.weekBookingPrompt(o,0,0,p,{...state,mon:cash,...options});
test('trip totals include the same show-day charges and premiums as the booking',()=>{
  assert.equal(box.weekTripCost(party),30);
  assert.equal(box.weekTripCost({v:'widebay',carny:'party'}),80,'Do not charge the coast party twice');
  assert.equal(box.weekTripCost({...expo,earnedFeature:true}),70);
  assert.equal(box.weekBudget(party,10).extraShort,8);
  assert.equal(box.weekBudget(party,20).extraShort,0);
  assert.equal(box.weekBudget(party,20).short,10);
  assert.equal(box.weekBudget(party,30).left,0);
});
test('guidance distinguishes an out-of-pocket fee from the crew-ride fallback',()=>{
  assert.match(prompt(party,10),/\$20 short.*\$30 trip.*no lift was offered/);
  assert.match(prompt(party,20),/\$10 short.*no lift was offered/);
  assert.match(prompt(away,20),/\$60 short.*crew ride/);
  assert.match(prompt(party,30),/trip is covered.*timing for Trust/);
  assert.match(prompt(null,20),/No match left/);
  assert.match(prompt(away,90,{bod:38}),/Rest.*Stamina/);
  assert.match(prompt(away,90,{bumpLoad:36}),/Rest.*Stamina/);
  assert.match(prompt(away,90,{}, {timing:true}),/prep you’ve banked/);
});
test('off-card and injury cues do not tell players to pay for a match they cannot work',()=>{
  state.f.injuryHoldUntil=9;
  assert.match(prompt(party,0),/sitting out.*won’t be charged/);
  state.f.injuryHoldUntil=0;
  state.f.holdAfterFinish_hall=2;
  assert.match(prompt(party,0),/taken you off the card/);
  state.f.holdAfterFinish_hall=0;
  assert.match(prompt(party,0,{forced:true}),/Getting fit enough.*Rest and Physio/);
});
test('choice previews flag only the budget change that really happens',()=>{
  assert.equal(box.weekTripImpact(party,100,10),'Covers the trip');
  assert.equal(box.weekTripImpact(party,3,10),'Show costs still $5 short');
  assert.equal(box.weekTripImpact(party,10,10),'Trip still $10 short');
  assert.equal(box.weekTripImpact(party,-4,20),'Show costs $2 short');
  assert.equal(box.weekTripImpact(party,-4,30),'Trip $4 short');
  assert.equal(box.weekTripImpact(party,-4,45),'');
});
