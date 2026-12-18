const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
 for(const [width,height,reduce,avatar,playerGrip,rival,rivalGrip,rise] of [
  [1366,768,false,'bushido','bushido-grip','Rocco Steel','rocco-grip','rocco-rise'],
  [1280,480,true,'damian','damian-grip','Cal Mercer','cal-grip','cal-rise'],
  [1024,576,false,'original',null,'Bushido',null,'bushido-sell-rise']
 ]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:reduce?'reduce':'no-preference'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
  const record=await page.evaluate(({avatar,rival})=>{
   startCircuitRun('Andrew','Replay Test',avatar);showScreen('play');buildTimeline();
   const it=makeBout({opp:rival,caller:'veteran',finish:'win',venue:'bcw',ctx:{loc:'Match night',place:'In the ring',bg:'show'}});
   Object.assign(it.b,{phase:2,wind:6,trust:4,heat:3,sixBeat:true,bushidoGear:true,format:'feature',ring:'standard',position:'centre'});
   s.mode='month';s.q=[it];s.qi=0;show();finishTyping();
   assertNoReplay('rebound-send','lock');assertNoReplay('breath','lock');assertNoReplay('pair-near-save','near-opp');
   function assertNoReplay(move,motion){if(comicFrameKind({move,motion},it.b))throw Error('Recorded unplayed beat: '+move);}
   for(const [move,motion,phase] of [['lock','lock',0],['ground-back-off','reset',2],['give-two','near-you',4],['take-two','near-opp',4]]){
    Object.assign(it.b,{phase,wind:6,trust:4,position:'centre',last:null,groundDrop:move==='ground-back-off'?'open':undefined});
    wrestleBeat(it.b,move,{random:()=>0});
    if(it.b.last?.motion!==motion)throw Error(move+' resolved to '+it.b.last?.motion+' not '+motion);
    recordComicPanel(it);
   }
   it.comicPanels=it.b.comicPanels;
   if(!validComicPanels(JSON.parse(JSON.stringify(it.comicPanels)),s))throw Error('Invalid saved highlights');
   const legacy=it.comicPanels.map(({rival,...old})=>old);
   if(!validComicPanels(legacy,s))throw Error('Legacy highlights rejected');
   if(validComicPanels(it.comicPanels.map(frame=>({...frame,rival:'leroy'})),s))throw Error('Wrong rival accepted');
   if(comicRivalKey('assets/wrestlers/bcw-brace.png','Someone Else'))throw Error('Wrong billing got real roster art');
   openComicReplay(it,$('ringFrame'));
   return it.comicPanels;
  },{avatar,rival});
  assert.deepEqual(record.map(frame=>frame.kind),['hold','recovery','kickout','kickout']);
  assert.equal(record[2].under,true);assert.equal(record[3].under,false);
  const dialog=page.getByRole('dialog',{name:'Match highlights'});
  const stage=dialog.locator('.comic-replay-stage');
  assert.equal(await stage.getAttribute('data-panel'),'hold');
  if(playerGrip){
   const left=stage.locator('.grip-left'), right=stage.locator('.grip-right');
   for(const [cel,key] of [[left,playerGrip],[right,rivalGrip]]){
    assert.match(await cel.getAttribute('src'),new RegExp(key+'\\.webp'));
    await page.waitForFunction(sel=>document.querySelector(sel)?.naturalWidth>0,'.'+(cel===left?'grip-left':'grip-right'));
   }
   assert.equal(await right.evaluate(n=>getComputedStyle(n).scale),'-1 1');
   assert.equal(await left.evaluate(n=>getComputedStyle(n).animationName),reduce?'none':'ih-replay-lock-left');
  }else assert.equal(await stage.locator('.grip-left').count(),0);
  if(process.env.SHOT_DIR && playerGrip){
   await page.evaluate(()=>document.querySelector('.comic-replay-stage')?.getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=500;}));
   await stage.screenshot({path:process.env.SHOT_DIR+'/replay-'+avatar+'-hold.png',animations:'allow'});
  }
  await dialog.getByRole('button',{name:'Next ›'}).click();
  assert.equal(await stage.getAttribute('data-panel'),'recovery');
  assert.match(await stage.locator('.rise-right').getAttribute('src'),new RegExp(rise+'\\.webp'));
  await dialog.getByRole('button',{name:'Next ›'}).click();
  const escaping=stage.locator('.left-low');
  const escape=avatar==='bushido'?'bushido-escape':avatar==='original'?'circuit-original/down':'downed/mismatched-punk';
  assert.match(await escaping.getAttribute('src'),new RegExp(escape+'\\.webp'));
  assert.equal(await stage.locator('.right-low').count(),0);
  await dialog.getByRole('button',{name:'Next ›'}).click();
  assert.equal(await stage.locator('.left-low').count(),0);
  assert.match(await stage.locator('.right-low').getAttribute('src'),rival==='Bushido'?/bushido-escape\.webp/:/downed\/(bcw-brace|cal-ready)\.webp/);
  assert.deepEqual(errors,[]);console.log(avatar+' / '+rival+' '+width+'x'+height+' recorded, rendered, navigated and checked save fields');await page.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
