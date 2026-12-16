const assert=require('node:assert/strict'),{chromium}=require('playwright');
const {resolve}=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{for(const [width,height] of [[1366,768],[1024,576],[390,844]]){
   const p=await b.newPage({viewport:{width,height},reducedMotion:'reduce'});
   p.setDefaultTimeout(7500);
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   const stage=(part,contact='promo')=>p.evaluate(({part,contact})=>{
     s=freshState();Object.assign(s,{name:'Andrew',ringName:'River King',babyfaceNamed:true,
       scene:story.findIndex(sc=>sc.loc==='Ternhaven'),stageSeen:6,bod:65,mon:300});
     s.step=story[s.scene].steps.findIndex(st=>st.label==='Petrol money');
     s.f.recoveryStory=true;s.f.recoveryContact=contact;
     s.q=storyRecoveryOpening();s.qi=s.q.findIndex(x=>x.part==='week1');
     if(part==='return') {s.q=[{t:'recovery-story',part:'return',ctx:{loc:'Local hall',place:'A first offer',bg:'hall'}}];s.qi=0;}
     showScreen('play');buildTimeline();updateBars();show();finishTyping();
   },{part,contact});
   const panel=p.locator('.revised-recovery-card');
   await stage('week1');
   assert.match(await panel.locator('[data-edition=old]').innerText(),/River King & Robby/i);
   assert.match(await panel.locator('[data-edition=published]').innerText(),/Robby \+ Partner TBA/i);
   assert.doesNotMatch(await panel.locator('[data-edition=published]').innerText(),/River King|surgery|injury/i);
   for(const im of await panel.locator('img').all())await im.evaluate(img=>img.decode());
   if(process.env.REVISED_SHOT)await p.screenshot({path:'/tmp/ih-revised-card-'+width+'.png'});
   await stage('return');
   assert.match(await p.locator('.recovery-return-card').innerText(),/Four minutes or the mic/i);
   await stage('return','push');
   assert.match(await p.locator('.recovery-return-card').innerText(),/The mic, not a match/i);
   assert.equal(await p.getByRole('button',{name:/Work one short heel match/}).count(),0);

   // Book normally, then enter the recovery review before this month's first date.
   await p.evaluate(()=>{
     s=freshState();
     const scene=story.findIndex(sc=>sc.loc==='Ternhaven');
     Object.assign(s,{name:'Andrew',ringName:'River King',babyfaceNamed:true,scene,step:0,stageSeen:story[scene].stage,
       monthN:2,mode:'month',bod:50,mon:300,injuries:{head:7}});
     s.f.ringMedicalSite='head';s.known={pcyc:true,bcw:true,av:true};
     const offers=[['one','pcyc','First hall show'],['two','bcw','Second hall show'],['three','av','Third hall show']]
       .map(([id,v,name],w)=>({id,v,name,w,vague:false}));
     s.mo={n:2,wk:0,stage:s.stageSeen,offers,picked:offers.map(o=>o.id),played:0,notices:[],intro:'',
       cal:[...offers.map(o=>({show:o.id,gap:null})),{show:null,gap:null}]};
     s.q=[{t:'injury-review',w:0,fromPlanner:true,ctx:{loc:'Medical review',place:'First week',bg:'home'}},{t:'show',w:0},
       {t:'gap',w:1},{t:'show',w:1},{t:'gap',w:2},{t:'show',w:2}];s.qi=0;
     show();finishTyping();
   });
   const review=p.locator('.recovery-dates-receipt');
   const list=()=>review.locator('li').allInnerTexts();
   assert.equal((await list()).length,2);
   assert.doesNotMatch((await list()).join(' '),/Third hall show/);
   await p.getByRole('button',{name:'Get checked and sit out the next dates'}).click();
   assert.match(await review.innerText(),/Removed from your calendar/i);
   assert.equal((await list()).length,2);
   assert.deepEqual(await p.evaluate(()=>s.mo.cal.slice(0,3).map(c=>!!c.recoveryWithdrawn)),[true,true,false]);
   assert.equal(await p.evaluate(()=>s.mon),300);
   assert.equal(await p.evaluate(()=>validState(loadSave())),true);
   await p.reload();await p.locator('#contBtn').click();
   assert.equal((await list()).length,2,'paid fare and removal are not redetermined after reload');
   await p.getByRole('button',{name:'Continue',exact:true}).click();
   assert.match(await p.locator('#dialogue').innerText(),/not charged fare/);
   assert.equal(await p.evaluate(()=>s.mon),300);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': published card, comeback availability, cancellation and save passed');
   await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
