const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height] of [[1366,768],[1024,576],[390,844]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:width===1366?'no-preference':'reduce'});
   p.setDefaultTimeout(7000);
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   const seed=(kind)=>p.evaluate(kind=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,bod:80,sk:18,ca:20,stageSeen:3,scene:story.findIndex(x=>x.stage===3)});
    s.injuries=kind==='stop'?{head:2,shoulder:11,neck:2}:kind==='circuit'?{}:{nose:1,knee:2};
    if(kind==='circuit')s.circuit={shows:0,venues:[]};
    const it=makeBout({opp:'Rocco Steel',caller:'bully',finish:'loss',venue:'bcw',w:0,
      ctx:{loc:'Redgum',place:'In the ring',bg:'show'}});
    Object.assign(it.b,{phase:1,wind:5,trust:3,heat:3,liberty:true,production:'local'});
    s.q=[it];s.qi=0;showScreen('play');buildTimeline();updateBars();show();finishTyping();
    if(kind==='circuit')return;
    if(!wrestleBeat(it.b,'eat-stiff',{random:()=>kind==='stop'?.99:.13}))throw Error('fixture must produce an exchange');
    renderBout(it,true);
    finishTyping();
   },kind);
   const hud=p.locator('.bout-meters .comic-damage'), map=p.locator('#injuriesBody');
   await seed('modify');
   const expected=await p.evaluate(()=>{
     const b=s.q[s.qi].b;
     return {nose:1+b.strain.nose,ready:currentRingBody(b),after:80-matchBodyBill(b)};
   });
   assert.match(await hud.innerText(),new RegExp('Nose 1 → '+expected.nose,'i'));
   assert.equal(await hud.locator('[data-body-delta]').evaluate(el=>getComputedStyle(el).animationName),width===1366?'condition-impact':'none');
   assert.equal(await p.locator('dialog[open]').count(),0,'do not interrupt the match');
   await hud.click();
   assert.equal(await p.getByRole('dialog',{name:'Ringside condition'}).count(),1);
   assert.match(await map.innerText(),new RegExp('Match-ready Body\\s+'+expected.ready+'/100','i'));
   assert.match(await map.innerText(),new RegExp('Body after the bell\\s+'+expected.after+'/100','i'));
   assert.equal(await map.locator('svg [data-site=nose][data-value="'+expected.nose+'"][data-worsened]').count(),1);
   assert.equal(await map.locator('button[data-site=nose] [data-filled]').count(),expected.nose);
   assert.equal(await map.locator('svg [data-site=knee][data-worsened]').count(),0,'old soreness does not pulse');
   assert.match(await map.locator('.condition-footer').innerText(),/Short finish only/i);
   assert.equal(await p.evaluate(()=>s.injuries.nose),1,'opening the diagram does not charge strain');
   if(process.env.LIVE_SHOTS)await p.screenshot({path:'/tmp/ih-ringside-condition-'+width+'.png'});
   if(width>=1024) assert.ok(await map.locator('.condition-layout').evaluate(el=>{
     const box=el.closest('dialog').getBoundingClientRect(),r=el.getBoundingClientRect();
     return r.bottom<=Math.min(innerHeight,box.bottom)+1;
   }), 'full front/back diagram and all injury readings fit on desktop');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement?.classList.contains('comic-damage'));
   await p.getByRole('button',{name:'Next exchange',exact:true}).click();
   await p.locator('button[data-move=injury-adjust]').waitFor();
   await hud.click();
   assert.equal(await map.locator('button[data-site=nose] [data-filled]').count(),expected.nose,'same wear remains on diagram next beat');
   assert.equal(await map.locator('.condition-incident').count(),0,'no stale latest exchange claim');
   await p.keyboard.press('Escape');

   await seed('stop');
   await hud.click();
   assert.match(await map.locator('.condition-incident').innerText(),/Referee X · Forced exchange included/i);
   assert.match(await map.locator('.condition-footer').innerText(),/Stoppage · no further wrestling/i);
   assert.match(await map.getByRole('button',{name:/Shoulder · 12\/12/}).innerText(),/11 → 12/);
   const visibleTotals=await p.evaluate(()=>matchConditionReadout(s.q[s.qi],s));
   await p.keyboard.press('Escape');
   await p.locator('button[data-medical-account=ref]').click();
   const committed=await p.evaluate(()=>({body:s.bod,injuries:s.injuries}));
   assert.equal(committed.body,visibleTotals.afterBody);
   assert.deepEqual(committed.injuries,visibleTotals.injuries);

   await p.evaluate(()=>{if($('careerNotebook').open)$('careerNotebook').close();});
   await seed('circuit');
   await hud.click();
   assert.equal(await p.locator('#careerNotebook').getAttribute('data-notebook-view'),'injuries','Circuit opens the map, not generic pause');
   await p.keyboard.press('Escape');
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': live strain, wear, caps, medical receipt and Circuit passed');
   await p.close();
  }
 } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
