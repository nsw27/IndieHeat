const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {resolve}=require('node:path');
const vm=require('node:vm');
const src=readFileSync(process.env.GAME_SOURCE||resolve(__dirname,'../index.html'),'utf8');
const sliced=(s,e)=>{
  const i=src.indexOf(s), j=src.indexOf(e,i+1);assert.ok(i>=0 && j>i);
  return src.slice(i,j);
};
const c=vm.createContext({
  output:null,MOMENTS:{},busy:false,save:()=>{},recordStatReceipt:()=>{},tallyMonth:()=>{},updateBars:()=>{},
  recordImpact:()=>'',recordBumps:()=>'',injuryChanges:()=>[],rememberInjuryUpdate:()=>{},
  offRingContext:x=>x,setBg:()=>{},setLoc:()=>{},showResultView:()=>{},moodFor:()=>'',after:()=>{},
  applyEffects: effects=>{c.s.mon+=(effects?.mon||0);return {old:{},real:effects||{}};}
});
vm.runInContext(sliced('const INTERSTATE_ROAD_FUEL=','const story = [').split('const INTERSTATE_PLATES')[0]
 + "const INTERSTATE_PLATES={undercard:{},soundcheck:{}};\n"
 + "const chapter=["+sliced("  { stage:6, loc:'Robby',","  { stage:6, loc:'Ternhaven',")+"];\nconst story=chapter;\n"
 + sliced('function choose(st, o){','function moodFor(real)')+'\n'
 + 'output={chapter:chapter[0],choose};',c);
const {chapter,choose}=c.output;
const [road,flight]=['The interstate run','Next month’s interstate offer'].map(k=>chapter.steps.find(o=>o.label===k));
for(const [option,amount,cost,flag] of [
  [road.options[0],125,3,'interstateRoadShared'],[road.options[1],250,4,'interstateRoadSolo'],
  [flight.options[0],125,3,'interstateNextRoad'],[flight.options[1],500,1,'interstateNextAir']
]){
  assert.equal(option.e.mon,-amount);assert.equal(option.e.bod,-cost);
  c.s={scene:0,mon:amount-1,injuries:{},f:{},log:[]};
  choose(road.options.includes(option)?road:flight,option);
  assert.equal(c.s.f[flag],undefined,'Unaffordable plans must not be booked');
  assert.equal(c.s.mon,amount-1);
  c.s.mon=amount;
  choose(road.options.includes(option)?road:flight,option);
  assert.equal(c.s.mon,0);assert.equal(c.s.f[flag],true);
}
const first=chapter.steps.find(o=>o.post), second=chapter.steps.find(o=>o.bout==='ash');
for(const st of [road,flight]){
 c.s={scene:0,mon:0,injuries:{},f:{workedAsh:true},log:[]};
 choose(st,st.options.at(-1));
 assert.equal(c.s.mon,0);
 assert.equal((st===road?first:second).if(c.s),false);
}
assert.equal(first.if({f:{}}),true,'Older saves past travel can still wrestle');
assert.equal(second.if({f:{workedAsh:true}}),true);
assert.match(road.prompt,/once a month|a month/i);
assert.match(road.prompt,/Eight hours to the hall, eight home/);
assert.match(flight.prompt,/\$500 return/);
assert.match(src,/it\.b\.wind=Math\.max\(1,it\.b\.wind-loss\)/);
assert.match(src,/if\(!title && s\.f\.interstateNextRoad\) match\.b\.wind=Math\.max\(1,match\.b\.wind-1\)/);
console.log('Road share, solo and air charges, affordability, stamina, monthly cadence and skip/legacy routes passed.');
