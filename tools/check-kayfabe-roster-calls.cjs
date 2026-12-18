const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
 for(const [width,height] of [[1366,768],[1280,480]]){
   const page=await browser.newPage({viewport:{width,height}});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
   const ring=page.locator('.ktv-board[data-ring]');
   const setup=async(player,rival,tells=0)=>{
    await page.evaluate(({player,rival,tells})=>{
     if(!$('kayfabe').classList.contains('active'))openKayfabe();
     kayfabeRun=newKayfabe(player,1);kayfabeAngle(kayfabeRun,'focus');kayfabeBell(kayfabeRun);
     kayfabeRun.active.opponent=rival;kayfabeRun.exchanges=tells;renderKayfabe();
    },{player,rival,tells});
    await ring.locator('.ktv-star > img').evaluateAll(images=>Promise.all(images.map(img=>img.decode())));
   };
   const call=key=>page.locator('#ktvControls [data-move='+key+']').click();
   const frame=ms=>ring.evaluate((node,ms)=>{
    for(const a of node.getAnimations({subtree:true})){a.pause();a.currentTime=ms;}
    return [...node.querySelectorAll('.ktv-star')].map(figure=>{
     const active=[...figure.querySelectorAll(':scope > img,:scope > .ktv-beat-cel')].filter(n=>+getComputedStyle(n).opacity>.9);
     return {kit:figure.dataset.fighter,left:parseFloat(getComputedStyle(figure).left),frames:active.map(cel=>({
       stage:cel.dataset.beatCel||'result',path:cel.style.getPropertyValue('--ktv-cel')||cel.src,flip:cel.classList.contains('ktv-face-inward')
     }))};
    });
   },ms);
   const testKit=async(player,rival,key,art)=>{
    await setup(player,rival);
    if(key==='counter')await page.evaluate(()=>{kayfabeRun.charge=true;renderKayfabe();});
    await call(key);
    const before=await frame(80),hit=await frame(195),settled=await frame(450);
    for(const sample of [before,hit,settled])assert.deepEqual(sample.map(x=>x.frames.length),[1,1]);
    assert.deepEqual(hit.map(x=>x.kit),[player,rival]);
    assert.ok(hit[1].left-hit[0].left<before[1].left-before[0].left,'Both actors approach the contact');
    assert.equal(hit[0].frames[0].stage,'call-first');assert.ok(hit[0].frames[0].path.includes(art));
   };
   await testKit('cal','shane','strike','cal-strike-contact-drive.webp');
   await testKit('bushido','rocco','counter','bushido-chop.webp');
   await setup('merc','duke');
   assert.ok(await ring.evaluate(el=>el.getAnimations({subtree:true}).some(a=>a.id==='ktv-breathe')));
   assert.ok(await ring.evaluate(el=>el.getAnimations({subtree:true}).some(a=>a.id==='ktv-footwork')));
   await call('strike');
   assert.equal(await ring.getAttribute('data-hit-beat'),'trade');
   const first=await frame(190);
   if(process.env.SHOT_DIR)await page.screenshot({path:process.env.SHOT_DIR+'/merc-duke-first-'+width+'x'+height+'.png'});
   const reply=await frame(270);
   assert.deepEqual(first.map(x=>x.frames.map(y=>y.stage)),[['call-first'],['call-sell-early']]);
   assert.deepEqual(reply.map(x=>x.frames.map(y=>y.stage)),[['result'],['call-reply']]);
   assert.ok(first[0].frames[0].path.includes('merc-clothesline.webp'));
   assert.ok(reply[1].frames[0].path.includes('duke-strike.webp'));
   assert.equal(reply[1].frames[0].flip,false);
   if(process.env.SHOT_DIR)await page.screenshot({path:process.env.SHOT_DIR+'/merc-duke-trade-'+width+'x'+height+'.png'});
   await setup('bushido','rocco');await call('recover');
   const enemy=await frame(195);
   assert.equal(enemy[1].frames[0].stage,'call-first');assert.ok(enemy[1].frames[0].path.includes('rocco-strike.webp'));
   await page.emulateMedia({reducedMotion:'reduce'});await setup('cal','shane');await call('strike');
   assert.equal(await ring.locator('.ktv-beat-cel').count(),0);
   assert.equal(await ring.evaluate(el=>el.getAnimations({subtree:true}).filter(a=>a.id.startsWith('ktv-')).length),0);
   assert.deepEqual(errors,[]);console.log('Kayfabe roster calls passed: '+width+'x'+height);await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
