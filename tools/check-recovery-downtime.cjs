const assert=require('node:assert/strict'),{chromium}=require('playwright');
const {resolve}=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for(const [width,height] of [[1366,768],[1024,576],[390,844]]){
   const p=await b.newPage({viewport:{width,height},reducedMotion:'reduce'});
   p.setDefaultTimeout(8500);
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   const url=(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast';
   await p.goto(url);
   const seed=async (kind)=>p.evaluate(kind=>{
     s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,ca:10,sk:8,bod:72,mon:300,monthN:3,
       scene:story.findIndex(sc=>sc.loc==='Ternhaven'),stageSeen:6});
     s.step=story[s.scene].steps.findIndex(st=>st.label==='Petrol money');
     if(kind!=='gym')s.f.gymMember=true;
     if(kind==='arc'){
       s.f.recoveryStory=true;s.q=storyRecoveryOpening();s.qi=s.q.findIndex(x=>x.part==='week1');
     }else {
       const stage=3;s.scene=story.findIndex(x=>x.stage===stage);s.step=0;s.stageSeen=stage;
       s.mode='month';s.mo={n:3,wk:0,stage,offers:[],notices:[],picked:[],cal:[{},{},{},{}],played:0,intro:''};
       if(kind==='head') {
         s.f.ringMedicalSite='head';s.injuries={head:8};s.f.mustWork=true;
       }else if(kind==='desk')s.injuries={knee:7};
       s.q=[{t:kind==='bills'?'monthEnd':'gap',...(kind==='bills'?{wEnd:true}:{w:0})}];s.qi=0;
     }
     showScreen('play');buildTimeline();updateBars();show();finishTyping();
   },kind);
   const next=p.getByRole('button',{name:'Continue',exact:true});
   await seed('arc');
   const board=p.getByRole('complementary',{name:'Recovery week outlook'});
   assert.match(await board.innerText(),/Replaced on the poster/i);
   assert.match(await p.locator('.gym-dues-strip').innerText(),/\$50 due/);
   if(process.env.RECOVERY_SHOT)await p.screenshot({path:'/tmp/ih-downtime-'+width+'.png'});
   if(width>=1024)assert.ok(await p.locator('[data-recovery-week]').evaluateAll(els=>els.every(x=>x.getBoundingClientRect().bottom<=innerHeight+1)));
   await p.locator('[data-recovery-week=tape]').click();
   assert.deepEqual(await p.evaluate(()=>[s.bod,s.ca,s.sk,s.mon]),[75,9,9,300]);
   await next.click();
   assert.match(await p.locator('.gym-dues-strip').innerText(),/\$50 due/);
   await p.locator('[data-recovery-week=desk]').click();
   assert.equal(await p.evaluate(()=>s.mon),400);
   assert.equal(await p.evaluate(()=>validState(loadSave())),true,'desk decision and pending bill save');
   await next.click();
   assert.match(await p.locator('#resultHeading').innerText(),/didn’t set foot in the gym/i);
   assert.equal(await p.evaluate(()=>s.mon),350);
   assert.equal(await p.evaluate(()=>gymDues()),0);
   await p.reload();await p.locator('#contBtn').click();assert.equal(await p.evaluate(()=>s.mon),350,'reload must not charge dues again');
   await next.click();
   await p.getByRole('button',{name:/Send a seated promo/}).click();
   assert.deepEqual(await p.evaluate(()=>[s.ca,s.sk,s.recentWeeks]),[10,9,[null,null,null]]);
   await next.click();await next.click();
   await p.getByRole('button',{name:'Hear the offer'}).click();
   await p.getByRole('button',{name:/Four minutes, no hard falls/}).click();
   await next.click();
   assert.equal(await p.evaluate(()=>s.q[s.qi].b.conditioningSlip),true);
   assert.equal(await p.evaluate(()=>s.q[s.qi].b.finish),'loss');
   assert.equal(await p.evaluate(()=>s.q[s.qi].b.storySpot),'recoveryHeel');

   await seed('arc');
   await p.getByRole('button',{name:'Pause membership'}).click();
   await p.locator('[data-recovery-week=rest]').click();await next.click();
   await p.locator('[data-recovery-week=crowd]').click();await next.click();
   await p.getByRole('button',{name:/Send a seated promo/}).waitFor();
   assert.deepEqual(await p.evaluate(()=>[s.ca,s.bod,s.mon,gymDues()]),[10,80,300,0]);

   await seed('gym');
   const weights=p.locator('#acts button[data-k=weights]');
   if(width<=450){
     const advance=p.getByRole('button',{name:'More actions'});
     for(let i=0;i<4 && !(await weights.isVisible());i++)await advance.click();
   }
   await weights.click();
   assert.deepEqual(await p.evaluate(()=>[s.f.gymMember,s.f.gymUsedMonth,s.mon,gymDues()]),[true,3,300,50]);
   await p.evaluate(()=>{s.q=[{t:'gap',w:1}];s.qi=0;s.mo.cal[0].gap='weights';show();finishTyping();});
   await p.getByRole('button',{name:'Pause next renewal'}).click();
   assert.equal(await p.evaluate(()=>gymDues()),50,'used access cannot be erased');
   await p.evaluate(()=>{s.q=[{t:'monthEnd',wEnd:true}];s.qi=0;show();finishTyping();});
   assert.deepEqual(await p.evaluate(()=>[s.mon,s.mo.tally.out,s.f.gymMember]),[90,{gymDues:50,bills:160},false]);
   assert.equal(await p.evaluate(()=>gymDues()),0);
   await p.evaluate(()=>{s.monthN++;});assert.equal(await p.evaluate(()=>gymDues()),0,'paused account does not renew');
   await seed('bills');
   assert.deepEqual(await p.evaluate(()=>[s.mon,s.mo.tally.out,s.f.gymMember]),[90,{gymDues:50,bills:160},true],'unused membership still charges');

   await seed('head');
   assert.ok(await p.locator('#acts button[data-k=rest]').count(),'bills cannot trap you in a wage loop during leave');
   const review=p.locator('#acts button[data-k=medical-review]');
   await review.click();await p.getByRole('button',{name:'Back to the week planner'}).click();
   await review.click();await p.getByRole('button',{name:'Get checked and sit out the next dates'}).click();
   assert.deepEqual(await p.evaluate(()=>[s.f.injuryHoldUntil,s.mo.cal[0].gap,s.injuries.head,s.mon]),[14,'rest',4,300]);
   await seed('head');
   const clock=p.locator('#acts button[data-k=work]');
   assert.match(await clock.innerText(),/Medical leave/i);await clock.click();
   assert.deepEqual(await p.evaluate(()=>[s.mon,s.bod,s.f.mustWork,s.q.some(x=>x.t==='ot')]),[300,75,true,false]);
   await seed('desk');
   assert.match(await clock.innerText(),/Desk duties/i);await clock.click();
   assert.deepEqual(await p.evaluate(()=>[s.mon,s.bod,s.q.some(x=>x.t==='ot')]),[400,72,false]);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': downtime choices, save/reload, ring return, dues and job limits passed.');
   await p.close();
  }
 } finally {await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
