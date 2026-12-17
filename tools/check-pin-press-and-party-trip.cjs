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
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.evaluate(()=>{
    s=freshState();s.name='Andrew';s.monthN=1;
    s.scene=story.findIndex(y=>y.stage===3);s.stageSeen=3;s.known.pcyc=true;
    if(genOffers(3).offers.some(o=>o.carny==='party'))throw Error('Party appeared before Kestrel footage');
    s.f.hallMatchOnTape=true;openMonth();showScreen('play');show();finishTyping();
  });
  await p.getByRole('button',{name:'Read party offer'}).click();
  assert.match(await p.locator('dialog[open]').innerText(),/I saw you at Kestrel/);
  assert.match(await p.locator('dialog[open]').innerText(),/\$38 total.*\$20 return fuel.*\$18 show supplies/);
  await p.keyboard.press('Escape');
  assert.equal(await p.evaluate(()=>s.mo.offers.filter(o=>o.carny==='party').length),1);
  const costs=await p.evaluate(()=>({local:['pcyc','awf','backyard','bcw','av','stranger'].map(v=>VENUES[v].fuel),
    inter:offerFare({v:'tntInter'}),country:offerFare({v:'country'}),coast:offerFare({v:'widebay'}),
    bills:monthlyBills(),circuit:CIRCUIT_BILLS}));
  assert.ok(costs.local.every(n=>n>=20));
  assert.deepEqual([costs.inter,costs.country,costs.coast,costs.bills,costs.circuit],[80,70,80,160,105]);
  assert.match(await p.evaluate(()=>weekBookingPrompt(s.mo.offers.find(o=>o.carny==='party'),0,0,{}, {...s,mon:20})),/\$18 short.*\$38 trip.*no lift/);
  assert.equal(await p.evaluate(()=>genOffers(3).offers.some(o=>o.carny==='party')),false);
  const crewReferral=await p.evaluate(()=>{
    const prior=s;
    try {
      s=freshState();s.monthN=1;s.scene=story.findIndex(y=>y.stage===3);s.stageSeen=3;s.known.pcyc=true;
      Object.assign(s.f,{missedKestrelShift:true,kestrelMakeupCrew:true,hallMatchOnTape:true,publicMatchWorked:true});
      const offer=genOffers(3).offers.find(o=>o.carny==='party');
      return offer?{reason:localPartyReferral(offer),copy:offer.flav,quote:partyCostsText(offer)}:null;
    } finally {s=prior;}
  });
  assert.equal(crewReferral?.reason,'crew','Finishing a make-up match must not erase the earned crew referral');
  assert.match(crewReferral.copy,/ring crew/);
  assert.match(crewReferral.quote,/\$38 total/);
  for(const [w,h,crew,venue] of [[2048,1152,'cover','pcyc'],[1366,768,'cover','pcyc'],[1280,720,'cover','pcyc'],[1280,480,'share','pcyc'],[1024,576,'share','pcyc'],[390,844,'cover','pcyc'],[1280,720,'share','widebay']]) {
   await p.setViewportSize({width:w,height:h});
   const quote=await p.evaluate(venue=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,mon:222,rp:20,bod:45,sk:5,monthN:2,
      stageSeen:3,scene:story.findIndex(y=>y.stage===3),mode:'month'});
    s.f.paidTntIntro=true;
    const offer={id:'party',v:venue,name:CARNY.party.name,carny:'party',w:0,reply:null};
    s.mo={n:2,stage:3,wk:0,offers:[offer],picked:[offer.id],cal:[{show:offer.id},{},{},{}],played:0};
    s.q=[{t:'show',w:0}];s.qi=0;buildTimeline();updateBars();showScreen('play');show();finishTyping();
    return {fare:dueFare(offer),extras:bookingExtra(offer)};
   },venue);
   assert.match(await p.locator('#dialogue').textContent(),/another match or two.*No promises/);
   const fits=async button=>{
    const i=await button.evaluate(el=>{
     const b=el.getBoundingClientRect();
     return {text:el.innerText,rect:[b.left,b.top,b.right,b.bottom],clip:
      b.left<0 || b.top<0 || b.right>innerWidth || b.bottom>innerHeight ||
      [b.top+Math.min(8,b.height/4),b.top+b.height/2,b.bottom-Math.min(8,b.height/4)].some(y=>!el.contains(document.elementFromPoint(b.left+b.width/2,y)))};
    });
    assert.equal(i.clip,false,w+'×'+h+': '+i.text+' is clipped in '+await p.locator('#vn').getAttribute('data-party-phase')+' '+i.rect);
   };
   const sheet=async ()=>{
    await p.waitForFunction(()=>document.querySelector('#momentPanel:not([hidden]) img')?.naturalWidth>0);
    await p.evaluate(()=>document.fonts.ready);
    const copy=await p.locator('#dbox').evaluate(e=>({ink:getComputedStyle(e.querySelector('#dialogue')).color,paper:getComputedStyle(e).backgroundColor,scroll:e.scrollHeight-e.clientHeight,art:e.previousElementSibling?.id}));
    assert.equal(copy.ink,'rgb(35, 26, 32)');
    assert.equal(copy.paper,'rgb(255, 253, 246)');
    if(w>=1280 && h>=720)assert.ok(copy.scroll<=3,'Ordinary desktop copy should fit without scrolling: '+JSON.stringify(copy));
    assert.equal(await p.locator('#portSvg').getAttribute('data-outfit'),'casual');
   };
   const next=async()=>{
    const button=p.locator('#choices [data-primary=cont]');
    await fits(button);
    await button.click();await p.evaluate(()=>finishTyping());
   };
   await next();assert.match(await p.locator('#dialogue').textContent(),venue==='pcyc'?/local drive.*\$20.*return fuel/:/Four hours each way.*\$80/);
   await next();
   if(w===1366 && process.env.PARTY_CAPTURE){await p.waitForTimeout(1250);await p.screenshot({path:'/tmp/ih-bday-arrival.png'});}
   assert.match(await p.locator('#dialogue').textContent(),/smoke.*takes a call/);
   await sheet();
   assert.equal(await p.evaluate(()=>s.mon),222-quote.fare-quote.extras);
   assert.match(await p.locator('.party-trail').innerText(),new RegExp('\\$'+(quote.fare+quote.extras)+' total'));
   await next();assert.ok(await p.evaluate(()=>validState(parseSave(localStorage.getItem(SAVE_KEY)).s)));
   assert.equal(await p.locator('#momentPanel img').getAttribute('src').then(x=>x.includes('party-crew-choice')),true);
   if(w===1366 && process.env.PARTY_CAPTURE){await p.waitForTimeout(700);await p.screenshot({path:'/tmp/ih-bday-crew.png'});}
   for (const btn of await p.locator('[data-party-crew]').all()) await fits(btn);
   const beforeRep=await p.evaluate(()=>s.rp);
   await p.locator('[data-party-crew="'+crew+'"]').click();await p.evaluate(()=>finishTyping());
   await sheet();
   await fits(p.locator('#choices [data-primary=cont]'));
   assert.equal(await p.locator('#prole').textContent(),'Ring crew');
   if(process.env.PARTY_CAPTURE && w===1366)await p.screenshot({path:'/tmp/ih-bday-crew-result.png'});
   if(errors.length)throw Error(errors.join(' | '));
   assert.equal(await p.evaluate(()=>s.q[s.qi].head),crew==='cover'?'3 hours later':'4 hours later');
   const result=await p.evaluate(()=>{
    const call=s.q.slice(s.qi+1).find(row=>row.t==='call');
    return {fare:call.fare,winner:call.bout.b.finish,heat:call.bout.b.heat,body:s.bod,cash:s.mon};
   });
   assert.equal(await p.evaluate(()=>s.rp),crew==='cover'?beforeRep:Math.max(0,beforeRep-1));
   assert.equal(result.winner,'win');assert.equal(result.fare,0);
   assert.equal(result.body,crew==='cover'?42:43);
   assert.equal(result.heat,crew==='cover'?2:1);
   if(w===1366){
    const legacy=await p.evaluate(()=>{
     const old=structuredClone(s), call=old.q.find(row=>row.t==='call');
     call.partyFarePaid=8;old.mon+=12;
     const pre=old.q.find(row=>row.kind==='party-drive');pre.e.mon=-8;
     return parseSave(JSON.stringify({v:SAVE_V,s:old})).s.q.find(row=>row.t==='call').partyFarePaid;
    });
    assert.equal(legacy,8,'an in-flight legacy trip must keep its original charge');
   }

   await p.evaluate(()=>{s.qi=s.q.findIndex(row=>row.t==='call');show();finishTyping();});
   assert.equal(await p.evaluate(()=>validState(parseSave(localStorage.getItem(SAVE_KEY)).s)),true);
   const wind=await p.evaluate(()=>s.q[s.qi].bout.b.wind);
   const stamina=p.locator('.running-order-stats meter[aria-label="Starting Stamina"]');
   assert.ok(await stamina.isVisible());
   assert.equal(await stamina.evaluate(x=>x.value),wind);
   const rope=p.locator('[data-show-approach="check"]');
   assert.match(await rope.innerText(),/Unlock a clean rope break/);
   assert.doesNotMatch(await rope.innerText(),/Starting Stamina/);
   for (const btn of await p.locator('[data-show-approach]').all()) await fits(btn);
   await rope.click();await p.evaluate(()=>finishTyping());
   const check=await p.evaluate(()=>{
    const next=structuredClone(s.q[s.qi+1].b);next.phase=1;next.wind=3;
    const canUse=boutOptions(next).some(([id])=>id==='party-rope-break');
    const withoutPrep=boutOptions({...next,checked:false}).some(([id])=>id==='party-rope-break');
    const wear=next.wear;
    const worked=wrestleBeat(next,'party-rope-break');
    return [next.checked,s.q[s.qi+1].b.wind,canUse,withoutPrep,!!worked,next.wind,next.wear-wear];
   });
   assert.deepEqual(check,[true,wind,true,false,true,4,0]);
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
