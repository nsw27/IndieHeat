const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  for(const [width,height] of [[1366,768],[1280,720],[1024,576],[1280,480]]){
   const ctx=await browser.newContext({viewport:{width,height},offline:true,reducedMotion:'reduce'}),p=await ctx.newPage(),errors=[];
   p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.message));
   await p.goto(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast');
   for(const cash of [0,89,90,170]){
    await p.evaluate(cash=>{
     s=freshState();s.scene=story.findIndex(sc=>sc.loc==='The Line');
     const sc=story[s.scene];Object.assign(s,{name:'Sam',ringName:'Sam',babyfaceNamed:true,bod:65,mon:cash,stageSeen:sc.stage,step:sc.steps.findIndex(st=>st.label==='The webseries')});
     showScreen('play');buildTimeline();show();finishTyping();
    },cash);
    const camera=p.getByRole('button',{name:/pay her yourself/i});
    assert.equal(await camera.isDisabled(),cash<90);
    if(cash<90)assert.match(await camera.innerText(),new RegExp('need \\$90, you have \\$'+cash,'i'));
    else assert.match(await camera.innerText(),new RegExp('\\$'+(cash-90)+' left'));
    const phone=p.getByRole('button',{name:/film the finish on a phone/i});
    await (cash>=90?camera:phone).click();
    const left=cash>=90?cash-90:cash;
    assert.equal(await p.evaluate(()=>s.mon),left);
    for(let j=0;j<3;j++){
     await p.locator('#choices button[data-primary="cont"]:visible').first().click();
     await p.evaluate(()=>finishTyping());
    }
    const lights=p.getByRole('button',{name:/hire lights and borrow posts/i});
    assert.equal(await lights.isDisabled(),left<80);
    if(left>=80)assert.match(await lights.innerText(),new RegExp('\\$'+(left-80)+' left'));
    else assert.match(await lights.innerText(),new RegExp('need \\$80, you have \\$'+left,'i'));
    for(const card of await p.locator('#choices button.choice-btn').all()){
     const b=await card.boundingBox();
     assert.ok(b&&b.y>=0&&b.y+b.height<=height+1,'Light choice overflow '+JSON.stringify({cash,left,width,height,b,text:await card.innerText()}));
    }
    const cancel=p.getByRole('button',{name:/tell the venue the ring isn’t coming/i});
    assert.match(await cancel.innerText(),/deposit Robby paid/i);
    const concede=p.getByRole('button',{name:/let him bring the lights/i});
    await (left>=80?lights:cash===0?cancel:concede).click();
    const expected=[left>=80?left-80:left,cash>=90,cash<90,left>=80,left<80&&cash!==0,cash===0];
    const read=()=>p.evaluate(()=>[s.mon,!!s.f.warOwned,!!s.f.warSplit,!!s.f.charitySalvaged,!!s.f.charityLeverage,!!s.f.charityCalled]);
    assert.deepEqual(await read(),expected);
    await p.reload();await p.locator('#contBtn').click();
    assert.deepEqual(await read(),expected);
   }
   assert.deepEqual(errors,[]);
   await ctx.close();
   console.log(width+'×'+height+': camera and lighting prices, ownership, and reload agree.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
