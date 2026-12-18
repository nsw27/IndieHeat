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
   const next=()=>p.locator('#choices button[data-primary="cont"]:visible:enabled').first().click();
   const fit=async card=>{
    const b=await card.boundingBox();
    assert.ok(b&&b.y>=0&&b.y+b.height<=height+1,'Title decision on screen');
   };
   for(const early of [false,true]){
    await p.evaluate(()=>{
     s=freshState();s.scene=story.findIndex(sc=>sc.loc==='The Champion');const sc=story[s.scene];
     Object.assign(s,{name:'Sam',ringName:'Sam',babyfaceNamed:true,bod:65,mon:130,stageSeen:sc.stage,step:sc.steps.findIndex(st=>st.label==='Not yet')});
     s.f.madeDrop=true;showScreen('play');buildTimeline();show();finishTyping();
    });
    const soon=p.getByRole('button',{name:/take the title match on the next card/i});
    const later=p.getByRole('button',{name:/not yet. don’t rush/i});
    assert.match(await p.locator('#dialogue').textContent(),/Connor is still champion/);
    assert.match(await soon.innerText(),/sooner title shot, not a belt/i);
    assert.match(await later.innerText(),/two shows.*Connor keeps the belt/i);
    await fit(soon);await fit(later);
    await (early?soon:later).click();
    if(!early){await next();await next();}
    await p.reload();await p.locator('#contBtn').click();
    assert.deepEqual(await p.evaluate(()=>[!!s.f.tookBeltEarly,!!s.f.heldBelt,!!s.f.careerBeltWon,!!s.f.belt]),[early,!early,false,false]);
    await p.evaluate(()=>{
     s.q=null;s.res=null;s.scene=story.findIndex(sc=>sc.loc==='The Split');
     s.step=story[s.scene].steps.findIndex(st=>st.label==='Loyalty');
     show();finishTyping();
    });
    const walk=p.getByRole('button',{name:/walk with robby/i});
    const stay=p.getByRole('button',{name:/stay and finish the dates/i});
    assert.match(await walk.innerText(),/give up your Ternhaven title programme.*Connor keeps the belt/i);
    assert.match(await stay.innerText(),/keep your Ternhaven dates with Connor/i);
    await fit(walk);await fit(stay);
    await (early?stay:walk).click();
    assert.deepEqual(await p.evaluate(()=>[!!s.f.walked,!!s.f.careerBeltWon]),[!early,false]);
    assert.match(await p.evaluate(()=>s.res.txt),early?/keep the belt off the match/i:/He keeps the belt/i);
   }
   assert.deepEqual(errors,[]);
   await ctx.close();
   console.log(width+'×'+height+': both title bookings and the split match the choices after reload.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
