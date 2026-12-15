const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  for(const [width,height] of [[1366,768],[1024,576],[390,844],[360,640]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:width===1366?'no-preference':'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto((process.env.GAME_URL||'file://'+require('node:path').resolve('index.html'))+'?fast');
   await p.evaluate(()=>{
    s=freshState();s.name='Ari';s.scene=story.findIndex(sc=>sc.stage===3);s.stageSeen=3;s.bod=59;
    s.injuries={back:4,elbow:1};
    const ctx={loc:'Redgum',place:'After the bell',bg:'backstage'};
    s.q=[R({kind:'match',speaker:'After the bell',head:'Loss by pinfall',look:'wrestler',txt:'You kept the booked finish. Your back catches as you stand.',ctx,e:{bod:-2},
      impact:{back:2},matchCard:{opp:'Shane Danger',tone:'',line:'Lost as agreed',tag:false}}),
      R({kind:'rest',head:'Rested up',txt:'You take the night off.',ctx,injuryRecovery:{back:2,elbow:1}}),
      R({head:'Nothing changed',txt:'You get on with the day.',ctx}),
      R({head:'A little sore',txt:'The back is sore after the drive.',ctx,impact:{back:1}}),
      R({kind:'wage',head:'Regular week, no free evenings',txt:'The shift is paid, but your back catches.',amt:100,
        ctx:{loc:'Day Job',place:'Second week',bg:'office'},e:{mon:100,bod:-2},impact:{back:1}})];
    s.qi=0;showScreen('play');buildTimeline();updateBars();show();finishTyping();
   });
   const alert=p.locator('.injury-result-link'), map=p.locator('#injuriesBody'), resume=p.getByRole('button',{name:'Resume',exact:true});
   const cont=p.getByRole('button',{name:'Continue',exact:true});
   assert.match(await alert.textContent(),/Back 4 → 6 · Open injury map/);
   assert.ok(await alert.evaluate(b=>{const r=b.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1;}),'injury link fits without scrolling');
   const autoClose=p.getByRole('button',{name:'Close map',exact:true});
   const automatic=p.getByRole('dialog',{name:'Injury update',exact:true});
   await automatic.waitFor();
   assert.equal(await autoClose.evaluate(el=>el===document.activeElement),true);
   assert.match(await automatic.getByRole('list',{name:'What got worse'}).innerText(),/Back 4 → 6/);
   assert.equal(await map.locator('svg [data-site=back][data-worsened]').count(),1);
   assert.ok(await map.isVisible());assert.match(await map.innerText(),/Back · 6\/12 · Lingering/);
   assert.equal(await map.locator('.body-chart-figure').count(),2);
   assert.equal(await map.locator('svg [data-site="back"][data-level=lingering][data-value="6"]').count(),1);
   const back=map.getByRole('button',{name:/Back · 6\/12 · Lingering/});
   assert.equal(await back.locator('[data-filled]').count(),6);
   assert.match(await back.innerText(),/Flared 4 → 6/);
   assert.equal(await back.getAttribute('aria-pressed'),'true');
   assert.equal(await map.locator('svg [data-site="back"][data-selected]').count(),1);
   assert.match(await map.locator('.condition-incident').innerText(),/Match vs Shane Danger · Loss by pinfall/);
   const glow=map.locator('svg [data-site=back] path');
   assert.equal(await glow.evaluate(el=>getComputedStyle(el).animationName),width===1366?'condition-flare':'none');
   await back.focus();await p.keyboard.press('Space');assert.equal(await back.getAttribute('aria-pressed'),'false');
   assert.ok(await map.locator('.condition-figures').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   if(width===1366&&process.env.INJURY_SHOT){
    await p.screenshot({path:'/tmp/ih-injury-body-map.png'});
   }
   if (width===1024) await p.keyboard.press('Escape');
   else await autoClose.click();
   await automatic.waitFor({state:'hidden'});
   await p.waitForFunction(()=>document.activeElement?.dataset.primary==='cont');
   await p.reload();await p.locator('#contBtn').click();
   assert.match(await alert.textContent(),/Back 4 → 6/);
   await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   assert.equal(await automatic.isVisible(),false,'reloading an already shown result must not pop again');
   await alert.focus();await p.keyboard.press('Enter');await resume.click();
   assert.equal(await p.evaluate(()=>s.injuries.back),6);
   await cont.click();
   assert.match(await alert.textContent(),/Elbow 1 → 0 · Back 6 → 4/);
   await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   assert.equal(await automatic.isVisible(),false,'recovery is never an interruption');
   await alert.click();assert.match(await map.innerText(),/Elbow · 0\/12 · Clear/);
   assert.match(await map.getByRole('button',{name:/Back · 4\/12 · Sore/}).innerText(),/Recovered 6 → 4/);
   assert.equal(await map.locator('svg [data-site="back"][data-level=sore][data-value="4"]').count(),1);
   assert.equal(await map.getByRole('button',{name:/Elbow · 0\/12 · Clear/}).locator('[data-filled]').count(),0);
   await resume.click();
   await cont.click();assert.equal(await alert.count(),0);
   if(await p.locator('#bodyMapBtn').isVisible()) await p.locator('#bodyMapBtn').click();
   else await p.keyboard.press('i');
   assert.match(await map.innerText(),/Back · 4\/12 · Sore/);
   assert.match(await map.locator('.condition-incident').innerText(),/Latest recovery.*Rested up/is);
   assert.equal(await p.evaluate(()=>parseSave(readCareer(SAVE_KEY)).s.lastInjuryUpdate.reason),'recovery');
   await resume.click();
   await p.evaluate(()=>{s.injuries={head:5,neck:3,shoulder:1,elbow:0,back:4,tailbone:2,knee:6,hamstring:2,groin:1};openNotebook('injuries');});
   assert.equal(await map.getByRole('button').count(),10);
   for(const [site,value] of Object.entries({head:5,neck:3,knee:6,hamstring:2,groin:1})){
    assert.ok(await map.locator('svg [data-site='+site+'][data-value="'+value+'"]').count());
    assert.equal(await map.locator('button[data-site='+site+'] [data-filled]').count(),value);
   }
   assert.match(await map.innerText(),/Off the card until you recover/);
   await resume.click();
   await p.evaluate(()=>{s.injuries={back:1};});
   await cont.click();
   await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   assert.equal(await automatic.isVisible(),false,'a small rise in existing soreness does not interrupt');
   assert.match(await alert.textContent(),/Back 1 → 2/);
   await p.evaluate(()=>{s.injuries.back=5;});
   await cont.click();
   await automatic.waitFor();
   assert.match(await automatic.getByRole('list',{name:'What got worse'}).innerText(),/Back 5 → 6/);
   assert.equal(await map.locator('button[data-site=back][data-worsened]').count(),1);
   assert.match(await map.innerText(),/No big lifts/);
   assert.match(await map.locator('.condition-incident').innerText(),/Day job.*shift aggravated/is);
   const affordance=await autoClose.boundingBox();
   assert.ok(affordance && affordance.y>=0 && affordance.y+affordance.height<=height+1,'Close map in viewport');
   if(width===1366&&process.env.INJURY_SHOT)await p.screenshot({path:'/tmp/ih-injury-work-popup.png'});
   await autoClose.click();
   assert.equal(await p.evaluate(()=>s.injuries.back),6);
   assert.ok(await p.locator('.wage').isVisible(),'closing returns to the same pay result');
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': automatic map, recovery, pay result, close and reload passed');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
