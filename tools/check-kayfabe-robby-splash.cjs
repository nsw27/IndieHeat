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
    const opacity=e=>+getComputedStyle(e).opacity;
    const cel=stage=>blue.querySelector('[data-beat-cel='+stage+']');
    const rect=e=>{
      const r=e.getBoundingClientRect();return {l:r.left,r:r.right,t:r.top,b:r.bottom,h:r.height,w:r.width};
    };
    return {air:opacity(blue.querySelector('img')),launch:opacity(cel('splash-launch')),
     brace:opacity(cel('splash-brace')),stand:opacity(cel('splash-stand')),
     rival:opacity(red.querySelector('img')),rivalOut:red.querySelector('[data-beat-cel=splash-drop]')?opacity(red.querySelector('[data-beat-cel=splash-drop]')):0,ink:opacity(el.querySelector('.ktv-hit-ink')),
     launchBox:rect(cel('splash-launch')),airBox:rect(blue.querySelector('img')),standBox:rect(cel('splash-stand')),
     stroke:opacity(el.querySelector('.ktv-splash-streaks')),wave:opacity(el.querySelector('.ktv-splash-wave')),
     word:opacity(el.querySelector('.ktv-comic-sound')),wordBox:rect(el.querySelector('.ktv-comic-sound')),
     wordText:el.querySelector('.ktv-comic-sound').textContent,
     rivalBox:rect(red.querySelector('img')),ring:rect(el),rope:rect(el.querySelector('.ktv-near-ropes svg')),
     sameRing:el.querySelectorAll('.ktv-ring svg,.ktv-near-ropes svg').length===2,
     fixedRopes:getComputedStyle(el.querySelector('.ktv-near-ropes')).zIndex==='2'};
   },ms);
   const shot=async n=>{if(process.env.KTV_SPLASH_SHOTS)await page.screenshot({path:process.env.KTV_SPLASH_SHOTS+'/'+n+'-'+width+'x'+height+'.png'});};
   await setup();await page.waitForTimeout(650);
   await call('signature');
   assert.equal(await board.getAttribute('data-hit-beat'),'splash');
   assert.deepEqual(await page.evaluate(()=>[kayfabeRun.other,kayfabeRun.wind,kayfabeRun.signature]),[2,3,true]);
   await board.locator('.ktv-star[data-pose=signature] > img').evaluate(img=>img.decode());
   const launch=await progress(305);assert.ok(launch.launch>.9&&launch.air===0&&launch.stroke>.55&&launch.wave===0);await shot('launch');
   const apex=await progress(565);assert.ok(apex.air>.9&&apex.ink===0&&apex.rival>.9&&apex.wave===0&&apex.word===0);await shot('apex');
   const contact=await progress(800);assert.ok(contact.air>.9&&contact.ink>.8&&contact.rival>.9&&contact.wave>.7&&contact.word>.9);
   assert.equal(contact.wordText,'THOOM!');
   assert.ok(contact.wordBox.l>contact.ring.l+contact.ring.w*.55&&contact.wordBox.r<=contact.ring.r+2);await shot('contact');
   const brace=await progress(1090);assert.ok(brace.brace>.9&&brace.rival>.9&&brace.air===0);await shot('push-up');
   const stand=await progress(1480);assert.ok(stand.stand>.9&&stand.rival>.9&&stand.air===0);await shot('standing');
   assert.ok((contact.airBox.b-apex.airBox.b)/apex.ring.h>=.43,JSON.stringify({apex:apex.airBox,contact:contact.airBox,ring:apex.ring}));
   assert.ok(Math.abs(stand.standBox.b-contact.rivalBox.b)<apex.ring.h*.06);
   for(const frame of [launch,apex,contact,brace,stand]){
    assert.deepEqual(frame.rope,apex.rope);
    assert.ok(frame.fixedRopes&&frame.sameRing);
   }
   for(const ms of [339,345,349,354,358,361,364,367,371,380,968,970,976,1168,1173,1177,1180]){
    const f=await progress(ms);
    assert.equal(f.launch+f.air+f.brace+f.stand,1,'Robby disappeared or doubled at '+ms);
    assert.equal(f.rival+f.rivalOut,1,'Rival disappeared or doubled at '+ms);
   }
   for(const ms of [353,410,500,565,600,700,800,860,940]){
    const f=await progress(ms);
    if(f.air>.5)assert.ok(f.airBox.t>=f.ring.t-1&&f.airBox.b<=f.ring.b+1&&f.airBox.l>=f.ring.l-1&&f.airBox.r<=f.ring.r+1,JSON.stringify({ms,f}));
   }
   await setup(8);await call('signature');
   assert.equal(await board.locator('.ktv-star[data-corner=red]').getAttribute('data-pose'),'down');
   assert.equal(await page.locator('#ktvControls [data-move=pin]').count(),0,'More wounded art cannot alter pin eligibility');
   await page.emulateMedia({reducedMotion:'reduce'});
   await setup();await call('signature');
   assert.equal(await board.getAttribute('data-hit-beat'),null);
   assert.equal(await board.locator('.ktv-beat-cel,.ktv-hit-ink,.ktv-comic-sound,.ktv-splash-wave,.ktv-splash-streaks').count(),0);
   assert.equal(await board.locator('.ktv-star[data-corner=blue]').getAttribute('data-pose'),'signature');
   assert.deepEqual(errors,[]);await page.close();
  }
  console.log('Robby launches, peaks 43%+ of ring height above touchdown, lands once, braces, and stands with unmoving ropes at both dimensions; match rules and reduced motion unchanged.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
