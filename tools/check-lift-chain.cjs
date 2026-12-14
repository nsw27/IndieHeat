const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height,reduced] of [[1366,768,false],[1024,576,false],[390,844,false],[360,640,true]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:reduced?'reduce':'no-preference'});
   p.setDefaultTimeout(8000);
   const errors=[];p.on('pageerror',err=>errors.push(err.message));
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   const setup=(caller,phase=2,stat={})=>p.evaluate(({caller,phase,stat})=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:4,scene:story.findIndex(x=>x.stage===4),bod:78,mon:190,sk:20});
    const it=makeBout({opp:{veteran:'Tex Wilde',bully:'Rocco Steel',showboat:'Shane Danger'}[caller],caller,finish:'loss',venue:'bcw',ctx:{loc:'Redgum',place:'Ring',bg:'shed'}});
    Object.assign(it.b,{phase,heat:3,wind:5,trust:3,position:'centre',format:'feature',ring:'standard',...stat});
    s.q=[it];s.qi=0;showScreen('play');buildTimeline();updateBars();show();finishTyping();
   },{caller,phase,stat});
   const firstMove=async key=>{
    const button=p.locator('[data-move="'+key+'"]');
    if(!await button.isVisible()){
     const digit=await button.getAttribute('aria-keyshortcuts');
     assert.ok(digit);
     await p.keyboard.press(digit);
    }
    await button.click();
   };
   const read=()=>p.evaluate(()=>{const b=s.q[0].b;return [b.wind,b.wear,b.last?.move,b.last?.motion,b.last?.result];});
   const done=()=>p.waitForFunction(()=>s.q[0].b.last);
   const judgeFit=async selector=>{
    await p.evaluate(async()=>{await document.fonts.ready;await new Promise(requestAnimationFrame);});
    const clipped=await p.locator(selector+' button:visible').evaluateAll(buttons=>buttons.filter(button=>{
     const r=button.getBoundingClientRect(), c=button.closest('#choices').getBoundingClientRect();
     return r.bottom>Math.min(c.bottom,innerHeight)+2 || r.top<c.top-2;
    }).map(el=>el.textContent));
    assert.deepEqual(clipped,[],width+'×'+height+' clipped skills controls');
   };
   await setup('veteran');
   await firstMove('slam');
   assert.match(await p.locator('.lift-load').textContent(),/jumps with you/);
   assert.match(await p.locator('.lift-game .ring-skill-readout').textContent(),/^6 taps/);
   await p.locator('.lift-art img').evaluate(img=>img.decode());
   await judgeFit('.lift-game');
   await p.locator('.lift-press').press('Enter');
   await p.evaluate(()=>{
    const btn=document.querySelector('.lift-press');
    const repeat=new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true,repeat:true});
    if(btn.dispatchEvent(repeat))throw Error('Repeat was allowed');
    btn.click();btn.click();btn.click();btn.click();btn.click();
   });
   await done();assert.deepEqual(await read(),[3,0,'slam','slam',null]);
   await setup('bully');
   await firstMove('slam');
   assert.match(await p.locator('.lift-load').textContent(),/Deadweight/);
   assert.match(await p.locator('.lift-game .ring-skill-readout').textContent(),/^10 taps/);
   await p.evaluate(()=>{for(let i=0;i<10;i++)document.querySelector('.lift-press').click();});
   await done();assert.deepEqual(await read(),[3,2,'slam','slam',null]);
   await setup('bully',2,{wind:3});
   await firstMove('slam');
   assert.match(await p.locator('.lift-game .ring-skill-readout').textContent(),/^11 taps/);
   if(width===1024){
    await p.evaluate(()=>{document.querySelector('.lift-press').click();$('notebookBtn').click();});
    await p.locator('#careerNotebook[open]').waitFor();
    const timer=await p.locator('.lift-game .ring-skill-readout').textContent();
    await p.waitForTimeout(2900);
    assert.equal(await p.locator('.lift-game .ring-skill-readout').textContent(),timer);
    assert.equal(await p.evaluate(()=>s.q[0].b.last),null);
    await p.locator('#notebookClose').click();
    await done();
    assert.deepEqual(await read(),[2,0,'slam','reset',null]);
    assert.match(await p.locator('#ringCue').textContent(),/let him back down/);
   }else{
    await p.getByRole('button',{name:'Continue without timing'}).click();
    await done();assert.deepEqual(await read(),[0,2,'slam','slam',null]);
   }
   await setup('veteran');
   await firstMove('skill-chain');
   await judgeFit('.chain-game');
   assert.deepEqual(await p.locator('.chain-slot').allTextContents(),['1Wrist','2Switch','3Break']);
   await p.getByRole('button',{name:'Ready to repeat'}).click();
   assert.deepEqual(await p.locator('.chain-slot').allTextContents(),['1?','2?','3?']);
   await judgeFit('.chain-game');
   for(const key of ['3','1','2']) await p.keyboard.press(key);
   await done();assert.deepEqual(await read(),[4,0,'skill-chain','strike',null]);
   // Existing saves can resume the resolved call without replaying or paying twice.
   await p.reload();
   await p.locator('#contBtn').click();
   assert.deepEqual(await read(),[4,0,'skill-chain','strike',null]);
   await setup('showboat');
   await firstMove('skill-chain');await p.getByRole('button',{name:'Ready to repeat'}).click();
   await p.locator('[data-chain-key=wrist]').click();
   await done();assert.deepEqual(await read(),[3,0,'skill-chain','strike',null]);
   await setup('bully',1);
   await firstMove('skill-redirect');
   assert.deepEqual(await p.locator('.chain-slot').allTextContents(),['1Lock up','2Switch']);
   await p.getByRole('button',{name:'Use the standard chain'}).click();
   await done();assert.deepEqual(await read(),[4,0,'skill-redirect','lock',null]);
   await p.evaluate(()=>{const b=s.q[0].b;b.phase=3;b.last=null;b.position='centre';renderQ();});
   await firstMove('booked');await p.getByRole('button',{name:'Continue without timing'}).click();
   await done();assert.equal(await p.evaluate(()=>s.q[0].b.last.result.won),false);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+(reduced?' reduced motion':'')+': lift load, clean saves, optional misses, chain memory and agreed finish');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
