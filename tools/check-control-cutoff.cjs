const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height,reduced,booked] of [[1366,768,false,'loss'],[1024,576,false,'win'],[390,844,false,'loss'],[360,640,true,'win']]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:reduced?'reduce':'no-preference'});
   p.setDefaultTimeout(8000);
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   const seed=(wind,phase=1)=>p.evaluate(({wind,phase,booked})=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:4,scene:story.findIndex(x=>x.stage===4),sk:20,bod:80,mon:150});
    const it=makeBout({opp:'Tex Wilde',caller:'veteran',finish:booked,venue:'bcw',ctx:{loc:'Redgum',place:'Ring',bg:'shed'}});
    Object.assign(it.b,{phase,heat:4,wind,trust:3,position:'centre',format:'feature',ring:'standard'});
    s.q=[it];s.qi=0;showScreen('play');buildTimeline();updateBars();show();finishTyping();save();
   },{wind,phase,booked});
   const choose=async key=>{
    const option=p.locator('[data-move="'+key+'"]');
    if(!await option.isVisible())await p.keyboard.press(await option.getAttribute('aria-keyshortcuts'));
    await option.click();
   };
   const state=()=>p.evaluate(()=>{const b=s.q[s.qi].b;return [b.phase,b.wind,b.heat,b.wear,b.controlLostAt??null,b.last?.result??null];});
   const next=async()=>p.getByRole('button',{name:'Next exchange',exact:true}).click();
   const finishMove=()=>p.waitForFunction(()=>s.q[s.qi].b.last);
   const wrong=async()=>{
    await p.getByRole('button',{name:'Play the pattern'}).click();
    await p.locator('.chain-game[data-phase=copy]').waitFor();
    await p.locator('[data-chain-key=hold]').click();
    await finishMove();
   };
   await seed(5);
   await choose('skill-redirect');await wrong();
   assert.deepEqual(await state(),[1,3,3,0,null,null],'First miss costs breath and crowd, but leaves the comeback available');
   await next();await choose('hope-flurry');await finishMove();await next();
   if(await p.locator('[data-move=squeeze-slow]').count()){
    // The safety check is independent of the chain and may appear at 2 Stamina.
    throw Error('Unexpected wrist check before the breathing spend');
   }
   await choose('cut-stick');await finishMove();await next();
   assert.equal((await state())[1],2);
   await choose('skill-chain');await wrong();
   const after=await state();
   assert.equal(after[0],2);assert.equal(after[1],0);assert.equal(after[4],2);assert.equal(after[5],null);
   assert.equal(after[3],1,'Only the prior agreed cutoff cost Body');
   assert.match(await p.locator('#ringCue').textContent(),/CUT OFF · He takes control/);
   assert.equal(await p.locator('#boutArt').getAttribute('data-takeover'),'');
   assert.match(await p.locator('.bout-step[data-step=skipped]').textContent(),/Near fall/);
   await p.reload();await p.locator('#contBtn').click();
   assert.deepEqual(await state(),after);
   await p.getByRole('button',{name:'Go to the short finish'}).click();
   assert.equal((await state())[0],3);
   assert.deepEqual(await p.locator('#choices [data-move]').evaluateAll(nodes=>nodes.map(e=>e.dataset.move)),['safe-singles']);
   await choose('safe-singles');await finishMove();
   assert.equal((await state())[5].won,booked==='win');
   assert.equal((await state())[3],1);
   await p.getByRole('button',{name:'Through the curtain'}).click();
   assert.match(await p.locator('.match-recap').textContent(),/Cut short · Booked result kept/);
   // Spending the last breath on the standard path is not a missed input.
   await seed(2,2); await choose('skill-chain');
   await p.getByRole('button',{name:'Use the standard chain'}).click();await finishMove();
   assert.equal((await state())[1],0);assert.equal((await state())[4],null);
   await next();assert.equal((await state())[0],4);
   // Direct failure also skips a comeback that never started.
   await seed(1); await choose('skill-redirect');await wrong();
   assert.equal((await state())[4],1);
   await p.getByRole('button',{name:'Go to the short finish'}).click();
   assert.equal((await state())[0],3);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': consecutive misses, takeover, saved cutoff, skipped near fall and booked '+booked);
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
