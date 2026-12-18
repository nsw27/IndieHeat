const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  for(const [width,height] of [[1366,768],[1280,720],[1024,576],[1280,480]]){
   const ctx=await browser.newContext({viewport:{width,height},offline:true,reducedMotion:'reduce'});
   const p=await ctx.newPage(),errors=[];
   p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.message));
   await p.goto(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast');
   const seed=async (cash,legacy=false)=>p.evaluate(({cash,legacy})=>{
    s=freshState();s.scene=story.findIndex(sc=>sc.loc==='The Locals');
    const sc=story[s.scene];
    Object.assign(s,{name:'Sam',ringName:'Sam',babyfaceNamed:true,mon:cash,bod:75,rp:42,monthN:5,stageSeen:sc.stage,step:sc.steps.findIndex(row=>row.label==='One step from the belt')+Number(legacy)});
    s.f.johnnyTurn=true;
    if(legacy)s.f.gaveJohnnyRoom=true;
    showScreen('play');buildTimeline();show();finishTyping();save();
   },{cash,legacy});
   const next=()=>p.locator('#choices button[data-primary="cont"]:visible:enabled').first().click();
   for(const cash of [79,80]){
    await seed(cash);
    const cards=p.locator('#choices button.choice-btn');
    assert.equal(await cards.count(),4);
    for(let i=0;i<3;i++){
     const card=cards.nth(i);
     assert.equal(await card.isDisabled(),cash<80);
     if(cash<80)assert.match(await card.innerText(),/need \$80, you have \$79/i);
    }
    const pass=p.getByRole('button',{name:/pass on this date/i});
    assert.equal(await pass.isEnabled(),true);
    const fit=await pass.boundingBox();
    assert.ok(fit&&fit.y>=0&&fit.y+fit.height<=height+1);
    await (cash<80?pass:cards.nth(1)).click();
    assert.equal(await p.evaluate(()=>s.mon),cash,'Choosing a plan never charges you before departure');
    await next();
    if(cash<80){
     assert.deepEqual(await p.evaluate(()=>[s.mon,!!s.f.robbyContenderPassed,story[s.scene].loc]),[79,true,'The Champion']);
     assert.match(await p.locator('#dialogue').textContent(),/passed on the singles date/i);
    }else{
     assert.equal(await p.evaluate(()=>s.mon),0);
     await p.reload();await p.locator('#contBtn').click();
     assert.equal(await p.evaluate(()=>s.mon),0,'Fuel isn’t deducted again on reload');
     const expected=await p.evaluate(()=>{
      const it=s.q.find(row=>row.t==='bout');
      const recap=finishBout(it,{won:true,rep:3})[0];
      return [it.opp,it.b.trust,it.b.contenderBilled,!!s.f.wonRobbyContender,!!s.f.careerBeltWon,recap.txt];
     });
     assert.deepEqual(expected.slice(0,5),['Robby',3,true,true,false]);
     assert.match(expected[5],/first in line.*a date isn’t a belt/is);
    }
   }
   await seed(0,true);
   assert.deepEqual(await p.evaluate(()=>[s.mon,!!s.f.robbyContenderPassed,s.q.some(it=>it.t==='bout')]),[0,true,false],'Old unpaid saves don’t silently travel');
   assert.deepEqual(errors,[]);
   await ctx.close();
   console.log(width+'×'+height+': contender booking costs, old save, and title pathway agree.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
