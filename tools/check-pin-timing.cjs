const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
 for(const [width,height] of [[1366,768],[1024,576],[390,844],[360,640]]){
  const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
  p.setDefaultTimeout(5000);
  p.setDefaultNavigationTimeout(25000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
  for(const route of ['safe','early','hit']){
   await p.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Ari',ringName:'Bushido',babyfaceNamed:true,
      scene:story.findIndex(sc=>sc.stage===3),stageSeen:3,monthN:2,mon:222,bod:14,rp:42,ca:9,mode:'month'});
    s.injuries={back:6,elbow:2};s.f.sheetLesson=true;
    const w=2,offer={id:'birthday',v:'pcyc',name:'A kid’s birthday party',w,carny:'party'};
    s.mo={n:2,wk:w,stage:3,offers:[offer],picked:[offer.id],played:0,cal:[{},{},{show:offer.id},{}]};
    const item=makeBout({opp:'Kid Venom',caller:'showboat',finish:'loss',venue:'pcyc',w,
      ctx:{loc:'A kid’s birthday party',place:'On the lawn',bg:'partyLawn'}});
    Object.assign(item.b,{phase:3,format:'sprint',production:'curfew',carny:'party',position:'centre',flare:'back',wind:2,trust:3,heat:4});
    s.q=[item];s.qi=0;showScreen('play');buildTimeline();updateBars();show();finishTyping();
   });
   const safe=p.locator('button[data-move=safe-singles]'),full=p.locator('button[data-move=booked]');
   assert.match(await safe.innerText(),/Protect your back/);
   assert.match(await full.innerText(),/Back strain \+1/);
   assert.equal(await safe.getAttribute('data-tactic'),'safe');
   if(route==='safe') await safe.click();
   else{
    await full.click();
    const beat=p.locator('.timing-beat[data-tag=pin]'), start=beat.getByRole('button',{name:'Start the count',exact:true});
    await start.waitFor();
    assert.equal(await beat.getByRole('button',{name:'Continue without timing'}).count(),0);
    assert.equal(await start.evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(255, 207, 114)');
    await beat.locator('.timing-zone').click();
    assert.equal(await beat.getAttribute('data-ready'),'false','the track is not a button');
    if(route==='early'){
     await beat.getByRole('button',{name:'Back to calls',exact:true}).click();
     assert.equal(await p.evaluate(()=>s.q[s.qi].b.last),null,'back does not resolve or score');
     await full.click();
     await p.keyboard.press('Space');
    } else await start.click();
    await beat.locator('.timing-marker').evaluate((marker,hit)=>{
      const a=marker.getAnimations()[0]; if(!a)throw Error('Needle did not start');
      a.pause();a.currentTime=hit?a.effect.getTiming().duration/4:0;
    },route==='hit');
    const label=route==='hit'?'PIN NOW':'Wait for gold';
    await beat.getByRole('button',{name:label,exact:true}).waitFor();
    if(route==='hit') await p.keyboard.press('Space');
    else await beat.getByRole('button',{name:label,exact:true}).click();
   }
   await p.waitForFunction(()=>s.q[s.qi].b?.last?.result);
   const state=await p.evaluate(()=>{const b=s.q[s.qi].b;return [b.last.result.won,b.heat,b.wear,b.takenBumps||0]});
   assert.deepEqual(state,[false,route==='hit'?5:3,route==='safe'?0:2,route==='safe'?0:1]);
   await p.getByRole('button',{name:'Through the curtain',exact:true}).click();
   assert.equal(await p.evaluate(()=>s.injuries.back),route==='safe'?6:7);
   assert.equal(await p.evaluate(()=>s.bod),route==='safe'?12:10);
   assert.equal(await p.locator('.injury-result-link').count(),route==='safe'?0:1);
  }
  assert.deepEqual(errors,[]);
  console.log(width+'×'+height+': safe cover, missed timing, keyboard hit and applied injury verified');
  await p.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
