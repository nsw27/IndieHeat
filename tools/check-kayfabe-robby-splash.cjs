const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  for(const [width,height] of (process.env.KTV_SIZE?[process.env.KTV_SIZE.split('x').map(Number)]:[[1366,768],[1280,480]])){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
   const board=page.locator('.ktv-board[data-ring]');
   const call=key=>page.locator('#ktvControls [data-move='+key+']').click();
   const setup=async(other=6)=>{
    await page.evaluate(other=>{
     if(!document.querySelector('#kayfabe.active'))openKayfabe();
     kayfabeRun=newKayfabe('robby',1);kayfabeAngle(kayfabeRun,'focus');kayfabeBell(kayfabeRun);
     Object.assign(kayfabeRun,{other,wind:5,momentum:2,position:'centre'});renderKayfabe();
    },other);
    await board.locator('.ktv-star > img').evaluateAll(images=>Promise.all(images.map(img=>img.decode())));
   };
   const progress=ms=>board.evaluate((el,ms)=>{
    for(const animation of el.getAnimations({subtree:true})){animation.pause();animation.currentTime=ms;}
    const blue=el.querySelector('.ktv-star[data-corner=blue]'),red=el.querySelector('.ktv-star[data-corner=red]');
    const opacity=e=>e?+getComputedStyle(e).opacity:0;
    const cel=stage=>blue.querySelector('[data-beat-cel='+stage+']');
    const redcel=stage=>red.querySelector('[data-beat-cel='+stage+']');
    const rect=e=>{
      const r=e.getBoundingClientRect();return {l:r.left,r:r.right,t:r.top,b:r.bottom,h:r.height,w:r.width};
    };
    const thoom=el.querySelector('.ktv-comic-sound:not(.ktv-knock-word)');
    const ref=el.querySelector('.ktv-ref[data-ref-cel=stand]');
    const refRect=rect(ref), fitted=Math.min(refRect.w,refRect.h*ref.naturalWidth/ref.naturalHeight);
    const refFeet={l:(refRect.l+refRect.r-fitted)/2,r:(refRect.l+refRect.r+fitted)/2,t:refRect.b-refRect.h*.12,b:refRect.b};
    const activeActors=[...el.querySelectorAll('.ktv-star img')].filter(img=>opacity(img)>.8).map(rect);
    const y=n=>parseFloat(getComputedStyle(n).translate.split(' ')[1])||0;
    return {deck:y(el.querySelector('.ktv-ring svg')),strand:y(el.querySelector('.ktv-front-strands')),blueBounce:y(blue),refFeet,activeActors,knockLoad:opacity(cel('knock-load')),forearm:opacity(cel('knock-forearm')),
     knockStands:opacity(redcel('knock-standing')),knockReel:opacity(redcel('knock-reel')),crack:opacity(el.querySelector('.ktv-knock-word')),
     uprightBox:rect(redcel('knock-standing')),reelBox:rect(redcel('knock-reel')),reelAngle:parseFloat(getComputedStyle(redcel('knock-reel')).rotate),air:opacity(blue.querySelector('img')),launch:opacity(cel('splash-launch')),
     brace:opacity(cel('splash-brace')),stand:opacity(cel('splash-stand')),
     rival:opacity(red.querySelector('img')),rivalOut:red.querySelector('[data-beat-cel=knock-standing]')?opacity(red.querySelector('[data-beat-cel=knock-standing]')):0,ink:opacity(el.querySelector('.ktv-hit-ink')),
     launchBox:rect(cel('splash-launch')),airBox:rect(blue.querySelector('img')),standBox:rect(cel('splash-stand')),
     stroke:opacity(el.querySelector('.ktv-splash-streaks')),wave:opacity(el.querySelector('.ktv-splash-wave')),
     word:opacity(thoom),wordBox:rect(thoom),
     wordText:thoom.textContent,
     rivalBox:rect(red.querySelector('img')),ring:rect(el),rope:rect(el.querySelector('.ktv-near-ropes svg')),
     sameRing:el.querySelectorAll('.ktv-ring svg,.ktv-near-ropes svg').length===2,
     fixedRopes:getComputedStyle(el.querySelector('.ktv-near-ropes')).zIndex==='2',
     depth:[getComputedStyle(red).zIndex,getComputedStyle(blue).zIndex,getComputedStyle(el.querySelector('.ktv-near-ropes')).zIndex]};
   },ms);
   const shot=async n=>{if(process.env.KTV_SPLASH_SHOTS)await page.screenshot({path:process.env.KTV_SPLASH_SHOTS+'/'+n+'-'+width+'x'+height+'.png'});};
   await setup();await page.waitForTimeout(650);
   await call('signature');
   await board.locator('.ktv-ref').evaluate(img=>img.decode());
   assert.equal(await board.getAttribute('data-hit-beat'),'splash');
   assert.deepEqual(await page.evaluate(()=>[kayfabeRun.other,kayfabeRun.wind,kayfabeRun.signature]),[2,3,true]);
   await board.locator('.ktv-star[data-pose=signature] > img').evaluate(img=>img.decode());
   const load=await progress(84);
   assert.deepEqual([load.knockLoad,load.knockStands,load.forearm,load.knockReel,load.rival,load.air],[1,1,0,0,0,0]);
   const forearm=await progress(222);
   assert.deepEqual([forearm.forearm,forearm.knockReel,forearm.rival,forearm.air],[1,1,0,0]);
   assert.ok(forearm.crack>.75&&forearm.wave===0);await shot('forearm');
   const fall=await progress(419);
   assert.ok(fall.knockReel===1&&fall.reelAngle<-43&&fall.reelBox.t>fall.ring.t);
   await shot('fall');
   const dropped=await progress(470);
   assert.ok(dropped.rival===1&&dropped.knockReel===0&&dropped.launch===1&&dropped.air===0);
   await shot('rival-down');
   const launch=await progress(655);assert.ok(launch.launch>.9&&launch.air===0&&launch.stroke>.55&&launch.wave===0);await shot('launch');
   const apex=await progress(925);assert.ok(apex.air>.9&&apex.ink===0&&apex.rival>.9&&apex.wave===0&&apex.word===0);await shot('apex');
   const contact=await progress(1150);assert.ok(contact.air>.9&&contact.ink>.8&&contact.rival>.9&&contact.wave>.7&&contact.word>.9);
   assert.equal(contact.wordText,'THOOM!');assert.deepEqual(contact.depth,['0','1','2']);
   assert.ok(contact.wordBox.l>contact.ring.l+contact.ring.w*.55&&contact.wordBox.r<=contact.ring.r+2);await shot('contact');
   const brace=await progress(1440);assert.ok(brace.brace>.9&&brace.rival>.9&&brace.air===0);await shot('push-up');
   const stand=await progress(1830);assert.ok(stand.stand>.9&&stand.rival>.9&&stand.air===0);await shot('standing');
   assert.ok((contact.airBox.b-apex.airBox.b)/apex.ring.h>=.43,JSON.stringify({apex:apex.airBox,contact:contact.airBox,ring:apex.ring}));
   assert.ok(Math.abs(stand.standBox.b-contact.rivalBox.b)<apex.ring.h*.06);
   // Rocco's approved downed/standing head-width calibrations are 84 and
   // 93 source pixels respectively; compare scales, not full body box width.
   const downHead=dropped.rivalBox.w*84/551,uprightHead=load.uprightBox.h*93/537;
   assert.ok(downHead/uprightHead>=.95&&downHead/uprightHead<=1.25,{downHead,uprightHead});
   assert.ok(dropped.rivalBox.r<=dropped.ring.r+1);
   for(const [name,frame] of Object.entries({forearm,fall,dropped,launch,apex,contact,brace,stand})){
    const {refFeet,ring,activeActors}=frame;
    assert.ok(refFeet.l>=ring.l&&refFeet.r<=ring.r&&refFeet.b>=ring.t+ring.h*.5125,'Referee must stand on the mat');
    assert.ok(activeActors.every(actor=>refFeet.r<=actor.l||refFeet.l>=actor.r||refFeet.b<=actor.t||refFeet.t>=actor.b),JSON.stringify({name,refFeet,activeActors}));
    assert.ok(Math.abs(refFeet.l-apex.refFeet.l)<.1,'Referee changed lanes during the move');
    assert.ok(Math.abs(refFeet.b-apex.refFeet.b-frame.deck)<.1,'Referee stays planted as the deck springs');
   }
   for(const frame of [forearm,launch,apex,stand])assert.deepEqual([frame.deck,frame.strand],[0,0]);
   const rebound=await progress(1179),reverse=await progress(1252),ropeReverse=await progress(1310);
   assert.ok(rebound.deck>=7&&rebound.strand>0&&rebound.blueBounce===rebound.deck,'Ropes and actors ride the landing');
   assert.ok(reverse.deck<0&&ropeReverse.strand<0,'Both settle back after the sharp impact');
   for(const frame of [launch,apex,contact,brace,stand]){
    assert.ok(Math.abs(frame.rope.t-apex.rope.t-frame.deck)<.1,'Front ropes preserve projection and keep pace with the deck');
    assert.ok(frame.fixedRopes&&frame.sameRing);
   }
   for(const ms of [130,136,176,182,390,397,429,433,545,695,700,1320,1323,1523,1526]){
    const f=await progress(ms);
    assert.equal(f.knockLoad+f.forearm+f.launch+f.air+f.brace+f.stand,1,'Robby disappeared or doubled at '+ms);
    assert.equal(f.knockStands+f.knockReel+f.rival,1,'Rival disappeared or doubled at '+ms);
   }
   for(const ms of [703,760,850,915,935,1000,1050,1150,1210,1290]){
    const f=await progress(ms);
    if(f.air>.5)assert.ok(f.airBox.t>=f.ring.t-1&&f.airBox.b<=f.ring.b+1&&f.airBox.l>=f.ring.l-1&&f.airBox.r<=f.ring.r+1,JSON.stringify({ms,f}));
   }
   await setup(8);await call('signature');
   assert.equal(await board.locator('.ktv-star[data-corner=red]').getAttribute('data-pose'),'down');
   assert.equal(await page.locator('#ktvControls [data-move=pin]').count(),0,'More wounded art cannot alter pin eligibility');
   await setup(2);await call('signature');
   assert.equal(await board.locator('[data-beat-cel=knock-forearm],.ktv-knock-word,[data-beat-cel=knock-reel]').count(),0);
   await page.emulateMedia({reducedMotion:'reduce'});
   await setup();await call('signature');
   assert.equal(await board.getAttribute('data-hit-beat'),null);
   assert.equal(await board.getAttribute('data-mat-impact'),null);
   assert.equal(await board.locator('.ktv-beat-cel,.ktv-hit-ink,.ktv-comic-sound,.ktv-splash-wave,.ktv-splash-streaks').count(),0);
   assert.equal(await board.locator('.ktv-star[data-corner=blue]').getAttribute('data-pose'),'signature');
   assert.deepEqual(errors,[]);await page.close();
  }
  console.log('Robby lands a forearm before the opponent drops at proportional scale, jumps 43%+ of ring above touchdown, lands once, braces, and stands after damped rope recoil at both dimensions; match rules and reduced motion unchanged.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
