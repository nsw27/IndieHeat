const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const url=process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height,drop] of [[1366,768,true],[1024,576,false]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:drop?'no-preference':'reduce'});
   page.setDefaultTimeout(10000);
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(url+(drop?'':'?fast'));
   const seed=(stage,drop)=>page.evaluate(({stage,drop})=>{
    s=freshState();Object.assign(s,{name:'Alex',ringName:'Bushido',babyfaceNamed:true,stageSeen:stage,bod:drop?82:32,mon:110});
    s.scene=story.findIndex(sc=>sc.stage===stage);s.known.bcw=true;
    const it=makeBout({opp:'Cal Mercer',caller:'showboat',finish:drop?'win':'loss',venue:'bcw',w:1,ctx:{loc:'Redgum',place:'Late singles · In the ring',bg:'shed'}});
    Object.assign(it.b,{phase:2,wind:drop?5:2,heat:2,trust:drop?4:2,position:'centre',ring:'standard'});
    if(!drop){it.b.regional.knee=5;it.b.careerAccess.restricted=true;}
    s.q=[it];s.qi=0;
    showScreen('play');updateBars();buildTimeline();renderQ();finishTyping();save();
    return {run:it.b.ropeRunEnabled===true,match:validBout(it),special:hasRopeRun({...it.b,storySpot:'torch'})};
   },{stage,drop});
   const choose=async query=>{
    const button=typeof query==='string'&&query.startsWith('[')?page.locator(query):page.getByRole('button',{name:query,exact:typeof query==='string'});
    await button.scrollIntoViewIfNeeded();
    const r=await button.boundingBox();assert.ok(r&&r.y>=0&&r.y+r.height<=height+1);
    await button.click();await page.evaluate(()=>finishTyping());
   };
   assert.deepEqual(await seed(3,drop),{run:false,match:true,special:false});
   assert.equal(await page.locator('[data-move="rebound-send"]').count(),0);
   assert.deepEqual(await seed(5,drop),{run:true,match:true,special:false});
   await page.evaluate(async()=>{for(const k of ['rebound-run','rebound-brake','dropkick']){const i=new Image();i.src=matchPoseReady['bushido-'+k].url;await i.decode();}});
   await choose('[data-move="rebound-send"]');
   assert.equal(await page.locator('#boutArt').getAttribute('data-action-pose'),'rebound-run');
   assert.match(await page.locator('#boutActionArt').getAttribute('href'),/bushido-rebound-run/);
   if(drop)assert.notEqual(await page.locator('#paintedOpponent').evaluate(el=>getComputedStyle(el).animationName),'none');
   assert.deepEqual(await page.evaluate(()=>{const i=s.q[s.qi];return [i.b.last.holdPhase,i.b.wind,i.b.reboundRun,!!parseSave(localStorage.getItem(SAVE_KEY))]}),[true,drop?4:1,'incoming',true]);
   await page.reload();await page.locator('#contBtn').click();await page.evaluate(()=>finishTyping());
   await choose(/^Read the rebound/);
   assert.equal(await page.locator('[data-move="rebound-send"]').count(),0);
   if(!drop) {
    assert.deepEqual(await page.evaluate(()=>boutOptions(s.q[s.qi].b).map(x=>x[0])),['rebound-catch']);
    assert.match(await page.locator('#dialogue').textContent(),/different pace/i);
   }
   await choose(drop?'[data-move="rebound-dropkick"]':'[data-move="rebound-catch"]');
   assert.equal(await page.locator('#boutArt').getAttribute('data-action-pose'),drop?'dropkick':'rebound-brake');
   assert.deepEqual(await page.evaluate(()=>{const b=s.q[s.qi].b;return [b.reboundRun,b.wind,b.heat,b.trust,b.wear,b.position,b.finish]}),['spent',2,drop?5:3,drop?4:3,drop?1:0,drop?'ropes':'centre',drop?'win':'loss']);
   await choose(/^Next exchange/);
   assert.equal(await page.evaluate(()=>s.q[s.qi].b.phase),3);
   if(drop) {
    assert.match(await page.locator('#dialogue').textContent(),/ropes/i);
    await choose('[data-move="centre-cover"]');
    await choose(/^Back to the finish/);
   }
   await choose('[data-move="safe-singles"]');
   assert.deepEqual(await page.evaluate(()=>{const b=s.q[s.qi].b;return [b.last.result.won,!!b.last.result.changedFinish]}),[drop,false]);
   assert.deepEqual(errors,[]);
   await page.close();
   console.log(width+'×'+height+': two-step rebound, actual pose and reload, '+(drop?'dropkick then clear ropes for booked pin':'injury-gated dropkick, grounded catch and booked loss'));
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
