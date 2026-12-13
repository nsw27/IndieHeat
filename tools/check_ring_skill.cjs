const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for(const [width,height] of [[1366,768],[390,844]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[]; page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.GAME_URL);
   await page.evaluate(()=>{
    s=freshState();s.name='Ari';s.ringName='North';s.babyfaceNamed=true; s.scene=story.findIndex(sc=>sc.loc==='The Bumps');s.stageSeen=1;
    s.step=story[s.scene].steps.findIndex(st=>st.label==='How hard do you train?');
    buildTimeline();updateBars(null);showScreen('play');show();finishTyping();
   });
   const film=page.getByRole('button',{name:/Film a few reps/});
   assert.match(await film.locator('.choice-impacts').innerText(),/\+3 Skill/);
   await film.click();
   assert.deepEqual(await page.evaluate(()=>[s.sk,s.rp]),[3,10]);
   await page.reload(); await page.locator('#contBtn').click();
   assert.deepEqual(await page.evaluate(()=>[s.sk,s.rp]),[3,10]);
   assert.equal(await page.locator('#row-sk').isVisible(),true);
   await page.evaluate(()=>{
    s.scene=story.findIndex(sc=>sc.stage===4);s.stageSeen=4;s.mode='month';s.monthN=2;s.res=null;s.f.loanFavour='Bring boards';
    s.mo={n:2,stage:4,offers:[],picked:[],wk:0,played:0,cal:[0,1,2,3].map(w=>({w,gap:null,show:null}))};
    s.q=[{t:'gap',w:0},{t:'gap',w:1}];s.qi=0;show();finishTyping();
   });
   const extra=page.getByRole('button',{name:/Requests & prep/}); if(await extra.isVisible())await extra.click();
   const tape=page.locator('#acts [data-k=tape]');
   assert.match(await tape.innerText(),/\+2 Skill/);
   await tape.click();
   assert.deepEqual(await page.evaluate(()=>[s.sk,s.rp]),[5,10]);
   await page.getByRole('button',{name:'Continue',exact:true}).click();
   const train=page.locator('#acts [data-k=gym]');
   await train.click();
   // Month 2, week 2: the coach is with the regulars. The player still learns a little.
   assert.deepEqual(await page.evaluate(()=>[s.sk,s.rp]),[6,10]);
   const seed=async (skill,phase,wind)=>page.evaluate(({skill,phase,wind})=>{
    s.sk=skill;s.bod=80;s.mo.cal[0].show='match';s.mo.offers=[{id:'match',v:'bcw',w:0,name:'Redgum'}];
    const ctx={loc:'Redgum',bg:'shed'};
    const bout=makeBout({opp:'Tex Wilde',caller:'veteran',finish:'loss',venue:'bcw',w:0,ctx});
    Object.assign(bout.b,{phase,wind,trust:2,heat:2,position:'centre'});
    s.q=[bout];s.qi=0;show();finishTyping();
   },{skill,phase,wind});
   const redirect=page.getByRole('button',{name:'Redirect the hold and let him keep control',exact:true});
   const chain=page.getByRole('button',{name:'Chain the wrist escape into a comeback',exact:true});
   await seed(7,1,3); assert.equal(await redirect.count(),0);
   await seed(8,1,0); assert.equal(await redirect.count(),0);
   await seed(8,1,3); assert.match(await redirect.locator('small').innerText(),/8 Skill.*−1 Stamina.*\+1 Trust/);
   await redirect.click();
   assert.deepEqual(await page.evaluate(()=>[s.sk,s.q[0].b.wind,s.q[0].b.trust,s.q[0].b.takenBumps||0]),[8,2,3,0]);
   await seed(17,2,3); assert.equal(await chain.count(),0);
   await seed(18,2,1); assert.equal(await chain.count(),0);
   await seed(18,2,3); assert.match(await chain.locator('small').innerText(),/18 Skill.*−2 Stamina.*\+3 Crowd/);
   await chain.click();
   assert.deepEqual(await page.evaluate(()=>[s.sk,s.q[0].b.wind,s.q[0].b.heat,s.q[0].b.wear]),[18,1,5,0]);
   await page.evaluate(()=>{
    const ctx={loc:'Redgum',bg:'shed'};s.sk=7;
    const bout=makeBout({opp:'Tex Wilde',caller:'veteran',finish:'loss',venue:'bcw',w:0,ctx});
    s.q=[{t:'call',w:0,ctx,bout,fare:offerFare({v:'bcw'})}];s.qi=0;show();
   });
   await page.getByRole('button',{name:'Walk through the match together',exact:true}).click();
   assert.deepEqual(await page.evaluate(()=>[s.sk,s.q[1].b.skill]),[8,8]);
   assert.equal(await page.evaluate(()=>parseSave(JSON.stringify({v:SAVE_V,s:Object.fromEntries(Object.entries(freshState()).filter(([k])=>k!=='sk'))})).s.sk),0);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': Skill gained without Rep, no booking needed for tape, rehearsal unlocks in same bout, stamina/persistent Skill separated.');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
