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
   await page.waitForFunction(()=>['wrist-setup','rebound-brake','clothesline'].every(k=>matchPoseReady['bushido-'+k]?.aspect),{},{timeout:8000});
   const snap=ms=>page.evaluate(ms=>{
    const art=$('boutArt'), far=$('tagRearRope'), opponent=$('paintedOpponent');
    const stamp=art.closest('.bout-stage').querySelector('.ring-sfx[data-impact=rebound-run]');
    for(const a of [...art.getAnimations({subtree:true}),...(stamp?.getAnimations()||[])]){a.pause();a.currentTime=ms;}
    const start=far.getPointAtLength(0),end=far.getPointAtLength(far.getTotalLength());
    const opacity=id=>+getComputedStyle($(id)).opacity;
    const rep={word:stamp?+getComputedStyle(stamp).opacity:0,setup:art.dataset.moveSetup||'',grip:opacity('boutSetupArt'),brace:opacity('boutActionArt'),
      gripArt:$('boutSetupArt').getAttribute('href'),braceArt:$('boutActionArt').getAttribute('href'),
      playerX:$('boutActionArt').getBoundingClientRect().x,far:getComputedStyle(far).d,front:getComputedStyle($('arenaDepthFrontRopes')).d,deck:getComputedStyle(art.querySelector('.arena-ring')).translate,start:[start.x,start.y],end:[end.x,end.y],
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
   await page.waitForFunction(()=>$('oppGlow').getAttribute('href')?.includes('shane-sell.webp'));
   const ready=await snap(0),hold=await snap(210),release=await snap(340),pre=await snap(479),peak=await snap(545),back=await snap(640),rest=await snap(1025);
   if(reduced){
    assert.equal(peak.anim,false);
    assert.equal(peak.far,ready.far);
   }else{
    assert.equal(peak.anim,true);
    if(hold.setup==='whip'){
     assert.deepEqual([hold.grip,hold.brace],[1,0]);
     assert.match(hold.gripArt,/bushido-wrist-setup/);
     assert.equal(parseFloat(hold.runner),0,'The wrestler does not leave before release');
     assert.deepEqual([release.grip,release.brace],[0,1]);
     assert.match(release.braceArt,/bushido-rebound-brake/);
     assert.ok(release.playerX>peak.playerX+4&&Math.abs(peak.playerX-rest.playerX)<.1,'Bushido waits on the same floor mark');
    }else assert.equal(mode,'month','Story must stage the setup cel');
    assert.equal(pre.far,ready.far,'No rope movement before contact');
    assert.equal(pre.word,0,'The TWANG waits for rope contact');
    assert.ok(peak.word>.3,'The TWANG is visible as the ropes flex');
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
     if(mode==='story')assert.match(await page.evaluate(()=>document.querySelector('#exchangePanel[data-reaction=rebound-focus] img')?.src||''),/bushido-hot-tag-close/);
     await snap(210);
     await page.screenshot({path:process.env.SHOT_DIR+'/'+mode+'-grip-'+w+'x'+h+'.png'});
     await snap(545);
     await page.screenshot({path:process.env.SHOT_DIR+'/'+mode+'-rebound-'+w+'x'+h+'.png'});
    }
   }
   await page.getByRole('button',{name:/choose the follow-through/i}).click();
   const readyToReturn=await snap(0);
   if(!reduced)assert.deepEqual([readyToReturn.runner,readyToReturn.depth],[rest.runner,rest.depth],'No snap to idle while choosing the follow-through');
   const options=await page.evaluate(()=>s.q[0].b&&boutOptions(s.q[0].b).map(e=>e[0]));
   assert.deepEqual(options,['rebound-catch','rebound-clothesline','rebound-dropkick']);
   const before=await page.evaluate(()=>{const b=s.q[0].b;return [b.wind,b.heat,b.wear,b.finish];});
   const move=!reduced?'rebound-clothesline':'rebound-catch';
   await choose(move);
   assert.equal(await page.evaluate(()=>s.q[0].b.last.move),move);
   assert.equal((await snap(345)).anim,false,'The follow-up does not replay the rope contact');
   if(move==='rebound-clothesline'){
    const returning=await snap(0),contact=await snap(190);
    assert.deepEqual([returning.runner,returning.depth],[readyToReturn.runner,readyToReturn.depth],'He starts the return from the choice pose');
    assert.deepEqual([contact.runner,contact.depth],['-3px',1],'Clothesline reaches full size at the return mark');
    const burstDelay=await page.evaluate(()=>Math.round($('boutContactInk').querySelector('.contact-strike-snap').getAnimations()[0].effect.getTiming().delay));
    assert.equal(burstDelay,190,'Impact ink and contact share the same cue');
    assert.deepEqual(await page.evaluate(()=>{const b=s.q[0].b;return [b.wind,b.heat,b.wear,b.finish,b.position,b.reboundRun,b.last.motion];}),
      [before[0]-1,before[1]+2,before[2],before[3],'centre','spent','strike']);
    await page.waitForFunction(()=>$('boutArt').dataset.opponentDown==='impact');
    const down=await page.evaluate(()=>({visible:getComputedStyle($('opponentDownPose')).display!=='none',src:$('opponentDownArt').getAttribute('href')}));
    assert.ok(down.visible && /shane/.test(down.src),JSON.stringify(down));
    if(process.env.SHOT_DIR)await page.screenshot({path:process.env.SHOT_DIR+'/clothesline-result.png'});
   }
   assert.deepEqual(errors,[]);
   console.log(mode+' '+w+'x'+h+(reduced?' reduced motion':'')+': live rebound passed');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
