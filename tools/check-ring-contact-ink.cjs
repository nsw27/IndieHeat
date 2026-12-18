const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const tests=[
 {move:'lock',family:'hold',cue:250,phase:0,w:1366,h:768},
 {move:'rush',family:'strike',cue:200,phase:0,w:1366,h:768},
 {move:'ground-leg-drop',family:'mat',cue:520,phase:0,w:1366,h:768,grounded:true},
 {move:'slam',family:'mat',cue:400,phase:2,w:1280,h:480,circuit:true},
 {move:'ground-elbow-drop',family:'mat',cue:440,phase:0,w:1280,h:480,grounded:true},
 {move:'rush',family:'strike',cue:200,phase:0,w:1280,h:480,reduced:true}
];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  for(const t of tests){
   if(process.env.ONLY_MOVE&&t.move!==process.env.ONLY_MOVE)continue;
   const page=await browser.newPage({viewport:{width:t.w,height:t.h},reducedMotion:t.reduced?'reduce':'no-preference'});
   page.setDefaultTimeout(9500);
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.clock.install();
   await page.goto(process.env.GAME_URL||'http://127.0.0.1:8969/index.html',{waitUntil:'domcontentloaded'});
   await page.evaluate(({phase,circuit})=>{
    if(circuit)startCircuitRun('Andrew','Bushido','bushido');
    else{s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,scene:story.findIndex(sc=>sc.stage===4),stageSeen:4,bod:85});}
    showScreen('play');buildTimeline();
    const it=makeBout({opp:'Shane Danger',caller:'showboat',finish:'loss',venue:'av',ctx:{loc:'Framehouse',place:'In the ring',bg:'framehouse'}});
    Object.assign(it.b,{phase,bushidoGear:true,format:'feature',heat:3,wind:6,trust:4,production:'normal',position:'centre'});
    if(circuit)s.mode='month';
    s.q=[it];s.qi=0;show();finishTyping();
   },t);
   const skip=page.getByRole('button',{name:'Skip entrance',exact:true});
   if(await skip.count())await skip.click();
   await page.waitForFunction(()=>!!ringDownEntry?.aspect && !!matchPoseReady['bushido-dropkick']?.aspect);
   assert.equal(await skip.count(),0,'The shot must show live match, not walkout');
   const choose=async key=>{
    await page.evaluate(key=>{
     const root=$('choices'), btn=root.querySelector('[data-move="'+key+'"]');
     if(!btn)throw Error('Expected actual move '+key);
     const pages=root.querySelector('.match-call-pages');
     if(pages){pages.reveal(btn);root.querySelector('.move-slide-confirm').click();}
     else btn.click();
    },key);
   };
   if(t.grounded){
    await choose('rush');
    await page.locator('button[data-primary="cont"]').filter({hasText:/next|continue|choose a follow-up/i}).evaluate(e=>e.click());
    await page.waitForFunction(()=>document.querySelector('#boutArt').dataset.opponentDown==='ground');
   }
   await page.clock.pauseAt((await page.evaluate(()=>Date.now()))+50);
   await choose(t.move);
   if(t.move==='slam'){
    const tap=page.getByRole('button',{name:'Tap to lift'}), n=await page.locator('.lift-ticks i').count();
    assert.ok(n>0,'Lift timing is required');
    for(let i=0;i<n;i++){
     await tap.evaluate(e=>e.click());
     if(i+1<n)await page.clock.runFor(56);
    }
    assert.equal(await page.locator('.lift-game').getAttribute('data-result'),'hit');
    await page.clock.runFor(480);
   }
   assert.equal(await skip.count(),0);
   assert.ok(await page.locator('#ringFrame').isVisible(),'Actual match ring is visible');
   assert.deepEqual(await page.evaluate(()=>{
    const ring=$('ringFrame'),art=$('boutArt'),ink=$('boutContactInk');
    const m=ink.transform.baseVal.numberOfItems ? ink.transform.baseVal.getItem(0).matrix : {e:NaN,f:NaN};
    const r=art.viewBox.baseVal;
    return {move:s.q[0].b.last.move,finish:s.q[0].b.finish,family:ring.dataset.contactInk??'',delay:Math.round(parseFloat(ring.style.getPropertyValue('--contact-ink-at'))*1000),
      layers:!!(ink.compareDocumentPosition(art.querySelector('.depth-front-ropes'))&4),
      inFrame:m.e>r.x&&m.e<r.x+r.width&&m.f>r.y&&m.f<r.y+r.height};
   }),{move:t.move,finish:'loss',family:t.family,delay:t.cue,layers:true,inFrame:true});
   const evalInk=ms=>page.evaluate(({ms,family})=>{
    const art=$('boutArt'), n=$('boutContactInk');
    for(const a of art.getAnimations({subtree:true})){a.pause();a.currentTime=ms;}
    const e=n.querySelector(family==='mat'?'.contact-mat-ring':'.contact-ink-'+family);
    return {alpha:+getComputedStyle(e).opacity,hidden:getComputedStyle(n).display==='none',y:n.transform.baseVal.getItem(0).matrix.f,
     core:n.getBoundingClientRect().toJSON(),result:art.dataset.opponentSell||null};
   },{ms,family:t.family});
   const before=await evalInk(t.cue-1);
   if(t.reduced) {
    assert.ok(before.hidden,'No new decoration with reduced motion');
   }else{
    assert.equal(before.alpha,0);
    await page.clock.runFor(t.cue+65);
    const during=await evalInk(t.cue+65);
    assert.ok(during.alpha>.4 && !during.hidden && during.core.width>0,`${t.move}: ${JSON.stringify(during)}`);
    if(t.family==='mat')assert.ok(during.y>=141,'Mat ink uses the real canvas, not the upper-body hit mark');
    if(t.grounded)assert.equal(await page.locator('#boutArt').getAttribute('data-opponent-down'),'ground');
    if(process.env.SHOT_DIR)await page.screenshot({path:process.env.SHOT_DIR+'/'+t.move+'-'+t.w+'x'+t.h+'.png',animations:'allow'});
    assert.equal((await evalInk(t.cue+700)).alpha,0);
   }
   assert.deepEqual(errors,[]);
   await page.close();
   console.log(t.move+' at '+t.w+'×'+t.h+(t.circuit?' Circuit':t.reduced?' reduced motion':' Story')+': real contact action passed');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
