const assert=require('node:assert/strict');
const { chromium }=require('playwright');
const { resolve }=require('node:path');
const { pathToFileURL }=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
 try{
  for(const [width,height,motion] of [[1366,768,'no-preference'],[1280,480,'reduce']]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:motion});
   page.setDefaultTimeout(7000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href,{waitUntil:'domcontentloaded'});
   await page.evaluate(()=>playRingEntrance({left:entranceFighter('bushido','Bushido'),right:entranceFighter('damian','Damian'),
     mode:'story',venue:'A Kid’s Birthday Party',walkoutVenue:'yard',crowdRating:5},()=>{window.didRing=true;}));
   const visible=page.locator('dialog.ring-walkout[open]');
   async function inspect(){
    await page.waitForFunction(()=>[...document.querySelectorAll('.walkout-lawn-fan,.walkout-reactions[data-lawn] img')]
       .filter(img=>img.complete&&img.naturalWidth>0).length===8);
    const proof=await visible.evaluate(dialog=>{
     const fans=[...dialog.querySelectorAll('.walkout-lawn-fan')],focus=dialog.querySelector('.ring-walkout-skip');
     return {wide:fans.map(img=>img.src),motion:getComputedStyle(fans[0]).animationName,
       close:[...dialog.querySelectorAll('.walkout-reactions[data-lawn] img')].map(img=>img.src),
       old:!!dialog.querySelector('.walkout-venue-plate'),
       stop:focus.getBoundingClientRect().bottom<=innerHeight};
    });
    assert.equal(proof.old,false);assert.equal(proof.wide.length,6);assert.equal(proof.close.length,2);assert.equal(proof.stop,true);
    assert.ok([...proof.wide,...proof.close].every(src=>src.includes('/spectators/party-')));
    assert.equal(proof.motion,motion==='reduce'?'none':'lawn-entrance-sway');
    return proof.close;
   }
   const heel=await inspect();
   await visible.locator('.ring-walkout-next').click();
   const face=await inspect();
   assert.ok(heel[0].endsWith('party-gasp.webp')&&face[0].endsWith('party-cheer.webp'));
   if(process.env.CAPTURE){
    if(motion==='no-preference')await page.waitForTimeout(1450);
    await page.screenshot({path:process.env.CAPTURE+width+'x'+height+'.png',timeout:10000});
   }
   await page.keyboard.press('Escape');
   await page.waitForFunction(()=>window.didRing===true);
   assert.deepEqual(errors,[]);
   await page.close();
   console.log(width+'×'+height+': heel and face entrances, separate party sprites, readable controls, reduced motion, and Escape.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
