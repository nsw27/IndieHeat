const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try {
  for(const [width,height,attack] of [[1366,768,'line'],[1280,480,'slam']]){
   const p=await browser.newPage({viewport:{width,height},offline:true});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(9000);
   await p.goto(pathToFileURL(resolve(__dirname,'../index.html')).href,{waitUntil:'domcontentloaded'});
   async function seed(wide=false){
    await p.evaluate(([attack,wide])=>{
     $('careerNotebook').close();
     s=freshState(); Object.assign(s,{name:'Sam',ringName:'Bushido',babyfaceNamed:true,bod:90,stageSeen:4,scene:story.findIndex(x=>x.stage===4)});
     const line=attack==='line';
     const it=makeBout({opp:line?'Rocco Steel':'Cal Mercer',caller:line?'bully':'veteran',venue:'bcw',finish:'win',
       ctx:{loc:'Redgum show',place:'In the ring',bg:'shed'}});
     Object.assign(it.b,{phase:1,format:'feature',wind:5,trust:2,heat:3,sixBeat:true,production:'local',position:'centre'});
     if(line)it.b.bellRoute='power';else it.b.opponentStyle='cal';
     it.entranced=true;s.q=[it];s.qi=0;busy=false;showScreen('play');buildTimeline();
     keepWideView=wide;show();finishTyping();
    },[attack,wide]);
   }
   async function choose(){
    const key=attack==='line'?'bell-run-line':'npc-receive-slam';
    const btn=p.locator('#choices[data-call-deck=live] button[data-move='+key+']:visible');
    for(let k=0;k<6&&!(await btn.count());k++)await p.locator('.live-calls-more:visible').last().click();
    await btn.click();
   }
   async function track(pause=false){
    await p.evaluate(pause=>{
     window.ringCutTrace=[];
     window.ringCutWatch?.disconnect();
     const art=$('boutArt');
     window.ringCutWatch=new MutationObserver(()=>{
      const stage=art.dataset.motionCut||'off';
      if(window.ringCutTrace.at(-1)?.stage===stage)return;
      const [x,y,w,h]=art.getAttribute('viewBox').split(' ').map(Number);
      window.ringCutTrace.push({stage,x,y,w,h,
       family:$('ringFrame').dataset.motionCutFamily,frame:!$('ringsideMotionFrame').hidden});
      if(pause && stage==='contact' && !$('careerNotebook').open)$('careerNotebook').showModal();
     });
     ringCutWatch.observe(art,{attributeFilter:['data-motion-cut']});
    },pause);
   }
   const settled=()=>p.waitForFunction(()=>!s.q[s.qi].b.last && s.q[s.qi].b.phase!==1);
   await seed();
   await p.waitForFunction(attack=>attack==='line'?matchPoseReady['bushido-clothesline']?.aspect:
     NPC_POSE_CACHE.cal?.slam?.aspect && warmRingPersona(BUSHIDO_AIRBORNE_BUMP).naturalWidth,attack);
   await track(true);await choose();
   await p.locator('#careerNotebook[open]').waitFor();
   assert.equal(await p.evaluate(()=>$('boutArt').dataset.motionCut),'contact');
   await p.waitForTimeout(480);
   assert.equal(await p.evaluate(()=>$('boutArt').dataset.motionCut),'contact','Paused shot must not jump to recovery');
   await p.evaluate(()=>$('careerNotebook').close());
   await settled();
   const trace=await p.evaluate(()=>ringCutTrace);
   assert.deepEqual(trace.map(x=>x.stage),['setup','contact','sell','off'],JSON.stringify(trace));
   assert.equal(trace[1].family,attack==='line'?'strike':'mat');
   assert.equal(trace[1].frame,true);assert.equal(trace[2].frame,false);
   assert.ok(trace[1].h<trace[0].h,'Contact should get a genuinely tighter shot');
   assert.ok(trace[2].h>trace[1].h,'Sell needs to pull back and show the wrestler on the mat');
   await seed(true);await track();await choose();await settled();
   assert.equal(await p.evaluate(()=>ringCutTrace.some(x=>x.stage!=='off')),false,'Wide option disables cuts');
   await p.emulateMedia({reducedMotion:'reduce'});
   await seed();await track();await choose();await settled();
   assert.equal(await p.evaluate(()=>ringCutTrace.some(x=>x.stage!=='off')),false,'Reduced motion disables cuts');
   assert.deepEqual(errors,[]);
   await p.close();console.log(width+'×'+height+': '+attack+' cuts through setup, contact and sell; pause holds the frame; Wide and reduced motion stay still.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
