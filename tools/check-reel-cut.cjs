const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height] of [[1366,768],[1024,576],[390,844],[360,640]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   const begin=(footage,cap=false)=>p.evaluate(({footage,cap})=>{
    s=freshState();
    Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:4,
      scene:story.findIndex(x=>x.stage===4),mon:175,bod:75,rp:25,ca:cap?100:20,monthN:3,mode:'month'});
    s.mo={n:3,stage:4,offers:[],picked:[],cal:Array.from({length:4},()=>({gap:null,show:null})),wk:0,played:0};
    if(footage==='recorded' || footage==='missed'){
      s.known.av=true;
      const bout=makeBout({opp:'Shane Danger',caller:'veteran',finish:'loss',venue:'av',w:0,
        ctx:{loc:'Framehouse',place:'Function room',bg:'show'}});
      Object.assign(bout.b,{phase:2,heat:3,wind:6,trust:4,position:'centre',format:'feature',production:'camera',mediaBrief:true});
      const b=bout.b;
      if(footage==='recorded'){
        if(!wrestleBeat(b,'frame')||b.reelTake!=='frame')throw Error('Comeback was not recorded');
      }
      b.phase=3;b.last=null;b.wind=5;b.position='centre';
      if(!wrestleBeat(b,'booked')||!b.last.result)throw Error('No booked result');
      const [recap]=finishBout(bout,b.last.result);
      if (recap.matchCard.line.includes('Clip ready')!==(footage==='recorded')) throw Error('Recap misreported recorded footage');
    } else s.f.matchHighlights=footage==='legacy'?'clip':'photo';
    s.q=[{t:'gap',w:0}];s.qi=0;
    showScreen('play');buildTimeline();updateBars();show();finishTyping();
    return [s.f.matchHighlights||null,s.matchReel?.shot||null,validState(s)];
   },{footage,cap});
   const view=p.locator('.reel-game'), cut=p.locator('.reel-export');
   const open=async()=>{
    const option=p.locator('[data-k="media"]');
    if(!await option.isVisible())await p.getByRole('button',{name:/Requests & Prep/i}).click();
    for(let page=0;page<5 && !await option.isVisible();page++){
      const next=p.getByRole('button',{name:'More actions',exact:true});
      assert.ok(await next.isVisible()&&await next.isEnabled(),'Footage must be reachable');
      await next.click();
    }
    await option.click();
    await view.waitFor();
   };
   async function visible(){
    const hidden=await view.locator('button').evaluateAll(buttons=>buttons.filter(el=>{
     const b=el.getBoundingClientRect(), c=el.closest('#choices').getBoundingClientRect();
     return b.bottom>innerHeight+1 || b.bottom>c.bottom+1 || b.top<c.top-1 || b.width<10;
    }).map(el=>el.innerText));
    assert.deepEqual(hidden,[],'Reel buttons clipped at '+width+'×'+height);
   }
   assert.deepEqual(await begin('missed'),[null,null,true]);
   assert.equal(await p.locator('[data-k="media"]').count(),0);
   assert.deepEqual(await begin('recorded'),['clip','frame',true]);
   assert.match(await p.locator('.week-goals-jump').textContent(),/Next goal: Get 250 views/);
   await open();await visible();
   assert.equal(await cut.isDisabled(),true);
   const monitor=view.locator('.reel-monitor');
   assert.equal(await monitor.isVisible(),width>=980);
   assert.equal(await monitor.locator('[data-slot="1"]').getAttribute('data-shot'),'');
   assert.match(await view.locator('[data-shot="crowd"] .reel-still').evaluate(el=>getComputedStyle(el).backgroundImage),/framehouse-crowd\.webp|data:image\/webp/);
   assert.match(await view.locator('[data-shot="action"]').textContent(),/Comeback in the lit corner/);
   assert.match(await view.locator('[data-shot="finish"]').textContent(),/You take the fall/);
   const shot=k=>view.locator('[data-shot="'+k+'"]');
   await shot('finish').click(); await shot('crowd').click();
   assert.deepEqual(await monitor.locator('[data-slot]').evaluateAll(els=>els.map(el=>el.dataset.shot)),['finish','crowd']);
   assert.match(await view.locator('[role="status"]').textContent(),/185 views/);
   await view.getByRole('button',{name:/Remove You take the fall/}).click();
   await shot('finish').focus();await p.keyboard.press('Enter');
   assert.match(await view.locator('[role="status"]').textContent(),/410 views/);
   if(width===1366&&process.env.REEL_PREVIEW_SHOT)await p.screenshot({path:process.env.REEL_PREVIEW_SHOT});
   assert.deepEqual(await p.evaluate(()=>[s.ca,s.f.matchHighlights]),[20,'clip']);
   assert.equal(await p.evaluate(()=>validState(JSON.parse(localStorage.getItem(SAVE_KEY)).s)),true);
   if(width===1024) {
    await p.evaluate(()=>{showScreen('title');s=parseSave(localStorage.getItem(SAVE_KEY)).s;renderQ();});
    await view.waitFor();
    assert.equal(await cut.isDisabled(),true);
    await shot('crowd').click();await shot('finish').click();
    if(process.env.SHOTS) await p.screenshot({path:'/tmp/ih-cut-reel.png'});
   }
   await cut.click();await p.waitForFunction(()=>s.q[0].done);
   let after=await p.evaluate(()=>[s.ca,s.careerNumbers.bestVideo,s.f.matchHighlights??null,!!s.matchReel,matchPrepFor(s.mo.cal,0).promo,validState(s)]);
   assert.deepEqual(after,[23,410,null,false,true,true]);
   await p.evaluate(()=>renderQ());
   assert.equal(await p.evaluate(()=>s.ca),23);
   assert.deepEqual(await begin('recorded'),['clip','frame',true]);
   await open();await shot('action').click();await shot('crowd').click();
   assert.match(await view.locator('[role="status"]').textContent(),/\+2 Crowd Appeal · \+44 followers · 320 views/);
   await view.getByRole('button',{name:/Remove The crowd reacts/}).click();
   await shot('finish').click();
   assert.match(await view.locator('[role="status"]').textContent(),/\+6 Crowd Appeal · \+38 followers · 230 views/);
   assert.deepEqual(await p.evaluate(()=>[s.ca,s.f.matchHighlights]),[20,'clip'],'preview must not spend the clip');
   await cut.click();await p.waitForFunction(()=>s.q[0].done);
   assert.deepEqual(await p.evaluate(()=>[s.ca,s.careerNumbers.followers,s.careerNumbers.bestVideo]),[26,38,230]);
   if(width===360){
    assert.deepEqual(await begin('recorded'),['clip','frame',true]);
    await open();await shot('action').click();await shot('crowd').click();await cut.click();
    await p.waitForFunction(()=>s.q[0].done);
    assert.deepEqual(await p.evaluate(()=>[s.ca,s.careerNumbers.followers,s.careerNumbers.bestVideo,validState(s)]),[22,44,320,true]);
    await p.evaluate(()=>renderQ());
    assert.equal(await p.evaluate(()=>s.careerNumbers.followers),44,'chant payout is not repeated on reopening');
   }
   assert.deepEqual(await begin('recorded',true),['clip','frame',true]);
   await open();
   await view.getByRole('button',{name:'For a booker'}).click();
   assert.match(await view.locator('.reel-brief').textContent(),/Marlowe.*Framehouse date/);
   const goodBefore=await p.evaluate(()=>s.rel.av);
   await shot('action').click();await shot('finish').click();
   assert.match(await view.locator('[role="status"]').textContent(),/\+3 Rep · No public post · \+1 Framehouse goodwill/);
   const before=await p.evaluate(()=>s.rp);
   await cut.click();await p.waitForFunction(()=>s.q[0].done);
   after=await p.evaluate(()=>[s.rp,s.ca,s.careerNumbers?.bestVideo??0,s.mo.cal[0].gap,matchPrepFor(s.mo.cal,0).promo,validState(s)]);
   assert.equal(after[0],before+3+(await p.evaluate(()=>s.q[0].e.rp-3)));
   assert.deepEqual(after.slice(1),[100,0,'reel-pitch',false,true]);
   assert.equal(await p.evaluate(()=>s.rel.av),goodBefore+1);
   assert.equal(await p.evaluate(()=>s.mo.offers.length),0,'A pitch does not guarantee or create a booking');
   await p.evaluate(()=>renderQ());
   assert.equal(await p.evaluate(()=>s.rel.av),goodBefore+1,'A resolved pitch never awards goodwill twice');
   if(width===1024){
    assert.deepEqual(await begin('legacy'),['clip',null,true]);
    await open();await view.getByRole('button',{name:'Post the original clip'}).click();
    assert.deepEqual(await p.evaluate(()=>[s.ca,s.careerNumbers.bestVideo]),[24,260]);
    await begin('photo');
    const option=p.locator('[data-k="media"]');
    if(!await option.isVisible())await p.getByRole('button',{name:/Requests & Prep/i}).click();
    for(let page=0;page<5 && !await option.isVisible();page++){
      const next=p.getByRole('button',{name:'More actions',exact:true});
      assert.ok(await next.isVisible()&&await next.isEnabled(),'Footage must be reachable');
      await next.click();
    }
    await option.click();
    assert.deepEqual(await p.evaluate(()=>[s.ca,s.careerNumbers.bestVideo]),[24,0]);
   }
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': earned footage, ordered edit, separate fan/booker rewards and valid saves');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
