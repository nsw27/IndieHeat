const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {mkdirSync}=require('node:fs'),{resolve}=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'no-preference'});
  const url=process.env.GAME_URL, errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const shot=async name=>{if(!process.env.CEL_SHOTS)return;mkdirSync(process.env.CEL_SHOTS,{recursive:true});await page.screenshot({path:resolve(process.env.CEL_SHOTS,name+'.png')});};
  for(const move of ['pair-hot-drag','flash']){
   await page.goto(url,{waitUntil:'domcontentloaded'});
   await page.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:5,scene:story.findIndex(r=>r.stage===5)});
    s.f.sheetLesson=true;showScreen('play');buildTimeline();updateBars();preloadMatchPoses();
   });
   await page.waitForFunction(()=>['bushido-arm-drag','bushido-wrist-setup','bushido-clothesline','bushido-rebound-brake'].every(p=>matchPoseReady[p]?.aspect));
   await page.evaluate(move=>{
    const ctx={loc:'Match night',place:'Before the bell',bg:'show'};
    const it=makeBout({opp:move==='pair-hot-drag'?'Ternhaven Challengers':'Shane Danger',caller:'showboat',finish:'loss',venue:'bcw',ctx});
    Object.assign(it.b,{phase:2,wind:5,trust:3,heat:3,sixBeat:true,bushidoGear:true});
    if(move==='pair-hot-drag'){startTag(it.b,3,'signal');it.b.tag.legal='you';it.b.tag.hotRun='ready';}
    s.q=[it];s.qi=0;
    renderQ();
   },move);
   // Let the location cut finish before capturing a live exchange.
   await page.waitForTimeout(1000);
   await page.clock.install();
   await page.clock.pauseAt(await page.evaluate(()=>Date.now()+150));
   const state=await page.evaluate(move=>{
    const it=s.q[s.qi],legal=boutOptions(it.b).some(([id])=>id===move);
    const applied=!!wrestleBeat(it.b,move);
    renderBout(it,true);
    return {legal,applied,booked:it.b.finish};
   },move);
   assert.deepEqual(state,{legal:true,applied:true,booked:'loss'});
   const art=page.locator('#boutArt');
   await page.clock.runFor(180);
   await page.waitForFunction(()=>document.querySelector('#boutActionFigure')?.getAnimations().length>0,{},{polling:50});
   assert.equal(await art.getAttribute('data-move-setup'),move==='flash'?'wrist':'arm-drag');
   const check=await art.evaluate(el=>{
    for(const anim of el.getAnimations({subtree:true})){anim.pause();anim.currentTime=180;}
    const a=el.querySelector('#boutSetupArt'),b=el.querySelector('#boutActionArt');
    return {prep:a.getAttribute('href'),payoff:b.getAttribute('href'),visible:Number(getComputedStyle(a).opacity),hidden:Number(getComputedStyle(b).opacity)};
   });
   assert.match(check.prep,move==='flash'?/bushido-wrist-setup/:/bushido-rebound-brake/);
   assert.match(check.payoff,move==='flash'?/bushido-clothesline/:/bushido-arm-drag/);
   assert.deepEqual([check.visible,check.hidden],[1,0]);
   if(move==='flash'){assert.equal(await art.getAttribute('data-opponent-down'),null,'No opponent fall on the wrist setup');await shot('wrist-setup');}
   await page.clock.runFor(254);
   await art.evaluate(el=>el.getAnimations({subtree:true}).forEach(a=>{a.currentTime=434;}));
   assert.equal(await page.locator('#boutActionArt').evaluate(e=>Number(getComputedStyle(e).opacity)),1);
   await shot(move==='flash'?'wrist-clothesline':'arm-drag');
   await page.clock.resume();
  }
  for(const [seed,rival] of [[0,'shane'],[1,'rocco']]){
   const result=await page.evaluate(seed=>{
    openKayfabe();kayfabeRun=newKayfabe('bushido',seed);
    kayfabeAngle(kayfabeRun,'focus');kayfabeBell(kayfabeRun);
    Object.assign(kayfabeRun,{other:2,momentum:3,position:'centre'});
    const played=kayfabeCall(kayfabeRun,'pin');renderKayfabe();
    return [played,kayfabeRun.active.opponent,kayfabeRun.lastVisual,kayfabeRun.phase];
   },seed);
   assert.deepEqual(result,[true,rival,'kickout','match']);
   const kneel=page.locator('.ktv-star[data-corner=red][data-pose=rise][data-kneeling] img');
   assert.match(await kneel.getAttribute('src'),new RegExp(rival+'-rise[.]webp'));
   await kneel.evaluate(img=>img.decode());
   assert.equal(await kneel.evaluate(img=>getComputedStyle(img).scale),'-1 1');
   await shot(rival+'-recovery');
  }
  assert.deepEqual(errors,[]);
  console.log('Selectable Story moves use two correct cels; both Kayfabe kickouts use their matching kneeling sprite.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
