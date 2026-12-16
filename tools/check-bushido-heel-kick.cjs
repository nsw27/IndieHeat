const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const url=process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href;

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height,hit,reducedMotion] of [[1366,768,true,'no-preference'],[1024,576,false,'no-preference'],[1024,576,true,'reduce']]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(url);
   const design=await page.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,bod:72,sk:0});
    s.scene=story.findIndex(sc=>sc.stage===5);s.stageSeen=5;
    const it=makeBout({opp:'Tex Wilde',caller:'veteran',finish:'win',venue:'awf',ctx:{loc:'WAL',place:'The finish',bg:'walHall'}});
    Object.assign(it.b,{phase:3,format:'feature',wind:3,heat:1,trust:1,conditioningSlip:true,position:'centre',ring:'standard',careerAccess:{condition:72,crowd:false,rep:false,body:true,restricted:false}});
    const key='bushido-360';
    const requirements=matchMoveRequirements({...it.b,skill:5,wind:1,trust:1,heat:1,position:'ropes',regional:{knee:6}},key);
    const excluded=[{finish:'loss'},{format:'timed'},{mask:true},{tag:{}},{storySpot:'hero'},{drill:true},{awardCard:'cup'}]
      .every(change=>!bushidoHeelKickCall({...it.b,...change}));
    const calls=other=>boutOptions(other).map(row=>row[0]);
    const normal=calls(it.b);
    const shortcuts=[{wind:1},{regional:{hamstring:5}},{production:'curfew'},{careerAccess:{condition:32}}]
      .map(issue=>calls({...it.b,...issue}));
    const sprint=calls({...it.b,format:'sprint'})[0];
    const preview=matchChoiceReadout(it.b,key,[{kind:'heel360',quality:'hit'},{kind:'heel360',quality:'early'}]);
    s.q=[it];s.qi=0;showScreen('play');updateBars();buildTimeline();renderQ();finishTyping();
    return {requirements,excluded,preview,normal,shortcuts,sprint};
   });
   assert.equal(design.excluded,true);
   assert.deepEqual(design.normal.slice(0,2),['bushido-360','safe-singles']);
   assert.ok(!design.normal.includes('booked'));
   for(const calls of design.shortcuts){
    assert.equal(calls[0],'safe-singles');
    assert.ok(!calls.includes('bushido-360'));
   }
   assert.equal(design.sprint,'bushido-360');
   assert.match(design.requirements.join(' '),/Knee strain.*Stamina 1\/2.*move to centre ring/);
   assert.deepEqual(design.preview.body,{min:2,max:2});
   assert.ok(design.preview.impacts.some(x=>x.name==='Stamina' && x.value===-2));
   assert.ok(await page.getByRole('button',{name:/simple cover/i}).isVisible(),'Low-wear option remains available');
   await page.evaluate(async()=>{
    for(const name of ['heel360','heel360-launch','heel360-spin']){
     const frame=matchPoseReady['bushido-'+name];
     const image=new Image();image.src=frame.url;await image.decode();
    }
   });
   const move=page.locator('[data-move="bushido-360"]');
   assert.match(await move.textContent(),/360° flying heel kick/);await move.click();
   const start=page.getByRole('button',{name:'Start the spin',exact:true});
   await start.click();
   await page.evaluate(hit=>{
    const marker=document.querySelector('.timing-marker');
    marker.style.animation='none';marker.style.left=hit?'calc(50% - 4px)':'calc(11% - 4px)';
   },hit);
   const button=page.locator('.timing-hit');const box=await button.boundingBox();
   await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
   await page.mouse.down();
   assert.equal(await page.locator('.timing-beat').getAttribute('data-result'),hit?'hit':'miss','Registers on press, not release');
   await page.mouse.up();
   await page.waitForFunction(()=>s.q[s.qi].b.last?.move==='bushido-360');
   const result=await page.evaluate(()=>{
    const it=s.q[s.qi],b=it.b, stored=parseSave(localStorage.getItem(SAVE_KEY)); 
    return {win:b.last.result.won,kick:!!b.last.result.heelKick,rep:b.last.result.rep,wind:b.wind,heat:b.heat,
     wear:b.wear,strain:b.strain?.hamstring,saved:stored?.s.q[stored.s.qi].b.last.result.won};
   });
   assert.deepEqual(result,{win:true,kick:hit,rep:hit?4:1,wind:1,heat:hit?3:0,wear:2,strain:hit?1:2,saved:true});
   if(hit){
    assert.equal(await page.locator('#boutArt').getAttribute('data-action-pose'),'heel360');
    for(const id of ['heel360LaunchArt','heel360SpinArt','boutActionArt'])
      assert.match(await page.locator('#'+id).getAttribute('href'),/bushido-heel360/);
    if(reducedMotion==='no-preference'){
     const watch=await page.evaluate(async()=>{
      const art=$('boutArt'),begin=performance.now();
      const phase=(id,name)=>$(id).getAnimations().find(a=>a.animationName===name);
      const recoil=()=>phase('paintedOpponent','heel360-recoil');
      const contact=()=>phase('boutActionArt','heel360-impact');
      const cap=art.closest('.ring-frame').querySelector('.ring-sfx[data-impact="heel360"]');
      const pop=cap?.getAnimations().find(a=>a.animationName==='sfx-pop');
      const delays=[recoil()?.effect.getTiming().delay,pop?.effect.getTiming().delay,phase('boutActionArt','heel360-impact')?.effect.getTiming().duration];
      const notebook=$('careerNotebook');
      notebook.showModal();syncChallengePause();
      await new Promise(requestAnimationFrame);
      const pausedAt=contact()?.currentTime;
      await new Promise(r=>setTimeout(r,850));
      const frozen=!art.dataset.opponentDown && !art.dataset.coverScene && pausedAt===contact()?.currentTime;
      notebook.close();syncChallengePause();
      let sold=false, landed=false, covering=false, bounce=false;
      while(performance.now()-begin<2800 && !covering){
       if(!art.dataset.opponentDown && recoil()?.effect.getComputedTiming().progress>0.12) sold=true;
       if(art.dataset.opponentDownKey==='tex-ready' && !art.dataset.coverScene){
        landed=true;
        bounce=art.dataset.downLanding==='slam';
       }
       covering=!!art.dataset.coverScene;
       if(!covering) await new Promise(requestAnimationFrame);
      }
      return {delays,frozen,sold,landed,covering,bounce};
     });
     assert.deepEqual(watch,{delays:[520,520,1160],frozen:true,sold:true,landed:true,covering:true,bounce:true});
    }else{
     await page.waitForFunction(()=>$('boutArt').dataset.opponentDownKey==='tex-ready');
     assert.equal(await page.locator('#boutArt').getAttribute('data-down-landing'),null);
    }
   }else{
    assert.equal(await page.locator('#boutArt').getAttribute('data-action-pose'),null);
   }
   await page.waitForFunction(()=>$('pinCount').dataset.beat==='3');
   await page.waitForFunction(()=>$('choices').querySelector('button')?.disabled===false);
   await page.evaluate(()=>recordComicPanel(s.q[s.qi]));
   assert.deepEqual(await page.evaluate(()=>s.q[s.qi].b.comicPanels.map(p=>p.kind)),hit?['heel360','pin']:['pin']);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': '+(hit?(reducedMotion==='reduce'?'static contact and cover':'pause-safe takeoff, recoil, landing, cover and highlight'):'miss falls back to booked cover'));
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
