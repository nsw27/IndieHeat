const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const path=require('node:path');

(async()=>{for(const [width,height,reducedMotion] of [[1366,768,'no-preference'],[1280,480,'no-preference'],[1024,576,'reduce']]){
 if(process.env.COUNT_VIEW&&process.env.COUNT_VIEW!==width+'x'+height)continue;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-gpu','--renderer-process-limit=1']});
 try{
  const page=await browser.newPage({viewport:{width,height},reducedMotion});
  page.setDefaultTimeout(9000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
  const fixture=()=>page.evaluate(()=>{
   s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,bod:74,stageSeen:5,scene:story.findIndex(sc=>sc.stage===5)});
   showScreen('play');s.mode='';
   const it=makeBout({opp:'Lucky Lachlan',caller:'showboat',finish:'loss',venue:'bcw',ctx:{loc:'Redgum',place:'In the ring',bg:'show'}});
   Object.assign(it.b,{phase:4,format:'feature',heat:4,wind:5,trust:3,position:'centre'});
   s.q=[it];s.qi=0;buildTimeline();updateTimeline(5);show();preloadRingCoverArt();
   const pin=$('pinCount');window.countObserver?.disconnect();window.actualBeats=[];
   window.countObserver=new MutationObserver(()=>{
    if(!pin.hidden&&pin.dataset.comicCount==='')window.actualBeats.push(pin.dataset.beat);
   });window.countObserver.observe(pin,{attributes:true,attributeFilter:['data-beat']});
  });
  await fixture();
  const stageGlow=await page.locator('#ringFrame .bout-stage').evaluate(e=>{
   const fx=getComputedStyle(e,'::after');
   return [fx.backgroundImage,fx.content];
  });
  assert.match(stageGlow[0],/radial-gradient/,'Normal match atmosphere keeps its existing venue glow');
  assert.equal(stageGlow[1],'""');
  await page.waitForFunction(()=>ringCoverCache['ref-ready']?.aspect>0&&ringCoverCache['ref-slap']?.aspect>0);
  await page.evaluate(()=>{
   document.querySelector('.match-call-pages').reveal(document.querySelector('[data-move=give-two]'));
  });
  await page.locator('.move-slide-confirm').click();
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now()+140));
  const input=page.locator('.nearfall-hit');
  await input.evaluate(el=>el.click());
  await page.clock.runFor(460);
  const activeInput=await input.boundingBox();
  const ring=page.locator('#boutArt');
  const pin=page.locator('#pinCount');
  const ref=page.locator('#coverRefArt');
  const stamp=page.locator('#ringCoverRelease');
  const snap=page.locator('#coverShoulderSnap');
  assert.equal(await pin.getAttribute('data-beat'),'1');
  assert.match(await ref.getAttribute('href'),/ref-slap\.webp$/);
  assert.equal(await ring.getAttribute('data-ref-slap'),'');
  const mat=await page.locator('#coverMatSlap').evaluate(e=>{
    const fx=e.querySelector('.cover-slap-ripple'), svg=e.closest('svg');
    return {shown:getComputedStyle(e).display!=='none',anim:getComputedStyle(fx).animationName,
      refRight:+$('coverRefArt').getAttribute('x')+ +$('coverRefArt').getAttribute('width'),
      pixel:new DOMPoint(0,0).matrixTransform(e.transform.baseVal.getItem(0).matrix).x,
      order:!!(e.compareDocumentPosition(svg.querySelector('.depth-front-ropes'))&Node.DOCUMENT_POSITION_FOLLOWING)};
  });
  assert.equal(mat.shown,reducedMotion==='no-preference');
  assert.ok(mat.refRight-mat.pixel>0&&mat.refRight-mat.pixel<10&&mat.order);
  assert.equal(mat.anim,reducedMotion==='no-preference'?'cover-slap-ripple':'none');
  await page.clock.runFor(150);
  assert.match(await ref.getAttribute('href'),/ref-ready\.webp$/);
  // At the resting beat the lettering and poised palm occupy different areas.
  const layout=await page.evaluate(()=>{
   const label=$('pinCount').getBoundingClientRect(), ref=$('coverRefArt').getBoundingClientRect();
   const ring=$('boutArt').getBoundingClientRect(), btn=document.querySelector('.nearfall-hit').getBoundingClientRect();
   const audience=$('crowdInsert').getBoundingClientRect();
   const noAudienceOverlap=audience.width===0||label.right<=audience.left||audience.right<=label.left||
    label.bottom<=audience.top||audience.bottom<=label.top;
   return {clear:label.left>ref.right, noAudienceOverlap,w:label.width,
    inside:label.right<=ring.right&&label.top>=ring.top&&label.bottom<=ring.bottom,
    input:btn.top>=0&&btn.bottom<=innerHeight};
  });
  assert.ok(layout.clear&&layout.noAudienceOverlap&&layout.inside&&layout.input&&layout.w>30,JSON.stringify(layout));
  let next=0;
  while(await pin.getAttribute('data-beat')!=='2'&&next++<20) await page.clock.runFor(40);
  assert.equal(await pin.getAttribute('data-beat'),'2');
  assert.deepEqual(await input.boundingBox(),activeInput,'Lettering cannot push the timing control');
  const ink=await page.evaluate(()=>{
   const pin=$('pinCount'), stage=pin.closest('.bout-stage');
   return [getComputedStyle(pin,'::before').animationName,getComputedStyle(stage,'::after').animationName];
  });
  assert.deepEqual(ink,reducedMotion==='no-preference'?['cover-letter-ink','cover-edge-flare']:['none','none']);
  assert.match(await ref.getAttribute('href'),/ref-slap\.webp$/);
  if(process.env.COUNT_SHOTS&&width!==1024){
   await page.evaluate(()=>{
    for(const n of [$('pinCount').children[1],document.querySelector('.cover-slap-ripple')])
     for(const a of n.getAnimations()){a.pause();a.currentTime=68;}
   });
   await page.screenshot({path:path.join(process.env.COUNT_SHOTS,`mat-slap-two-${width}x${height}.png`)});
  }
  await input.evaluate(el=>el.click());
  assert.equal(await stamp.locator('strong').textContent(),'SHOULDER UP!');
  assert.equal(await ring.getAttribute('data-cover-release'),'shoulder');
  assert.deepEqual(await input.boundingBox(),activeInput,'The release sticker cannot move the timing control');
  const escapeInk=await page.evaluate(()=>{
   const stamp=$('ringCoverRelease');
   return [getComputedStyle(stamp,'::before').animationName,
    getComputedStyle(stamp.closest('.bout-stage'),'::after').animationName];
  });
  assert.deepEqual(escapeInk,reducedMotion==='no-preference'?['cover-release-ink','cover-edge-release']:['none','none']);
  assert.equal(await snap.evaluate(e=>getComputedStyle(e).display!=='none'),reducedMotion==='no-preference');
  assert.equal(await ring.getAttribute('data-ref-slap'),null,'The slap flash clears on the same frame as the escape');
  if(process.env.COUNT_SHOTS&&width!==1024){
   await page.evaluate(()=>{
    for(const n of [$('ringCoverRelease'),$('coverVictimArt'),$('coverPress'),document.querySelector('.cover-shoulder-ticks')])
     for(const a of n.getAnimations()){a.pause();a.currentTime=110;}
   });
   await page.screenshot({path:path.join(process.env.COUNT_SHOTS,`shoulder-up-${width}x${height}.png`)});
  }
  await page.clock.runFor(600);
  assert.deepEqual(await page.evaluate(()=>[window.actualBeats,s.q[s.qi].b.last?.motion,s.q[s.qi].b.last?.result||null]),[['1','2'],'near-you',null]);
  if(width===1366){
   await fixture();
   await page.evaluate(()=>{
    document.querySelector('.match-call-pages').reveal(document.querySelector('[data-move=take-two]'));
   });
   await page.locator('.move-slide-confirm').evaluate(e=>e.click());
   await input.evaluate(e=>e.click());
   await page.clock.runFor(461);
   await input.evaluate(e=>e.click()); // Tighten the cover on one.
   for(let n=0;n<30&&await ring.getAttribute('data-cover-tease')===null;n++)await page.clock.runFor(45);
   assert.equal(await ring.getAttribute('data-cover-tease'),'true');
   assert.equal(await pin.getAttribute('data-beat'),'2');
   assert.equal(await ring.getAttribute('data-ref-slap'),null);
   assert.equal(await page.locator('#coverCountWindup').evaluate(e=>getComputedStyle(e).display),'inline');
   if(process.env.COUNT_SHOTS){
    await page.evaluate(()=>{
     for(const node of [$('coverCountWindup'),$('coverRefArt'),$('pinCount').children[1]])
      for(const a of node.getAnimations()){a.pause();a.currentTime=126;}
    });
    await page.screenshot({path:path.join(process.env.COUNT_SHOTS,'false-third-1366x768.png')});
   }
   await page.clock.runFor(850);
   assert.deepEqual(await page.evaluate(()=>[window.actualBeats,s.q[s.qi].b.last?.motion,s.q[s.qi].b.last?.result||null]),[['1','2'],'near-opp',null]);
  }
  assert.deepEqual(errors,[]);
  console.log(width+'×'+height+' '+reducedMotion+': real ONE and TWO, clear poised hand, local mat contact, timed escape, no fictitious three or match result');
 }finally{await browser.close();}
}})().catch(e=>{console.error(e);process.exitCode=1;});
