const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');

(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  const p=await b.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
  await p.evaluate(()=>{
   s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,
    scene:story.findIndex(sc=>sc.stage===6),stageSeen:6,monthN:2,mon:60,bod:79,rp:41,ca:9,mode:'month'});
   s.f.sheetLesson=true;
   const w=2,offer={id:'birthday',v:'widebay',name:'A kid’s birthday party',w,carny:'party',partyId:'balloons'};
   s.mo={n:2,wk:w,stage:6,offers:[offer],picked:[offer.id],played:0,cal:[{gap:'promo'},{gap:'rest'},{show:offer.id},{}]};
   s.q=[{t:'gap',w,ctx:weekCtx(w,'Your Week','home')}];s.qi=0;
   buildTimeline();updateBars();show();finishTyping();
  });
  const art=await p.locator('#acts [data-issue-art] img').evaluateAll(async imgs=>Promise.all(imgs.map(async img=>{
   await img.decode();return [img.closest('button').dataset.k,img.getAttribute('src').split('/').at(-1)];
  })));
  assert.deepEqual(art,[['work','work.webp'],['gym','drill.webp'],['weights','weights.webp'],['mobility','mobility.webp'],
   ['light','timing.webp'],['rest','rest.webp'],['promo','promo.webp']]);
  await p.locator('.week-booking-art').evaluate(img=>img.decode());
  assert.equal(await p.locator('.week-trip-percent').textContent(),'75%');
  assert.equal(await p.locator('.week-trip-meter').evaluate(m=>m.style.getPropertyValue('--trip-funded')),'75%');
  for(const [width,height] of [[1366,768],[2048,1152],[1024,576],[360,640]]){
   await p.setViewportSize({width,height});
   await p.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
   const data=await p.evaluate(()=>{
    const bounds=$('bars').getBoundingClientRect();
    return ['sk','mon','bod','rp','ca'].map(id=>{
     const row=$('row-'+id),box=row.getBoundingClientRect(),meter=row.querySelector('.bar');
     return [id,Math.round(meter.getBoundingClientRect().height),box.top>=bounds.top&&box.bottom<=bounds.bottom+1,
      row.querySelector('.ink-badge')?.dataset.icon];
    });
   });
   assert.deepEqual(data.map(row=>row[3]),['skill','money','body','rep','crowd']);
   for(const [id,thick,onscreen] of data){
    assert.ok(thick>=8 && onscreen,JSON.stringify({width,height,id,thick,onscreen}));
   }
   assert.equal(await p.evaluate(()=>document.scrollingElement.scrollWidth<=innerWidth+1),true);
   if(width===1366 && process.env.COMIC_PLANNER_SHOT)await p.screenshot({path:process.env.COMIC_PLANNER_SHOT});
   console.log(width+'×'+height+': five visible, chunky stat meters');
  }
  await p.evaluate(()=>{s.mon=80;updateBars();show();finishTyping();});
  assert.equal(await p.locator('.week-trip-percent').textContent(),'100%');
  assert.equal(await p.locator('#monL').textContent(),'$80');
  await p.setViewportSize({width:1366,height:768});
  await p.evaluate(()=>{s.injuries={back:6,elbow:2};show();finishTyping();});
  const indexed=p.locator('#acts .act:enabled:visible');
  const names=await indexed.evaluateAll(bs=>bs.map(b=>b.dataset.k));
  assert.ok(names.includes('rest') && names.includes('physio'));
  const checkHighlights=async keys=>{for(const key of keys){
    const card=p.locator('#acts .act[data-k="'+key+'"]');
    await p.evaluate(()=>document.activeElement?.blur());
    await card.hover();
    const highlighted=()=>card.evaluate(b=>getComputedStyle(b).backgroundColor==='rgb(255, 244, 207)' &&
      [...b.querySelectorAll(':scope > b,:scope > .week-action-detail,:scope > .week-fitness')]
        .every(el=>getComputedStyle(el).color==='rgb(38, 25, 22)' && getComputedStyle(el).textShadow==='none'));
    assert.equal(await highlighted(),true,key+' hover ink');
    assert.equal(await card.locator('[title]').count(),0);
    assert.equal(await card.getAttribute('title'),null);
    if(key==='rest' && process.env.WEEK_HOVER_SHOT)await p.screenshot({path:process.env.WEEK_HOVER_SHOT});
    await p.mouse.move(0,0);
    // Focus brought in by keyboard receives the same ink and paper.
    await p.keyboard.press('Tab');await card.focus();
    assert.equal(await highlighted(),true,key+' focus ink');
  }};
  await checkHighlights(names);
  const extras=p.locator('.week-choice-tabs button').filter({hasText:'Requests'});
  if(await extras.count()){
    await extras.click();
    await checkHighlights(await indexed.evaluateAll(bs=>bs.map(b=>b.dataset.k)));
  }

  assert.deepEqual(errors,[]);
  console.log('Seven unique routine illustrations, event art, and exact live funding percentages verified.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
