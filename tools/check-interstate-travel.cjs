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
 + 'output={chapter:chapter[0],choose,interstateHost,SALTLINE,MILEPOST};',c);
const {chapter,choose,interstateHost,SALTLINE,MILEPOST}=c.output;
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

const soundcheck=chapter.steps.find(o=>o.label==='Twelve minutes');
const dialogue=chapter.steps[chapter.steps.indexOf(soundcheck)-1];
for(const [flag,host,booking,plate,hook] of [
  ['interstateNextRoad',SALTLINE,flight.options[0],'saltlineArrival',/Tess.*hall lock-up/],
  ['interstateNextAir',MILEPOST,flight.options[1],'milepostFlight',/Cal.*livestream clock/]
]){
  const state={f:{[flag]:true}};
  assert.equal(interstateHost(state),host);
  assert.equal(booking.resultCtx.loc,host);
  assert.equal(booking.resultCtx.bg,plate);
  assert.equal(soundcheck.ctx(state).loc,host);
  assert.equal(dialogue.ctx(state).loc,host);
  assert.match(dialogue.txt(state),hook);
  const path=src.match(new RegExp(plate+":\x7bsrc:'([^']+)'"))?.[1];
  assert.ok(path,plate+' registered in the story art map');
  const visual=readFileSync(resolve(__dirname,'..',path));
  assert.equal(visual.toString('ascii',8,12),'WEBP');
  assert.ok(visual.length<600000,plate+' has a portable art budget');
}
assert.equal(interstateHost({f:{workedAsh:true}}),SALTLINE,'Old saves get the road host by default');
assert.match(src,/interstateHost\(s\)\+' · After the entrance'/);
console.log('Host identity, route-specific dialogue and registered arrival plates passed.');
