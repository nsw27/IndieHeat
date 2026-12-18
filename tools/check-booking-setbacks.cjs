const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  for(const [width,height] of [[1366,768],[1280,480]]){
   const ctx=await browser.newContext({viewport:{width,height},offline:true,reducedMotion:'reduce'});
   const p=await ctx.newPage(),errors=[];
   p.setDefaultTimeout(7000);p.on('pageerror',e=>errors.push(e.message));
   await p.goto(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast');
   const warning=await p.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Sam',ringName:'Sam',babyfaceNamed:true,rp:28,bod:74,mon:200,monthN:4,
      scene:story.findIndex(x=>x.loc==='Moving North'),stageSeen:4,step:0});
    s.mode='month';s.mo={n:4,wk:3,stage:4,offers:[],notices:[],picked:[],cal:[{},{},{},{}],played:0,intro:''};
    showScreen('play');buildTimeline();
    const ctx={loc:'Redgum',place:'Saturday night',bg:'show'};
    const it=makeBout({opp:'Rocco Steel',caller:'bully',finish:'loss',venue:'bcw',w:3,ctx});
    s.q=[it];s.qi=0;
    Object.assign(it.b,{phase:3,position:'centre',heat:6,trust:4,wind:5,pinRoll:99});
    // A failed steal can still count as an attempt, but a non-finisher never should.
    const firstHint=finishDisciplineRead(it,'steal');
    const med=finishWarning(it,{changedFinish:true,method:'medical'});
    const attempt=()=>{
     Object.assign(it.b,{phase:3,position:'centre',heat:6,trust:4,wind:5,pinRoll:99,last:null});
     if(!wrestleBeat(it.b,'steal'))throw Error('Missing steal move');
     return finishWarning(it,it.b.last.result);
    };
    const first=attempt(), secondHint=finishDisciplineRead(it,'steal');
    Object.assign(it.b,{phase:3,last:null,heat:6,trust:4,wind:5,position:'centre'});
    renderQ();finishTyping();
    return {firstHint,first,secondHint,med,nothing:finishDisciplineRead(it,'safe-singles'),
      scope:finishDisciplineRead({...it,w:undefined},'steal')};
   });
   assert.match(warning.firstHint,/Formal warning/);assert.match(warning.first,/do that on my card again/i);
   assert.match(warning.secondHint,/Warned here:.*Month 5/);
   assert.equal(warning.med,'');assert.equal(warning.nothing,'');assert.equal(warning.scope,'');
   const available=p.locator('#choices .move-slide-card[aria-label="Try to take the pin without his agreement"]');
   for(let i=0;i<6 && !await available.evaluate(el=>el.hasAttribute('data-current-call'));i++)
     await p.locator('#choices .move-slide-next').click();
   const stake=available.locator('.match-booking-stake');
   assert.match(await stake.textContent(),/Month 5/);
   const alarm=await stake.boundingBox();
   assert.ok(alarm&&alarm.y>=0&&alarm.y+alarm.height<=height+1);
   const suspension=await p.evaluate(()=>{
    const it=s.q[s.qi];
    Object.assign(it.b,{phase:3,position:'centre',heat:6,trust:4,wind:5,pinRoll:99,last:null});
    if(!wrestleBeat(it.b,'steal'))throw Error('Missing repeat attempt');
    const note=finishWarning(it,it.b.last.result);
    const bookableNow=bookerHold('bcw'),other=bookerHold('pcyc'),notice=bookingHoldCopy('bcw');
    s.monthN=6;
    const reinstated=!bookerHold('bcw');
    s.f.redgumRetaliationMonth=7;
    const retaliation=bookingHoldCopy('bcw',true);
    return {note,bookableNow,other,notice,reinstated,retaliation};
   });
   assert.match(suspension.note,/rest of this month and the next/i);
   assert.match(suspension.notice,/through Month 5.*No travel charge/);
   assert.deepEqual([suspension.bookableNow,suspension.other,suspension.reinstated],[true,false,true]);
   assert.match(suspension.retaliation,/challenged their bookings.*through Month 7/);
   assert.doesNotMatch(suspension.retaliation,/change another finish/);
   const setup=await p.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Sam',ringName:'Sam',babyfaceNamed:true,bod:60,mon:200,monthN:4,
      scene:story.findIndex(x=>x.loc==='Moving North'),stageSeen:4,step:0});
    s.mode='month';s.f.ringMedicalSite='head';s.injuries={head:10,back:7};
    const slot={id:'fixture',v:'bcw',name:'Redgum Saturday',w:3};
    s.mo={n:4,wk:3,stage:4,offers:[slot],notices:[],picked:[slot.id],cal:[{},{},{},{show:slot.id}],played:0,intro:''};
    const it={t:'injury-review',fromPlanner:true,w:3,ctx:{loc:'Redgum',place:'Medical review',bg:'home'}};
    s.q=[it];s.qi=0;showScreen('play');buildTimeline();renderQ();finishTyping();
    const hold=injuryReviewPlan(s,it.w);
    return {until:hold.end,ongoing:hold.stillOff,body:hold.body};
   });
   assert.deepEqual(setup,{until:21,ongoing:true,body:14});
   const approve=p.getByRole('button',{name:'Get checked and sit out the next dates',exact:true});
   assert.match(await p.locator('#dialogue').innerText(),/first weekend of next month/);
   assert.match(await approve.innerText(),/does not clear you to wrestle.*\+14 Body.*Head strain 10 → 6/is);
   await p.getByRole('button',{name:/Consider stepping away/}).click();
   await p.getByRole('button',{name:'Go back',exact:true}).click();
   const fit=await approve.boundingBox();
   assert.ok(fit&&fit.y>=0&&fit.y+fit.height<=height+1,'Recovery action is fully in view');
   await approve.click();
   const after=await p.evaluate(()=>{
    const now=[s.f.injuryHoldUntil,s.bod,s.injuries.head,s.injuries.back,s.mon,s.mo.cal[3].recoveryWithdrawn,injuryRestrictions(s).forced];
    s.monthN=5;return {now,week1:injuryHold(0),week2:injuryHold(1)};
   });
   assert.deepEqual(after,{now:[21,74,6,3,200,true,true],week1:true,week2:false});
   assert.deepEqual(errors,[]);
   await ctx.close();
   console.log(width+'×'+height+': finish warnings, month-boundary injury review, recover-or-retire confirmation and continued clearance match the previews.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
