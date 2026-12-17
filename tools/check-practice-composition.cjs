const assert=require('node:assert/strict');
const {chromium}=require('playwright');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  for(const [width,height] of [[1366,768],[1024,576]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
   await p.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',stageSeen:1,scene:story.findIndex(r=>r.stage===1)});
    showScreen('play');buildTimeline();updateBars();
    const it=makeEarlyYardBout('opening');it.b.phase=3;it.b.heat=6;
    s.q=[it];s.qi=0;renderQ();finishTyping();
   });
   await p.locator('.move-slide-confirm').waitFor();
   await p.waitForTimeout(880);
   const before=await p.locator('#ringFrame').boundingBox();
   assert.equal(await p.locator('.match-call-heading > span').textContent(),'Agreed finish');
   assert.equal(await p.locator('.move-slide-confirm').textContent(),'Work the finish');
   assert.equal(await p.locator('.move-slide-arrow:visible').count(),0);
   const counts=async()=>p.evaluate(()=>({
     total:document.getAnimations().filter(a=>a.playState==='running').length,
     fans:document.getAnimations().filter(a=>/^crowd-(sway|jump)$/.test(a.animationName||'')).length
   }));
   const afterMotion=await counts();
   const override=await p.addStyleTag({content:'#game #boutArt :is(#boutCrowd,#boutUpperCrowd) .arena-fan {animation: crowd-sway 2.6s ease-in-out infinite;} #game #boutArt[data-momentum=roaring] #boutCrowd .arena-front-row .arena-fan {animation:crowd-jump .46s ease-in-out infinite;}'});
   const legacy=await counts();await override.evaluate(e=>e.remove());
   assert.equal(afterMotion.fans,0);
   assert.ok(legacy.fans>afterMotion.fans);
   if(width===1366 && process.env.PRACTICE_SHOT)await p.screenshot({path:process.env.PRACTICE_SHOT});
   await p.locator('.move-slide-confirm').click();
   await p.waitForFunction(()=>!document.querySelector('.move-slide-confirm'));
   const after=await p.locator('#ringFrame').boundingBox();
   assert.ok(before.height>=175,'Room for ring action on the finish call');
   for(const dim of ['x','y','width','height'])
    assert.ok(Math.abs(after[dim]-before[dim])<=3,'Ring frame changed '+dim+': '+before[dim]+' → '+after[dim]);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': fixed ring frame '+Math.round(before.width)+'×'+Math.round(before.height)+', single finish, running animations '+legacy.total+' → '+afterMotion.total+' (crowd '+legacy.fans+' → '+afterMotion.fans+')');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
