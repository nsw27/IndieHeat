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
  window:{addEventListener(){}}, matchMedia:()=>({matches:false}),
  venueRoom:()=> 'interstateHall',winChance:()=>1,startTag:b=>{b.tag={wind:4};},
  makeBout:props=>({t:'bout',...props,b:{wind:4,heat:3}}),
  L:(who,txt,mood,extra)=>({t:'line',who,txt,...extra}),output:null,MOMENTS:{},busy:false,save:()=>{},recordStatReceipt:()=>{},tallyMonth:()=>{},updateBars:()=>{},
  recordImpact:()=>'',recordBumps:()=>'',injuryChanges:()=>[],rememberInjuryUpdate:()=>{},
  offRingContext:x=>x,setBg:()=>{},setLoc:()=>{},showResultView:()=>{},moodFor:()=>'',after:()=>{},
  applyEffects: effects=>{c.s.mon+=(effects?.mon||0);return {old:{},real:effects||{}};}
});
vm.runInContext(sliced('const INTERSTATE_ROAD_FUEL=','const story = [').split('const INTERSTATE_PLATES')[0]
 + "const INTERSTATE_PLATES={undercard:{},soundcheck:{}};\n"
 + "const chapter=["+sliced("  { stage:6, loc:'Robby',","  { stage:6, loc:'Ternhaven',")+"];\nconst story=chapter;\n"
 + sliced('function choose(st, o){','function moodFor(real)')+'\n'
 + sliced('function genPost(cfg, scene){','/* Post-match: winner')+'\n'
 + sliced('const BOOKER_ROUTES =','const originalReelPost=')+'\n'
 + sliced('function carouselIndex(','function arrangeMatchCalls(')+'\n'
 + 'output={chapter:chapter[0],choose,interstateHost,SALTLINE,MILEPOST,genPost,interstateTapeQuality,reelReturnPitch,earnsReelGoodwill,saltlineClockPending,callSaltlineClock,workSaltlineOvertime,carouselIndex,mountCallCarousel,INTERSTATE_CARD};',c);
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
assert.match(src,/if\(s\.f\.interstateNextRoad\) match\.b\.wind=Math\.max\(1,match\.b\.wind-1\)/);
console.log('Road share, solo and air charges, affordability, stamina, monthly cadence and skip/legacy routes passed.');

const soundcheck=chapter.steps.find(o=>o.label==='Twelve minutes');
const dialogue=chapter.steps[chapter.steps.indexOf(soundcheck)-1];
for(const [flag,host,booking,plate,hook] of [
  ['interstateNextRoad',SALTLINE,flight.options[0],'saltlineArrival',/Tess.*32-minute main/],
  ['interstateNextAir',MILEPOST,flight.options[1],'milepostFlight',/Cal.*livestream clock.*38.*beat me last time/]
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

const undercard=chapter.steps.find(o=>o.label==='The undercard');
c.s={scene:0,mon:75,injuries:{},f:{interstateRoadShared:true},log:[]};
choose(undercard,undercard.options.at(-1));
assert.equal(c.s.mon,75,'Taking your name off the card does not refund the fare');
assert.equal(first.if(c.s),false,'Removing your name must skip the actual match');
assert.equal(chapter.steps.find(o=>o.interstateLoadout).if(c.s),false);
c.s={f:{interstateRoadShared:true},tagTeam:{sync:2},log:[]};
const beats=c.output.genPost(first.post,chapter);
assert.match(beats[0].txt,/sneakers.*proper gear.*puts his phone down/);
const match=beats.at(-1);
assert.equal(match.b.heat,1,'Polished entrance gets their attention, not instant crowd heat');
assert.equal(match.b.wind,3,'The drive still affects opening stamina');
const quality=c.output.interstateTapeQuality;
assert.equal(quality(match,{won:true}),'study','A win alone should not earn a clip');
match.b.heat=4;
assert.equal(quality(match,{won:false}),'usable','A worked loss can win people over');
assert.equal(quality(match,{won:true,changedFinish:true}),'study');
assert.equal(quality(match,{method:'medical'}),'','No reel reward for a medical stoppage');
const source={arena:'interstate',heat:4,trust:3};
const state={known:{av:true,pcyc:true},rel:{av:2}};
const route=c.output.reelReturnPitch(source,state);
assert.equal(route.venue,'av');
assert.equal(c.output.earnsReelGoodwill(route,source,['action','finish'],state),true);
assert.equal(c.output.earnsReelGoodwill(route,source,['crowd','finish'],state),false);
assert.equal(c.output.reelReturnPitch(source,{known:{pcyc:true},rel:{}}).venue,'pcyc');
assert.equal(c.output.reelReturnPitch(source,{known:{},rel:{}}),null);
assert.match(src,/saltlineSneakers:\{src:'assets\/story-moments\/saltline-sneakers\.webp'/);
assert.equal(readFileSync(resolve(__dirname,'../assets/story-moments/saltline-sneakers.webp')).toString('ascii',8,12),'WEBP');
console.log('Unsafe-card withdrawal, cold start, usable tape and local pitch checks passed.');

const {saltlineClockPending,callSaltlineClock,INTERSTATE_CARD}=c.output;
const clockBout=(overrides={})=>({venue:'interstate',b:{phase:3,tag:{sync:2},heat:2,wind:4,finish:'loss',...overrides}});
assert.equal(INTERSTATE_CARD.saltline.main,32);
assert.equal(INTERSTATE_CARD.milepost.main,38);
assert.match(chapter.steps.find(o=>o.sceneBeat==='saltlineCard').txt,/32.*own main.*underlined for the win/);
assert.equal(saltlineClockPending(clockBout({tag:null})),false,'The singles match must not repeat Robby’s moment');
assert.equal(saltlineClockPending(clockBout({phase:2})),false);
assert.equal(saltlineClockPending(clockBout({careerAccess:{restricted:true}})),false);
assert.equal(callSaltlineClock(clockBout({wind:1}),'extra'),false);
const over=clockBout();
assert.equal(callSaltlineClock(over,'extra'),true);
assert.equal(over.b.wind,3);
assert.equal(over.b.heat,2,'Choosing extra time alone does not lift the crowd');
assert.equal(over.b.saltlineOvertime,'pending');
assert.equal(c.output.workSaltlineOvertime(over,'crowd'),true);
assert.equal(over.b.heat,3);
assert.equal(c.output.workSaltlineOvertime(over,'crowd'),false,'Do not award stats again on resume');
assert.equal(over.b.finish,'loss','Going over the slot must not rebook the match');
assert.equal(saltlineClockPending(over),false,'A saved decision must not charge again');
assert.equal(callSaltlineClock(over,'extra'),false);
const quiet=clockBout({heat:1});
assert.equal(callSaltlineClock(quiet,'extra'),true);
assert.equal(c.output.workSaltlineOvertime(quiet,'corner'),true);
assert.equal(quiet.b.heat,1);
assert.equal(quiet.b.tag.sync,3);
const onTime=clockBout({finish:'win'});
assert.equal(callSaltlineClock(onTime,'on-time'),true);
assert.equal(onTime.b.wind,4);
assert.equal(onTime.b.heat,2);
assert.equal(onTime.b.finish,'win');
assert.ok(src.includes("Number(b.saltlineClock==='extra')"),'Running long counts against reputation');
console.log('Protected main events and both Robby clock decisions passed.');

class Element {
 constructor(){this.children=[];this.dataset={};this.attrs={};this.hidden=false;this.isConnected=true;this.clicks=0;this.style={setProperty(){}};}
 get childNodes(){return this.children;}
 append(...nodes){for(const n of nodes){n.remove();this.children.push(n);n.parent=this;}}
 before(node){const parent=this.parent;node.remove();parent.children.splice(parent.children.indexOf(this),0,node);node.parent=parent;}
 remove(){if(this.parent){this.parent.children.splice(this.parent.children.indexOf(this),1);this.parent=null;}}
 querySelectorAll(sel){const test=sel.startsWith('.')?n=>n.className===sel.slice(1):n=>n.tagName===sel;
  return this.children.flatMap(n=>[...(test(n)?[n]:[]),...n.querySelectorAll(sel)]);}
 setAttribute(k,v){this.attrs[k]=v;}
 getAttribute(k){return this.attrs[k];}
 removeAttribute(k){delete this.attrs[k];}
 hasAttribute(k){return k in this.attrs;}
 toggleAttribute(k,v){if(v)this.attrs[k]='';else delete this.attrs[k];}
 click(){if(!this.disabled){this.clicks++;this.onclick?.();}}
 focus(){c.document.activeElement=this;}
}
c.ComicHud={sceneMotion(){}};
c.document={fonts:{ready:Promise.resolve()},createElement:(tag)=>Object.assign(new Element(),{tagName:tag}),activeElement:null};
const box=new Element(),heading=new Element(),count=new Element();
const choices=[new Element(),new Element(),new Element()],lock=new Element();
const opener=choices[0];
for (const [when,detail] of [['Now','+1 Crowd'],['After bell','−1 Body · −1 Rep']]){
 const row=Object.assign(new Element(),{className:'bout-impact-readout'});
 const caption=Object.assign(new Element(),{tagName:'small',textContent:when});
 const stat=Object.assign(new Element(),{tagName:'strong',textContent:detail});
 row.append(caption,stat);opener.append(row);
}
box.append(...choices,lock,heading);
c.output.mountCallCarousel(box,heading,count,choices,[lock]);
const prev=box.children.find(el=>el.className?.includes('move-slide-prev'));
const next=box.children.find(el=>el.className?.includes('move-slide-next'));
const confirm=box.children.find(el=>el.className==='move-slide-confirm');
const views=box.children.filter(el=>el.className==='move-slide-card');
const nav=heading.children.at(-1);
const active=()=>views.findIndex(card=>!card.hidden);
assert.equal(active(),0);assert.equal(count.textContent,'Move 1 of 3 · Browse ‹ ›');
assert.ok(choices.every(card=>card.hidden),'The underlying action buttons must not be clickable in the card');
const statLine=views[0].querySelectorAll('.move-slide-stats')[0];
assert.deepEqual(statLine.children.map(el=>el.textContent),['+1 Crowd','−1 Body','−1 Rep']);
assert.deepEqual(views[0].querySelectorAll('.bout-impact-readout'),[]);
prev.click();assert.equal(active(),2,'Previous wraps to last');
next.click();assert.equal(active(),0,'Next wraps to first');
nav.shift(1);assert.equal(active(),1);
nav.reveal(choices[2]);assert.equal(active(),2);
assert.equal(c.document.activeElement,confirm);
assert.deepEqual(choices.map(card=>card.clicks),[0,0,0],'Browsing never confirms a move');
confirm.click();assert.equal(choices[2].clicks,1);
nav.children[0].click();assert.equal(active(),3);
assert.equal(confirm.disabled,true,'Locked move cannot be confirmed');
confirm.click();assert.equal(lock.clicks,0);
assert.equal(prev.disabled,true,'No cycling controls needed for one locked move');
nav.children[0].click();assert.equal(active(),0);
assert.match(src,/prefers-reduced-motion:reduce[\s\S]*?move-slide-confirm[\s\S]*?animation:none/);
for(const f of ['saltline-tag-reach','saltline-front-row'])assert.equal(readFileSync(resolve(__dirname,'../assets/story-moments/'+f+'.webp')).toString('ascii',8,12),'WEBP');
console.log('Carousel controls, separate confirmation, locked moves and the two extra exchanges passed.');

const engine=vm.createContext({out:null});
vm.runInContext(readFileSync(resolve(__dirname,'../bout.js'),'utf8')+
  ';out={startBout,startTag,boutPhaseOrder,nextBoutPhase,boutOptions,wrestleBeat,matchChoiceReadout,matchBodyBill};',engine);
const E=engine.out;
const tagBout=(full=true)=>{
  const b=E.startBout({body:80,finish:'loss',caller:'veteran'});
  Object.assign(b,{sixBeat:full,heat:1,wind:6,tagFullArc:full,careerAccess:{condition:80}});
  E.startTag(b,2,'none','none');return b;
};
const full=tagBout();
assert.deepEqual(Array.from(E.boutPhaseOrder(full)),[0,1,5,6,2,3]);
assert.deepEqual(Array.from(E.boutPhaseOrder(tagBout(false))),[0,1,2,3], 'Old tag saves keep their old phase order');
const impact=(b,key,name)=>E.matchChoiceReadout(b,key).impacts.find(i=>i.name===name)?.value;
let shape=[];
for(const [phase,move] of [[0,'pair-start'],[1,'pair-ref'],[5,'pair-hope-reach'],[6,'pair-cutoff-sell'],[2,'pair-hot'],[3,'pair-simple']]){
  assert.equal(full.phase,phase);shape.push(phase);
  assert.ok(E.boutOptions(full).some(([id])=>id===move));
  if(phase===5) {
    assert.equal(impact(full,move,'Stamina'),-1);
    assert.equal(E.matchChoiceReadout(full,move).body.max,1);
  }
  if(phase===6) {
    assert.equal(impact(full,move,'Base Rep'),1);
    assert.equal(E.matchChoiceReadout(full,move).body.max,2);
    assert.equal(E.matchChoiceReadout(full,'pair-cutoff-ground').body.max,0);
    assert.equal(impact(full,'pair-cutoff-ground','Crowd'),-1);
  }
  assert.equal(E.wrestleBeat(full,move,{random:()=>.95}),true);
  if(phase!==3) {
    assert.equal(full.last.result,null,'An actual cover is needed to earn a count');
    full.phase=E.nextBoutPhase(full);full.last=null;
  }
}
assert.deepEqual(shape,[0,1,5,6,2,3]);assert.equal(full.tagCraftRep,1);
assert.equal(full.last.result.won,false);assert.ok(E.matchBodyBill(full)>=5);
const floor=clockBout({tag:{legal:'you',sync:2,wind:4},heat:3,trust:2,wear:2});
assert.equal(callSaltlineClock(floor,'extra'),true);
assert.equal(c.output.workSaltlineOvertime(floor,'crowd'),true);
assert.equal(floor.b.heat,4);assert.equal(floor.b.wear,3);
const safe=clockBout({tag:{legal:'you',sync:2,wind:4},heat:3,trust:2,wear:2});
assert.equal(callSaltlineClock(safe,'extra'),true);
assert.equal(c.output.workSaltlineOvertime(safe,'corner'),true);
assert.equal(safe.b.trust,3);assert.equal(safe.b.tag.sync,3);assert.equal(safe.b.wear,2);
assert.match(src,/careerImpacts.length\) effects\('After bell',careerImpacts/);
console.log('Real six-beat tag progression, Body/Rep previews, and booked result passed.');

const carouselCSS=sliced('  #game #vn.in-bout .main > #choices[data-call-deck=carousel] {','</style>');
assert.match(carouselCSS,/grid-template-rows:auto minmax\(0,1fr\);/);
assert.match(carouselCSS,/move-slide-confirm \{\s*grid-area:2\/2;justify-self:start;align-self:end/);
assert.doesNotMatch(carouselCSS,/grid-area:3\/2/);
console.log('Choose Move overlays the art cell without a third row.');

const arrange=sliced('function arrangeMatchCalls(box)', 'function matchWearScenarios(');
const openPicker=sliced('  if (moveCards.some(', '// Playable calls stay on one board');
assert.match(arrange,/mountCallCarousel\(box,heading,count,open,locked\)/);
assert.match(openPicker,/arrangeMatchCalls\(choices\);/);
assert.doesNotMatch(openPicker,/carousel:|circuit.*drill|interstate/);
assert.doesNotMatch(arrange,/dataset.count=/);
assert.match(src,/meters.toggleAttribute\('data-guide',true\)/);
assert.match(src,/bout-meter:has\(#boutHeat\) \{ --meter-ink: #ffc076; \}/);
assert.match(src,/drawMatchMeter\('boutHeat',b.heat,6/);
assert.match(sliced('function mountRingPayoff','function carouselIndex'),/carousel\?\.reveal\(card\)/);
console.log('All bout modes use the shared picker and standard Crowd meter.');
