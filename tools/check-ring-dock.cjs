const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
 try{
 for (const [width,height] of [[1366,768],[1280,480]]){
  const p=await browser.newPage({viewport:{width,height},offline:true});
  p.setDefaultTimeout(9000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{
   window.ringPad=Array.from({length:17},()=>({pressed:false,value:0}));
   Object.defineProperty(navigator,'getGamepads',{value:()=>[{index:0,connected:true,mapping:'standard',axes:[0,0],buttons:ringPad}]});
   Math.random=()=>0;
  });
  await p.goto(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href);
  const pad=(i,down)=>p.evaluate(([i,down])=>{ringPad[i].pressed=down;},[i,down]);
  const frames=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r)))));
  const press=async i=>{await pad(i,true);await frames();await pad(i,false);await frames();};
  const box=sel=>p.locator(sel).boundingBox();
  const fit=b=>assert.ok(b && b.y>=0 && b.y+b.height<=height+1,JSON.stringify(b));
  for(const circuit of [false,true]){
   const seed=phase=>p.evaluate(([circuit,phase])=>{
    if(circuit)startCircuitRun('Sam','Merc','merc');
    else{s=freshState();Object.assign(s,{name:'Sam',ringName:'Bushido',babyfaceNamed:true,stageSeen:4,scene:story.findIndex(sc=>sc.stage===4)});}
    showScreen('play');buildTimeline();busy=false;s.mode='month';
    const it=makeBout({opp:'Tex Wilde',caller:'veteran',venue:'bcw',finish:'win',ctx:{loc:'Club night',place:'In the ring',bg:'hall'}});
    it.entranced=true;
    Object.assign(it.b,{phase,heat:4,wind:4,trust:3,format:'feature',sixBeat:true,production:'local',position:'centre',bushidoGear:true,liveMicAnswer:true,
      careerAccess:{condition:82,body:true,crowd:true,rep:true,restricted:false}});
    s.q=[it];s.qi=0;renderQ();finishTyping();
   },[circuit,phase]);
   await seed(0);
   const guide=p.locator('#choices .match-pad-guide');
   const move=p.locator('.move-slide-confirm');
   const name=()=>move.getAttribute('aria-label');
   const first=await name();
   await press(5);
   assert.notEqual(await name(),first);
   await guide.waitFor();fit(await guide.boundingBox());
   assert.equal(await p.locator('.move-slide-next kbd').innerText(),'RB');
   await seed(3);
   for(let i=0;i<12 && !/360|chokeslam/i.test(await name());i++)await press(5);
   assert.match(await name(),/360|chokeslam/i);
   await press(0);
   if(!circuit){
    const timing=p.locator('.timing-hit');
    await timing.waitFor();
    await press(0);
    // Actual A edge at the displayed window. The fixture only selects
    // a match; it does not score the input or call the move/finish handler.
    await p.waitForSelector('.timing-beat[data-hit-window]');
    await press(0);
   }
   await p.waitForFunction(()=>s.q[s.qi].b.last?.result?.won===true);
   if(await p.locator('#choices [data-primary=cont]:disabled').count()){
    await press(0);
    assert.equal(await p.locator('#careerNotebook[open]').count(),0);
   }
   await p.waitForSelector('#choices [data-primary=cont]:enabled');
   await press(9);await p.waitForSelector('#careerNotebook[open]');
   for(let i=0;i<3;i++){
    const id=await p.evaluate(()=>document.activeElement.id);
    if(id==='returnToTitle')break;
    await press(id==='quitFromPause'?14:15);
   }
   assert.equal(await p.evaluate(()=>document.activeElement.id),'returnToTitle');
   await press(0);await p.waitForSelector('#title.active');
  }
  // Enter a deterministic TV bout, then drive the exchange entirely by pad.
  await p.evaluate(()=>{
    openKayfabe();kayfabeRun=newKayfabe('merc',0);kayfabeAngle(kayfabeRun,'heel');if(!kayfabeBell(kayfabeRun))throw Error('Bell did not start');
    renderKayfabe();
  });
  await p.waitForSelector('#ktvControls [data-move]');
  const arena='#ktvContent .ktv-board[data-ring]';
  let choosing;
  const getMove=()=>p.evaluate(()=>document.activeElement.dataset.move);
  const first=await getMove();
  await press(5);
  assert.notEqual(await getMove(),first);
  fit(await box('#ktvPadGuide'));
  for(let i=0;i<12 && await getMove()!=='signature';i++)await press(5);
  assert.equal(await getMove(),'signature');
  choosing=await box(arena);
  await p.evaluate(()=>{
   const dock=$('ktvControls');
   window.dockTrace=null;
   const obs=new MutationObserver(()=>{
    if(!dock.hasAttribute('data-settling'))return;
    obs.disconnect();
    window.dockTrace={height:document.querySelector('#ktvContent .ktv-board[data-ring]').getBoundingClientRect().height,
      cards:getComputedStyle(dock).display,strip:!$('ktvLiveExchange').hidden};
   });
   obs.observe(dock,{attributes:true,attributeFilter:['data-settling']});
  });
  await press(0);
  await p.waitForFunction(()=>dockTrace!==null);
  const playing=await p.evaluate(()=>dockTrace);
  assert.equal(playing.cards,'none');assert.equal(playing.strip,true);
  assert.ok(playing.height>choosing.height+10,JSON.stringify({choosing,playing}));
  if(await p.locator('#ktvLiveExchange:not([hidden])').count()) await press(0);
  await p.waitForSelector('#ktvLiveExchange',{state:'hidden'});
  await p.waitForSelector('#ktvControls button:enabled');
  assert.equal(await p.evaluate(()=>!!document.activeElement.dataset.move),true);
  assert.deepEqual(errors,[]);
  console.log(width+'×'+height+': Story and Circuit timed/direct finish and pad save; Kayfabe LB/RB, replay adds '+Math.round(playing.height-choosing.height)+'px, focus returns.');
  await p.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
