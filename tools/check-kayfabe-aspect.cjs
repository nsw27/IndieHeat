const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const sizes=[[1920,1080],[1366,768],[1280,480],[2560,720],[1024,768],[390,844]];
(async()=>{
 for(const [width,height] of (process.env.KTV_ASPECT_SIZE?[process.env.KTV_ASPECT_SIZE.split('x').map(Number)]:sizes)){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
  try{
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.GAME_URL+'?fast=1',{waitUntil:'domcontentloaded'});
   await page.evaluate(()=>{
    openKayfabe();const tv=newKayfabe('bushido',1);
    kayfabeAngle(tv,'focus');kayfabeBell(tv);kayfabeRun=tv;renderKayfabe();
   });
   const ring=await page.evaluate(()=>{
    const sx=e=>{const {a,d}=e.getScreenCTM();return [a,d];};
    return [...document.querySelectorAll(':is(.ktv-ring,.ktv-near-ropes) svg')].map(sx);
   });
   assert.equal(ring.length,2);
   for(const [x,y] of ring)assert.ok(Math.abs(x-y)<.005,'Ring distorts at '+width+'×'+height+': '+[x,y]);
   assert.ok(Math.abs(ring[0][0]-ring[1][0])<.005,'Front ropes and ring must use the same projection');
   if(process.env.KTV_ASPECT_LIVE)await page.screenshot({path:process.env.KTV_ASPECT_LIVE});
   await page.evaluate(()=>{
    const run=kayfabeRun;run.phase='finale';run.round=11;run.saga.freed=true;run.saga.returnedBelt=true;
    run.champion='merc';run.results=Array.from({length:12},(_,i)=>({opponent:i<8?'rocco':'merc',won:i<11,belt:i>=7}));
    renderKayfabe();
   });
   const fit=await page.evaluate(()=>{
    const board=document.querySelector('.ktv-finale-layout .ktv-board'), portrait=board.getBoundingClientRect();
    const record=document.querySelector('.ktv-season-ledger').getBoundingClientRect();
    const content=$('ktvContent'), img=board.querySelector('img'), btn=$('ktvControls').querySelector('button').getBoundingClientRect();
    const points=[...document.querySelectorAll('.ktv-season-ledger li')].map(e=>e.getBoundingClientRect());
    return {ratio:portrait.width/portrait.height,fit:getComputedStyle(img).objectFit,
      horizontal:content.scrollWidth-content.clientWidth,vertical:content.scrollHeight-content.clientHeight,
      records:points.filter(r=>r.width>0&&r.height>0&&r.right<=record.right+1).length,
      relative:innerWidth<=710?record.top>=portrait.bottom-1:record.left>=portrait.right-1,
      controls:btn.right<=innerWidth&&btn.bottom<=innerHeight&&btn.top>=0};
   });
   assert.ok(Math.abs(fit.ratio-4/3)<.02,JSON.stringify(fit));assert.equal(fit.fit,'contain');
   assert.ok(fit.horizontal<=1&&fit.records===12&&fit.relative&&fit.controls,JSON.stringify(fit));
   if(width>=810)assert.ok(fit.vertical<=2,JSON.stringify(fit));
   if(process.env.KTV_ASPECT_SHOT){
    await page.locator('.ktv-finale-layout img').evaluate(e=>e.decode());
    await page.screenshot({path:process.env.KTV_ASPECT_SHOT+'-'+width+'x'+height+'.png'});
   }
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': uniform ring projection, 4:3 artwork, reflowed season record, visible controls');
  }finally{await browser.close();}
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
