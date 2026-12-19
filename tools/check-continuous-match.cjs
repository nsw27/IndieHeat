const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 try {
  for(const [width,height] of [[1366,768],[1280,480]]) {
   const p=await browser.newPage({viewport:{width,height},offline:true});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(8500);
   const url=pathToFileURL(resolve(__dirname,'../index.html')).href;
   const setup=async query=>{
    await p.goto(url+query);
    await p.evaluate(()=>{
     startCircuitRun('Sam','Bushido','original');
     const o=circuitHeadline(1,s);
     Object.assign(s,{mode:'month',mon:300,bod:90,sk:9});
     s.mo={n:1,offers:[o],notices:[],cal:[{},{},{},{}],picked:[o.id],played:1};
     s.mo.cal[o.w].show=o.id;
     const loc={loc:o.name,place:'In the ring',bg:'hall'};
     const it=makeBout({opp:'Rocco Steel',caller:'bully',finish:'win',venue:o.v,w:o.w,ctx:loc});
     Object.assign(it.b,{circuitHeadline:1,production:'local',sixBeat:true,format:'standard',position:'centre',wind:5,trust:3,heat:2});
     s.q=[it];s.qi=0;showScreen('play');buildTimeline();show();finishTyping();save();
    });
    await p.locator('#choices .match-call-heading').waitFor();
   };
   const phase=()=>p.evaluate(()=>s.q[s.qi]?.b?.phase);
   const direct=()=>p.locator('#choices[data-call-deck=live] button[data-move]:visible');
   const state=()=>p.evaluate(()=>{const b=s.q[s.qi].b;return [b.phase,b.wind,b.heat,b.trust,b.finish];});
   async function choose(key){
    const card=p.locator('#choices button[data-move='+key+']:visible');
    for(let i=0;i<5&&!(await card.count());i++)await p.locator('.live-calls-more:visible').last().click();
    await card.click();
   }
   // Baseline: browse, confirm and explicitly continue, for the exact same call.
   await setup('?classic-match');
   await p.evaluate(()=>{
    const deck=$('choices').querySelector('.match-call-pages');
    deck.reveal($('choices').querySelector('button[data-move=lock]'));
   });
   await p.locator('.move-slide-confirm').click();
   await p.locator('#choices button[data-primary=cont]:enabled').click();
   const baseline=await state();
   assert.equal(baseline[0],1);
   await setup('');
   const open=await direct().all();
   assert.ok(open.length>=2&&open.length<=3);
   for(const card of open){
    const r=await card.boundingBox();
    assert.ok(r&&r.y>=0&&r.y+r.height<=height+1,JSON.stringify(r));
   }
   await choose('lock');
   assert.equal(await phase(),0,'Animation has to finish before the next call');
   assert.equal(await p.locator('#choices button[data-primary=cont]:visible').count(),0);
   await p.keyboard.press('Escape');await p.locator('#careerNotebook[open]').waitFor();
   await p.waitForTimeout(1100);
   assert.equal(await phase(),0,'Pausing mid-handoff must hold the play clock');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>s.q[s.qi]?.b?.phase===1&&!s.q[s.qi]?.b?.last);
   assert.deepEqual(await state(),baseline,'Same wrestling consequences with one action instead of browse/confirm/continue');
   assert.ok(await p.locator('#previousExchange:visible').count(),'The previous exchange remains readable');
   // A number key really starts a direct action, rather than highlighting a card.
   await p.keyboard.press('1');
   await p.waitForFunction(()=>s.q[s.qi]?.b?.last || s.q[s.qi]?.b?.phase!==1 || !!$('choices').querySelector('.timing-beat,.rope-beat,.clap-beat,.nearfall-beat,.lift-game,.chain-game'));
   // Finish should still take intentional input, including timing whenever chosen.
   await p.evaluate(()=>{Object.assign(s.q[s.qi].b,{phase:3,last:null,position:'centre',wind:6,trust:4,heat:5});renderQ();finishTyping();});
   await choose('booked');
   assert.ok(await p.locator('.timing-beat:visible').count());
   const before=await phase();
   assert.equal(before,3);
   await p.waitForTimeout(600);
   assert.equal(await p.evaluate(()=>s.q[s.qi].b.last),null,'Cannot auto-skip the pin timing');
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': classic and continuous produce identical wrestling state; a direct call carries play after selling, pause holds, and pin timing still requires input.');
   await p.close();
  }
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
