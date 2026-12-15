const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const {chromium}=require('playwright');
const base=process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  const p=await browser.newPage({viewport:{width:1366,height:768}});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(base+'?fast');
  const pin=p.locator('.timing-hit');
  const start=()=>p.evaluate(()=>{
    showScreen('play');window.result=null;
    runTimingBeat($('choices'),'Pin in gold',(hit,quality)=>window.result={hit,quality},{tag:'pin',speed:4});
  });
  await start();const pt=await pin.boundingBox();
  await p.mouse.move(pt.x+pt.width/2,pt.y+pt.height/2);
  await p.mouse.down();assert.equal(await p.locator('.timing-beat').getAttribute('data-ready'),'true');
  await p.mouse.up();assert.equal(await p.locator('.timing-beat').getAttribute('data-quality'),null,'release must not score a second press');
  await p.locator('.timing-marker').evaluate(el=>{el.style.animation='none';el.style.left='calc(50% - 4px)';});
  await p.waitForSelector('.timing-beat[data-hit-window]');
  await p.mouse.down();
  assert.match(await p.locator('.timing-beat').getAttribute('data-quality'),/hit|perfect/);
  await p.waitForFunction(()=>window.result?.hit===true);
  await p.mouse.up();
  await start();await p.keyboard.press('Space');assert.equal(await p.locator('.timing-beat').getAttribute('data-quality'),null);
  await p.locator('.timing-marker').evaluate(el=>{el.style.animation='none';el.style.left='calc(50% - 4px)';});
  await p.waitForSelector('.timing-beat[data-hit-window]');
  await p.keyboard.down('Space');await p.waitForFunction(()=>window.result?.hit===true);await p.keyboard.up('Space');
  console.log('Mouse down and Space score before release; first release does not double-score');
  for(const [w,h,crew] of [[1366,768,'cover'],[1024,576,'share'],[390,844,'cover']]) {
   await p.setViewportSize({width:w,height:h});
   const quote=await p.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,mon:222,bod:45,sk:5,monthN:2,
      stageSeen:3,scene:story.findIndex(y=>y.stage===3),mode:'month'});
    s.f.paidTntIntro=true;
    const offer={id:'party',v:'pcyc',name:CARNY.party.name,carny:'party',w:0,reply:null};
    s.mo={n:2,stage:3,wk:0,offers:[offer],picked:[offer.id],cal:[{show:offer.id},{},{},{}],played:0};
    s.q=[{t:'show',w:0}];s.qi=0;buildTimeline();updateBars();showScreen('play');show();finishTyping();
    return {fare:dueFare(offer),extras:bookingExtra(offer)};
   });
   assert.match(await p.locator('#dialogue').textContent(),/another match or two.*No promises/);
   const next=async()=>{await p.locator('#choices [data-primary=cont]').click();await p.evaluate(()=>finishTyping());};
   await next();assert.match(await p.locator('#dialogue').textContent(),/hours each way/);
   await next();assert.match(await p.locator('#dialogue').textContent(),/smoke.*take a call/);
   assert.equal(await p.evaluate(()=>s.mon),222-quote.fare-quote.extras);
   await next();assert.ok(await p.evaluate(()=>validState(parseSave(localStorage.getItem(SAVE_KEY)).s)));
   await p.locator('[data-party-crew="'+crew+'"]').click();await p.evaluate(()=>finishTyping());
   if(errors.length)throw Error(errors.join(' | '));
   assert.equal(await p.evaluate(()=>s.q[s.qi].head),crew==='cover'?'3 hours later':'4 hours later');
   const result=await p.evaluate(()=>{
    const call=s.q.slice(s.qi+1).find(row=>row.t==='call');
    return {fare:call.fare,winner:call.bout.b.finish,heat:call.bout.b.heat,body:s.bod,cash:s.mon};
   });
   assert.equal(result.winner,'win');assert.equal(result.fare,0);
   assert.equal(result.body,crew==='cover'?42:43);
   assert.equal(result.heat,crew==='cover'?2:1);
   await p.evaluate(()=>{s.qi=s.q.findIndex(row=>row.t==='call');show();finishTyping();});
   assert.equal(await p.evaluate(()=>validState(parseSave(localStorage.getItem(SAVE_KEY)).s)),true);
   await p.evaluate(()=>{takeShowCall(s.q[s.qi],'talk');finishTyping();});
   assert.equal(await p.evaluate(()=>s.mon),result.cash,'the pre-bell call must not charge the trip twice');
   await next();
   await p.evaluate(()=>{
    const bout=s.q[s.qi];s.injuries.elbow=3;s.injuries.back=4;
    bout.b.regional={back:4,elbow:3};bout.b.strain={neck:2};
    bout.b.wear=1;bout.b.phase=3;
    renderQ();finishTyping();
   });
   const hud=p.locator('.bout-meters .comic-damage');
   assert.equal(await hud.isVisible(),true);
   assert.match(await hud.innerText(),/Body/i);
   assert.match(await hud.getAttribute('title'),/Back 4\/12.*Elbow 3\/12.*Neck 2\/12/);
   assert.deepEqual(errors,[]);
   console.log(w+'×'+h+': offer → drive → crew choice → saved match, paid once, Body visible');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
