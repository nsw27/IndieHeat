const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  for(const [width,height] of [[1366,768],[1280,480],[390,700]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:width===390?'reduce':'no-preference'}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
   await page.locator('#kayfabeBtn').click();
   await page.evaluate(()=>{
    const run=kayfabeRun=newKayfabe('leroy',1);
    run.backstage={shot:3,after:false};kayfabeAngle(run,'focus');kayfabeBell(run);
    Object.assign(run,{other:0,momentum:3,position:'centre',rivalResolve:0});renderKayfabe();
   });
   await page.locator('#ktvControls [data-move=pin]').click();
   const follow=page.getByRole('button',{name:'Follow Leroy backstage',exact:true});
   assert.equal(await page.getByRole('button',{name:'Next month on Heat Sports',exact:true}).count(),0,'No skipping the consequence from the recap');
   await follow.click();
   const scene=page.locator('.ktv-backstage-frame[data-reckoning]');
   await scene.waitFor();
   assert.equal(await scene.locator('[data-wrestler=leroy]').count(),1);
   assert.equal(await scene.locator('[data-wrestler=bushido],[data-wrestler=merc]').count(),0);
   const next=page.getByRole('button',{name:'Next month on Heat Sports',exact:true});
   if(width!==390){
    assert.equal(await next.isDisabled(),true);
    await scene.locator('.ktv-reckoning-stamp').waitFor({state:'visible'});
   }else assert.equal(await next.isDisabled(),false);
   await page.waitForFunction(()=>document.querySelector('.ktv-backstage-frame')?.dataset.reckoning==='aftermath');
   assert.match(await scene.textContent(),/The win stands/);
   assert.match(await scene.textContent(),/1 less Health/);
   await scene.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
   const fit=await page.evaluate(()=>[...document.querySelectorAll('.ktv-backstage-bubble,#ktvControls button')].every(el=>{
    const r=el.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1&&r.width>0;
   }));
   assert.ok(fit);
   if(process.env.SHOT_DIR && width===1366)await page.screenshot({path:process.env.SHOT_DIR+'/leroy-aftermath.png'});
   await page.reload({waitUntil:'domcontentloaded'});await page.locator('#kayfabeBtn').click();
   await page.getByRole('button',{name:/Resume · Leroy Read · Month 1/}).click();
   assert.equal(await scene.getAttribute('data-reckoning'),'aftermath','Resume without replaying the attack');
   assert.equal(await page.evaluate(()=>kayfabeRun.results[0].won),true);
   await next.click();
   await page.getByRole('button',{name:'View tonight’s card',exact:true}).click();
   assert.match(await page.locator('#ktvContent .ktv-copy').textContent(),/−1 starting Health/);
   await page.getByRole('button',{name:'Start match',exact:true}).click();
   assert.equal(await page.evaluate(()=>kayfabeRun.body===kayfabeRun.maxBody-1),true);
   const rules=await page.evaluate(()=>{
    const r=newKayfabe('leroy',1), opponent=r.rival;
    return {
     wins:Array.from({length:12},(_,i)=>Boolean(leroyAftermath(r,{won:true,opponent},i))),
     losses:Array.from({length:12},(_,i)=>Boolean(leroyAftermath(r,{won:false,opponent},i))),
     void:Boolean(leroyAftermath(r,{won:false,opponent,method:'void'},2))
    };
   });
   assert.deepEqual(rules.wins,[...Array(11).fill(true),false]);
   assert.deepEqual(rules.losses,[false,false,true,false,false,false,true,false,false,false,true,false]);
   assert.equal(rules.void,false);
   if(width===1366){
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.evaluate(()=>{
     const run=kayfabeRun=newKayfabe('leroy',1);
     run.round=2;run.results=Array.from({length:2},()=>({won:false,belt:false,opponent:run.rival}));
     run.backstage={shot:3,after:false};kayfabeAngle(run,'focus');kayfabeBell(run);
     run.cover=true;run.body=0;run.wind=0;renderKayfabe();
    });
    await page.locator('#ktvControls [data-move=stay]').click();
    await follow.click();
    assert.match(await scene.textContent(),/The loss stands/);
    assert.equal(await page.evaluate(()=>kayfabeRun.results.at(-1).won),false);
   }
   assert.deepEqual(errors,[]);await page.close();
   console.log(width+'×'+height+': actual Leroy win, post-match attack, record kept, penalty preview and application, and saved aftermath.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
