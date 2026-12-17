/* Verify the no-aisle walkout through the actual broadcast menu. */
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 try {
  for(const [width,height] of [[1366,768],[1024,576],[390,844]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:width===1366?'no-preference':'reduce'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.GAME_URL||'http://localhost:8897/index.html');
   await page.locator('#kayfabeBtn').click();
   await page.getByRole('button',{name:'Select your wrestler'}).click();
   await page.locator('#ktvContent [data-fighter=bushido]').click();
   await page.getByRole('button',{name:'Go live as Bushido'}).click();
   await page.getByRole('button',{name:/Let your wrestling answer/}).click();
   await page.getByRole('button',{name:'Start match',exact:true}).click();
   const entry=page.locator('.ring-walkout[open]');
   const caption=entry.locator('.ring-walkout-name strong');
   const skip=entry.getByRole('button',{name:'Skip entrance'});
   const inView=async el=>{
    const r=await el.boundingBox();assert.ok(r&&r.x>=-1&&r.y>=-1&&r.x+r.width<=width+1&&r.y+r.height<=height+1,JSON.stringify(r));
   };
   assert.equal(await entry.locator('.ring-walkout-lane').count(),1);
   const rival=await page.evaluate(()=>kayfabeRun.active.opponent);
   assert.equal(await entry.locator('.ring-walkout-lane').getAttribute('data-heel'),String(['merc','leroy','cleric','rocco','bull','accountant'].includes(rival)));
   const whole=await entry.boundingBox();
   assert.ok(whole.width>=width-1&&whole.height>=height-1&&whole.x<=1&&whole.y<=1,JSON.stringify(whole));
   assert.notEqual(await caption.textContent(),'Bushido');
   await inView(skip);
   const shot=async name=>{
    const dir=process.env.ENTRANCE_SHOTS;
    if(dir&&width===1366){
     await page.waitForFunction(()=>document.querySelector('.ring-walkout [data-pose-ready] .walkout-salute')?.naturalWidth>0);
     await page.waitForTimeout(1320);
     await page.screenshot({path:resolve(dir,name+'.png')});
    }
   };
   await shot('spotlight-first');
   await entry.getByRole('button',{name:'Next wrestler'}).click();
   assert.equal(await entry.locator('.ring-walkout-lane').count(),1);
   assert.equal(await caption.textContent(),'Bushido');
   assert.equal(await entry.locator('.ring-walkout-lane').getAttribute('data-heel'),'false');
   await shot('spotlight-second');
   await page.keyboard.press('Escape');
   assert.equal(await entry.count(),0);
   assert.equal(await page.locator('#ktvContent').getAttribute('data-episode'),'match');
   assert.deepEqual(errors,[]);
   await page.close();
   console.log(width+'×'+height+': solo opponent then Bushido, skip visible, Escape hands off to match');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
