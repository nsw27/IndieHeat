const assert=require('node:assert/strict');
const {chromium}=require('playwright');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 try {
  for(const [width,height,fit] of [[1366,768,true],[1280,480,false]]) {
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];page.on('pageerror',err=>errors.push(err.message));
   page.setDefaultTimeout(6500);
   if(process.env.LEAN==='1')await page.route('**/*',r=>r.request().resourceType()==='image'?r.fulfill({status:200,contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"/>'}):r.continue());
   await page.goto((process.env.GAME_URL || 'http://localhost:8921/index.html')+'?fast');
   const play=async selector=>{await page.locator(selector).first().evaluate(el=>el.click(),null,{timeout:6500});await page.evaluate(()=>finishTyping());};
   const text=()=>page.locator('#dialogue').textContent();
   const cont=()=>play('#choices [data-primary=cont]');
   // Start immediately after the preceding Cal match, preserving the Story entry point.
   await page.evaluate(fit=>{
     s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,mon:250,bod:fit?75:12,stageSeen:4,scene:story.findIndex(sc=>sc.loc==='Marlowe’s Show')});
     s.step=story[s.scene].steps.findIndex(st=>st.bout==='redo')+1;
     buildTimeline();showScreen('play');show();finishTyping();
   },fit);
   const setup=[];
   for(let beat=0;beat<8;beat++){setup.push(await text());await cont();}
   assert.match(setup.join(' '),/first match[\s\S]*Twenty minutes[\s\S]*throws up the X[\s\S]*five minutes[\s\S]*Robby vs Cal[\s\S]*called everything out there/);
   if(fit) {
    assert.match(await text(),/call the rest out there/);await cont();
    const loaded=await page.evaluate(()=>{save();const restored=loadSave();return [restored?.q?.[restored.qi]?.opp,restored?.q?.[restored.qi]?.b?.finish]});
    assert.deepEqual(loaded,['Lucky Lachlan','loss']);
    let sawCall=false;
    for(let i=0;i<28&&await page.locator('#vn.in-bout').count();i++){
     const buttons=page.locator('#choices [data-move]:enabled');
     const moves=await buttons.evaluateAll(els=>els.map(x=>x.dataset.move));
     if(moves.includes('scramble-call'))sawCall=true;
     const confirm=page.locator('.move-slide-confirm:enabled');
     const desired=moves.includes('scramble-call')?'scramble-call':moves.includes('booked')?'booked':moves[0];
     if(await confirm.count()){
      if(desired){
       for(let j=0;j<moves.length&&await confirm.evaluate(el=>el.dataset.move)!==desired;j++){
        await page.locator('.move-slide-arrow').last().evaluate(el=>el.click());
       }
      }
      await play('.move-slide-confirm:enabled');
     } else if(desired)await play('#choices [data-move="'+desired+'"]:enabled');
     else {await page.waitForTimeout(450);await play('#choices button:enabled');}
    }
    assert.equal(await page.locator('#vn.in-bout').count(),0);
    assert.ok(sawCall,'Playable improvisation shown');
    for(let i=0;i<16&&!/never wrestles again/.test(await text());i++){
     if(await page.locator('[data-pay-approach="quiet"]').count()) await play('[data-pay-approach="quiet"]');
     else await cont();
    }
   } else {
    assert.match(await text(),/not fit/);await cont();
   }
   assert.match(await text(),/never wrestles again/);
   assert.equal(await page.evaluate(()=>s.f.framehouseDebutScrapped),true);
   const button=await page.locator('#choices [data-primary=cont]').boundingBox();
   assert.ok(button.y+button.height<=height+1,'Continue is visible');
   assert.match(await page.evaluate(()=>warRookieOpener(s).find(b=>/Eli’s name/.test(b.txt||''))?.txt),/Not in Nate’s spot/);
   await cont();
   assert.equal(await page.evaluate(()=>story[s.scene].loc),'The Kick');
   assert.doesNotMatch(await text(),/ref throws up the X/);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': '+(fit?'Played the replacement singles and validated its save':'Verified injury-restricted route')+'; fallout and WAR callback passed');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
