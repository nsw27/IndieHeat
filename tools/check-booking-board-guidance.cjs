const {readFileSync}=require('node:fs'), {resolve}=require('node:path');
const {test}=require('node:test'), assert=require('node:assert/strict'), vm=require('node:vm');
const html=readFileSync(resolve(__dirname,'../index.html'),'utf8');
const grab=(a,b)=>html.slice(html.indexOf('function '+a+'('),html.indexOf('function '+b+'('));
const offers=[
  {id:'party',w:0,v:'local',carny:'party',name:'Party'},
  {id:'cam',w:2,v:'av',name:'Camera show'},
  {id:'alt',w:2,v:'local',name:'Second local date'}
];
const s={mon:30,mode:'board',rel:{av:2},f:{},mo:{offers,picked:['party','alt']}};
let saves=0;
const element=()=>({isConnected:true,children:[],append(...x){this.children.push(...x)},
  replaceChildren(){this.children=[]}});
const boardMsg=element();
const box={s,SHOW_CARDS:{av:{production:'camera'},local:{production:'local'}},
  dueFare:o=>o.v==='av'?50:12,bookingExtra:o=>o.carny==='party'?18:0,
  document:{createElement:element,querySelectorAll:()=>[]},$:()=>boardMsg,
  requestAnimationFrame(){},appendChoicePreview:(button,t)=>button.preview=t,updateBoardUI(){},save:()=>saves++};
vm.runInNewContext(grab('bookingPlan','removeBoardPick')+grab('weekTripCost','weekBudget')+grab('explainUnaffordableBooking','toggleOffer'),box);

test('first shortfall follows calendar order, including show-day costs',()=>{
  const both=box.bookingCashSchedule([offers[1],offers[0]],25);
  assert.equal(both.reserve,80);
  assert.equal(both.firstShort.week,0);
  assert.equal(both.firstShort.amount,5);
  assert.equal(box.bookingCashSchedule(offers.slice(0,2),30).firstShort.week,2);
  assert.equal(box.bookingCashSchedule(offers.slice(0,2),80).firstShort,null);
});
test('replacement does not double-count the existing date; it stays booked on either exit',()=>{
  const plan=box.bookingPlan(offers[1]);
  assert.equal(plan.replacing.id,'alt');
  assert.equal(plan.short,32);
  assert.equal(plan.tripShort,50);
  box.explainUnaffordableBooking(offers[1]);
  const back=boardMsg.children.find(n=>n.textContent==='Back to offers');
  assert.match(back.preview,/No relationship penalty/);
  back.onclick();
  assert.equal(s.rel.av,2);
  assert.deepEqual(s.mo.picked,['party','alt']);
  assert.equal(saves,0);
  box.explainUnaffordableBooking(offers[1]);
  const decline=boardMsg.children.find(n=>n.textContent==='Decline and keep the original date');
  assert.match(decline.preview,/Hurts your relationship/);
  decline.onclick();
  assert.equal(s.rel.av,1);
  assert.equal(s.f.missedDates,1);
  assert.deepEqual(s.mo.picked,['party','alt']);
  decline.onclick();
  assert.equal(s.f.missedDates,1);
});
test('opportunities stay honest about footage and standby; obscure promoters stay anonymous',()=>{
  assert.match(box.bookingValue(offers[1]),/^Chance/);
  assert.match(box.bookingValue({...offers[1],standby:true}),/No match promised/);
  assert.equal(box.bookingValue({...offers[1],vague:true}),'Match offer');
});
