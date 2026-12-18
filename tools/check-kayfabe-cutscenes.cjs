const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
 for(const [width,height] of [[1366,768],[1280,480]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
  await page.locator('#kayfabeBtn').click();
  await page.getByRole('button',{name:'Select your wrestler',exact:true}).click();
  await page.locator('[data-fighter=rocco]').click();
  assert.ok(await page.getByRole('button',{name:'Go live as Rocco Steel'}).isVisible());
  for(const [round,id,art] of [[3,'signing',['contract-desk']],[4,'blackout',['empty-entrance','blackout-replay']],[5,'mask',['hollow-mask']],[9,'altar',['cleric-altar']]]){
   await page.evaluate(round=>{
    kayfabeRun=newKayfabe('bushido',11);
    kayfabeRun.round=round;
    kayfabeRun.saga.possessed=kayfabeRun.ally;
    if(round===4)kayfabeRun.angles[3]='ally';
    renderKayfabe();
   },round);
   const board=page.locator('.ktv-board[data-cutscene='+id+']');
   assert.equal(await board.locator('.ktv-star').count(),0);
   const actual=await board.locator('.ktv-cut-frame img').evaluateAll(async images=>{
    await Promise.all(images.map(im=>im.decode()));return images.map(im=>im.src.split('/').at(-1));
   });
   assert.deepEqual(actual,art.map(key=>key+'.webp'));
   let start=page.getByRole('button',{name:'Start match',exact:true});
   if(!await start.count())await page.locator('#ktvControls button').last().click();
   await start.waitFor({state:'visible'});
   const box=await start.boundingBox(),picture=await board.boundingBox();
   assert.ok(box.y+box.height<=height+2 && picture.height>=70,JSON.stringify({box,picture}));
   if(process.env.SHOT_DIR)await page.screenshot({path:process.env.SHOT_DIR+'/'+id+'-cutscene-'+width+'x'+height+'.png'});
   await start.click();
   const skip=page.getByRole('button',{name:'Skip entrance',exact:true});if(await skip.count())await skip.click();
   assert.equal(await page.locator('.ktv-board[data-ring] .ktv-star').count(),2);
  }
  assert.deepEqual(errors,[]);console.log('Contract, blackout/replay, mask and belt cutscenes plus live return '+width+'x'+height);await page.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
