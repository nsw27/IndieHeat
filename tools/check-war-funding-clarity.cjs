const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const url=process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href;

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for(const [width,height] of [[1366,768],[1024,576],[390,844]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];page.on('pageerror',error=>errors.push(error.message));
   await page.goto(url+'?fast');
   const seed=async (loc,label,money)=>page.evaluate(({loc,label,money})=>{
    s=freshState();Object.assign(s,{name:'Alex',ringName:'Bushido',babyfaceNamed:true,mon:money,bod:80});
    Object.assign(s.f,{promoteNext:true,builtLocals:true,tnt:true,hostBacked:true});
    s.scene=story.findIndex(sc=>sc.loc===loc);s.step=story[s.scene].steps.findIndex(st=>st.label===label);s.stageSeen=7;
    showScreen('play');updateBars();buildTimeline();show();finishTyping();
    return ownCardPlan(s);
   },{loc,label,money});
   const btn=name=>page.getByRole('button',{name,exact:typeof name==='string'});
   const words=()=>page.locator('#dialogue').textContent();
   const budget=page.getByRole('group',{name:'WAR budget'});
   const checkFit=async()=>{
    const bounds=await budget.boundingBox();
    assert.ok(bounds && bounds.x>=0 && bounds.x+bounds.width<=width+1);
    assert.equal(await budget.locator(':scope > span').count(),3);
   };
   await seed('Your Own Card','Marlowe’s offer',18);
   assert.equal(await btn(/^Book the hall yourself/).count(),0);
   assert.match(await btn(/^Last resort/).textContent(),/Lose the charity host and Mara Holt.*Smaller card only/);
   await checkFit();
   assert.match(await budget.textContent(),/Cash on hand\$18.*Your deposit\$80\$62 short.*Marlowe’s deposit\$0He keeps the footage/s);
   const earn=btn(/^Turn Marlowe down\. Work until/);
   assert.match(await earn.textContent(),/Earn the missing \$62.*keeps?|Earn the missing \$62.*keep the footage/);
   await earn.click();
   assert.match(await words(),/later Saturday.*transfer the full eighty.*Nobody has to ask Marlowe/s);
   assert.deepEqual(await page.evaluate(()=>[s.mon,s.bod,s.f.clean,!!s.f.marloweShowRights]),[0,76,true,false]);
   await page.reload();await page.locator('#contBtn').click();
   assert.deepEqual(await page.evaluate(()=>[s.mon,s.bod,s.f.clean]),[0,76,true]);
   await btn('Continue').click();
   assert.match(await words(),/She agrees to come back/);
   await seed('Your Own Card','Marlowe’s offer',18);
   await btn(/^Last resort/).click();
   assert.match(await words(),/Mara Holt crosses their name off.*charity host won’t work/);
   assert.deepEqual(await page.evaluate(()=>[s.mon,s.f.marloweShowRights,ownCardPlan(s).confirmed,ownCardPlan(s).lostToMarlowe]),[18,true,['Kip Rainer'],['Mara Holt']]);
   await page.reload();await page.locator('#contBtn').click();
   await btn('Continue').click();
   assert.match(await words(),/I’m not doing another one with him/);
   const fallback=await page.evaluate(()=>{
    const next={...s,mon:200,f:{...s.f,showPath:true},peers:{...s.peers,'Nate Vale':'trusted'}};
    return {plan:ownCardPlan(next),ending:endingFor(next).text};
   });
   assert.deepEqual(fallback.plan.lostToMarlowe,['Nate Vale','Mara Holt']);
   assert.equal(fallback.plan.canRunFull,false);
   assert.match(fallback.ending,/give them Marlowe’s number/);
   await seed('Your Own Card','Marlowe’s offer',100);
   assert.match(await btn(/^Book the hall yourself/).textContent(),/\$20 left after paying/);
   assert.equal(await btn(/^Turn Marlowe down\. Work until/).count(),0);
   assert.equal(await btn(/^Last resort/).count(),0);
   const plan=await seed('Your Show Night','Show night',45);
   assert.ok(plan.confirmed.length>=2 && plan.smallCost<=45 && plan.fullCost>45);
   await checkFit();
   assert.match(await budget.textContent(),/Cash on hand\$45.*Smaller card\$30\$15 left.*Full card\$90\$45 short/s);
   assert.match(await words(),/run smaller now or save for the full card/);
   assert.equal(await btn(/^Scale it back/).isEnabled(),true);
   await btn(/^Postpone it/).click();
   assert.deepEqual(await page.evaluate(()=>[s.mon,s.f.rebookPending,s.f.showRebooks]),[45,true,1]);
   await btn('Continue').click();await btn('Continue').click();
   await btn(/^Keep working until you can pay for the full card/).click();
   await btn('Continue').click();
   assert.equal(await btn(/^Run it/).isEnabled(),true);
   assert.match(await budget.textContent(),/Full card\$90\$30 left/);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': cash shortfalls, independent funding, reload, and postponing for the full card');
   await page.close();
  }
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
