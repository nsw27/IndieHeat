const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  for(const [width,height,circuit,rival] of [[1366,768,false,'Rocco Steel'],[1280,480,true,'Cal Mercer']]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
   const seed=async (phase,actualRival=rival)=>{
    await page.reload({waitUntil:'domcontentloaded'});
    await page.evaluate(({circuit,actualRival,phase})=>{
     if(circuit)startCircuitRun('Andrew','Cross Mode Test','damian');
     else{
      s=freshState();
      Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,known:{tnt:true,awf:true,bcw:true}});
     }
     showScreen('play');resetPlayUI();buildTimeline();
     const it=makeBout({opp:actualRival,caller:'veteran',finish:'win',venue:'bcw',ctx:{loc:'Match night',place:'In the ring',bg:'show'}});
     Object.assign(it.b,{phase,wind:6,trust:4,heat:3,sixBeat:true,bushidoGear:true,format:'feature',ring:'standard',position:'centre'});
     it.entranced=true;s.mode='month';s.q=[it];s.qi=0;busy=false;show();finishTyping();
    },{circuit,phase,actualRival});
    const skip=page.getByRole('button',{name:'Skip entrance',exact:true});
    if(await skip.isVisible())await skip.click();
   };
   const move=key=>page.evaluate(key=>{
    const root=$('choices'),button=root.querySelector('[data-move="'+key+'"]'),pages=root.querySelector('.match-call-pages');
    if(!button||button.disabled)throw Error('No '+key+' choice: '+[...root.querySelectorAll('[data-move]')].map(b=>b.dataset.move));
    if(pages){pages.reveal(button);root.querySelector('.move-slide-confirm').click();}else button.click();
   },key);
   const ring=page.locator('#boutArt');
   const artId=(id,key)=>page.locator('#'+id).getAttribute('href').then(path=>assert.match(path||'',new RegExp(key+'\\.webp$')));
   await seed(0);await move('lock');
   await ring.locator('#sharedWristHold').waitFor({state:'visible'});
   await artId('holdPlayerArt',circuit?'damian-grip':'bushido-grip');
   await artId('holdRivalArt',circuit?'cal-grip':'rocco-caught-wrist');
   assert.equal(await page.evaluate(()=>s.q[0].b.finish),'win');
   assert.equal(await page.evaluate(()=>s.q[0].b.last.motion),'lock');
   await page.waitForTimeout(280);
   if(process.env.SHOT_DIR)await page.screenshot({path:process.env.SHOT_DIR+(circuit?'/circuit':'/story')+'-live-hold-'+width+'.png'});
   if(!circuit){
    await seed(0,'Someone Else');await move('lock');
    assert.equal(await ring.getAttribute('data-shared-hold'),null,'A generic billed wrestler must not borrow a recognizable opponent');
   }

   for(const [key,under] of [['give-two',true],['take-two',false]]){
    await seed(4);await move(key);
    await page.locator('.nearfall-hit').waitFor({state:'attached'});
    // Observe the cue and the short get-up while using the real button.
    const played=await page.evaluate(under=>new Promise((resolve,reject)=>{
     const beat=document.querySelector('.nearfall-beat'), button=beat.querySelector('button'), target=under?'2':'1',art=$('boutArt');
     let pressed=false;
     const states=[];let sell=null;
     const watchdog=setTimeout(()=>{observer.disconnect();reject(Error('Near fall never got up: '+JSON.stringify({beat:{...beat.dataset},states,last:s.q[0].b.last})));},6500);
     const observer=new MutationObserver(()=>{
      if(art.dataset.coverState && states.at(-1)!==art.dataset.coverState)states.push(art.dataset.coverState);
      if(!pressed && beat.dataset.count===target && beat.dataset.live==='true'){pressed=true;button.click();}
      if(art.dataset.coverState==='escape'){
       sell={victim:getComputedStyle($('coverVictimArt')).animationName,press:getComputedStyle($('coverPress')).getPropertyValue('--ih-cover-peel').trim()};
      }
      if(art.dataset.coverState!=='recover')return;
      observer.disconnect();clearTimeout(watchdog);
      const img=$('coverVictimArt');
      resolve({states,sell,path:img.getAttribute('href'),mirror:img.hasAttribute('transform')});
     });
     observer.observe(beat,{attributes:true});observer.observe(art,{attributes:true});
     button.click();
    }),under);
    assert.ok(played.states.includes('cover'),JSON.stringify(played));
    assert.deepEqual(played.sell,{victim:'ih-shoulder-snap',press:under?'24px':'-24px'});
    const kit=under ? circuit?'damian-rise':'bushido-sell-rise' : circuit?'cal-rise':'rocco-rise';
    assert.ok(played.path.endsWith(kit+'.webp'),JSON.stringify(played));
    assert.equal(played.mirror,!under&&!circuit,'The knee must look towards the legal wrestler, not out of frame');
    if(process.env.SHOT_DIR && under)await page.screenshot({path:process.env.SHOT_DIR+(circuit?'/circuit':'/story')+'-live-rise-'+width+'.png'});
    await page.waitForFunction(()=>['near-you','near-opp'].includes(s.q[0].b.last?.motion));
    assert.equal(await page.evaluate(()=>s.q[0].b.last.motion),under?'near-you':'near-opp');
    assert.equal(await page.evaluate(()=>s.q[0].b.finish),'win');
   }
   if(circuit){
    await seed(1,'Tex Wilde');await move('npc-receive-slam');
    await page.locator('#boutArt[data-bump-down]').waitFor({state:'attached'});
    await artId('boutResultArt','downed/mismatched-punk');
    await page.locator('#boutArt[data-result-pose=shared-knee]').waitFor({state:'attached'});
    await artId('boutResultArt','damian-rise');
   }else{
    await seed(2,'Tex Wilde');
    await page.evaluate(()=>{const it=s.q[0];it.b.groundDrop='open';renderBout(it);});
    await move('ground-back-off');
    await page.locator('#boutArt[data-opponent-down=rise]').waitFor({state:'attached'});
    await artId('opponentDownArt','tex-rise');
   }
   await page.evaluate(()=>{
    openKayfabe();kayfabeRun=newKayfabe('robby',1);kayfabeAngle(kayfabeRun,'focus');kayfabeBell(kayfabeRun);renderKayfabe();
   });
   const crowd=page.locator('.ktv-live-stands');
   await crowd.waitFor({state:'visible'});await page.waitForTimeout(380);
   const physical=await crowd.evaluate(el=>{
    const cs=getComputedStyle(el),r=el.getBoundingClientRect(),board=el.closest('.ktv-board').getBoundingClientRect();
    return {repeat:cs.backgroundRepeat.split(',').at(-1).trim(),size:cs.backgroundSize,width:r.width,height:board.height,
      ribbon:el.closest('#ktvContent').querySelector('.ktv-rail img')?.getBoundingClientRect().width};
   });
   assert.equal(physical.repeat,'repeat-x');
   assert.match(physical.size,/min\(31%,\s*[\d.]+px\)/);
   assert.ok(physical.ribbon>150,'The close-up stays in its own reaction panel');
   if(process.env.SHOT_DIR)await page.screenshot({path:process.env.SHOT_DIR+'/distant-tv-crowd-'+width+'.png'});
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': '+(circuit?'Circuit':'Story')+' actual holds and both near falls; preserved booked finish and separately sized Kayfabe crowd.');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
