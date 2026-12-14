const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for (const [width,height] of [[1366,768],[1024,576],[390,844],[360,640]]) {
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   p.setDefaultTimeout(7000);
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   const init=()=>p.evaluate(()=>{
    s=freshState();const scene=story.findIndex(sc=>sc.loc==='The Kitchen');
    Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:5,scene,
      step:story[scene].steps.findIndex(st=>st.label==='Kitchen'),mon:150,bod:75,rp:10});
    showScreen('play');buildTimeline();updateBars();show();finishTyping();
   });
   const box=p.locator('.canteen-game'), active=box.locator('[data-order][aria-pressed="true"]');
   const state=()=>p.evaluate(()=>[s.mon,s.bod,s.rp,!!s.f.canteenShiftDone,validState(s)]);
   const go=()=>p.getByRole('button',{name:/Work the counter. Don’t make it weird/}).click();
   const station=key=>box.locator('[data-food="'+key+'"]');
   const batch=key=>box.locator('[data-batch="'+key+'"]');
   const close=()=>box.getByRole('button',{name:'Close the window'}).click();
   const input={Nuggets:'nuggets',Chips:'chips',Water:'water'};
   async function visible(){
    const bad=await box.locator('button').evaluateAll(buttons=>buttons.filter(el=>{
     const b=el.getBoundingClientRect(),c=el.closest('#choices').getBoundingClientRect();
     return b.top<c.top-1 || b.bottom>Math.min(innerHeight,c.bottom)+1 || b.width<10;
    }).map(el=>el.textContent));
    assert.deepEqual(bad,[],'Controls clipped at '+width+'×'+height);
   }
   async function serve(id) {
    const order=box.locator('[data-order="'+id+'"]');
    if(await order.getAttribute('aria-pressed')!=='true')await order.click();
    const ticket=await active.locator('span').textContent();
    for(const entry of ticket.split(' + ')){
     const [n,food]=entry.split(' × '), key=input[food];
     if(key!=='water'){
      const available=+((await station(key).locator('small').textContent()).match(/^\d+/)||[0])[0];
      if(available<+n){
       if(!(await batch(key).isDisabled()))await batch(key).click();
       await p.waitForFunction(({key,n})=>+document.querySelector('[data-food="'+key+'"] small').textContent.match(/^\d+/)[0]>=n,{key,n:+n});
      }
     }
     for(let j=0;j<+n;j++)await station(key).click();
    }
    await box.locator('.canteen-serve').click();
   }
   await init();await go();await visible();
   assert.deepEqual(await state(),[150,75,10,false,true]);
   await box.getByRole('button',{name:/Untimed/}).click();await visible();
   await active.focus();await p.keyboard.press('w');await p.keyboard.press('s');
   assert.match(await box.locator('[role="status"]').textContent(),/Check the ticket/);
   assert.match(await station('water').locator('small').textContent(),/Bottles ready/);
   assert.match(await station('nuggets').locator('small').textContent(),/^2/);
   await box.getByRole('button',{name:'Clear tray'}).click();
   await station('nuggets').click();
   await active.click();
   assert.match(await box.locator('.canteen-tray').textContent(),/Ticket 1 · 1 of 2 items on tray: 1 × Nuggets/);
   await station('chips').click();
   await box.locator('.canteen-serve').click();
   assert.match(await box.locator('.canteen-progress').textContent(),/^1 \/ 5/);
   await init();await go();await box.getByRole('button',{name:/Untimed/}).click();
   await serve(1);
   if(width===1024){
    await p.evaluate(()=>{showScreen('title');s=parseSave(localStorage.getItem(SAVE_KEY)).s;renderQ();});
    assert.deepEqual(await state(),[150,75,10,false,true]);
    await box.getByRole('button',{name:/Untimed/}).click();
    await serve(1);
   }
   for(let i=2;i<=5;i++)await serve(i);
   assert.match(await box.locator('.canteen-progress').textContent(),/^5 \/ 5 served/);
   await close();assert.deepEqual(await state(),[150,73,13,true,true]);
   await p.evaluate(()=>renderQ());
   assert.deepEqual(await state(),[150,73,13,true,true]);
   if(width===1024){
    await init();await go();await box.getByRole('button',{name:/Start the rush/}).click();
    await batch('nuggets').click();await batch('chips').click();
    await p.keyboard.press('Escape');await p.waitForFunction(()=>$('careerNotebook').open);
    const frozen=await batch('nuggets').textContent(),first=await active.locator('small').textContent();
    await p.waitForTimeout(1150);
    assert.equal(await batch('nuggets').textContent(),frozen);
    assert.equal(await active.locator('small').textContent(),first);
    await p.evaluate(()=>$('careerNotebook').close());
    await box.locator('[data-order="2"]').waitFor();
    await visible();
    assert.ok(await p.locator('#momentPanel img').evaluate(async el=>{
     await el.decode();const r=el.getBoundingClientRect();return r.width>=200&&r.height>=100;
    }),'Canteen artwork is visible beside the game');
    if(process.env.SHOTS)await p.screenshot({path:'/tmp/ih-canteen-rush.png'});
    for(let i=1;i<=5;i++)await serve(i);
    await close();assert.deepEqual(await state(),[150,73,14,true,true]);
    await init();await go();await box.getByRole('button',{name:'Skip service game'}).click();
    assert.deepEqual(await state(),[150,73,12,true,true]);
    await init();await p.getByRole('button',{name:/Get someone else to cover/}).click();
    assert.equal(await box.count(),0);
    assert.deepEqual(await state(),[150,75,10,false,true]);
   }
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': kitchen choices, order accuracy, batch restock, payout and save validation'+(width===1024?', rush and pause':''));
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
