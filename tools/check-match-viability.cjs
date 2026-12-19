const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const url=process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
 try {
  for(const [mode,width,height] of [['story',1366,768],['circuit',1280,480]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   p.setDefaultTimeout(9000);const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(url);
   const proof=await p.evaluate(mode=>{
    if(mode==='circuit')startCircuitRun('Andrew','Test Wrestler','cal');
    else {s=freshState();s.name='Test Wrestler';s.ringName='Bushido';}
    showScreen('play');buildTimeline();
    const fixture=window.viabilityFixture=(patch={})=>{
     const it=makeBout({opp:'Tex Wilde',caller:'showboat',finish:'win',venue:'bcw',ctx:{loc:'Match night',place:'In the ring',bg:'hall'}});
     Object.assign(it.b,{phase:0,heat:1,wind:5,trust:3,sixBeat:true,bushidoGear:true,format:'feature',ring:'standard',position:'centre',production:'local',
      careerAccess:{condition:82,body:true,crowd:true,rep:true,restricted:false},groundDropEnabled:true,...patch});
     it.entranced=true;
     return it;
    };
    function state(b,key,delivery=null){
     const next=JSON.parse(JSON.stringify(b));
     const read=matchChoiceReadout(b,key,delivery?[delivery]:[]);
     if(!wrestleBeat(next,key,{random:()=>.99,delivery}))throw Error('Could not perform '+key);
     const result={wind:next.wind-b.wind,heat:next.heat-b.heat,trust:next.trust-b.trust,wear:next.wear-b.wear};
     for(const [name,k] of [['Stamina','wind'],['Crowd','heat'],['Trust','trust']]){
      const v=read.impacts.find(i=>i.name===name)?.value||0;
      if(v!==result[k])throw Error(key+': '+name+' preview '+v+' vs '+result[k]);
     }
     if(read.body.max!==result.wear||read.body.min!==result.wear)throw Error(key+': inaccurate wear');
     return {...result,position:next.position,follow:next.groundDrop,stood:!!next.comebackStandout,stable:next.finish===b.finish,teamwork:next.tag?.sync};
    }
    function available(b){return boutOptions(b).map(row=>row[0]);}
    const open=fixture().b, charged=fixture({phase:2,heat:6}).b;
    const skip=fixture({phase:2,heat:6,groundDrop:'open',comebackStandout:true}).b;
    const ground=fixture({phase:2,heat:6,groundDrop:'open'}).b;
    const tag=fixture({phase:2}).b;startTag(tag,1,'signal');
    const tv=()=>{const run=newKayfabe('bushido',1);kayfabeAngle(run,'focus');kayfabeBell(run);
     run.active.rule='cage';return Object.assign(run,{body:8,other:3,wind:5,momentum:3,theirDamage:{shoulder:1,ribs:2,legs:0},position:'centre',rivalResolve:1});};
    const cage=tv(),forecast=kayfabeMovePreview(cage,'hold');
    if(!kayfabeCall(cage,'hold'))throw Error('Hold not available');
    const pin=kayfabeMovePreview(cage,'pin');
    return {chant:state(open,'known-chant'),play:state(open,'play'),warmChant:available({...open,heat:4}),hotChant:available({...open,heat:5}),round:state(charged,'body-rebound'),
      leg:state(ground,'ground-leg-drop'),elbow:state(ground,'ground-elbow-drop'),covered:state(ground,'ground-press-cover'),alreadyBig:available(skip),
      caught:available(tag),reliable:state(tag,'pair-stop-shortcut'),clean:available({...tag,tag:{...tag.tag,sync:3,lane:false}}),
      loud:available({...tag,heat:6,tag:{...tag.tag,sync:3,lane:false}}),
      dangerDog:available(fixture({phase:1,interruptions:'shed'}).b),dangerFan:available(fixture({phase:2,interruptions:'shed'}).b),
      forecast,pin,shoulder:cage.theirDamage.shoulder,
      rewards:[matchCrowdAppeal({...ground,comebackStandout:true},{won:true}),matchCrowdAppeal(ground,{won:true}),
       matchCrowdAppeal({...ground,comebackStandout:true},{won:false,method:'medical'}),matchCrowdAppeal(ground,{won:false,method:'medical'})]};
   },mode);
   assert.ok(proof.chant.heat>proof.play.heat && proof.chant.wind<proof.play.wind);
   assert.ok(proof.warmChant.includes('known-chant') && !proof.hotChant.includes('known-chant'));
   assert.equal(proof.round.follow,'open');assert.equal(proof.round.stood,true);
   assert.equal(proof.leg.stood,true);assert.equal(proof.elbow.stood,false);
   assert.ok(proof.leg.wear>proof.elbow.wear&&!proof.alreadyBig.includes('ground-leg-drop'));
   assert.ok(proof.covered.stable&&proof.reliable.teamwork===3);
   assert.ok(!proof.caught.includes('pair-use-shortcut')&&!proof.caught.includes('pair-double'));
   assert.ok(proof.clean.includes('pair-use-shortcut')&&proof.clean.includes('pair-double'));
   assert.ok(!proof.loud.includes('pair-use-shortcut')&&!proof.loud.includes('pair-double'));
   assert.deepEqual(proof.dangerDog,['call-owner','reset-dog']);
   assert.deepEqual(proof.dangerFan,['check-watcher','ask-ref']);
   assert.ok(/Work the shoulder for a stronger cover/.test(proof.forecast.reason));
   assert.ok(/let the referee count/.test(proof.pin.reason) && !proof.pin.effects.length);
   assert.equal(proof.shoulder,2);
   assert.equal(proof.rewards[0],proof.rewards[1]+1);
   assert.equal(proof.rewards[2],proof.rewards[3]);

   await p.evaluate(()=>{
    const it=window.viabilityFixture({phase:2,heat:6,groundDrop:'open'});
    s.q=[it];s.qi=0;busy=false;s.mode='month';renderQ();finishTyping();
   });
   const card=()=>p.evaluate(()=>{
    const box=$('choices'),move=box.querySelector('[data-move=ground-leg-drop]'),deck=box.querySelector('.match-call-pages');
    if(deck)deck.reveal(move);
    return (deck?.detailsFor(move)||move).textContent;
   });
   assert.match(await card(),/\+1 Crowd Appeal/);
   await p.evaluate(()=>{
    const box=$('choices'),move=box.querySelector('[data-move=ground-leg-drop]'),deck=box.querySelector('.match-call-pages');
    if(deck){deck.reveal(move);box.querySelector('.move-slide-confirm').click();}else move.click();
   });
   await p.waitForFunction(()=>s.q[s.qi]?.b?.last?.move==='ground-leg-drop');
   assert.equal(await p.getByText('Crowd Appeal +1 after match if you keep the agreed result',{exact:true}).count(),1);
   await p.evaluate(()=>{
    const it=window.viabilityFixture({phase:2,heat:3,wind:6,format:'standard'});
    s.q=[it];s.qi=0;busy=false;s.mode='month';renderQ();finishTyping();
   });
   const hypeCard=await p.evaluate(()=>{
    const box=$('choices'),move=box.querySelector('[data-move=fire-up-crowd]'),deck=box.querySelector('.match-call-pages');
    if(!move)throw Error('No full-Stamina crowd call on screen');
    if(deck)deck.reveal(move);
    const details=deck?.detailsFor(move)||move;
    const projected=details.textContent;
    if(deck)box.querySelector('.move-slide-confirm').click();else move.click();
    return projected;
   });
   assert.match(hypeCard,/Fire up the crowd/i);
   assert.match(hypeCard,/\+2 Crowd/);
   assert.match(hypeCard,/−1 Stamina/);
   await p.waitForFunction(()=>s.q[s.qi]?.b?.last?.move==='fire-up-crowd');
   assert.deepEqual(await p.evaluate(()=>[s.q[s.qi].b.heat,s.q[s.qi].b.wind]),[5,5]);
   assert.deepEqual(errors,[]);
   console.log(mode+' '+width+'x'+height+': crowd cap, usable tag alternatives, lasting payoff, ground route, and Kayfabe pin setup');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
