const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  for(const [width,height] of [[1366,768],[1280,480]]){
   const ctx=await b.newContext({viewport:{width,height},offline:true,reducedMotion:'reduce'});
   const p=await ctx.newPage(),errors=[];p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.message));
   await p.goto(pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast');
   const seed=async (mon,bod=31,extras={},loc='Your Own Card',label='Marlowe’s offer')=>p.evaluate(({mon,bod,extras,loc,label})=>{
    s=freshState();s.scene=story.findIndex(sc=>sc.loc===loc);
    const sc=story[s.scene];
    Object.assign(s,{name:'Sam',ringName:'Sam',babyfaceNamed:true,mon,bod,rp:53,ow:31,monthN:5,stageSeen:sc.stage,step:sc.steps.findIndex(st=>st.label===label)});
    Object.assign(s.f,{promoteNext:true,showPath:true});
    Object.assign(s.f,extras.flags||{});Object.assign(s.peers,extras.peers||{});s.tuition=extras.tuition||0;s.ca=extras.crowd||0;
    showScreen('play');buildTimeline();show();finishTyping();save();
   },{mon,bod,extras,loc,label});
   const btn=rx=>p.getByRole('button',{name:rx}).first();
   const fit=async()=>{
    for(const x of await p.locator('#choices > button.choice-btn:visible').all()){
     const box=await x.boundingBox();
     assert.ok(box&&box.y>=0&&box.y+box.height<=height+1,JSON.stringify(box));
     assert.ok(await x.evaluate(e=>e.getBoundingClientRect().bottom<=e.parentElement.getBoundingClientRect().bottom+1));
    }
   };
   const get=fn=>p.evaluate(fn);
   const reload=async()=>{await p.reload();await p.locator('#contBtn').click();await p.evaluate(()=>finishTyping());};
   await seed(0);
   assert.equal(await btn(/buy the gym’s used ring/i).isDisabled(),true);
   assert.equal(await btn(/take extra shifts and buy/i).count(),0);
   await fit();
   const poor=await get(()=>[warRingBudget(s,false,warHireWear(s)),warHireSavings(s),warHireWear(s)]);
   await btn(/save for a paid card/i).click();await reload();
   assert.deepEqual(await get(()=>[s.mon,s.bod,!!s.f.warRingHire,!!s.f.warRingOwned]),[poor[1]-100,31-poor[2],true,false]);
   assert.ok(poor[1]-100>=poor[0].card+poor[0].bills);
   await seed(0,31,{flags:{gymMember:true},tuition:250});
   const [total,bills]=await get(()=>{const b=warRingBudget(s,true);return [b.total,b.bills]});
   assert.equal(bills,360);
   await seed(total-1,31,{flags:{gymMember:true},tuition:250});
   assert.equal(await btn(/buy the gym’s used ring/i).isDisabled(),true);
   await fit();
   await seed(total,31,{flags:{gymMember:true},tuition:250});
   await fit();
   await btn(/buy the gym’s used ring/i).click();await reload();
   assert.deepEqual(await get(()=>[s.mon,!!s.f.warRingOwned,ownCardPlan(s).ringCost]),[total-5100,true,0]);
   await seed(0);
   const base=await get(()=>warRingBudget(s,true).total);
   await seed(base-45);
   assert.equal(await get(()=>warRingShifts(s)),2,'One shift would add hired crew by dropping below 30 Body');
   await fit();
   await btn(/take extra shifts and buy/i).click();await reload();
   const shift=await get(()=>[s.mon,s.bod,!!s.f.warRingOwned,!!s.f.warRingSaved,ownCardPlan(s).crewCost,warRingBudget(s,true)]);
   assert.deepEqual(shift.slice(0,5),[base-45+100-5100,25,true,true,145]);
   assert.ok(shift[0]>=shift[5].card+shift[5].bills);
   // $2,500 is the most the family agreement can cover. A dollar beyond
   // the cap leaves hire available but can't buy the ring.
   const family=/agree together to use part of the emergency fund/i;
   await seed(base-2501);
   assert.equal(await btn(family).count(),0);
   assert.equal(await btn(/book the hall yourself/i).isEnabled(),true);
   await seed(base-2500);
   assert.match(await btn(family).innerText(),/use \$2,500.*at least \$1,500 untouched/is);
   await fit();
   await btn(family).click();await reload();
   assert.deepEqual(await get(()=>[s.mon,s.f.warFamilyDraw,!!s.f.warRingOwned,!!s.f.marloweShowRights]),[base-5100,2500,true,false]);
   for(const [cash,repay] of [[80,0],[175,75],[250,100]]){
    await seed(cash,70,{flags:{warRingOwned:true,warShowBooked:true,warFamilyDraw:2000}},'Your Show Night','Pay the card');
    const pay=btn(/hand out the envelopes/i);
    if(repay)assert.match(await pay.innerText(),new RegExp('Put \\$'+repay+' back'));
    await pay.click();await reload();
    assert.deepEqual(await get(()=>[s.mon,s.f.warFamilyRepaid||0,!!s.f.warEnvelopesPaid]),[cash-repay,repay,true]);
    assert.match(await get(()=>endingFor(s).notes),new RegExp((2000-repay).toLocaleString('en-AU')+' from your wages'));
   }
   await seed(2200,70,{flags:{warRingHire:true,warVenueQuote:true}},'Your Show Night','Show night');
   const [newSmall,newBreakdown]=await get(()=>[ownCardPlan(s).smallCost,[ownCardPlan(s).hallBalance,ownCardPlan(s).ringCost]]);
   assert.deepEqual(newBreakdown,[400,500]);
   assert.match(await btn(/scale it back/i).innerText(),/4 singles matches.*8 wrestlers.*\$400 in envelopes/is);
   assert.deepEqual(await get(()=>[ownCardPlan(s).smallWages,ownCardPlan(s).fullWages]),[400,600]);
   await btn(/scale it back/i).click();await reload();
   assert.equal(await get(()=>s.mon),2200-newSmall,'Show night charges the balance and ring hire exactly once');
   await seed(2200,70,{flags:{warRingHire:true,warVenueQuote:true},peers:{'Nate Vale':'trusted','Cal Mercer':'trusted'}},'Your Show Night','Show night');
   const full=btn(/run it. pay people/i);
   assert.match(await full.innerText(),/6 singles matches.*12 wrestlers.*\$600 in envelopes/is);
   const fullCost=await get(()=>ownCardPlan(s).fullCost);
   await fit();await full.click();await reload();
   assert.equal(await get(()=>s.mon),2200-fullCost);
   await seed(1300,70,{flags:{warRingHire:true}},'Your Show Night','Show night');
   assert.deepEqual(await get(()=>[ownCardPlan(s).hallBalance,ownCardPlan(s).ringCost,warVenueTerms(s).deposit,ownCardPlan(s).smallWages]),[0,75,80,30],'Previous bookings keep the old quoted terms');
   const fans=[];
   for(const crowd of [0,100]){
    await seed(125,70,{crowd,flags:{warRingHire:true,warVenueQuote:true,warShowBooked:true,warDoorCost:1500,warDoorTeam:true}},'Your Show Night','Pay the card');
    const [count,take]=await get(()=>[warDoorCount(s),warDoorTake(s)]);
    fans.push(count);
    assert.match(await btn(/hand out the envelopes/i).innerText(),new RegExp(count+' paid at the door'));
    await btn(/hand out the envelopes/i).click();await reload();
    assert.deepEqual(await get(()=>[s.mon,s.f.warDoorAttendance,s.f.warDoorReceipts,warDoorBalance(s)]),[125+take,count,take,take-1500]);
    assert.match(await get(()=>endingFor(s).notes),new RegExp(count+' paid seats'));
    assert.equal((await get(()=>endingFor(s).text)).includes('no second flyer'),take<1500);
   }
   assert.ok(fans[1]>fans[0],'More Crowd Appeal brings more paying fans');
   assert.deepEqual(errors,[]);
   await ctx.close();
   console.log(width+'×'+height+': $5,000 buy, $1 short, independent hire, bills and extra crew after overtime verified.');
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
