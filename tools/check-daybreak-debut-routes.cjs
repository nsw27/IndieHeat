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
   const next=()=>p.locator('#choices button[data-primary="cont"]:visible').first().click();
   for(const route of ['walk','work','medical']){
    await p.evaluate(route=>{
     s=freshState();s.scene=story.findIndex(sc=>sc.loc==='The Line');
     const sc=story[s.scene];Object.assign(s,{name:'Sam',ringName:'Sam',babyfaceNamed:true,bod:68,mon:120,rp:30,ow:7,stageSeen:sc.stage,step:sc.steps.findIndex(st=>st.label==='The line')});
     if(route==='medical'){s.f.ringMedicalSite='neck';s.injuries={neck:8};}
     showScreen('play');buildTimeline();show();finishTyping();
    },route);
    const work=p.getByRole('button',{name:/work the debut/i});
    const walk=p.getByRole('button',{name:/take your name off the card/i});
    const medical=p.getByRole('button',{name:/tell the ref you’re not cleared/i});
    const choice=route==='work'?work:route==='walk'?walk:medical;
    assert.equal(await work.count(),route==='medical'?0:1);
    assert.equal(await walk.count(),route==='medical'?0:1);
    if(route==='work')assert.match(await work.innerText(),/unpaid, non-title singles/i);
    const fit=await choice.boundingBox();assert.ok(fit&&fit.y>=0&&fit.y+fit.height<=height+1);
    await choice.click();
    for(let j=0;j<7;j++){
     const done=await p.evaluate(()=>!!s.res||s.q?.[s.qi]?.t==='res');
     if(done)break;
     await next();await p.evaluate(()=>finishTyping());
    }
    await p.reload();await p.locator('#contBtn').click();
    const result=await p.evaluate(()=>{
     const read=()=>[s.mon,s.rp,s.ow,!!s.f.didshow,!!s.f.lineHeld,!!s.f.daybreakMedicalWithdrawal];
     const initial=read(),after=johnnyLaunchAftermath(s);
     return {initial,bouts:after.filter(beat=>beat.t==='bout').map(beat=>beat.opp),text:after.map(beat=>beat.txt).join(' ')};
    });
    assert.deepEqual(result.initial,[120,route==='walk'?33:route==='work'?26:30,route==='walk'?17:7,route==='work',route==='walk',route==='medical']);
    assert.deepEqual(result.bouts,route==='work'?['Lucky Lachlan']:[]);
    if(route==='medical')assert.match(result.text,/You don’t have a match to show/);
    if(route==='walk')assert.match(result.text,/Somebody’s folded your name out of sight/);
    if(route==='work')assert.match(result.text,/Four minutes, booked finish/);
   }
   const copy=await p.evaluate(()=>{
    const st=story.find(sc=>sc.loc==='One More Saturday').steps;
    return [st[0].txt({f:{limitedDates:true,didshow:true,daybreakMedicalWithdrawal:true}}),st[1].txt({f:{didshow:true}})];
   });
   assert.doesNotMatch(copy[0],/saw footage/i);
   assert.match(copy[1],/debut against Lucky/i);
   assert.deepEqual(errors,[]);
   await ctx.close();
   console.log(width+'×'+height+': walk, work and medical withdrawal remain separate and reload.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
