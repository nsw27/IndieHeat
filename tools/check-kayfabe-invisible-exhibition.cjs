const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  for(const [width,height] of [[1366,768],[1280,480],[390,700]]){
   const page=await browser.newPage({viewport:{width,height}}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
   await page.locator('#kayfabeBtn').click();
   const busy=page.locator('.ktv-invisible-exhibition');
   const controls=page.locator('#ktvControls button');
   const seed=()=>page.evaluate(()=>{
    const run=kayfabeRun=newKayfabe('tex',1);
    run.round=2;run.results=[{won:true,belt:false,opponent:run.rival},{won:false,belt:false,opponent:run.ally}];
    run.backstage={shot:0,after:false};kayfabeSave(run);renderKayfabe();
   });
   const season=()=>page.evaluate(()=>JSON.stringify({phase:kayfabeRun.phase,round:kayfabeRun.round,record:kayfabeRun.results,champion:kayfabeRun.champion,card:kayfabeCard(kayfabeRun)}));
   const fit=async()=>{
    const view=await page.locator('.ktv-invisible-exhibition .ktv-backstage-picture').boundingBox();
    const boxes=await controls.evaluateAll(list=>list.map(n=>n.getBoundingClientRect().toJSON()));
    assert.ok(view.height>80 && boxes.every(r=>r.top>=0&&r.bottom<=height+1&&r.right<=width+1&&r.width>0),JSON.stringify({view,boxes}));
   };
   for(const call of ['wait','chase','skip']){
    await seed();const original=await season();
    await page.getByRole('button',{name:'Next scene',exact:true}).click();
    await busy.waitFor();await fit();
    assert.equal(await busy.locator('img').count(),2,'Player and only referee. No invisible mannequin.');
    assert.equal(await busy.locator('img').evaluateAll(async els=>{await Promise.all(els.map(img=>img.decode()));return els.every(i=>i.naturalWidth);}),true);
    if(call==='skip'){
      await page.getByRole('button',{name:'Skip the exhibition',exact:true}).click();
      assert.equal(await page.evaluate(()=>kayfabeRun.invisibleExhibition),undefined);
    }else{
      if(call==='chase')await page.emulateMedia({reducedMotion:'reduce'});
      const count=await page.evaluate(()=>{window.tvThree=[];const panel=$('ktvContent');new MutationObserver(()=>{
       const frame=panel.querySelector('[data-count].ktv-invisible-exhibition');
       if(frame&&!window.tvThree.includes(frame.dataset.count))window.tvThree.push(frame.dataset.count);
      }).observe(panel,{childList:true,subtree:true,attributes:true,attributeFilter:['data-count']});return true;});
      assert.equal(count,true);
      await page.locator('#ktvControls [data-exhibition-call='+call+']').click();
      const next=page.getByRole('button',{name:'View tonight’s card',exact:true});
      if(call==='wait'){
       assert.ok(await next.isDisabled(),'The count gets time to play');
       await page.waitForFunction(()=>window.tvThree.length===3);
       assert.deepEqual(await page.evaluate(()=>window.tvThree),['1','2','3']);
      }else assert.equal(await next.isDisabled(),false);
      await page.waitForFunction(()=>!document.querySelector('#ktvControls [data-scene-next]').disabled);
      assert.match(await busy.textContent(),call==='wait'?/get the three/:/one-person pile-up/);
      assert.equal(await busy.locator('[data-won]').textContent(),call==='wait'?'Tex Wilde':'THE INVISIBLE MAN');
      await fit();
      if(call==='wait'){
       if(process.env.SHOT_DIR)await page.screenshot({path:process.env.SHOT_DIR+'/showdown-invisible-exhibition-'+width+'.png'});
       await page.reload({waitUntil:'domcontentloaded'});await page.locator('#kayfabeBtn').click();
       await page.getByRole('button',{name:/Resume · Tex Wilde · Month 3/i}).click();
       assert.equal(await next.isDisabled(),false,'Reload preserves the decision, not its animation.');
      }
      await next.click();
    }
    await page.getByRole('heading',{name:'Grudge Match',exact:true}).waitFor();
    assert.equal(await season(),original,'Exhibition must not affect the actual match record or booking');
   }
   assert.deepEqual(errors,[]);await page.close();
   console.log(width+'×'+height+': Invisible Man exhibition counts, both decisions, skip, reload, no change to the actual card.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
