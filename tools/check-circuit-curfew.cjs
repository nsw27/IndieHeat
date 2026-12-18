const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--renderer-process-limit=1']});
 try{
 const page=await browser.newPage({viewport:{width:Number(process.env.VIEW_W||1366),height:Number(process.env.VIEW_H||768)},reducedMotion:'reduce'});
 page.on('pageerror',e=>console.error('PAGE',e.message));
 if(process.env.UI_ONLY)await page.route('**/*',r=>r.request().resourceType()==='image'?r.fulfill({contentType:'image/gif',body:Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7','base64')}):r.continue());
 if(process.env.UI_ONLY)await page.addInitScript(()=>document.addEventListener("DOMContentLoaded",()=>{const style=document.createElement("style");style.textContent="#boutArt,.screen-bg{visibility:hidden!important}";document.head.append(style);}));
 await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
 await page.locator('#circuitBtn').click();
 await page.locator('#showCircuitRoster').click();
 await page.locator('[data-circuit-wrestler=cal]').click();
 await page.locator('#startCircuit').click();
 await page.locator('#nameIn').fill('Cal');
 await page.evaluate(()=>{
   const seed=Array.from({length:500},(_,i)=>i+1).find(seed=>circuitHeadline(1,{circuit:{seed}}).v==='pcyc');
   const raw=Math.random;
   Math.random=()=>{Math.random=raw;return (seed-.75)/4294967295;};
 });
 await page.locator('#beginBtn').click();
 await page.locator('.offer').click();
 const inspect=()=>page.evaluate(()=>({screen:document.querySelector('.screen.active')?.id, mode:s.mode, q:s.q?.[s.qi]?.t,
   phase:s.q?.[s.qi]?.b?.phase, opp:s.q?.[s.qi]?.opp, last:s.q?.[s.qi]?.b?.last?.move,
   move:s.q?.[s.qi]?.b?.last?.result, buttons:[...document.querySelectorAll('.screen.active button')].filter(e=>e.getClientRects().length&&!e.disabled).map(e=>[e.id,e.innerText.trim().slice(0,45),e.className]).slice(-20)}));
 for(let i=0;i<100;i++){
   const v=await inspect();
   if(v.q==='bout'){
    await page.evaluate(()=>{
     const it=s.q[s.qi], b=it.b;
     for(let i=0;i<24 && b.phase!==3;i++){
       const options=boutOptions(b);
       const key=['lock','sell','hold-pressure','cut-sell','steady-comeback','wrap','flash','go-home'].find(k=>options.some(o=>o[0]===k)) || options[0]?.[0];
       if(!key || !wrestleBeat(b,key))throw Error('No legal move: '+b.phase);
       if(b.last.result)throw Error('Unexpected early finish: '+key);
       recordComicPanel(it);
       b.phase=b.last.holdPhase?b.phase:nextBoutPhase(b);b.last=null;
     }
     renderBout(it);finishTyping();
    });
    break;
   }
   const b=page.locator('#lockBtn:visible,#choices [data-primary=cont]:visible,#choices .move-slide-confirm:visible,#choices .cont:visible').first();
   if(await b.count()){await b.evaluate(e=>e.click());continue;}
   if(v.q==="bout"){await page.waitForTimeout(400);continue;}
   const simple=page.getByRole('button',{name:/rest|hold still|start show|open doors|call time|make your entrance|walk through the match together|skip entrance/i}).last();
   if(await simple.count()){await simple.click({timeout:7500});continue;}
   break;
 }
 const finish=await page.evaluate(()=>({b:s.q?.[s.qi]?.b,brief:$('briefRequest').textContent,cards:[...document.querySelectorAll('.move-slide-card')].map(e=>[e.getAttribute('aria-label'),e.querySelector('.match-curfew-stake')?.textContent])}));
 assert.equal(finish.b.phase,3);assert.equal(finish.brief,'Finish before curfew');
 const simple=finish.cards.find(([title])=>/simple cover/i.test(title));
 assert.equal(simple?.[1],'Meets curfew');
 assert.ok(finish.cards.some(([title,label])=>/agreed pin/.test(title)&&label==='Meets curfew'));
 assert.ok(finish.cards.some(([title,label])=>/grounded pin/.test(title)&&label==='Meets curfew'));
 assert.ok(finish.cards.some(([title,label])=>/high-risk slam/.test(title)&&label==='Misses curfew'));
 const simpleCard=page.locator('.move-slide-card[data-current-call]').filter({hasText:'Use a simple cover'});
 for(let i=0;i<finish.cards.length && !(await simpleCard.count());i++)
   await page.locator('.move-slide-next').evaluate(el=>el.click());
 // The finish fixture can run while the real walkout still covers the ring.
 await page.locator('.walkout-camera').waitFor({state:'hidden',timeout:15000});
 const chip=simpleCard.locator('.match-curfew-stake');
 assert.ok(await chip.isVisible(),'Simple-cover curfew chip is visible on the active slide');
 assert.equal(await chip.evaluate(e=>{
   const {x,y,width,height}=e.getBoundingClientRect();
   return e.contains(document.elementFromPoint(x+width/2,y+height/2));
 }),true,'Curfew chip is not clipped or covered');
 console.log('Cal Mercer Kestrel finishing cards:',finish.cards);
 if(!process.env.CURFEW_ONLY){
   const probe=await page.evaluate(()=>{
     const it=s.q[s.qi];
     if(!wrestleBeat(it.b,'safe-singles'))throw Error('Simple cover missing');
     if(!it.b.last.result || !it.b.delivered)throw Error('No delivered finish');
     save();
     const raw=localStorage.getItem(CIRCUIT_SAVE_KEY), original=parseSave(raw).s;
     if(!original.q[original.qi].b.last.result)throw Error('Finished bout was not restored');
     let avatars=0;
     for(const key of Object.keys(CIRCUIT_ROSTER)){
       const save=JSON.parse(raw), {s:state}=save, bout=state.q[state.qi].b;
       state.circuit.wrestler=key;
       const partner=circuitReplayPartner(state) || 'bushido';
       const pin={kind:'pin',arena:'club',partner,opponent:'assets/wrestlers/nate-ready.png',under:true,style:'nate'};
       bout.comicPanels=[pin];
       const actors=comicActors(pin);
       if(actors.some(([,url])=>!validComicArt(url)))throw Error('Invalid replay art: '+key);
       const restored=parseSave(JSON.stringify(save)).s;
       if(restored.q[restored.qi].b.comicPanels[0].partner!==partner)throw Error('Roster replay failed: '+key);
       if(key==='crimson'){
         delete pin.partner;
         if(parseSave(JSON.stringify(save)).s.q[state.qi].b.comicPanels[0].partner!=='crimson')throw Error('Legacy Crimson save rejected');
       }
       avatars++;
     }
     const legacy=JSON.parse(raw);
     legacy.s.q[legacy.s.qi].b.prep={drilled:false,rested:false,promo:false,staminaGain:1};
     if(parseSave(JSON.stringify(legacy)).s.q[legacy.s.qi].b.prep.staminaGain!=null)throw Error('Legacy rest receipt survived');
     const bad=JSON.parse(raw);
     bad.s.q[bad.s.qi].b.comicPanels[0].partner='../../unknown';
     try{parseSave(JSON.stringify(bad));throw Error('Bad partner accepted');}catch(e){if(e.message!=='bad save')throw e;}
     advanceBout(it);finishTyping();
     return {avatars,job:s.q[s.qi].matchCard?.job,partner:s.q[s.qi].comicPanels?.at(-1)?.partner};
   });
   assert.equal(probe.avatars,17);assert.equal(probe.partner,'cal');assert.match(probe.job,/Job done/);
   async function checkReceipt(){
     const receipt=page.getByRole('group',{name:'Career results'});
     await receipt.waitFor();
     assert.match(await receipt.innerText(),/Booked finish kept[\s\S]*Booker’s brief delivered[\s\S]*Finish before curfew[\s\S]*Technician proof 1\/2/);
     assert.ok(await receipt.locator('.recap-career-chip').evaluateAll(chips=>chips.every(e=>{
       const r=e.getBoundingClientRect();
       return r.width>0 && r.height>0 && r.top>=0 && r.bottom<=innerHeight+1 &&
         e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
     })),'Career receipt chips should all be fully visible');
   }
   await checkReceipt();
   console.log('17 avatar replay saves, legacy Crimson/spent rest, and rejection of unknown partner passed.');
   await page.reload({waitUntil:'domcontentloaded'});
   await page.locator('#circuitBtn').click();
   await page.locator('#resumeCircuit').waitFor({state:'visible',timeout:6000});
   await page.locator('#resumeCircuit').evaluate(e=>e.click());
   await page.waitForFunction(()=>s.circuit?.wrestler==='cal' && s.q[s.qi].comicPanels?.some(p=>p.kind==='pin' && p.partner==='cal'));
   const resumed=await page.evaluate(()=>{
     const recap=s.q[s.qi], pin=recap.comicPanels.findLast(p=>p.kind==='pin');
     return {head:recap.head,actors:comicActors(pin),job:recap.matchCard?.job};
   });
   assert.ok(resumed.actors.some(([,url])=>url?.includes('/cal-')));
   assert.match(resumed.job,/Job done/);
   await checkReceipt();
   console.log('Cal browser reload + Resume Circuit restored '+resumed.head+', job verdict and Cal replay art.');
 }
 if(!process.env.UI_ONLY)await page.screenshot({path:'/tmp/ih-circuit-curfew-current.png',timeout:6000});
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
