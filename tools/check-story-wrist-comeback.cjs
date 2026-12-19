const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
 try{
  for(const [width,height] of [[1366,768],[1280,480]]){
   const p=await browser.newPage({viewport:{width,height}}), errors=[];
   p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(10500);
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href).replace(/\?.*$/,'')+'?classic-match');
   const proof=await p.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Sam',ringName:'Bushido',babyfaceNamed:true,stageSeen:4,scene:story.findIndex(sc=>sc.stage===4),step:0});
    const fixture=(patch={})=>{
     const it=makeBout({opp:'Cal Mercer',caller:'veteran',finish:'loss',venue:'bcw',ctx:{loc:'Club show',place:'In the ring',bg:'hall'}});
     Object.assign(it.b,{phase:6,heat:3,wind:0,trust:2,format:'feature',production:'local',bushidoGear:true,position:'centre',...patch});
     it.entranced=true;return it;
    };
    const move=(b,key)=>{if(!wrestleBeat(b,key,{random:()=>.99}))throw Error('Could not use '+key);};
    const next=b=>{b.phase=nextBoutPhase(b);b.last=null;};
    const setup=fixture().b;
    const quote=matchChoiceReadout(setup,'cut-wrist-switch');
    move(setup,'cut-wrist-switch');next(setup);
    const menu=boutOptions(setup).map(([key])=>key);
    const drag=structuredClone(setup);move(drag,'wrist-payoff-drag');
    const ride=structuredClone(setup);move(ride,'wrist-payoff-ride');
    const bypass=fixture().b;move(bypass,'cut-rest');next(bypass);
    const protectedModes=[{production:'camera'},{production:'curfew'},{circuitSignature:'bushido'},{ringPersona:'declan'}].map(patch=>{
     const b=fixture(patch).b;move(b,'cut-wrist-switch');next(b);return !!b.storyWrist;
    });
    const it=fixture();s.q=[it];s.qi=0;showScreen('play');buildTimeline();show();finishTyping();
    return {quote:quote.next,menu,withDrag:[drag.wind,drag.heat,drag.wear,drag.groundDrop,drag.finish,drag.storyWrist??null],withRide:[ride.wind,ride.heat,ride.wear,ride.finish,ride.storyWrist??null],
     bypass:!!bypass.storyWrist,protectedModes};
   });
   assert.equal(proof.quote,'story-wrist-comeback');
   assert.ok(proof.menu.includes('wrist-payoff-drag')&&proof.menu.includes('wrist-payoff-ride'));
   assert.deepEqual(proof.withDrag,[1,5,0,'open','loss',null]);
   assert.deepEqual(proof.withRide,[2,4,0,'loss',null]);
   assert.equal(proof.bypass,false);assert.ok(proof.protectedModes.every(x=>!x));
   const select=async key=>{
    const sel='#choices button[data-move='+key+']';
    const paged=await p.evaluate(sel=>{
     const root=$('choices'),deck=root.querySelector('.match-call-pages');if(deck)deck.reveal(document.querySelector(sel));return !!deck;
    },sel);
    await p.locator(paged?'#choices .move-slide-confirm':sel).click();
   };
   const cont=()=>p.locator('#choices [data-primary=cont]').click();
   await select('cut-wrist-switch');
   await p.waitForFunction(()=>document.querySelector('#boutArt').dataset.sharedHold==='hammerlock');
   assert.match(await p.locator('#holdPlayerArt').getAttribute('href'),/bushido-hammerlock.webp$/);
   if(process.env.SHOT_DIR&&width===1366){await p.waitForTimeout(550);await p.screenshot({path:process.env.SHOT_DIR+'/hammerlock.png'});}
   await cont();
   await p.waitForFunction(()=>s.q[s.qi].b.phase===2&&s.q[s.qi].b.storyWrist==='ready');
   await p.evaluate(()=>{if(!save())throw Error('Could not save');parseSave(readCareer(saveKey()));});
   await p.reload();await p.locator('#contBtn').click();
   await p.waitForFunction(()=>document.querySelector('#choices [data-move=wrist-payoff-drag]'));
   assert.match(await p.locator('#matchPrompt').textContent(),/reaches for the wrist/);
   await p.evaluate(()=>{preloadMatchPoses();});
   await p.waitForFunction(()=>matchPoseReady['bushido-arm-drag']?.aspect);
   const beforeRide=await p.evaluate(()=>JSON.stringify(s));
   await select('wrist-payoff-ride');
   await p.waitForFunction(()=>document.querySelector('#boutArt').dataset.sharedHold==='wrist-ride');
   assert.match(await p.locator('#holdPlayerArt').getAttribute('href'),/bushido-wrist-ride.webp$/);
   assert.match(await p.locator('#holdRivalArt').getAttribute('href'),/cal-rise.webp$/);
   if(process.env.SHOT_DIR&&width===1366){await p.waitForTimeout(550);await p.screenshot({path:process.env.SHOT_DIR+'/wrist-ride.png'});}
   await p.evaluate(raw=>{s=JSON.parse(raw);show();finishTyping();},beforeRide);
   await select('wrist-payoff-drag');
   assert.equal(await p.locator('#boutArt').getAttribute('data-action-pose'),'arm-drag');
   assert.equal(await p.locator('#boutArt').getAttribute('data-move-setup'),'wrist-drag');
   assert.match(await p.locator('#boutSetupArt').getAttribute('href'),/bushido-wrist-setup.webp$/);
   assert.match(await p.locator('#boutActionArt').getAttribute('href'),/bushido-arm-drag.webp$/);
   assert.ok(await p.locator('#choices [data-primary=cont]').isDisabled());
   await cont();
   await p.waitForFunction(()=>!!document.querySelector('#choices [data-move=ground-elbow-drop]'));
   await select('ground-back-off');await cont();
   await p.waitForFunction(()=>s.q[s.qi].b.phase===4);
   await select('go-home');await cont();
   await select('safe-singles');
   assert.equal(await p.evaluate(()=>s.q[s.qi].b.last.result.won),false);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': saved Story hammerlock makes either comeback, arm drag animates into a mat decision, and the booked pin holds.');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
