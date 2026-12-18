const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
 for(const [mode,width,height] of [['story',1366,768],['circuit',1280,480]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
  const proof=await page.evaluate(({mode})=>{
   if(mode==='circuit')startCircuitRun('Andrew','Balance Test','cal');
   else {s=freshState(); s.name='Balance Test';}
   showScreen('play');buildTimeline();
   function fixture(phase=4,wind=5,finish='win'){
    const it=makeBout({opp:'Tex Wilde',caller:'veteran',finish,venue:'bcw',ctx:{loc:'Match night',place:'In the ring',bg:'show'}});
    Object.assign(it.b,{phase,wind,trust:3,heat:5,sixBeat:true,bushidoGear:true,format:'feature',ring:'standard',position:'centre',production:'local',
      careerAccess:{condition:75,body:true,crowd:true,rep:true,restricted:false}});
    return it;
   }
   const two=[{kind:'nearfall',quality:'hit'},{kind:'nearfall',quality:'miss'}];
   const b=fixture().b;
   const give=matchChoiceReadout(b,'give-two',two),take=matchChoiceReadout(b,'take-two',two);
   const pay=(key,finish,quality)=>{
    const run=fixture(4,5,finish).b;
    const before={wear:run.wear,trust:run.trust,wind:run.wind,heat:run.heat};
    wrestleBeat(run,key,{random:()=>0,delivery:{kind:'nearfall',quality}});
    const after={wear:run.wear-before.wear,trust:run.trust-before.trust,wind:run.wind-before.wind,heat:run.heat-before.heat,motion:run.last.motion,
      gave:!!run.gaveNearFall,result:run.last.result,finish:run.finish};
    run.last=null;run.phase=3;
    wrestleBeat(run,'safe-singles',{random:()=>0});
    after.won=run.last.result.won;
    return after;
   };
   const low=fixture(4,1).b, middle=fixture(4,2).b;
   const locks=[matchMoveRequirements(low,'give-two'),matchMoveRequirements(low,'take-two'),matchMoveRequirements(middle,'give-two'),matchMoveRequirements(middle,'take-two')];
   const breath=fixture(2,2).b;breath.ring='soft';breath.checked=false;
   const readBreath=matchChoiceReadout(breath,'breath');
   wrestleBeat(breath,'breath',{random:()=>0});
   const breathResult={wind:breath.wind,heat:breath.heat,wear:breath.wear};
   const it=fixture();s.mode='month';s.q=[it];s.qi=0;show();finishTyping();
   return {give,take,outcomes:[pay('give-two','win','hit'),pay('take-two','loss','miss'),pay('take-two','win','hit')],locks,readBreath,breathResult};
  },{mode});
  const effect=(choice,name)=>choice.impacts.find(impact=>impact.name===name)?.value;
  assert.equal(effect(proof.give,'Crowd'),1);assert.equal(effect(proof.take,'Crowd'),1);
  assert.equal(effect(proof.give,'Trust'),1);assert.equal(effect(proof.take,'Trust'),undefined);
  assert.deepEqual(proof.give.body,{min:1,max:1});assert.deepEqual(proof.take.body,{min:0,max:0});
  assert.deepEqual(proof.outcomes,[
   {wear:1,trust:1,wind:-2,heat:1,motion:'near-you',gave:true,result:null,finish:'win',won:true},
   {wear:0,trust:0,wind:-3,heat:1,motion:'near-opp',gave:false,result:null,finish:'loss',won:false},
   {wear:0,trust:0,wind:-2,heat:1,motion:'near-opp',gave:false,result:null,finish:'win',won:true}
  ]);
  assert.match(proof.locks[0].join(' '),/Stamina 1\/2/);assert.match(proof.locks[1].join(' '),/Stamina 1\/3/);
  assert.deepEqual(proof.locks[2],[]);assert.match(proof.locks[3].join(' '),/Stamina 2\/3/);
  assert.equal(effect(proof.readBreath,'Stamina'),2);assert.equal(effect(proof.readBreath,'Crowd'),-1);
  assert.deepEqual(proof.breathResult,{wind:4,heat:4,wear:0});
  const chips=await page.evaluate(()=>{
   const box=$('choices'),pages=box.querySelector('.match-call-pages');
   return ['give-two','take-two'].map(key=>{
    const button=box.querySelector('[data-move='+key+']');
    return (pages?.detailsFor(button)||button).querySelector('.bout-body-cost')?.textContent;
   });
  });
  assert.deepEqual(chips,['−1 Body','0 extra Body lost']);
  await page.evaluate(()=>{
   const root=$('choices'),btn=root.querySelector('[data-move=take-two]'),pages=root.querySelector('.match-call-pages');
   if(pages){pages.reveal(btn);root.querySelector('.move-slide-confirm').click();}else btn.click();
  });
  const button=page.getByRole('button',{name:'Start the count',exact:true});await button.click();
  await page.waitForFunction(()=>document.querySelector('.nearfall-beat')?.dataset.live==='true');
  await page.evaluate(()=>document.querySelector('.nearfall-hit').click());
  await page.waitForFunction(()=>s.q[0]?.b.last?.move==='take-two');
  assert.equal(await page.evaluate(()=>s.q[0].b.wear),0);
  assert.equal(await page.evaluate(()=>s.q[0].b.takenBumps||0),0);
  // Play the other route as well; a model-only check can't catch the
  // near-fall timing controls charging the wrong side on the live screen.
  await page.evaluate(()=>{
   const it=makeBout({opp:'Tex Wilde',caller:'veteran',finish:'loss',venue:'bcw',ctx:{loc:'Match night',place:'In the ring',bg:'show'}});
   Object.assign(it.b,{phase:4,wind:5,trust:3,heat:5,sixBeat:true,bushidoGear:true,format:'feature',ring:'standard',position:'centre',production:'local',
    careerAccess:{condition:75,body:true,crowd:true,rep:true,restricted:false}});
   it.entranced=true;s.q=[it];s.qi=0;busy=false;show();finishTyping();
   const root=$('choices'),button=root.querySelector('[data-move=give-two]'),deck=root.querySelector('.match-call-pages');
   if(deck){deck.reveal(button);root.querySelector('.move-slide-confirm').click();}else button.click();
  });
  await page.locator('.nearfall-hit').waitFor({state:'visible'});
  await page.evaluate(()=>new Promise((resolve,reject)=>{
   const beat=document.querySelector('.nearfall-beat'),btn=beat.querySelector('.nearfall-hit');
   const timer=setTimeout(()=>{observer.disconnect();reject(Error('No live two-count cue'));},5500);
   const observer=new MutationObserver(()=>{
    if(beat.dataset.count!=='2'||beat.dataset.live!=='true')return;
    observer.disconnect();clearTimeout(timer);btn.click();resolve();
   });
   observer.observe(beat,{attributes:true});btn.click();
  }));
  await page.waitForFunction(()=>s.q[0]?.b.last?.move==='give-two');
  assert.deepEqual(await page.evaluate(()=>{const b=s.q[0].b;return [b.wear,b.takenBumps,b.wind,b.trust,b.finish,b.last.result];}),[1,1,3,4,'loss',null]);
  assert.deepEqual(errors,[]);console.log(mode+' '+width+'x'+height+' previews, affordability, booked wins/losses, and real timed cover passed');
  await page.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
