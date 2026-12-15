const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height] of [[1366,768],[1024,576]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   page.setDefaultTimeout(12000);
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href);
   await page.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,bod:85,rp:10,mon:250});
    s.scene=story.findIndex(sc=>sc.loc==='The Plan');s.stageSeen=story[s.scene].stage;
    s.step=story[s.scene].steps.findIndex(st=>st.nm==='Gabe Ward');
    showScreen('play');updateBars();show();finishTyping();
   });
   const next=async(name)=>{await page.getByRole('button',{name:name||'Continue',exact:!name}).click({noWaitAfter:true});await page.evaluate(()=>finishTyping());};
   assert.equal(await page.evaluate(()=>peopleForCareer(s).has('gabe')),true);
   await next();await next();
   const option=page.getByRole('button',{name:/^Push for a basic structure/});
   const art=page.locator('#momentPanel');
   await page.waitForFunction(()=>{const el=$('momentPanel'),i=el.querySelector('img');return !el.hidden && i.src.endsWith('gabe-side-door.webp')&&i.complete&&i.naturalWidth>1200;});
   const box=await art.boundingBox(),target=await option.boundingBox();
   assert.ok(box.height>=125&&box.x+box.width<target.x&&target.y+target.height<=height,JSON.stringify({box,target}));
   if(process.env.GABE_SHOTS)await page.screenshot({path:'/tmp/gabe-side-door-'+width+'.png'});
   await option.click({noWaitAfter:true});await page.evaluate(()=>finishTyping());
   assert.equal(await art.isVisible(),false,'Do not show the pre-choice snapshot as an outcome');
   assert.equal(await page.evaluate(()=>s.f.debutPlan),true);
   await next();await next();await next();await next();
   await page.waitForFunction(()=>$('oppGlow').getAttribute('href')?.endsWith('gabe-ready.webp'));
   const manifest=await page.evaluate(()=>{
    const it=s.q[s.qi];return [it.opp,it.b.finish,it.b.opponentStyle,opponentDownKey(opponentArtwork(it.opp)),
      npcStyleForStance(opponentArtwork('Brayden “The Bull” Hart'))];
   });
   assert.deepEqual(manifest,['Gabe Ward','loss','gabe','gabe','bull']);
   assert.equal(await page.locator('#portSvgR img[data-vs-bust=gabe]').evaluate(n=>getComputedStyle(n).scale),'-1 1');
   await page.waitForFunction(()=>Object.values(NPC_POSE_CACHE.gabe||{}).length===3&&Object.values(NPC_POSE_CACHE.gabe).every(e=>e.aspect>0));
   await page.evaluate(()=>{
    const it=s.q[s.qi];Object.assign(it.b,{phase:3,position:'centre',last:null,trust:4,wind:5,pinRoll:0});
    if(!wrestleBeat(it.b,'booked'))throw Error('Booked cover unavailable');renderBout(it,true);finishTyping();
   });
   await page.waitForFunction(()=>$('coverPressArt').getAttribute('href')?.endsWith('gabe-cover.webp')&&!$('pinCount').hidden);
   if(process.env.GABE_SHOTS)await page.screenshot({path:'/tmp/gabe-booked-cover-'+width+'.png'});
   assert.equal(await page.evaluate(()=>s.q[s.qi].b.last.result.won),false);
   assert.deepEqual(errors,[]);
   await page.close();
   console.log(width+'×'+height+': Gabe side-door art, original choice, distinct VS/kit and counted booked loss');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
