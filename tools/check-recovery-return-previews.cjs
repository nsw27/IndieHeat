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
   for(const [choice,reward] of [
    [/send a seated promo/i,/\+1 Crowd/],
    [/record an angle with Robby/i,/\+1 Trust/],
    [/insist on recording/i,/no match on the first card back/i]
   ]){
    await p.evaluate(()=>{
     s=freshState();s.scene=story.findIndex(sc=>sc.loc==='Ternhaven');
     const sc=story[s.scene];
     Object.assign(s,{name:'Sam',ringName:'Sam',babyfaceNamed:true,mon:115,bod:74,monthN:4,stageSeen:sc.stage,step:sc.steps.findIndex(st=>st.label==='Petrol money')});
     s.f.recoveryStory=true;
     s.q=[{t:'recovery-story',part:'away',ctx:{loc:'Home',place:'Time away',bg:'home'}}];s.qi=0;
     showScreen('play');buildTimeline();show();finishTyping();
    });
    const card=p.locator('#choices button').filter({hasText:choice});
    assert.match(await card.innerText(),reward);
    const b=await card.boundingBox();
    assert.ok(b&&b.y>=0&&b.y+b.height<=height+1,'Choice fully visible');
    await card.click();
    for(let n=0;n<3;n++){
     await p.locator('#choices button[data-primary=cont]:visible:enabled').first().click();
     await p.evaluate(()=>finishTyping());
    }
    await p.reload();await p.locator('#contBtn').click();
    await p.evaluate(()=>finishTyping());
    const match=p.locator('#choices button').filter({hasText:/work one short heel match/i});
    const push=choice.source.includes('insist');
    assert.equal(await match.count(),push?0:1);
    if(push){
     assert.match(await p.locator('#dialogue').innerText(),/match isn’t on the table.*mic is/i);
     await p.getByRole('button',{name:/Take the microphone, not the match/i}).click();
     assert.equal(await p.evaluate(()=>s.q[s.qi].head),'They still know your voice');
    }else{
     assert.match(await match.innerText(),/Unpaid.*Tex gets the agreed pin/i);
     await match.click();
     const booked=await p.evaluate(()=>{
      const b=s.q.find(i=>i.t==='bout').b;return [b.heat,b.trust,b.finish,b.restricted];
     });
     assert.deepEqual(booked,choice.source.includes('seated')?[2,2,'loss',true]:[1,3,'loss',true]);
    }
    assert.equal(await p.evaluate(()=>s.mon),115);
   }
   assert.deepEqual(errors,[]);
   await ctx.close();
   console.log(width+'×'+height+': recovery promises match the booked comeback and mic-only path after reload.');
  }
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
