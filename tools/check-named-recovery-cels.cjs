const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const scenarios=[
 [1366,768,'Lucky Lachlan','lucky'],
 [1280,480,'Cal Mercer','cal'],
 [1366,768,'Gabe Ward','gabe']
];
(async()=>{
 for(const [width,height,opponent,key] of scenarios){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--single-process']});
  try {
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'});
   page.setDefaultTimeout(12500);
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>{
    const url=r.request().url();
    if(r.request().resourceType()!=='image'||/assets\/(action-poses\/bushido|wrestlers\/(?:action\/lucky|lucky|cal|gabe|bcw-thumbs|downed\/(?:bcw-thumbs|cal-ready|gabe-ready))|referee\/club|arenas\/framehouse)/.test(url))return r.continue();
    return r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"/>'});
   });
   await page.goto(process.env.GAME_URL||'http://localhost:8937/index.html',{waitUntil:'domcontentloaded'});
   const seed=async phase=>{
    await page.evaluate(([opponent,phase])=>{
     s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,scene:story.findIndex(r=>r.stage===4),stageSeen:4,bod:80});
     showScreen('play');buildTimeline();
     const ctx={loc:'Framehouse',place:'In the ring',bg:'framehouse'};
     const match=makeBout({opp:opponent,caller:'veteran',finish:'loss',venue:'av',ctx});
     Object.assign(match.b,{phase,bushidoGear:true,heat:0,wind:5,
       ...(phase===0&&['Lucky Lachlan','Cal Mercer','Gabe Ward'].includes(opponent)?{liveMicAnswer:'work'}:{})});
     s.q=[match];s.qi=0;renderQ();finishTyping();
     // Use the real skip if this character runs a normal entrance.
     if(entranceRun)dismissRingEntrance(true);
    },[opponent,phase]);
   };
   const click=async key=>await page.locator('#choices [data-move="'+key+'"]:enabled').evaluate(e=>e.click());
   const next=async()=>{await page.evaluate(()=>finishTyping());await page.locator('#choices [data-primary=cont]:enabled').evaluate(e=>e.click());};
   if(key==='lucky'){
    await seed(1);
    await page.waitForFunction(()=>NPC_POSE_CACHE.lucky?.['strike-prep']?.aspect>0);
    await click('sell');
    assert.equal(await page.locator('#boutArt').getAttribute('data-npc-setup'),'chop');
    assert.match(await page.locator('#npcStrikePrepArt').getAttribute('href'),/lucky-strike-prep\.webp$/);
    assert.match(await page.locator('#npcActionArt').getAttribute('href'),/lucky-strike\.webp$/);
    assert.equal(await page.evaluate(()=>ringMoveBeat('npc-strike',s.q[0].b).delay),.42);
    await next();
    assert.equal(await page.locator('#boutArt').getAttribute('data-npc-setup'),null);
   }
   await seed(0);
   await click('rush');await next();
   await page.waitForFunction(()=>$('boutArt').dataset.opponentDown==='ground');
   assert.match(await page.locator('#opponentDownArt').getAttribute('href'),/downed\//);
   assert.equal(await page.evaluate(()=>{const i=s.q[0];const st=pinnedOpponentStance(i);return !!warmRingPersona(OPPONENT_RISE_ART[opponentSellingArt(st,opponentSellBilling(i))]).naturalWidth;}),true);
   if(key==='cal')await click('ground-elbow-drop');else await click('ground-back-off');
   await page.waitForFunction(()=>$('boutArt').dataset.opponentDown==='rise');
   const proof=await page.evaluate(()=>{
    const art=$('boutArt'),m=art.getScreenCTM(),rise=$('opponentDownArt');
    return {asset:rise.getAttribute('href'),sameScale:Math.abs(m.a-m.d)<.004,inFront:!!(rise.compareDocumentPosition(art.querySelector('.depth-front-ropes'))&4)};
   });
   assert.ok(proof.asset.endsWith(key+'-rise.webp')&&proof.sameScale&&proof.inFront,JSON.stringify(proof));
   if(key==='cal')assert.equal(await page.locator('#groundDropPrepArt').evaluate(e=>+getComputedStyle(e).opacity),0,'Cal cannot get up during the elbow takeoff');
   if(process.env.RISE_SHOTS)await page.screenshot({path:process.env.RISE_SHOTS+'-'+key+'.png'});
   await page.waitForFunction(()=>!$('boutArt').dataset.opponentDown);
   await next();
   assert.deepEqual(await page.evaluate(()=>[s.q[0].b.phase,s.q[0].b.finish,s.q[0].b.groundDrop]),[1,'loss','spent']);
   assert.deepEqual(errors,[]);
   console.log(opponent+' '+width+'×'+height+': down → own kneeling cel → standing, no repeat or finish change');
  } finally {await browser.close();}
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
