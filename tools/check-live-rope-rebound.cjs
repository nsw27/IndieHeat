const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  for(const [w,h,mode,reduced] of [[1366,768,'story',false],[1280,480,'month',false],[1280,480,'story',true]]){
   const page=await browser.newPage({viewport:{width:w,height:h},reducedMotion:reduced?'reduce':'no-preference'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
   await page.evaluate((mode)=>{
     if(mode==='month')startCircuitRun('Andrew','Bushido','bushido');
     else{s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:5,scene:story.findIndex(r=>r.stage===5)});}
     showScreen('play');buildTimeline();
     const ctx={loc:'Match night',place:'In the ring',bg:'show'};
     const it=makeBout({opp:'Shane Danger',caller:'veteran',finish:'win',venue:'bcw',ctx});
     Object.assign(it.b,{phase:2,wind:5,trust:3,heat:2,sixBeat:true,bushidoGear:true,ropeRunEnabled:true,format:'feature',ring:'standard',position:'centre'});
     if(mode==='month')s.mode='month';
     s.q=[it];s.qi=0;show();finishTyping();
   },mode);
   const skip=page.getByRole('button',{name:'Skip entrance',exact:true});
   if(await skip.count())await skip.click();
   await page.waitForFunction(()=>['rebound-run','rebound-brake'].every(k=>matchPoseReady['bushido-'+k]?.aspect),{},{timeout:8000});
   const snap=ms=>page.evaluate(ms=>{
    const art=$('boutArt'), far=$('tagRearRope'), opponent=$('paintedOpponent');
    for(const a of art.getAnimations({subtree:true})){a.pause();a.currentTime=ms;}
    const start=far.getPointAtLength(0),end=far.getPointAtLength(far.getTotalLength());
    const rep={far:getComputedStyle(far).d,front:getComputedStyle($('arenaDepthFrontRopes')).d,deck:getComputedStyle(art.querySelector('.arena-ring')).translate,start:[start.x,start.y],end:[end.x,end.y],
      near:getComputedStyle(art.querySelector('.depth-front-ropes')).translate,runner:getComputedStyle(opponent).translate,depth:Number(getComputedStyle(opponent).scale),anim:far.getAnimations().some(a=>a.animationName==='rebound-far-strands')};
    return rep;
   },ms);
   const choose=key=>page.evaluate(key=>{
    const root=$('choices'), btn=root.querySelector('[data-move="'+key+'"]'), pages=root.querySelector('.match-call-pages');
    if(!btn)throw Error('Missing live move '+key);
    if(pages){pages.reveal(btn);root.querySelector('.move-slide-confirm').click();}else btn.click();
   },key);
   await choose('rebound-send');
   assert.equal(await page.evaluate(()=>s.q[0].b.last.move),'rebound-send');
   const ready=await snap(0),pre=await snap(279),peak=await snap(345),back=await snap(440),rest=await snap(725);
   if(reduced){
    assert.equal(peak.anim,false);
    assert.equal(peak.far,ready.far);
   }else{
    assert.equal(peak.anim,true);
    assert.equal(pre.far,ready.far,'No rope movement before contact');
    const coords=frame=>frame.far.match(/-?\d+(?:\.\d+)?/g).map(Number);
    assert.ok(coords(peak)[3]<coords(ready)[3]-12,'Rear strands bow away from the mat');
    assert.ok(coords(back)[3]>coords(ready)[3]+4,'Ropes return past neutral once');
    assert.equal(rest.far,ready.far,'Ropes settle at the original geometry');
    assert.ok(parseFloat(peak.runner)>25 && parseFloat(peak.runner.split(' ')[1])<-32 && peak.depth<.80,JSON.stringify(peak));
    for(const f of [pre,peak,back,rest]){
     assert.deepEqual([f.start,f.end],[ready.start,ready.end],'Ropes remain anchored');
     assert.equal(f.front,ready.front,'No motion in the front rope plane');
     assert.equal(f.near,ready.near);
     assert.equal(f.deck,ready.deck,'Rebound does not shake the canvas');
    }
    if(process.env.SHOT_DIR){
     await snap(345);
     await page.screenshot({path:process.env.SHOT_DIR+'/'+mode+'-rebound-'+w+'x'+h+'.png'});
    }
   }
   await page.getByRole('button',{name:/choose the follow-through/i}).click();
   await choose('rebound-catch');
   assert.equal(await page.evaluate(()=>s.q[0].b.last.move),'rebound-catch');
   assert.equal((await snap(345)).anim,false,'The catch does not replay the rope contact');
   assert.deepEqual(errors,[]);
   console.log(mode+' '+w+'x'+h+(reduced?' reduced motion':'')+': live rebound passed');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
