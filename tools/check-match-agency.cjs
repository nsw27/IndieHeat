const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const model=vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../bout.js'),'utf8')+`
A={startBout,boutOptions,boutPhaseOrder,nextBoutPhase,matchChoiceReadout,wrestleBeat};`,model);
const A=model.A;
const fixtures={
 party:{format:'sprint',carny:'party',production:'curfew'}, standard:{format:'feature'}, timed:{format:'timed'},
 circuit:{format:'sprint',production:'local'}, sore:{format:'feature',restricted:true,careerAccess:{condition:20,restricted:true}},
 heel:{format:'feature',mask:true,heelCharacter:true,heelLed:true},
 tag:{format:'tag',tag:{legal:'you',wind:1,sync:1}}, awayTag:{format:'tag',tag:{legal:'johnny',wind:0,sync:1}},
 daybreak:{format:'sprint',storySpot:'daybreakDebut'}, ash:{format:'feature',storySpot:'ash'},
 openingPractice:{drill:true,tutorial:true,yardLesson:'opening'}, pressurePractice:{drill:true,tutorial:true,yardLesson:'pressure'}
};
function bout(patch){return {...A.startBout({body:45,caller:'veteran',finish:'win'}),sixBeat:true,skill:6,wind:0,heat:6,trust:4,position:'centre',ring:'standard',...patch};}
const play=(b,key)=>{const state=structuredClone(b);assert.equal(A.wrestleBeat(state,key,{random:()=>.99}),true,key);return state;};
let tested=0;
for(const [name,patch] of Object.entries(fixtures)){
 for(const caller of ['veteran','bully','showboat'])for(const wind of [0,1,3,6])for(const heat of [0,3,6])for(const trust of [0,2,4])for(const position of ['centre','ropes']){
  const seed=bout({...patch,caller,wind,heat,trust,position});
  for(const phase of A.boutPhaseOrder(seed)){
   const b={...seed,phase};
   const calls=A.boutOptions(b);
   assert.ok(calls.length>=2,JSON.stringify({name,caller,wind,heat,trust,position,phase,calls}));
   assert.equal(new Set(calls.map(([k])=>k)).size,calls.length);
   for(const [key] of calls)assert.ok(A.matchChoiceReadout(b,key).body,key);
   tested++;
  }
 }
}
const party=bout({...fixtures.party,phase:6});
assert.deepEqual(Array.from(A.boutOptions(party),x=>x[0]),['lawn-cut-breathe','lawn-cut-rope','lawn-cut-cake']);
const ledgers=['lawn-cut-breathe','lawn-cut-rope','lawn-cut-cake'].map(key=>{
 const next=play(party,key);
 const live=A.matchChoiceReadout(party,key);
 for(const e of live.impacts)assert.equal(e.value,({Crowd:next.heat-party.heat,Stamina:next.wind-party.wind,Trust:next.trust-party.trust})[e.name]);
 return [next.wind,next.heat,next.trust,next.position,A.nextBoutPhase(next)];
});
assert.deepEqual(ledgers,[[2,5,4,'centre',2],[1,6,3,'ropes',2],[0,6,4,'centre',3]]);
for(const finish of ['win','loss']){
 const short=play({...party,finish},'lawn-cut-cake');short.phase=A.nextBoutPhase(short);short.last=null;
 const next=play(short,'crowd-cover');assert.equal(next.last.result.won,finish==='win');assert.ok(next.delivered);assert.equal(next.wear,0);
}
const tied=play(bout({...fixtures.timed,phase:3}),'bell-countdown');assert.equal(tied.last.result.won,false);assert.equal(tied.last.result.draw,true);
const medical=bout({...fixtures.standard,phase:2,inRingInjury:{kind:'stop',site:'head'}});
assert.equal(A.boutOptions(medical).length,0,'medical stoppage is not an ordinary choice');
console.log(tested+' match situations across Story, Circuit, tags and practice; two or more legal calls, truthful cutoff effects, booked finish and medical stop preserved.');

if(process.env.GAME_URL)(async()=>{
 const {chromium}=require('playwright');
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  for(const [width,height] of [[1366,768],[1280,480]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
   const setup=()=>page.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true});
    showScreen('play');buildTimeline();
    const it=makeBout({opp:'Shane Danger',caller:'showboat',finish:'win',venue:'bcw',ctx:{loc:'A kid’s birthday party',place:'Front lawn',bg:'backyard'}});
    Object.assign(it.b,{phase:6,carny:'party',format:'sprint',production:'curfew',sixBeat:true,wind:0,heat:6,trust:4,bushidoGear:true,ring:'soft',
         careerAccess:{condition:17,body:true,crowd:true,rep:true,restricted:false}});
    s.q=[it];s.qi=0;s.mode='month';it.entranced=true;show();finishTyping();
   });
   const move=key=>page.evaluate(key=>{
    const root=$('choices'), card=root.querySelector('[data-move='+key+']'), deck=root.querySelector('.match-call-pages');
    if(!card||card.disabled)throw Error('Not playable: '+key);
    if(deck){deck.reveal(card);root.querySelector('.move-slide-confirm').click();}else card.click();
   },key);
   await setup();
   const legal=await page.evaluate(()=>[...document.querySelectorAll('#choices [data-move]:not(:disabled):not([data-locked]):not([aria-disabled=true])')].map(el=>el.dataset.move));
   assert.deepEqual(legal,['lawn-cut-breathe','lawn-cut-rope','lawn-cut-cake']);
   const controls=await page.locator('#choices :is(.move-slide-confirm,.move-slide-next,.move-slide-prev)').evaluateAll(ns=>ns.filter(n=>!n.hidden).map(n=>n.getBoundingClientRect().toJSON()));
   assert.ok(controls.every(r=>r.y>=0&&r.bottom<=height+1&&r.right<=width+1),JSON.stringify(controls));
   await move('lawn-cut-rope');
   assert.deepEqual(await page.evaluate(()=>{const b=s.q[0].b;return[b.wind,b.heat,b.trust,b.position];}),[1,6,3,'ropes']);
   await setup();await move('lawn-cut-cake');
   await page.locator('#choices [data-primary=cont]').click();
   assert.equal(await page.evaluate(()=>s.q[0].b.phase),3);
   await move('crowd-cover');
   assert.deepEqual(await page.evaluate(()=>{const b=s.q[0].b;return[b.last.result.won,b.delivered,b.wear];}),[true,true,0]);
   assert.deepEqual(errors,[]);await page.close();
   console.log(width+'×'+height+': actual Shane birthday cutoff, rope break and early finish.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
