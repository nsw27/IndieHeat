const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  for(const [width,height] of [[1366,768],[1280,480]]){
   const page=await browser.newPage({viewport:{width,height}}), errors=[];
   page.on('pageerror',err=>errors.push(err.message));
   await page.goto(process.env.GAME_URL.replace(/\?.*$/,''),{waitUntil:'domcontentloaded'});
   const button=key=>page.locator('#ktvControls button[data-move='+key+']');
   const red=page.locator('.ktv-board[data-ring] > [data-corner=red]');
   const board=page.locator('.ktv-board[data-ring]');
   const seed=async patch=>{
    await page.evaluate(patch=>{
     openKayfabe();
     kayfabeRun=newKayfabe('bushido',1);kayfabeAngle(kayfabeRun,'focus');kayfabeBell(kayfabeRun);
     Object.assign(kayfabeRun,{position:'ropes',other:5,turn:1,wind:4,momentum:2,holds:1},patch);
     kayfabeRun.active.opponent='rocco';renderKayfabe();
    },patch);
    await page.waitForFunction(()=>Array.from(document.querySelectorAll('.ktv-board[data-ring] > figure > img')).every(i=>i.complete&&i.naturalWidth));
   };
   await seed({});
   assert.match(await button('suplex').innerText(),/snap suplex to bring them back to centre/i);
   await button('suplex').click();
   await board.locator('[data-beat-cel=suplex-grip]').first().waitFor({state:'attached'});
   assert.equal(await button('matHold').isDisabled(),true);
   assert.equal(await board.getAttribute('data-mat-impact'),'solid');
   assert.equal(await red.getAttribute('data-pose'),'down');
   await page.waitForFunction(()=>!document.querySelector('#ktvControls').hasAttribute('data-settling'));
   assert.match(await button('matHold').innerText(),/build toward a submission/);
   assert.match(await button('recover').innerText(),/Give up the arm-trap opening/);
   assert.doesNotMatch(await button('matHold').innerText(),/Pin opening in centre/);
   for(const key of ['matHold','recover']){
    const rect=await button(key).boundingBox();
    assert.ok(rect.height>40&&rect.y+rect.height<=height+1,JSON.stringify(rect));
   }
   if(process.env.SHOT_DIR && width===1366)await page.screenshot({path:process.env.SHOT_DIR+'/kayfabe-ground-opening.png'});
   await page.evaluate(()=>{const raw=localStorage.getItem(KAYFABE_SAVE);kayfabeRun=kayfabeRead();if(JSON.stringify(kayfabeRun)!==raw)throw Error('Grounded state did not reload');renderKayfabe();});
   await button('matHold').click();
   await board.locator('[data-beat-cel=mat-arm-trap]').waitFor({state:'attached'});
   assert.equal(await board.getAttribute('data-hit-beat'),'hold');
   assert.equal(await red.getAttribute('data-pose'),'down');
   await button('submit').click();
   assert.equal(await page.evaluate(()=>kayfabeRun.results.at(-1).method),'submit');

   await seed({other:7});await button('suplex').click();await button('recover').click();
   await board.locator('[data-beat-cel=rise-load]').waitFor({state:'attached'});
   assert.equal(await red.getAttribute('data-pose'),'rise');
   assert.equal(await button('matHold').count(),0);
   assert.deepEqual(await page.evaluate(()=>[kayfabeRun.other,kayfabeRun.wind]),[4,4]);

   await seed({position:'centre',other:8,turn:0});await button('strike').click();
   assert.equal(await board.getAttribute('data-hit-beat'),'trade');
   assert.deepEqual(await board.locator('[data-trade-stamp]').evaluateAll(stamps=>stamps.map(s=>s.style.getPropertyValue('--ktv-trade-at'))),['0.5215s','0.9135s']);
   assert.deepEqual(errors,[]);
   await page.close();
  }
  console.log('Full-speed Kayfabe suplex, grounded trap, save/resume, rise, submission and two trade beats pass at both sizes.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
