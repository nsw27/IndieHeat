const assert=require('node:assert/strict');
const {chromium}=require('playwright');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try {
  for(const [width,height,circuit] of [[1366,768,false],[1280,480,true]]){
   const page=await browser.newPage({viewport:{width,height}}), errors=[];
   page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
   page.setDefaultTimeout(7000);
   const seed=async kind=>{
    await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
    await page.evaluate(async ({kind,circuit})=>{
     if(circuit)startCircuitRun('Andrew','Selling test','cal');
     else {s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true});}
     showScreen('play');resetPlayUI();buildTimeline();
     const it=makeBout({opp:'Tex Wilde',caller:'veteran',finish:'win',venue:'bcw',ctx:{loc:'Match night',place:'In the ring',bg:'show'}});
     Object.assign(it.b,{phase:kind==='chop'?0:2,wind:6,trust:4,heat:3,sixBeat:true,bushidoGear:true,format:'feature',ring:'standard',position:'centre',
       chopEnabled:kind==='chop',groundDropEnabled:kind!=='slam',...(kind==='ground'?{groundDrop:'open'}:{})});
     it.entranced=true;s.mode='month';s.q=[it];s.qi=0;busy=false;show();finishTyping();
     await Promise.all(['assets/action-poses/bushido-chop.webp','assets/action-poses/bushido-chop-windup.webp'].map(url=>warmRingPersona(url).decode().catch(()=>{})));
    },{kind,circuit});
   };
   const move=key=>page.evaluate(key=>{
    const root=$('choices'), card=root.querySelector('[data-move="'+key+'"]'), pages=root.querySelector('.match-call-pages');
    assertCard(card);
    if(pages){pages.reveal(card);root.querySelector('.move-slide-confirm').click();}else card.click();
    function assertCard(el){if(!el||el.disabled)throw Error('Cannot choose '+key+': '+[...root.querySelectorAll('[data-move]')].map(btn=>btn.dataset.move));}
   },key);
   for(const clean of [true,false]){
    await seed('chop');
    await page.evaluate(()=>{
     const art=$('boutArt');window.sellSeen=[];
     new MutationObserver(()=>{if(art.dataset.opponentSell)window.sellSeen.push(art.dataset.opponentSell);})
       .observe(art,{attributes:true,attributeFilter:['data-opponent-sell']});
    });
    await move('chest-chop');
    await page.evaluate(clean=>new Promise((resolve,reject)=>{
     const beat=document.querySelector('.timing-beat[data-tag=chop]'), hit=beat.querySelector('.timing-hit');
     hit.click();
     if(!clean){hit.click();return resolve();}
     const end=setTimeout(()=>{obs.disconnect();reject(Error('Gold cue never appeared'));},5000);
     const obs=new MutationObserver(()=>{if(!beat.hasAttribute('data-hit-window'))return;obs.disconnect();clearTimeout(end);hit.click();resolve();});
     obs.observe(beat,{attributes:true});
    }),clean);
    await page.waitForFunction(()=>s.q[0].b.last?.move==='chest-chop');
    assert.equal(await page.evaluate(()=>Boolean(s.q[0].b.last.chopOnBeat)),clean);
    if(circuit) assert.equal(await page.locator('#boutArt').getAttribute('data-paced-exchange'),'chop','Use a generic motion, never Bushido art on Cal');
    try {await page.waitForFunction(expected=>window.sellSeen.includes(expected),clean?'chop-stun':'chop-reel');}
    catch(e){console.error(await page.evaluate(()=>({seen:window.sellSeen,last:s.q[0].b.last,art:{...$('boutArt').dataset},frame:{...$('ringFrame').dataset}})));throw e;}
    assert.equal(await page.locator('#choices button[data-primary=cont]').isDisabled(),true);
    await page.waitForFunction(()=>!$('boutArt').dataset.opponentSell);
    await page.waitForFunction(()=>!document.querySelector('#choices button[data-primary=cont]').disabled);
   }
   for(const [key,animation,delay] of [['ground-leg-drop','ground-leg-shudder','0.52s'],['ground-elbow-drop','ground-elbow-roll','0.44s']]){
    await seed('ground');
    await page.locator('#boutArt[data-opponent-down=ground]').waitFor({state:'attached'});
    await move(key);
    const moved=await page.locator('#opponentDownArt').evaluate(el=>({animation:getComputedStyle(el).animationName,delay:getComputedStyle(el).animationDelay}));
    assert.deepEqual(moved,{animation,delay});
    const next=page.locator('#choices button[data-primary=cont]');
    assert.equal(await next.isDisabled(),true);
    await page.locator('#boutArt[data-opponent-down=rise]').waitFor({state:'attached'});
    assert.match(await page.locator('#opponentDownArt').getAttribute('href'),/tex-rise\.webp$/);
    assert.equal(await next.isDisabled(),true);
    await page.waitForFunction(()=>!$('boutArt').dataset.opponentDown);
    await page.waitForFunction(()=>!document.querySelector('#choices button[data-primary=cont]').disabled);
   }
   await seed('slam');
   await page.evaluate(()=>{
    const art=$('boutArt');window.slamStages=[];
    new MutationObserver(()=>window.slamStages.push(art.dataset.opponentDown||'stand'))
      .observe(art,{attributes:true,attributeFilter:['data-opponent-down']});
   });
   await page.waitForFunction(()=>!!ringDownEntry?.aspect && $('oppGlow').dataset.ready==='true');
   await move('slam');
   await page.evaluate(()=>{
    const tap=document.querySelector('.lift-game .lift-press');
    if(!tap)throw Error('The slam should enter its lift challenge');
    for(let i=0;i<16&&tap.isConnected&&!tap.disabled;i++)tap.click();
   });
   try{await page.locator('#boutArt[data-opponent-down=impact][data-heavy-recovery]').waitFor({state:'attached'});}
   catch(e){console.error(await page.evaluate(()=>({last:s.q[0].b.last,art:{...$('boutArt').dataset},states:window.slamStages,stance:$('oppGlow').getAttribute('href'),down:liveOpponentDown?.entry,impact:$('ringFrame').dataset.impact})));throw e;}
   const slamNext=page.locator('#choices button[data-primary=cont]');
   assert.equal(await slamNext.isDisabled(),true);
   await page.locator('#boutArt[data-opponent-down=rise][data-heavy-recovery]').waitFor({state:'attached'});
   assert.match(await page.locator('#opponentDownArt').getAttribute('href'),/tex-rise\.webp$/);
   assert.equal(await slamNext.isDisabled(),true);
   assert.ok(!(await page.evaluate(()=>window.slamStages)).includes('stand'),'No return to idle before the one-knee cel');
   await page.waitForFunction(()=>!document.querySelector('#choices button[data-primary=cont]').disabled);
   assert.equal(await page.locator('#boutArt').getAttribute('data-opponent-down'),null);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': clean/missed chops and two different grounded reactions; and a full slam recovery before Continue.');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
