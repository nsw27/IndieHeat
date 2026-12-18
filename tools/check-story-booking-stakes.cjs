const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
 try{
  for(const [width,height] of [[1366,768],[1280,480]]){
   const ctx=await browser.newContext({viewport:{width,height},offline:true,reducedMotion:'reduce'});
   const p=await ctx.newPage(),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto(process.env.GAME_URL || pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast');
   const card=rx=>p.locator('#choices button').filter({hasText:rx}).first();
   const fixture=({loc,label,flags={},cash=150,bout})=>p.evaluate(({loc,label,flags,cash,bout})=>{
    s=freshState();s.name='Sam';s.ringName='Sam';s.babyfaceNamed=true;s.bod=60;s.mon=cash;
    Object.assign(s.f,flags);
    s.scene=story.findIndex(sc=>sc.loc===loc);
    s.step=story[s.scene].steps.findIndex(st=>label?st.label===label:st.bout===bout);
    if(s.step<0)throw Error('Missing Story fixture');
    s.stageSeen=story[s.scene].stage;buildTimeline();showScreen('play');show();finishTyping();
    const b=s.q?.[s.qi]?.b;
    return b?{heat:b.heat,wind:b.wind,trust:b.trust,finish:b.finish,prep:b.rehearsed===true}:null;
   },{loc,label,flags,cash,bout});
   await fixture({loc:'The Math',label:'Footage and photos',cash:99});
   assert.match(await card(/clean phone photo/i).innerText(),/same trial/);
   const paid=card(/pay \$100/i);
   assert.ok(await paid.isDisabled());
   assert.match(await paid.innerText(),/need \$100, you have \$99/);
   assert.match(await paid.innerText(),/\+1 Opening Crowd/);
   for(const option of [paid,card(/clean phone photo/i)]) {
    assert.ok(await option.evaluate(e=>{
      const r=e.getBoundingClientRect();
      const copy=e.querySelector('.choice-preview')?.getBoundingClientRect();
      return r.top>=0 && r.bottom<=innerHeight+1 && !!copy && copy.bottom<=r.bottom+1;
    }),'The first booking card and its trade-off fit on screen');
   }
   await fixture({loc:'The Math',label:'Footage and photos',cash:100});
   assert.ok(await paid.isEnabled());
   await fixture({loc:'Pay Week',label:'Balancing it',flags:{paidBookingPhoto:true}});
   assert.match(await card(/give up the kestrel trial/i).innerText(),/give up this date and the flyer’s \+1 Opening Crowd/i);
   await fixture({loc:'The Hall Card',label:'How do you approach the promo?',flags:{missedKestrelShift:true}});
   assert.match(await card(/pay \$58/i).innerText(),/\+1 Starting Trust and a rehearsed reset/);
   assert.match(await card(/help put up the ring/i).innerText(),/1 less Stamina/);
   await fixture({loc:'Practice Matches',label:'After practice',flags:{paidFirstBlock:true,firstPracticeReady:true,calledPracticeReady:true}});
   assert.match(await card(/ask for a debut/i).innerText(),/Named middle-card spot/);
   await fixture({loc:'Practice Matches',label:'After practice',flags:{firstPracticeReady:true,calledPracticeReady:true}});
   assert.match(await card(/ask for a debut/i).innerText(),/Two-minute opener/);
   const trials=async flags=>fixture({loc:'The Plan',bout:'debut',flags:{debutPlan:true,...flags}});
   const base=await trials({phoneBookingPhoto:true});
   assert.equal(base.finish,'loss');assert.equal(base.heat,0);
   const print=await trials({paidBookingPhoto:true});
   assert.equal(print.heat,1);assert.equal(print.finish,base.finish);
   const standby=await trials({missedKestrelShift:true,paidBookingPhoto:true,kestrelMakeupCrew:true});
   assert.equal(standby.heat,0);assert.equal(standby.wind,base.wind-1);
   const coached=await trials({missedKestrelShift:true,paidBookingPhoto:true,kestrelMakeupPractice:true});
   assert.equal(coached.trust,base.trust+1);assert.equal(coached.prep,true);assert.equal(coached.heat,0);
   assert.equal(coached.finish,base.finish);
   const gate=await p.evaluate(()=>[walPracticeReview({trust:3,wear:1,heat:2,tutorial:true}),walPracticeReview({trust:3,wear:2,heat:2,tutorial:false})]);
   assert.equal(gate[0].ready,true);assert.match(gate[0].text,/Crowd 2\/6 \(2 needed\)/);
   assert.equal(gate[1].ready,false);assert.match(gate[1].text,/Extra Body wear 2 \(1 or less\)/);
   assert.deepEqual(errors,[]);
   await ctx.close();
   console.log(width+'×'+height+': debut standings, price locks, photo, standby and coached route match their visible stakes.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
