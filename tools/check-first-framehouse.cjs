const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for(const [width,height] of [[1366,768],[1024,576]]){
   for(const route of ['framehouse-slip','framehouse-short','framehouse-return']){
    const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
    p.setDefaultTimeout(15000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
    await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
    await p.evaluate(()=>{
     s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,bod:78,rp:18,mon:250});
     s.f.oneOffReturnedRing=true;
     s.scene=story.findIndex(sc=>sc.loc==='Marlowe’s Show');s.stageSeen=story[s.scene].stage;
     s.step=story[s.scene].steps.findIndex(st=>st.firstFramehouse);showScreen('play');updateBars();show();finishTyping();
    });
    const next=async (name)=>{await p.getByRole('button',{name:name||'Continue',exact:!name}).click({noWaitAfter:true});await p.evaluate(()=>finishTyping());};
    assert.match(await p.locator('#resultHeading').textContent(),/Fifty dollars/);
    assert.equal(await p.evaluate(()=>s.mon),200);
    await p.evaluate(()=>{s=parseSave(localStorage.getItem(SAVE_KEY)).s;show();finishTyping();});
    assert.equal(await p.evaluate(()=>s.mon),200,'No second debit after reload');
    await next();
    assert.equal(await p.evaluate(()=>s.q[s.qi].b.finish),'loss');
    const call=async move=>{await p.locator('button[data-move="'+move+'"]').click();await p.evaluate(()=>finishTyping());};
    await call(route==='framehouse-slip'?'frame-open':'lock');await next(/^Next exchange/);
    assert.match(await p.locator('#dialogue').textContent(),/forearm lands harder/);
    const deal=await p.evaluate(()=>['framehouse-slip','framehouse-short','framehouse-return'].map(k=>matchChoiceReadout(s.q[s.qi].b,k).impacts));
    assert.ok(deal[0].some(x=>x.name==='Crowd'&&x.value===2));
    assert.equal(deal[1].some(x=>x.name==='Stamina'&&x.value===1),await p.evaluate(()=>s.q[s.qi].b.wind<6));
    assert.ok(deal[2].some(x=>x.name==='Body wear'&&x.value<0));
    assert.equal(await p.locator('button[data-move^=framehouse-]').count(),3);
    await call(route);await next(/^Next exchange/);
    assert.equal(await p.evaluate(()=>!!s.q[s.qi].b.delivered),route==='framehouse-slip');
    await p.evaluate(()=>{
     const it=s.q[s.qi];it.b.pinRoll=0;
     const result=wrestleBeat(it.b,'booked',{delivery:{kind:'timing',quality:'hit'}});
     if(!result || !it.b.last.result)throw Error('Could not play booked finish');
     if(it.b.last.result.won)throw Error('Booked loss changed');
     renderBout(it,true);finishTyping();
    });
    await next(/^Through the curtain/);
    assert.equal(await p.evaluate(()=>!!s.f.framehouseSawTheWork),route==='framehouse-slip');
    assert.equal(await p.evaluate(()=>!!s.matchReel),route==='framehouse-slip');
    await p.waitForFunction(()=>!!$('resultHeading').textContent);
    await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
    if(await p.locator('#careerNotebook[open]').count()) await p.keyboard.press('Escape');
    await next();
    await p.waitForFunction(()=>$('momentPanel').querySelector('img').src.endsWith('framehouse-tape-review.webp') && $('momentPanel').querySelector('img').naturalWidth>1200);
    assert.match(await p.locator('#dialogue').textContent(),route==='framehouse-slip'?/longer slot/:/not|behind the pillar/i);
    assert.equal(await p.locator('#loc').textContent(),'Check the Tape');
    assert.equal(await p.locator('#loc').isVisible(),true);
    const art=await p.locator('#momentPanel').boundingBox(),cta=await p.getByRole('button',{name:'Continue',exact:true}).boundingBox();
    assert.ok(art.height>=210 && art.x+art.width<cta.x && cta.y+cta.height<=height+1,JSON.stringify({art,cta}));
    if(process.env.FRAMESHOTS && route==='framehouse-slip')await p.screenshot({path:'/tmp/ih-first-framehouse-'+width+'.png'});
    if(route==='framehouse-slip'){
      await p.evaluate(()=>{s.q=null;s.qi=0;s.res=null;s.step=story[s.scene].steps.findIndex(st=>st.label==='Stiff');delete s.f.firstFramehouseQueued;show();finishTyping();});
      assert.equal(await p.getByRole('button',{name:/Fire back on a couple of spots/}).isVisible(),true,'Older saves continue along the prior narrated route');
      assert.equal(await p.evaluate(()=>s.mon),200);
    }
    assert.deepEqual(errs,[]);
    await p.close();
   }
   console.log(width+'×'+height+': three approaches, recorded clip/longer slot, unchanged finish, single debit');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
