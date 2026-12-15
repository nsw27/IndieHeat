const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  const p=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
  p.setDefaultTimeout(8000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast');
  const baseline=await p.evaluate(()=>{
   s=freshState();s.scene=story.findIndex(sc=>sc.stage===6);s.stageSeen=6;s.name='Andrew';s.monthN=5;s.rp=65;s.ca=40;
   s.known={bcw:true,av:true};s.f.hallMatchOnTape=true;s.f.outreach_backyard='sent';
   return Array.from({length:12},()=>genOffers(6).offers.map(o=>o.v)).flat();
  });
  assert.ok(baseline.includes('bcw')&&!baseline.some(v=>['backyard','stranger','widebay'].includes(v)),
    'Neither an old referral, unpublished tape, nor high Rep generates a first date');
  const prepare=()=>p.evaluate(()=>{
   s.mode='month';s.res=null;
   s.mo={n:s.monthN,stage:6,offers:[],picked:[],played:0,cal:[{},{},{},{}],wk:0};
   s.q=[{t:'gap',w:0,ctx:weekCtx(0,'Your Week','home')}];s.qi=0;
   showScreen('play');buildTimeline();updateBars();show();finishTyping();
  });
  const choose=async key=>{
   const b=p.locator('[data-k="'+key+'"]');
   if(!(await b.isVisible())) await p.getByRole('button',{name:/Requests & prep/}).click();
   await b.click();
  };
  await prepare();await choose('outreach');
  await p.getByText('Seen. No reply.',{exact:true}).waitFor();
  assert.equal(await p.evaluate(()=>s.f.askedOutsideWrestlers),true);
  assert.equal(await p.evaluate(()=>genOffers(6).offers.some(o=>o.v==='backyard')),false);
  assert.deepEqual(await p.evaluate(()=>['media-reel-pitch','media-photo','media-reel-rough'].map(k=>recordBookingMedia(k))),['','','']);
  await prepare();
  assert.equal(await p.locator('[data-k=outreach]').count(),0);
  await choose('post-tape');
  await p.getByText('The full match is up',{exact:true}).waitFor();
  assert.deepEqual(await p.evaluate(()=>{
   const saved=parseSave(readCareer(SAVE_KEY))?.s;
   return [saved?.f.bookingTape,saved?.mo.cal[0].gap,saved?.known.backyard];
  }),[true,'post-tape',undefined]);
  const reveal=()=>p.evaluate(()=>{
   s.q=null;s.res=null;openMonth();show();
   return s.mo.offers.find(o=>o.outreach);
  });
  assert.equal((await reveal()).v,'backyard');
  assert.match(await p.locator('.offer').filter({hasText:'A backyard fundraiser'}).innerText(),/Your match footage got you in/);
  assert.equal(await p.evaluate(()=>genOffers(6).offers.some(o=>o.v==='stranger')),false);
  const beginPromo=()=>p.evaluate(()=>{
   s.mode='month';s.mo.cal[0].gap='promo';s.q=genGap('promo',0);s.qi=0;s.res=null;show();finishTyping();
  });
  for (const hit of [false,true]) {
   await beginPromo();
   await p.getByRole('button',{name:'Keep it to one line and post it tonight.'}).click();
   await p.locator('.promo-line').first().waitFor();
   await p.evaluate(()=>{
    const line=PROMO_TAKES.short.lines[0][0];
    [...document.querySelectorAll('.promo-line')].find(b=>b.textContent.includes(line)).click();
   });
   if(!hit) await p.getByRole('button',{name:'Continue without timing'}).click();
   else await p.evaluate(async()=>{
    const panel=document.querySelector('.promo-timing .timing-beat'),btn=panel.querySelector('.timing-hit');
    btn.click();
    await new Promise(done=>{
     function wait(){
      if(!panel.hasAttribute('data-hit-window'))return requestAnimationFrame(wait);
      btn.click();done();
     }
     requestAnimationFrame(wait);
    });
    if(panel.dataset.result!=='hit')throw Error('Promo missed the gold window');
   });
   await p.getByRole('button',{name:'Post the video'}).click();
   assert.equal(await p.evaluate(()=>!!parseSave(readCareer(SAVE_KEY))?.s.f.bookingPromo),hit);
  }
  assert.equal((await reveal()).v,'stranger');
  assert.match(await p.locator('.offer').filter({hasText:'A promoter you haven’t met'}).innerText(),/Your footage and promo got you in/);
  const coast=await p.evaluate(()=>{
   s.known={widebay:true};s.monthN=9;
   delete s.f.lastNoveltyMonth;delete s.f.lastPartyMonth;
   const before=genOffers(6).offers.find(o=>o.v==='widebay')?.carny ?? null;
   recordStoryVenue('widebay','Lost the match');
   delete s.f.lastNoveltyMonth;delete s.f.lastPartyMonth;
   const after=genOffers(6).offers.find(o=>o.v==='widebay')?.carny ?? null;
   s.circuit={shows:0,venues:[]};s.known={};
   const circuit=genOffers(6).offers.map(o=>o.v);
   return {before,after,circuit};
  });
  assert.equal(coast.before,null);
  assert.equal(coast.after,'party');
  assert.ok(coast.circuit.includes('backyard')&&coast.circuit.includes('stranger'));
  assert.deepEqual(errors,[]);
  console.log('Cold messages and private/rough clips do not unlock dates. A public match and timed promo earn and save first offers. Coast and Circuit remain separate.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
