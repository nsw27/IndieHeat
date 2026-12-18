const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
 for(const [mode,width,height] of [['story',1366,768],['circuit',1280,480]]){
  const p=await b.newPage({viewport:{width,height}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
  const setup=()=>p.evaluate(mode=>{
   if(mode==='circuit')startCircuitRun('Andrew','Pacing test','cal');
   else {s=freshState();s.name='Pacing test';s.ringName='Bushido';}
   showScreen('play');buildTimeline();
   const it=makeBout({opp:'Tex Wilde',caller:'veteran',finish:'win',venue:'bcw',ctx:{loc:'Match night',place:'In the ring',bg:'show'}});
   Object.assign(it.b,{phase:1,wind:5,trust:3,heat:3,bushidoGear:true,format:'feature',position:'centre',production:'local',
     careerAccess:{condition:75,body:true,crowd:true,rep:true,restricted:false}});
   s.q=[it];s.qi=0;s.mode='month';it.entranced=true;show();finishTyping();
   const box=$('choices'), call=box.querySelector('[data-move=cutoff]');
   if(!call)throw Error('Cutoff disappeared '+JSON.stringify(boutOptions(it.b)));
   const deck=box.querySelector('.match-call-pages');
   if(deck){deck.reveal(call);box.querySelector('.move-slide-confirm').click();}else call.click();
   return {motion:it.b.last?.motion,move:it.b.last?.move,impact:$('ringFrame').dataset.impact};
  },mode);
  assert.deepEqual(await setup(),{motion:'strike',move:'cutoff',impact:'strike'});
  const next=p.locator('#choices button[data-primary=cont]');
  assert.equal(await next.isDisabled(),true);
  await p.evaluate(()=>advanceBout(s.q[s.qi])); // Shortcut can't skip the sell either.
  assert.equal(await p.evaluate(()=>s.q[s.qi].b.last?.move),'cutoff');
  const seen=await p.evaluate(()=>{
   const frame=$('ringFrame'), art=$('boutArt');
   const animations=art.getAnimations({subtree:true}).map(anim=>anim.animationName);
   const sfx=frame.querySelector('.ring-sfx');
   return {
    names:animations,contact:frame.style.getPropertyValue('--contact-ink-at'),
    word:sfx?.textContent,delay:sfx?parseFloat(getComputedStyle(sfx).animationDelay):0,
   };
  });
  assert.ok(seen.names.includes('ih-exchange-step') && (seen.names.includes('ih-exchange-sell')||seen.names.includes('ih-sell-reel')),JSON.stringify(seen));
  assert.equal(seen.contact,'0.42s');assert.ok(seen.delay>=.415 && seen.delay<=.51,JSON.stringify(seen));assert.match(seen.word,/WHAP!|CRACK!/);
  if(process.env.SHOT_DIR && mode==='story'){
   await p.evaluate(()=>{for(const a of $('ringFrame').getAnimations({subtree:true})){
     if(/^(ih-exchange|ih-contact|sfx-pop)/.test(a.animationName)){a.pause();a.currentTime=560;}
   }});
   await p.screenshot({path:process.env.SHOT_DIR+'/story-exchange-impact.png'});
  }
  await p.waitForFunction(()=>!document.querySelector('#choices button[data-primary=cont]').disabled);
  await next.click();
  assert.equal(await p.evaluate(()=>s.q[s.qi].b.last),null);

  await p.emulateMedia({reducedMotion:'reduce'});
  await setup();
  assert.equal(await next.isDisabled(),false);
  assert.equal(await p.locator('#ringFrame .ring-sfx').count(),0);
  assert.equal(await p.locator('#boutArt[data-paced-exchange]').count(),0);
  assert.deepEqual(errors,[]);await p.close();
  console.log(mode+' '+width+'×'+height+': read the wind-up, contact and sell; blocked rapid advance and kept reduced motion immediate.');
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
