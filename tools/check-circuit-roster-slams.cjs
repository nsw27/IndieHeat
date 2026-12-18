const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
 const cases=[['cal','Cal Mercer','Shane Danger',1366,768],['nate','Nate Vale','Rocco Steel',1280,480],['rocco','Rocco Steel','Nate Vale',1366,768],['shane','Shane Danger','Cal Mercer',1280,480],['merc','Merc','Shane Danger',1366,768]];
 for(const [style,name,opp,width,height] of cases){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
  await page.evaluate(({style,name,opp})=>{
   startCircuitRun('Andrew',name,style);showScreen('play');buildTimeline();
   const it=makeBout({opp,caller:'veteran',finish:'win',venue:'bcw',ctx:{loc:'Match night',place:'In the ring',bg:'show'}});
   Object.assign(it.b,{phase:2,wind:6,trust:4,heat:3,sixBeat:true,bushidoGear:true,format:'feature',ring:'standard',position:'centre'});
   s.mode='month';s.q=[it];s.qi=0;show();finishTyping();
  },{style,name,opp});
  const skip=page.getByRole('button',{name:'Skip entrance',exact:true});if(await skip.count())await skip.click();
  await page.waitForFunction(style=>style==='merc'?matchPoseReady['merc-slam']?.aspect>0:NPC_POSE_CACHE[style]?.slam?.aspect>0,style);
  await page.waitForFunction(()=>!!ringDownEntry?.aspect && $('oppGlow').dataset.ready==='true');
  await page.evaluate(()=>{
   const root=$('choices'),btn=root.querySelector('[data-move=slam]'),pages=root.querySelector('.match-call-pages');
   if(!btn)throw Error('No legal slam option');
   if(pages){pages.reveal(btn);root.querySelector('.move-slide-confirm').click();}else btn.click();
   const tap=root.querySelector('.lift-game .lift-press');
   for(let i=0;tap?.isConnected&&!tap.disabled&&i<16;i++)tap.click();
  });
  await page.waitForFunction(()=>$('boutArt').dataset.actionPose==='slam',{}, {timeout:4000});
  const actual=await page.evaluate(()=>({move:s.q[0].b.last.move,finish:s.q[0].b.finish,actor:$('boutActionArt').getAttribute('href'),mirror:$('boutActionArt').getAttribute('transform'),plane:$('boutArt').dataset.circuitActionKit||null,deck:$('ringFrame').dataset.contactInk}));
  assert.equal(actual.move,'slam');assert.equal(actual.finish,'win');assert.equal(actual.deck,'mat');
  assert.match(actual.actor,new RegExp(style+'-slam\\.webp'));
  if(style==='merc'){assert.equal(actual.plane,null);assert.equal(actual.mirror,null);}
  else{assert.equal(actual.plane,style);assert.match(actual.mirror,/scale\(-1 1\)$/);}
  if(process.env.SHOT_DIR){
   await page.evaluate(()=>{for(const a of $('boutArt').getAnimations({subtree:true})){a.pause();a.currentTime=460;}});
   await page.screenshot({path:process.env.SHOT_DIR+'/'+style+'-circuit-slam.png'});
  }
  assert.deepEqual(errors,[]);console.log(style+' '+width+'x'+height+' selected correct slam kit');await page.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
