const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height] of [[1366,768],[1024,576],[390,844],[360,640]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:width!==1024?'reduce':'no-preference'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   const begin=(move,finish)=>p.evaluate(({move,finish})=>{
     s=freshState();const scene=story.findIndex(x=>x.stage===4);
     Object.assign(s,{name:'Andrew',ringName:'Bushido',maskName:'Merc',babyfaceNamed:true,stageSeen:4,scene,mon:175,bod:75,mode:'story'});
     const it=makeBout({opp:'WAL Regular',caller:'veteran',finish,venue:'awf',ctx:{loc:'Hall',place:'Ring',bg:'hall'}});
     Object.assign(it.b,{phase:4,heat:3,wind:5,trust:3,position:'centre',format:'feature',ring:'standard',matchLead:false});
     s.q=[it];s.qi=0;showScreen('play');buildTimeline();updateBars();show();finishTyping();
     return matchTimingKind(it.b,move);
   },{move,finish});
   async function play(move,finish,input){
    assert.equal(await begin(move,finish),'nearfall');
    await p.locator('[data-move="'+move+'"]').click();
    const cam=p.locator('.nearfall-beat'), start=p.getByRole('button',{name:'Start the count'});
    const skip=p.getByRole('button',{name:'Continue without timing'});
    await cam.locator('img').evaluate(i=>i.decode());
    for(const item of [cam.locator('.nearfall-panel'),start,skip]) assert.ok(await item.evaluate(el=>{
     const b=el.getBoundingClientRect(), c=el.closest('#choices').getBoundingClientRect();
     return b.bottom<=innerHeight+1 && b.bottom<=c.bottom+1 && b.top>=c.top-1 && b.width>10;
    }), 'Cut-in controls fit at '+width+'×'+height);
    await cam.evaluate(e=>{
     window.nearfallFeedback=[];
     const listen=new MutationObserver(()=>{
      const stamp=e.querySelector('.nearfall-pop').textContent;
      if(stamp) window.nearfallFeedback.push([stamp,e.dataset.count]);
      if(!e.isConnected) listen.disconnect();
     });
     listen.observe(e,{childList:true,subtree:true,attributes:true});
    });
    if(input==='skip') await skip.click();
    else {
     await start.focus(); await p.keyboard.press('Enter');
     const action=cam.locator('.nearfall-hit');
     if(input==='early') await p.keyboard.press('Enter');
     if(input==='pause'){
      await p.waitForFunction(()=>document.querySelector('.nearfall-beat')?.dataset.count==='1');
      await p.keyboard.press('Escape');
      await p.waitForFunction(()=>$('careerNotebook').open);
      await p.waitForTimeout(820);
      assert.equal(await cam.getAttribute('data-count'),'1');
      await p.evaluate(()=>$('careerNotebook').close());
      await action.focus();
     }
     if(input==='clean'||input==='pause'){
      const n=move==='give-two'?'2':'1';
      await p.waitForFunction(n=>document.querySelector('.nearfall-beat[data-live="true"]')?.dataset.count===n,n,{polling:12});
      await p.keyboard.press('Enter');
      assert.deepEqual(await p.evaluate(()=>window.nearfallFeedback[0]),[move==='give-two'?'KICK OUT!':'HOOKED!',n],'Immediate feedback without inventing a count');
     }
    }
    if(input==='late' && move==='take-two'){
     // The stamp must stop promising a playable cue while the ref winds up for two.
     await p.waitForFunction(()=>{
      const e=document.querySelector('.nearfall-beat[data-count="1"][data-live="false"]');
      return e?.querySelector('.nearfall-status').textContent==='Waiting for two…';
     },null,{polling:12});
     await p.keyboard.press('Enter');
     assert.equal(await cam.locator('.nearfall-status').textContent(),'A beat late');
    }
    await p.waitForFunction(()=>s.q[0].b.last);
    const values=await p.evaluate(()=>({heat:s.q[0].b.heat,wind:s.q[0].b.wind,kick:s.q[0].b.last.motion,hidden:$('pinCount').hidden,result:s.q[0].b.last.result}));
    assert.equal(values.kick,move==='give-two'?'near-you':'near-opp');
    assert.equal(values.hidden,input!=='skip','Only play one count');
    assert.equal(values.result,null);
    if(move==='give-two')assert.equal(values.heat,input==='clean'||input==='pause'?6:5);
    else assert.equal(values.wind,input==='clean'?3:2);
    await p.evaluate(()=>{
      const b=s.q[0].b;b.phase=nextBoutPhase(b);b.last=null;wrestleBeat(b,'booked');
    });
    assert.equal(await p.evaluate(()=>s.q[0].b.last.result.won),finish==='win','Booked result stays intact');
   }
   await play('give-two','loss',width===1024?'pause':'clean');
   await play('take-two','win','clean');
   if(width===1024){
    await play('give-two','loss','early');
    await play('take-two','win','late');
    await play('give-two','win','skip');
    if(process.env.SHOTS){
     await begin('give-two','loss'); await p.locator('[data-move="give-two"]').click();
     await p.locator('.nearfall-hit').click();
     await p.waitForFunction(()=>document.querySelector('.nearfall-beat')?.dataset.count==='2');
     await p.screenshot({path:'/tmp/ih-nearfall-count.png',animations:'disabled'});
    }
   }
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': mat cam, keyboard, booked win/loss'+(width===1024?', early/late/skip and pause':''));
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
