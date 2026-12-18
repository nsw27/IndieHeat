const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const path=require('node:path');

(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});try{
 for(const [width,height] of [[1366,768],[1280,480]]){
  for(const key of process.env.KTV_CAST?.split(',') || ['robby','lucky','clean']){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
   await page.evaluate(key=>{
    openKayfabe();kayfabeRun=newKayfabe(key,1);kayfabeAngle(kayfabeRun,'focus');renderKayfabe();
   },key);
   await page.locator('#ktvControls').getByRole('button',{name:'Start match'}).click();
   await page.locator('.ring-walkout[data-presentation=tv]').getByRole('button',{name:'Skip entrance'}).click();
   await page.evaluate(()=>{
    Object.assign(kayfabeRun,{other:6,wind:5,momentum:2,position:'centre'});renderKayfabe();
   });
   const button=page.locator('#ktvControls [data-move=signature]');
   assert.ok((await button.textContent()).includes(({robby:'Diving splash',lucky:'Kneeling elbow drop',clean:'Sweeping lariat'})[key]),'Signature card names its move');
   await button.click();
   const star=page.locator('.ktv-star[data-corner=blue][data-pose=signature]');
   await star.locator('img').evaluate(e=>e.decode());
   assert.equal(await star.getAttribute('data-extra-signature'),key);
   assert.match(await star.locator('img').getAttribute('src'),new RegExp('assets/kayfabe/signatures/'+key+'\\.webp$'));
   assert.equal(await page.locator('.ktv-impact').textContent(),'SIGNATURE!');
   const ring=await page.evaluate(()=>{
    const board=document.querySelector('.ktv-board[data-ring]');
    const fighter=board.querySelector('.ktv-star[data-pose=signature] img');
    const near=board.querySelector('.ktv-near-ropes');
    const f=fighter.getBoundingClientRect(), b=board.getBoundingClientRect();
    const style=getComputedStyle(fighter);
    const aw=f.width-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
    const ah=f.height-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom);
    const fit=Math.min(aw/fighter.naturalWidth,ah/fighter.naturalHeight);
    const feet=f.bottom-parseFloat(style.paddingBottom);
    const top=feet-fighter.naturalHeight*fit;
    return {rings:board.querySelectorAll('.ktv-ring svg').length,near:near.querySelectorAll('svg').length,
     nearZ:+getComputedStyle(near).zIndex,actorZ:+getComputedStyle(fighter.parentNode).zIndex,
     drawnInFrame:f.left>=b.left&&f.right<=b.right&&top>=b.top+.02*b.height&&feet<=b.bottom-.10*b.height,
     feetOnMat:feet>=b.top+.70*b.height&&feet<=b.top+.87*b.height,
     wind:kayfabeRun.wind};
   });
   assert.equal(ring.rings,1);assert.equal(ring.near,1);assert.ok(ring.nearZ>ring.actorZ);
   assert.ok(ring.drawnInFrame&&ring.feetOnMat,JSON.stringify(ring));
   assert.equal(ring.wind,3,'Signature still spends its original two Stamina');
   if(process.env.KTV_SHOTS)await page.screenshot({path:path.join(process.env.KTV_SHOTS,`signature-${key}-${width}x${height}.png`),animations:'disabled'});
   assert.deepEqual(errors,[]);await page.close();
   console.log(key+' '+width+'×'+height+': dedicated live signature, whole cel, one ring, near-ropes layer and unchanged stamina');
  }
 }
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
