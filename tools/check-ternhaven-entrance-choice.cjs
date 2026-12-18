const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  for(const [width,height] of [[1366,768],[1280,720],[1024,576],[1280,480]]){
   const ctx=await browser.newContext({viewport:{width,height},offline:true,reducedMotion:'reduce'});
   const p=await ctx.newPage(),errors=[];
   p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.message));
   await p.goto(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast');
   for(const route of ['dance','reset']){
    await p.evaluate(()=>{
     s=freshState();s.scene=story.findIndex(sc=>sc.loc==='The Locals');
     const sc=story[s.scene];Object.assign(s,{name:'Sam',ringName:'Sam',babyfaceNamed:true,bod:74,ca:12,mon:120,monthN:4,stageSeen:sc.stage,step:sc.steps.findIndex(st=>st.post?.entranceRib)});
     s.f.entranceRibSeen=true;s.f.heldline=true;
     s.q=[{t:'entrance-rib',ctx:ENTRANCE_RIB_CTX}];s.qi=0;
     showScreen('play');buildTimeline();show();finishTyping();
    });
    const dance=p.locator('#choices button.choice-btn').filter({hasText:/grab robby and dance/i});
    const reset=p.locator('#choices button.choice-btn').filter({hasText:/ask for your usual music/i});
    assert.match(await dance.innerText(),/\+1 Crowd Appeal.*\+2 Opening Crowd.*Clap Robby/is);
    assert.match(await reset.innerText(),/\+1 Starting Trust.*No entrance crowd boost/i);
    for(const card of [dance,reset]){
     const b=await card.boundingBox();
     assert.ok(b&&b.y>=0&&b.y+b.height<=height+1,'Entrance card fully visible');
    }
    await (route==='dance'?dance:reset).click();
    for(let i=0;i<4;i++){
     if(await p.evaluate(()=>s.q?.[s.qi]?.t==='bout'))break;
     await p.locator('#choices button[data-primary="cont"]:visible').first().click();
     await p.evaluate(()=>finishTyping());
    }
    const read=()=>p.evaluate(()=>{
     const it=s.q?.[s.qi];return [it?.t,s.ca,it?.b?.heat,it?.b?.trust,it?.b?.finish,it?.t==='bout'&&tagOptions(it.b).some(o=>o[0]==='pair-encore')];
    });
    assert.deepEqual(await read(),route==='dance'?['bout',13,2,2,'win',true]:['bout',12,0,3,'win',false]);
    await p.reload();await p.locator('#contBtn').click();
    assert.deepEqual(await read(),route==='dance'?['bout',13,2,2,'win',true]:['bout',12,0,3,'win',false]);
   }
   assert.deepEqual(errors,[]);
   await ctx.close();
   console.log(width+'×'+height+': entrance options remain distinct and resume with the promised opening effects.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
