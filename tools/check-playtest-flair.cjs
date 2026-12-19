const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const url=process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
 try{
  for(const [width,height,motion] of [[1366,768,'no-preference'],[1280,480,'reduce']]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:motion});
   page.setDefaultTimeout(10000);
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(url,{waitUntil:'domcontentloaded'});
   await page.evaluate(()=>{
    s=freshState();s.name='Test';s.ringName='Bushido';showScreen('play');buildTimeline();
    const box=document.createElement('div'),heading=document.createElement('h2'),count=document.createElement('small');
    const open=Array.from({length:4},(_,i)=>{const b=document.createElement('button');b.textContent='Move '+i;return b;});
    box.append(heading,...open);box.style.cssText='position:fixed;top:30px;left:30px;z-index:9999;background:white';$('game').append(box);
    mountLiveMatchCalls(box,heading,count,open,[]);
    box.id='flairSample';
   });
   const more=page.locator('#flairSample [data-more-playable]');
   assert.equal(await more.getAttribute('aria-label'),'More moves, 1 available');
   assert.equal(await more.locator('.live-more-arrow').evaluate(e=>getComputedStyle(e).animationName),motion==='reduce'?'none':'live-more-nudge');
   await more.click();
   assert.equal(await page.locator('#flairSample [data-more-playable]').count(),0);
   assert.match(await page.locator('#flairSample .live-calls-more').innerText(),/first moves/i);
   await page.evaluate(()=>{
    document.querySelector('#flairSample').remove();
    openKayfabe();kayfabeRun=newKayfabe('merc',1);kayfabeAngle(kayfabeRun,'focus');
    kayfabeBell(kayfabeRun);
    Object.assign(kayfabeRun,{wind:5,momentum:2});
    renderKayfabe();
   });
   const signature=page.locator('#ktvControls [data-move=signature]');
   assert.equal(await signature.getAttribute('data-finisher-ready'),'');
   const plaque=signature.locator('.ktv-finisher-flag');
   assert.equal(await plaque.textContent(),'Finisher ready');
   const bounds=await plaque.boundingBox();
   assert.ok(bounds.width>0&&bounds.height>0&&bounds.y>=0&&bounds.y+bounds.height<=height+1);
   await signature.click();
   if(motion==='no-preference'){
    const echo=page.locator('.ktv-board[data-chokeslam] .ktv-canvas-echo');
    assert.equal(await echo.count(),1);
    const values=await echo.evaluate(e=>[getComputedStyle(e).animationName,getComputedStyle(e).animationDelay,
      getComputedStyle(e).pointerEvents,e.getAttribute('aria-hidden'),e.closest('.ktv-board').style.getPropertyValue('--ktv-mat-at')]);
    assert.deepEqual(values,['ktv-canvas-echo','0.91s','none','true','0.91s']);
    if(process.env.CAPTURE){
     await echo.evaluate(e=>{const a=e.getAnimations()[0];a.pause();a.currentTime=1020;});
     await page.screenshot({path:process.env.CAPTURE+width+'.png',timeout:10000});
    }
    await page.locator('#ktvControls .ktv-call:enabled').first().waitFor();
   }else assert.equal(await page.locator('.ktv-canvas-echo').count(),0);
   assert.equal(await page.locator('.ktv-finisher-flag').count(),0,'Spent finisher must lose its ready flag');
   assert.deepEqual(errors,[]);
   await page.close();
   console.log(width+'×'+height+': more-call arrow, visible finisher readiness, impact clock and reduced motion.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
