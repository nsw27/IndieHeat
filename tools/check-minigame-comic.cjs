const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for(const [width,height] of [[1366,768],[1024,576],[390,844],[360,640]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   await page.evaluate(async()=>{
     const art=await Promise.all(['pack-down-trailer.webp','ringside-clap.webp','rope-break.webp'].map(async key=>{
       const img=new Image();img.src=artworkURL('assets/minigames/'+key);await img.decode();return img.naturalWidth;
     }));
     if(art.some(w=>w<800)) throw Error('Artwork did not load at expected quality');
     s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:4,scene:story.findIndex(x=>x.stage===4)});
     s.f.sheetLesson=true;showScreen('play');buildTimeline();updateBars();
     s.q=[{t:'pay',v:'widebay',carny:'party',partyId:'balloons',ctx:{loc:'A kid’s birthday party',place:'By the driveway',bg:'partyLawn'}}];s.qi=0;show();finishTyping();
   });
   assert.equal(await page.locator("body").getAttribute("data-scene"),"partyPack");
   await page.locator('[data-party-choice=crew]').click();
   await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
   assert.match(await page.locator('.pack-panel').getAttribute('style'),/pack-down-trailer/);
   if(process.env.CAPTURE && width===1024) await page.screenshot({path:process.env.CAPTURE});
   for(const b of await page.locator('.pack-beat button').all()) {
     assert.ok(await b.evaluate(e=>e.getBoundingClientRect().bottom<=innerHeight+1), 'Pack-down action below viewport on '+width);
   }
   const load=k=>page.locator('.pack-job[data-job="'+k+'"]').click();
   await load('steel');
   assert.match(await page.locator('.pack-burst').textContent(),/still underneath/);
   assert.match(await page.locator('.pack-count').textContent(),/^0/);
   await load('ropes');
   assert.match(await page.locator('.pack-count').textContent(),/^1/);
   assert.equal(await page.locator('.pack-slot.on').textContent(),'Ropes');
   assert.equal(await page.locator('.pack-slot.on svg').count(),1);
   await page.getByRole('button',{name:'Load at normal pace'}).click();
   await page.waitForFunction(()=>s.q[s.qi].t==='res');
   assert.equal(await page.evaluate(()=>s.q[s.qi].e.bod),-2);
   await page.evaluate(()=>{
     window.timingResult='pending';
     runRopeBreak($('choices'),n=>window.timingResult=n,{taps:3,time:1800});
   });
   assert.match(await page.locator('.rope-clock span').textContent(),/first press/);
   assert.match(await page.locator(".rope-beat").getAttribute("style"), /rope-break/);
   await page.evaluate(()=>{const b=document.querySelector('.rope-go');b.click();b.click();});
   await page.locator('.rope-impact').filter({hasText:'GO!'}).waitFor();
   await page.locator('.rope-go').click();
   await page.waitForFunction(()=>window.timingResult===true);
   await page.evaluate(()=>{
     window.timingResult='pending';
     runComebackClap($('choices'),n=>window.timingResult=n,{gap:400});
   });
   assert.match(await page.locator('.clap-beat').getAttribute('style'),/ringside-clap/);
   assert.deepEqual(await page.locator('.clap-row i').allTextContents(),['CLAP 1','CLAP 2','CLAP 3','GO!']);
   await page.getByRole('button',{name:'Continue without timing'}).click();
   assert.equal(await page.evaluate(()=>window.timingResult),'untimed');
   assert.deepEqual(errors,[]);
   await page.close();
   console.log(width+'×'+height+': illustrated pack-down, progress, standard outcome, rope pull count and optional clap passed');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
