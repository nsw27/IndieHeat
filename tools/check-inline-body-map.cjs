const assert=require('node:assert/strict'),{chromium}=require('playwright'),{mkdirSync}=require('node:fs'),{resolve}=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 try {
 const shotDir=process.env.BODY_MAP_SHOTS;
 if(shotDir)mkdirSync(shotDir,{recursive:true});
 for(const [width,height] of (process.env.SMOKE?[[1366,768]]:[[2048,1152],[1366,768],[1024,576],[1280,480],[390,844]])){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto((process.env.GAME_URL||'http://127.0.0.1:8907/index.html')+'?fast=1');
  await page.evaluate(()=>{
   s=freshState();
   Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:3,scene:story.findIndex(sc=>sc.stage===3),injuries:{back:6,knee:3,nose:2},bod:71});
   showScreen('play');showBoutLayout(false);setDesk();setBg('home');setLoc('Weeknight Plans','Train or recover');buildTimeline();updateBars();
   renderLine({who:'narr',txt:'The week ahead gives you a little time to think about the next match.',mood:'n'},()=>{});
  });
  const career=page.locator('#bodyMapBtn');
  assert.match(await career.getAttribute('aria-label'),/Back 6 out of 12, lingering/);
  assert.equal(await career.locator('.body-hud-figure').count(),1);
  if(shotDir&&width===1366) await page.screenshot({path:resolve(shotDir,'career.png')});
  await page.evaluate(()=>{
   s.mo={n:2,wk:0,stage:3,offers:[],picked:[],played:0,cal:[{},{},{},{}]};
   s.mode='month';s.q=[{t:'gap',w:0,ctx:{loc:'Your week',place:'First week',bg:'home'}}];s.qi=0;show();finishTyping();
  });
  // Some story weeks put the map only in the sidebar; the common panel
  // renderer must still expose the exact named injury and open the right tab.
  const seeded=await page.evaluate(()=>renderWeekCondition(s,false).querySelector('.week-condition-map').getAttribute('aria-label'));
  assert.match(seeded,/Knee 3 out of 12, sore/);
  if(width>=980){
   await page.evaluate(()=>{
    s.mode='';const ctx={loc:'A kid’s birthday party',place:'On the lawn',bg:'partySetup'};
    const bout=makeBout({opp:'Mister Clean',caller:'veteran',finish:'win',venue:'widebay',ctx});
    Object.assign(bout.b,{carny:'party',phase:0,heat:2,wind:5,trust:1,format:'sprint'});
    s.q=[bout];s.qi=0;show();
    const b=bout.b;b.strain={back:2};b.last={moveStrain:{back:2},heatBefore:b.heat};
    ComicHud.render(bout,s,openRingInjuries,false,false);
   });
   const ring=page.locator('.comic-damage');
   assert.match(await ring.getAttribute('aria-label'),/Back 8 out of 12, lingering.*Knee 3 out of 12/);
   assert.equal(await ring.locator('svg [data-site=back]').count(),1,'The single silhouette must show back strain once.');
   assert.equal(await ring.locator('.body-map-mini svg').count(),1);
   assert.equal(await ring.locator('[data-site=back]').getAttribute('data-rear-track'),'');
   assert.equal(await ring.locator('[data-site=back]').getAttribute('data-raised'),'');
   assert.match(await ring.locator('.body-mini-read').textContent(),/Back 6 → 8/);
   const figure=await ring.locator('.body-hud-figure').boundingBox();
   assert.ok(figure.height>=28,'The silhouette needs to be readable without opening the notebook.');
   assert.equal(await ring.locator('.body-map-mini').isVisible(),true);
   const confirm=page.locator('.move-slide-confirm'), confirmRect=await confirm.boundingBox();
   assert.ok(confirmRect&&confirmRect.y+confirmRect.height<=height+1,'Move confirmation must stay on screen.');
   if(process.env.TRACE) console.log(await ring.evaluate(e=>[e,...e.children].map(q=>[q.outerHTML.slice(0,110),q.getBoundingClientRect().x,q.getBoundingClientRect().width,getComputedStyle(q).gridTemplateColumns,getComputedStyle(q).display,getComputedStyle(q).gridColumn,getComputedStyle(q).gridRow,getComputedStyle(q).paddingInlineStart])));
   if(width>=1150 && height>=650){
    const hands=page.locator('.move-slide-card:visible [data-focal=high-five] img');
    assert.match(await hands.getAttribute('src'),/front-row-high-five[.]webp/);
    await hands.evaluate(img=>img.decode());
    assert.equal(await hands.evaluate(img=>getComputedStyle(img).objectFit),'contain','Keep both hands inside the crop');
    const caption=page.locator('#matchCrowdPanel figcaption');
    const faces=page.locator('#matchCrowdPanel img');
    assert.ok((await faces.boundingBox()).y+(await faces.boundingBox()).height<=(await caption.boundingBox()).y+1,'The crowd caption cannot cover faces');
   }
   if(shotDir&&width===1366) await page.screenshot({path:resolve(shotDir,'ring.png')});
   await ring.click();
   assert.equal(await page.locator('#careerNotebook').isVisible(),true);
   assert.match(await page.locator('#notebookPage').innerText(),/Back · 8\/12/);
   assert.equal(await page.locator('#injuriesBody .body-chart-figure').count(),2);
   await page.locator('#notebookClose').click();
   await page.waitForFunction(()=>document.activeElement.classList.contains('comic-damage'));
   if(shotDir&&width===1366){ await ring.click();await page.screenshot({path:resolve(shotDir,'detail.png')});await page.locator('#notebookClose').click(); }
  }
  if(width>=980){
   await page.evaluate(()=>{
    openKayfabe();kayfabeRun=newKayfabe('bushido',1);
    kayfabeAngle(kayfabeRun,'focus');kayfabeBell(kayfabeRun);
    renderKayfabe();
   });
   const tv=page.locator('#ktvContent');
   assert.equal(await tv.locator('.ktv-body-map svg').count(),2,'Both wrestlers get one independent broadcast silhouette.');
   // Rocco rushes first: catch him. Then he braces and a strike gets read.
   await page.getByRole('button',{name:/^Catch the charge/}).click();
   assert.equal(await tv.locator('.ktv-meter[data-meter=rival] [data-site=legs]').getAttribute('data-level'),'sore');
   assert.equal(await tv.locator('.ktv-meter[data-meter=rival] [data-site=legs]').getAttribute('data-raised'),'');
   await page.getByRole('button',{name:/^Hit the opening/}).click();
   assert.equal(await tv.locator('.ktv-meter[data-meter=body] [data-site=shoulder]').getAttribute('data-level'),'sore');
   assert.equal(await tv.locator('.ktv-meter[data-meter=body] [data-site=shoulder]').getAttribute('data-raised'),'');
   assert.equal(await tv.locator('.ktv-meter[data-meter=rival] [data-site=legs]').getAttribute('data-raised'),null);
   assert.match(await tv.locator('.ktv-meter[data-meter=body]').getAttribute('aria-label'),/Shoulder 1\/3/);
   if(shotDir&&width===1366)await page.screenshot({path:resolve(shotDir,'broadcast.png')});
  }
  assert.deepEqual(errors,[]);
  await page.close();
  console.log(width+'×'+height+': career and planner chips'+(width>=980?', live strike map, visible choice and accessible dialog':''));
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
