const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');

(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
 for(const [width,height] of [[1366,768],[1280,720],[1024,576],[1280,480]]){
  const ctx=await b.newContext({viewport:{width,height},offline:true,reducedMotion:'reduce'});
  const p=await ctx.newPage(),errors=[]; p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast');
  const seed=async (loc,label,mon,bod,flags={})=>p.evaluate(({loc,label,mon,bod,flags})=>{
    s=freshState(); s.scene=story.findIndex(sc=>sc.loc===loc);
    const sc=story[s.scene];
    Object.assign(s,{name:'Sam',ringName:'Sam',babyfaceNamed:true,mon,bod,rp:55,ow:30,monthN:6,stageSeen:sc.stage,step:sc.steps.findIndex(st=>st.label===label)});
    Object.assign(s.f,flags);
    showScreen('play');buildTimeline();show();finishTyping();save();
  },{loc,label,mon,bod,flags});
  const button=rx=>p.getByRole('button',{name:rx}).first();
  const fit=async loc=>{const box=await loc.boundingBox();assert.ok(box&&box.x>=0&&box.y>=0&&box.x+box.width<=width+1&&box.y+box.height<=height+1,JSON.stringify(box));};
  const warFit=async()=>{
    for(const el of await p.locator('#choices > button:visible').all()){
      await fit(el);
      assert.equal(await el.evaluate(e=>{const a=e.getBoundingClientRect(), c=e.parentElement.getBoundingClientRect();return a.bottom<=c.bottom+1}),true,'WAR choices must not require scrolling');
    }
  };
  const next=async()=>{await p.evaluate(()=>finishTyping());await p.locator('#choices button[data-primary="cont"]:visible:enabled').first().click();await p.evaluate(()=>finishTyping());};
  const reload=async()=>{await p.reload();await p.locator('#contBtn').click();await p.evaluate(()=>finishTyping());};
  await seed('One More Saturday','What you can still give',24,22,{limitedDates:true});
  const exactFare=button(/work the short match/i);
  assert.match(await exactFare.innerText(),/\$24 return fuel.*\$0 left/is);
  assert.equal(await exactFare.isEnabled(),true);
  await exactFare.click();await reload();
  assert.equal(await p.evaluate(()=>s.mon),0);
  await seed('One More Saturday','What you can still give',23,22,{limitedDates:true});
  assert.equal(await button(/work the short match/i).isDisabled(),true);
  await fit(button(/postpone the date/i));
  assert.match(await p.locator('#dialogue').textContent(),/no purse.*\$1 short/i);
  await button(/postpone the date/i).click();
  await next();await next();
  await button(/ring back and take the next date/i).click();
  await next();
  await reload();
  assert.deepEqual(await p.evaluate(()=>[s.mon,s.bod,s.f.dateRebooked]),[43,22,true]);
  assert.match(await button(/work the short match/i).innerText(),/booked loss.*no purse.*\$19 left/is);
  await fit(button(/work the short match/i));
  await button(/work the short match/i).click();
  await next();
  assert.deepEqual(await p.evaluate(()=>[s.mon,s.q[s.qi].b.finish]),[19,'loss']);
  await reload();
  assert.equal(await p.evaluate(()=>s.mon),19);
  await seed('Your Own Card','Marlowe’s offer',80,70,{promoteNext:true,showPath:true});
  const needed=await p.evaluate(()=>WAR_HALL_DEPOSIT+ownCardPlan({...s,f:{...s.f,warRingHire:true}}).smallCost);
  const budget=p.getByRole('group',{name:'WAR budget'});
  assert.match(await budget.innerText(),new RegExp('Small card \\+ deposit\\s*\\$'+needed+'\\s*\\$'+(needed-80)+' short'));
  await fit(budget);await warFit();
  await seed('Your Show Night','Show night',0,70,{promoteNext:true,showPath:true,marloweShowRights:true});
  const postpone=button(/postpone it/i);
  assert.match(await postpone.innerText(),/Keeps Marlowe’s deposit, not your cash/i);
  await warFit();
  await postpone.click();
  await next();await next();
  assert.match(await button(/work until the smaller card/i).innerText(),/pay the new \$80 deposit/i);
  await warFit();
  await button(/work until the smaller card/i).click();
  await next();
  await reload();
  const before=await p.evaluate(()=>[s.mon,ownCardPlan(s).smallCost]);
  assert.equal(before[0]-before[1],30);
  await button(/scale it back/i).click();
  await reload();
  assert.deepEqual(await p.evaluate(()=>[s.mon,s.f.smallOwnCard,s.f.warShowBooked]),[30,true,true]);
  assert.deepEqual(errors,[]);
  await ctx.close();
  console.log(width+'×'+height+': local rebooking at 22 Body, single fare, and WAR budget and rebooking verified.');
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
