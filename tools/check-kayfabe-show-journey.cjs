const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  for(const [width,height] of [[1366,768],[1280,480]]){
   const page=await browser.newPage({viewport:{width,height}}), errors=[];
   page.setDefaultTimeout(10000);page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
   await page.locator('#kayfabeBtn').click();
   const button=(name)=>page.getByRole('button',{name,exact:true});
   await button('Select your wrestler').click();
   await page.locator('#ktvContent [data-fighter=tex]').click();
   await button('Go live as Tex Wilde').click();
   const controls=page.locator('#ktvControls button:enabled');
   const state=()=>page.evaluate(()=>({
     tell:kayfabeRun.phase==='match'?kayfabeTell(kayfabeRun):'',
     phase:kayfabeRun.phase,round:kayfabeRun.round,record:kayfabeRun.results,
     options:[...$('ktvControls').querySelectorAll('button[data-move]:enabled')].map(b=>b.dataset.move)
   }));
   const fit=async()=>{
     const boxes=await controls.evaluateAll(e=>e.map(b=>[b.textContent,b.getBoundingClientRect().toJSON()]));
     assert.ok(boxes.length>0 && boxes.every(([,b])=>b.width>0&&b.height>0&&b.y>=-2&&b.y+b.height<=height+2),JSON.stringify(boxes));
   };
   const cut=page.locator('.ktv-backstage-frame');
   const sceneNext=page.locator('#ktvControls [data-scene-next]');
   const fitScene=async()=>{
     await fit();
     const picture=await cut.locator('.ktv-backstage-picture').boundingBox();
     const lines=await cut.locator('.ktv-backstage-bubble').last().boundingBox();
     const shell=await cut.boundingBox();
     assert.ok(picture.height>100 && lines.y>=shell.y && lines.y+lines.height<=shell.y+shell.height+1,
       JSON.stringify({picture,lines,shell}));
     await cut.locator('img').evaluateAll(images=>Promise.all(images.map(img=>img.decode())));
   };
   assert.match(await cut.locator('h2').textContent(),/One belt/);
   await fitScene();
   await sceneNext.click();
   assert.match(await cut.locator('h2').textContent(),/first interview/i);
   assert.deepEqual(await cut.locator('[data-wrestler]').evaluateAll(r=>r.map(x=>x.dataset.wrestler)),['tex']);
   await fitScene();
   await page.reload({waitUntil:'domcontentloaded'});
   await page.locator('#kayfabeBtn').click();
   await page.getByRole('button',{name:/Resume · Tex Wilde · Month 1/i}).click();
   assert.match(await cut.locator('h2').textContent(),/first interview/i,'Resume the exact cut');
   await sceneNext.click();await fitScene();
   assert.equal(await cut.locator('[data-wrestler]').count(),2);
   if(process.env.SHOT_DIR)await page.screenshot({path:process.env.SHOT_DIR+'/showdown-curtain-'+width+'.png'});
   await sceneNext.click();
   for(let month=0;month<2;month++){
     if(month===1){await fitScene();await sceneNext.click();}
     if(!(await button('Start match').count()))await controls.first().click();
     await button('Start match').click();
     const skip=button('Skip entrance');
     if(await skip.count())await skip.click();
     for(let i=0;i<30;i++){
       const x=await state();
       if(x.phase==='recap')break;
       await controls.first().waitFor({state:'visible'});
       const legal=await state();
       await fit();
       const natural={rush:'counter',brace:'hold',pose:'strike'}[legal.tell];
       const preferred=['release','kickout','rope','centre','pin','signature',natural,'recover','stay'];
       const pick=preferred.find(k=>legal.options.includes(k));
       assert.ok(pick,JSON.stringify(x));
       await page.locator('#ktvControls [data-move='+pick+']').click();
     }
     await page.getByRole('button',{name:'Next month on Heat Sports',exact:true}).waitFor({state:'visible'});
     await page.waitForFunction(()=>!Array.from(document.querySelectorAll('#ktvControls button')).find(b=>b.textContent==='Next month on Heat Sports').disabled);
     await fit();
     const result=await state();
     assert.equal(result.phase,'recap');
     assert.equal(result.record.length,month+1);
     assert.equal(result.record[month].won,true);
     const ring=page.locator('.ktv-board[data-ring]');
     const box=await ring.boundingBox();assert.ok(box.height>height*.26,JSON.stringify(box));
     await ring.locator('.ktv-star > img').evaluateAll(images=>Promise.all(images.map(img=>img.decode())));
     assert.equal(await ring.locator('.ktv-star[data-pose=down]').count(),1);
     if(process.env.SHOT_DIR && month===0)await page.screenshot({path:process.env.SHOT_DIR+'/kayfabe-journey-'+width+'.png'});
     if(month===0){
       await button('Backstage fallout').click();await fitScene();
       assert.match(await cut.textContent(),/You took your spot tonight/);
       assert.equal(await cut.locator('[data-prop=invisible]').count(),1);
       assert.match(await cut.textContent(),/They cut to replay/);
       await sceneNext.click();
     }else await button('Next month on Heat Sports').click();
   }
   await page.reload({waitUntil:'domcontentloaded'});await page.locator('#kayfabeBtn').click();
   await page.getByRole('button',{name:/Resume · Tex Wilde · Month 3/i}).click();
   assert.equal((await state()).round,2);
   assert.match(await cut.locator('h2').textContent(),/No comment for the desk/);
   assert.ok(await page.evaluate(()=>{
     const cast=Object.keys(KAYFABE_CAST);
     return cast.length===Object.keys(KAYFABE_COLD_LINES).length &&
       cast.every(k=>{
         const run=newKayfabe(k,1), opening=kayfabeBackstageScenes(run);
         return opening[0].actors[1]!==k && opening[1].actors[0]===k &&
           opening[1].lines[0][1]===KAYFABE_COLD_LINES[k] && opening[2].actors[1]!==k;
       });
   }));
   await fitScene();
   assert.deepEqual(errors,[]);
   await page.close();
   console.log('Kayfabe '+width+'×'+height+': two full matches, decisive counts, full-size recaps and a saved return to month three.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
