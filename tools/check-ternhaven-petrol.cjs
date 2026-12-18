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
   for(const [cash,chosen,left] of [[59,3,59],[60,0,0],[80,1,0],[100,2,20]]){
    await p.evaluate(cash=>{
     s=freshState();s.scene=story.findIndex(sc=>sc.loc==='Ternhaven');
     const sc=story[s.scene];
     Object.assign(s,{name:'Sam',ringName:'Sam',babyfaceNamed:true,mon:cash,bod:74,rp:20,ow:4,monthN:4,stageSeen:sc.stage,step:sc.steps.findIndex(st=>st.label==='Petrol money')});
     s.f.recoveryStory=true;
     showScreen('play');buildTimeline();show();finishTyping();
    },cash);
    const cards=p.locator('#choices button.choice-btn');
    assert.equal(await cards.count(),4);
    for(const [i,cost] of [[0,60],[1,80],[2,80]]){
     const card=cards.nth(i);
     assert.equal(await card.isDisabled(),cash<cost);
     if(cash>=cost) assert.match(await card.innerText(),new RegExp('\\$'+(cash-cost)+' left'));
    }
    const fit=await cards.nth(chosen).boundingBox();
    assert.ok(fit&&fit.y>=0&&fit.y+fit.height<=height+1);
    await cards.nth(chosen).click();
    for(let i=0;i<2;i++){
     const isResult=await p.evaluate(()=>Boolean(s.res||s.q?.[s.qi]?.t==='res'));
     if(isResult)break;
     await p.locator('#choices button[data-primary="cont"]').click();
     await p.evaluate(()=>finishTyping());
    }
    assert.equal(await p.evaluate(()=>s.mon),left);
    await p.reload();await p.locator('#contBtn').click();
    assert.equal(await p.evaluate(()=>s.mon),left);
    if(chosen===1){
     await p.locator('#choices button[data-primary="cont"]').click();
     await p.evaluate(()=>finishTyping());
     const ask=p.getByRole('button',{name:/ask him to transfer his share now/i});
     assert.match(await ask.innerText(),/get \$20 back.*Shane’s share is still unpaid/i);
     await ask.click();
     for(let i=0;i<2;i++){
      await p.evaluate(()=>finishTyping());
      await p.locator('#choices button[data-primary="cont"]').click();
     }
     assert.equal(await p.evaluate(()=>s.mon),20);
    }
    if(chosen===3)assert.equal(await p.evaluate(()=>s.f.fuelSatOut),true);
   }
   assert.deepEqual(errors,[]);
   await ctx.close();
   console.log(width+'×'+height+': fuel thresholds, projected balance, reload, and repayment agree.');
  }
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
