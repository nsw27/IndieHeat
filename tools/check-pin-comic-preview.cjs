const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 try {
  for(const [width,height] of [[1366,768],[1024,576],[1280,480]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   const live=width===1366 && !!process.env.PIN_LIVE;
   await p.goto((process.env.GAME_URL||'http://localhost:8897/index.html')+(live?'':'?fast'));
   await p.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,bod:74,stageSeen:5,scene:story.findIndex(sc=>sc.stage===5)});
    showScreen('play');s.mode='';
    const it=makeBout({opp:'Lucky Lachlan',caller:'showboat',finish:'loss',venue:'bcw',ctx:{loc:'Redgum',place:'In the ring',bg:'show'}});
    Object.assign(it.b,{phase:3,format:'feature',heat:3,wind:4,trust:3,position:'centre'});
    s.q=[it];s.qi=0;buildTimeline();updateTimeline(5);show();
   });
   const choosePin=async()=>{
    const card=p.locator('button[data-move=booked]');
    const detail=await card.evaluate(el=>document.querySelector('.match-call-pages').detailsFor(el).id);
    const confirm=p.locator('.move-slide-confirm');
    for(let i=0;i<8&&await confirm.getAttribute('aria-describedby')!==detail;i++)await p.locator('.move-slide-next').click();
    assert.equal(await confirm.getAttribute('aria-describedby'),detail);
    await confirm.click();
    await p.waitForFunction(()=>document.querySelector('#boutArt').dataset.coverScene==='setup');
   };
   await choosePin();
   const pin=p.locator('.timing-hit'), back=p.locator('.timing-beat .match-challenge-back');
   assert.equal(await p.locator('#pinComicAside').isVisible(),height>=620&&width>=1120);
   assert.equal(await p.locator('#choices [data-tag=pin]').getAttribute('data-ready'),'false');
   assert.equal(await p.locator('#boutArt').getAttribute('data-cover-side'),'under');
   const worried=p.locator('#pinComicAside .pin-comic-crowd img');
   await worried.evaluate(img=>img.decode());
   assert.match(await worried.getAttribute('src'),/worried\.webp/);
   assert.equal(await p.locator('#pinComicAside').getAttribute('data-crowd-mood'),'worried');
   assert.equal(await p.locator('#pinComicAside figcaption').textContent(),'COME ON…');
   assert.ok(await p.evaluate(()=>Number($('coverRefArt').getAttribute('x'))<Number($('coverVictimArt').getAttribute('x'))),'Ref counts toward the player’s shoulders from the clear side');
   assert.ok(await p.evaluate(()=>{
     const sole=id=>Number($(id).getAttribute('y'))+Number($(id).getAttribute('height'));
     return sole('coverVictimArt')-sole('coverRefArt')>=30;
   }),'Ref is visibly behind the pinned wrestler, not over their head');
   assert.equal(await p.evaluate(()=>Number($('coverBackContact').getAttribute('cy'))<Number($('coverVictimArt').getAttribute('y'))+Number($('coverVictimArt').getAttribute('height'))),true);
   const outcomes=await p.evaluate(()=>[0,3,6].map(heat=>ComicHud.matchCrowd({heat},{under:true})));
   assert.deepEqual(outcomes.map(m=>m.text),['Eyes on the count.','COME ON…','KICK OUT!']);
   assert.ok(outcomes.every(m=>!m.cue));
   assert.equal(await p.evaluate(()=>ComicHud.matchCrowd({heat:6,mask:true},{under:true}).pose),'down');
   for(const el of [pin,back]){
    const b=await el.boundingBox();assert.ok(b&&b.x>=0&&b.y>=0&&b.x+b.width<=width+1&&b.y+b.height<=height+1,JSON.stringify(b));
   }
   if(width===1366&&process.env.PIN_COMIC_SHOTS)await p.screenshot({path:resolve(process.env.PIN_COMIC_SHOTS,'comic-pin.png')});
   await back.click();
   await p.waitForFunction(()=>!document.querySelector('#boutArt').hasAttribute('data-cover-scene'));
   assert.equal(await p.locator('#choices [data-tag=pin]').count(),0);
   assert.equal(await p.evaluate(()=>!!s.q[s.qi].b.last),false);
   await choosePin();
   await pin.press('Space');
   await p.locator('.timing-marker').evaluate(el=>{el.style.animation='none';el.style.left='calc(50% - 4px)';});
   await p.waitForSelector('.timing-beat[data-hit-window]');
   await pin.press('Space');
   await p.waitForFunction(()=>s.q[s.qi].b.last?.result?.won===false);
   assert.equal(await p.evaluate(()=>s.q[s.qi].b.last.move),'booked');
   if(live){
    const cut=p.locator('#crowdInsert[data-call=pin-tension]:not([hidden])');
    await cut.waitFor();
    assert.match(await cut.locator('img').getAttribute('src'),/worried[.]webp/);
    await cut.waitFor({state:'hidden'});
   }
   assert.deepEqual(errors,[]);
   await p.close();
   console.log(width+'×'+height+': real cover and ref, Back cancels preview, pin scores and keeps the booked loss');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
