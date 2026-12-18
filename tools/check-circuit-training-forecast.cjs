const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  for(const [width,height] of [[1366,768],[1280,480]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
   const setup=([bod,injuries,mon,sk])=>{startCircuitRun('Alex','Beacon','original'); Object.assign(s,{bod,injuries,mon,sk});
     s.mode='month';s.q=[{t:'gap',w:0,ctx:{loc:'Your Week',place:'First Week',bg:'home'}}];s.qi=0;
     showScreen('play');show();finishTyping();};
   const card=page.locator('#acts [data-k=gym]');
   for(const [state,pattern] of [[[44,{},100,3],/Needs 48 Body · You have 44/],[[75,{back:7},5,3],/Lingering back strain/i]]){
    await page.evaluate(setup,state);
    assert.ok(await card.isDisabled());
    const label=await card.innerText();assert.match(label,pattern);
    assert.doesNotMatch(label,/\+2 Rep|\+1 Skill|−\$10/);
    const rect=await card.boundingBox();
    assert.ok(rect&&rect.y+rect.height<=height+1,JSON.stringify(rect));
    assert.ok(await page.locator('#acts [data-k=light]:enabled').count());
    assert.equal(await page.evaluate(()=>s.mon),state[2]);
   }
   await page.evaluate(setup,[75,{},100,30]);
   assert.ok(await card.isEnabled());
   assert.match(await card.innerText(),/\+2 Rep/);
   assert.doesNotMatch(await card.innerText(),/\+1 Skill|Skill unchanged/);
   await page.evaluate(setup,[75,{},100,3]);
   assert.match(await card.innerText(),/\+1 Skill/);
   await card.click();await page.evaluate(()=>finishTyping());
   assert.deepEqual(await page.evaluate(()=>[s.mon,s.bod,s.sk,s.injuries.elbow]),[90,73,4,2]);
   assert.match(await page.locator('#resultHeading').textContent(),/A full ring session/);
   console.log(width+'×'+height+' Circuit training lock, clear reason, capped and actual rewards.');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
