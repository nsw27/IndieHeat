const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 try {
  for(const [width,height] of [[1366,768],[1280,480]]){
   const p=await browser.newPage({viewport:{width,height},offline:true});
   const errors=[];p.on('pageerror',e=>errors.push(e.stack));p.setDefaultTimeout(8500);
   await p.addInitScript(()=>{
    Math.random=()=>.93;
    window.testPad=Array.from({length:17},()=>({pressed:false,value:0}));
    Object.defineProperty(navigator,'getGamepads',{value:()=>[{index:0,mapping:'standard',connected:true,axes:[0,0],buttons:testPad}]});
   });
   const url=pathToFileURL(resolve(__dirname,'../index.html')).href;
   await p.goto(url+'?fast&live-match');
   const seed=(type)=>p.evaluate(type=>{
    s=freshState();
    Object.assign(s,{name:'Sam',ringName:'Bushido',babyfaceNamed:true,stageSeen:4,scene:story.findIndex(sc=>sc.stage===4),mon:300,bod:90,sk:9});
    const ctx={loc:'Club night',place:'In the ring',bg:'hall'};
    const it=type==='school'?makeEarlyYardBout('opening'):makeBout({opp:type==='tag'?'Ternhaven Challengers':'Rocco Steel',caller:'veteran',finish:'win',venue:'bcw',ctx});
    if(type!=='school')Object.assign(it.b,{phase:0,format:'standard',position:'centre',wind:5,trust:3,heat:2});
    if(type==='tag'){it.b.format='tag';startTag(it.b,2,false,false);}
    if(type==='party')Object.assign(it.b,{carny:'party',format:'sprint',production:'curfew'});
    if(type==='rumble')it.b.format='rumble';
    if(type==='timed')Object.assign(it.b,{format:'timed',finish:'draw'});
    if(type==='mask')Object.assign(it.b,{mask:true,heelLed:true,finish:'loss',heelSupport:0});
    if(type==='redgum')Object.assign(it.b,{format:'sprint',redgumPilot:true,redgumPrep:'wrist'});
    if(type==='safety')Object.assign(it.b,{phase:2,inRingInjury:{kind:'modify',site:'shoulder'}});
    it.entranced=true;
    s.q=[it];s.qi=0;busy=false;showScreen('play');buildTimeline();show();finishTyping();
   },type);
   const visible=()=>p.locator('#choices[data-call-deck=live] button[data-move]:visible');
   const current=()=>p.evaluate(()=>{const b=s.q[s.qi].b;return [b.phase,b.last?.move,b.last?.result];});
   const fit=async()=>{for(const card of await visible().all()){
    const r=await card.boundingBox();assert.ok(r&&r.y>=0&&r.y+r.height<=height+1,JSON.stringify(r));}};
   await seed('tag');
   await fit();
   await visible().first().focus();
   const press=async n=>{
    const frames=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r)))));
    await p.evaluate(n=>testPad[n].pressed=true,n);await frames();
    await p.evaluate(n=>testPad[n].pressed=false,n);await frames();
   };
   const beforePad=await p.evaluate(()=>document.activeElement.dataset.move);
   await press(5);
   assert.notEqual(await p.evaluate(()=>document.activeElement.dataset.move),beforePad);
   await press(0);
   await p.waitForFunction(()=>s.q[s.qi].b.phase===1&&!s.q[s.qi].b.last);
   for(const [type,key] of [['party','lock'],['timed','lock'],['rumble','feed-spot'],['mask','heel-shine-arm'],['redgum','lock']]){
    await seed(type);await fit();
    await p.locator('#choices[data-call-deck=live] button[data-move='+key+']:visible').click();
    await p.waitForFunction(()=>{const b=s.q[s.qi].b;return !b.last&&b.phase!==0;});
    assert.equal(await p.locator('.move-slide-confirm').count(),0);
    assert.ok(await visible().count());
   }
   await seed('school');await fit();
   const lessonMove=await visible().first().getAttribute('data-move');
   await visible().first().click();
   assert.equal((await current())[1],lessonMove);
   assert.ok(await p.locator('#choices [data-primary=cont]:visible').count(),'Teaching receipt should wait');
   await seed('safety');
   await p.locator('#choices button[data-move=injury-adjust]:visible').click();
   assert.ok(await p.locator('#choices [data-primary=cont]:visible').count(),'Injury/finish receipt should wait');
   // TV uses the actual replay clock, not instant test mode. It already used
   // direct actions; this verifies the new parity for shortcuts and pause.
   await p.goto(url);
   await p.evaluate(()=>{
    openKayfabe();kayfabeRun=newKayfabe('merc',0);
    kayfabeAngle(kayfabeRun,'heel');if(!kayfabeBell(kayfabeRun))throw Error('Bell did not start');
    renderKayfabe();
   });
   const move=p.locator('#ktvControls button[data-move=strike]');
   const num=await move.getAttribute('aria-keyshortcuts');
   assert.match(num,/^[1-9]$/);
   await p.keyboard.press(num);
   await p.locator('#ktvControls[data-settling]').waitFor({state:'attached'});
   assert.equal(await p.evaluate(()=>kayfabeRun.turn),1);
   await p.keyboard.press('Escape');await p.locator('#kayfabePause[open]').waitFor();
   await p.waitForTimeout(2400);
   assert.equal(await p.locator('#ktvControls[data-settling]').count(),1,'Pause cannot consume the active replay');
   await p.locator('#kayfabePause button[data-nav-action=resume]').click();
   assert.equal(await p.locator('#kayfabePause[open]').count(),0);
   try{await p.waitForSelector('#ktvControls button:enabled');}
   catch(e){throw Error(e.message+' '+JSON.stringify(await p.evaluate(()=>({jobs:[...challengeJobs].map(x=>[x.active(),x.due]),paused:challengePausedAt,hidden:document.hidden,t:challengeNow(),turn:kayfabeRun.turn,screen:$('ktvContent').dataset.episode,errors:window.sessionError}))));}
   assert.equal(await p.locator('#ktvControls[data-settling]').count(),0);
   assert.equal(await p.evaluate(()=>kayfabeRun.turn),1);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': tag (pad), birthday, timed card, rumble, masked and Redgum direct into next exchange; teaching and injury stop; Kayfabe direct key and paused replay.');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
