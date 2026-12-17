const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const actors=['damian','nate','cleric'];
  for(const [width,height] of [[1366,768],[1280,480]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
   for(const actor of actors){
    const before=await page.evaluate(actor=>{
     openKayfabe();
     kayfabeRun=newKayfabe(actor,1);
     kayfabeAngle(kayfabeRun,'focus');kayfabeBell(kayfabeRun);
     Object.assign(kayfabeRun,{other:6,wind:5,momentum:2,position:'centre'});
     renderKayfabe();
     return {other:kayfabeRun.other,wind:kayfabeRun.wind,signature:kayfabeRun.signature};
    },actor);
    assert.deepEqual(before,{other:6,wind:5,signature:false});
    await page.locator('#ktvControls [data-move=signature]').click();
    const pose=page.locator('.ktv-board[data-ring] > .ktv-star[data-corner=blue][data-pose=signature] img');
    await pose.evaluate(img=>img.decode());
    assert.match(await pose.getAttribute('src'),new RegExp('/kayfabe/signatures/'+actor+'[.]webp$'));
    assert.equal(await pose.evaluate(img=>img.classList.contains('ktv-face-inward')),false);
    assert.equal(await page.locator('.ktv-impact').textContent(),'SIGNATURE!');
    const state=await page.evaluate(()=>{
     const ring=document.querySelector('.ktv-board[data-ring]');
     const ropes=ring.querySelector('.ktv-near-ropes');
     const pose=ring.querySelector('[data-pose=signature] img');
     const pic=pose.getBoundingClientRect(), bounds=ring.getBoundingClientRect();
     return {other:kayfabeRun.other,wind:kayfabeRun.wind,signature:kayfabeRun.signature,
      poseInside:pic.left>=bounds.left&&pic.right<=bounds.right&&pic.top>=bounds.top&&pic.bottom<=bounds.bottom,
      ropesAbove:getComputedStyle(ropes).zIndex==='2'};
    });
    assert.deepEqual(state,{other:2,wind:3,signature:true,poseInside:true,ropesAbove:true});
    if(process.env.KAYFABE_SHOTS)await page.screenshot({path:process.env.KAYFABE_SHOTS+'/'+actor+'-signature-'+width+'x'+height+'.png',animations:'disabled'});
   }
   assert.deepEqual(errors,[]);
   await page.close();
  }
  console.log('Damian, Nate and Cleric load distinct full-body cels on the existing signature result at 1366x768 and 1280x480; foreground ropes and game mechanics are unchanged.');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
