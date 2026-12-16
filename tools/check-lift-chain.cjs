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
   const back=p.getByRole('button',{name:'Back to calls',exact:true});
   for(const move of ['slam','skill-chain']){
    const before=await p.evaluate(()=>JSON.stringify(s.q[0].b));
    await firstMove(move);
    await judgeFit(move==='slam'?'.lift-game':'.chain-game');
    await back.focus();
    await p.keyboard.press('Enter');
    assert.equal(await p.evaluate(()=>JSON.stringify(s.q[0].b)),before,'Backing out must not change the bout');
    assert.equal(await p.evaluate(()=>document.activeElement.dataset.move),move,'Restore focus and reveal the same move');
   }
   await firstMove('slam');
   assert.match(await p.locator('.lift-load').textContent(),/Assisted/);
   assert.match(await p.locator('.lift-game .ring-skill-readout').textContent(),/^0 \/ 8/);
   await p.locator('.lift-art img').evaluate(img=>img.decode());
   await judgeFit('.lift-game');
   await p.locator('.lift-press').press('Enter');
   assert.equal(await back.isVisible(),false,'The lift has started');
   await p.evaluate(()=>{
    const btn=document.querySelector('.lift-press');
    const repeat=new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true,repeat:true});
    if(btn.dispatchEvent(repeat))throw Error('Repeat was allowed');
    for(let i=0;i<7;i++)btn.click();
   });
   await done();assert.deepEqual(await read(),[3,1,'slam','slam',null]);
   await setup('bully');
   await firstMove('slam');
   assert.match(await p.locator('.lift-load').textContent(),/Deadweight/);
   assert.match(await p.locator('.lift-game .ring-skill-readout').textContent(),/^0 \/ 12/);
   await p.evaluate(()=>{for(let i=0;i<12;i++)document.querySelector('.lift-press').click();});
   await done();assert.deepEqual(await read(),[3,2,'slam','slam',null]);
   await setup('bully',2,{wind:3});
   await firstMove('slam');
   assert.match(await p.locator('.lift-game .ring-skill-readout').textContent(),/^0 \/ 13/);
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
   assert.equal(await p.locator('.chain-run i').count(),4);
   assert.equal(await p.locator('.chain-keys button:enabled').count(),0);
   assert.equal(await p.locator('#dbox').isVisible(),false,'The reading panel steps aside during the minigame');
   assert.equal(await p.locator('.chain-announce').evaluate(el=>el.getBoundingClientRect().height),1,'Audible cue labels stay offscreen');
   await p.evaluate(pauseFirst=>{
    window.pastSignals=[];
    const pad=document.querySelector('.chain-keys');
    const observe=new MutationObserver(()=>{
      const signal=pad.querySelector('[data-signal=cue]')?.dataset.chainKey;
      if(signal && window.pastSignals.at(-1)!==signal){
       window.pastSignals.push(signal);
       if(pauseFirst&&window.pastSignals.length===1)$('notebookBtn').click();
      }
    });
    observe.observe(pad,{subtree:true,attributes:true,attributeFilter:['data-signal']});
   },width===1024);
   await p.getByRole('button',{name:'Play the pattern'}).click();
   assert.equal(await back.isVisible(),false,'The chain has started');
   if(width===1024){
    await p.locator('#careerNotebook[open]').waitFor();
    const signal=await p.locator('[data-signal=cue]').getAttribute('data-chain-key');
    await p.waitForTimeout(900);
    assert.equal(await p.locator('[data-signal=cue]').getAttribute('data-chain-key'),signal);
    assert.equal(await p.locator('.chain-keys button:enabled').count(),0);
    await p.locator('#notebookClose').click();
   }
   await p.locator('.chain-game[data-phase=copy]').waitFor();
   const cues=await p.evaluate(()=>window.pastSignals);
   assert.deepEqual(cues.slice(0,3),['wrist','turn','break']);
   assert.equal(cues.length,4);assert.notEqual(cues[3],cues[2]);
   assert.equal(await p.locator('[data-signal=cue]').count(),0);
   await judgeFit('.chain-game');
   for(const key of cues){
     const pad=p.locator('[data-chain-key="'+key+'"]');
     await p.keyboard.press(await pad.getAttribute('aria-keyshortcuts'));
   }
   await done();assert.deepEqual(await read(),[4,1,'skill-chain','strike',null]);
   // Existing saves can resume the resolved call without replaying or paying twice.
   await p.reload();
   await p.locator('#contBtn').click();
   assert.deepEqual(await read(),[4,1,'skill-chain','strike',null]);
   await setup('showboat');
   await firstMove('skill-chain');await p.getByRole('button',{name:'Play the pattern'}).click();
   await p.locator('.chain-game[data-phase=copy]').waitFor();
   await p.locator('[data-chain-key=wrist]').click();
   await done();assert.deepEqual(await read(),[2,0,'skill-chain','lock',null]);
   await setup('bully',1);
   await firstMove('skill-redirect');
   assert.equal(await p.locator('.chain-run i').count(),3);
   await p.getByRole('button',{name:'Use the standard chain'}).click();
   await done();assert.deepEqual(await read(),[4,0,'skill-redirect','lock',null]);
   await p.evaluate(()=>{const b=s.q[0].b;b.phase=3;b.last=null;b.position='centre';renderQ();});
   await firstMove('booked');
   const start=p.getByRole('button',{name:/^Start the count|^Start timing/i});
   if(await start.isVisible())await start.click();
   await p.waitForSelector('.timing-beat[data-ready]');
   await p.locator('.timing-hit').press('Space');
   await done();assert.equal(await p.evaluate(()=>s.q[0].b.last.result.won),false);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+(reduced?' reduced motion':'')+': lift load, clean saves, optional misses, chain memory and agreed finish');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
