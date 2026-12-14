const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  page.on('dialog',d=>d.dismiss());
  await page.goto(process.env.GAME_URL);
  await page.locator('#startBtn').click();
  await page.locator('#nameIn').fill('Alex');
  await page.locator('#beginBtn').click();
  async function workCanteen(){
   const kitchen=page.locator('.canteen-game');
   const intro=kitchen.getByRole('button',{name:'Work the counter · Untimed'});
   if(!(await intro.isVisible())) return false;
   await intro.click();
   const foods={Nuggets:'nuggets',Chips:'chips',Water:'water'};
   for(let n=1;n<=5;n++){
    const ticket=kitchen.locator('[data-order="'+n+'"]');
    await ticket.waitFor({timeout:5000});
    if(await ticket.getAttribute('aria-pressed')!=='true') await ticket.click();
    const order=await ticket.locator('span').textContent();
    for(const portion of order.split(' + ')){
     const [count,food]=portion.split(' × '), key=foods[food];
     assert.ok(key&&Number(count)>0,order);
     const station=kitchen.locator('[data-food="'+key+'"]');
     if(key!=='water'&&parseInt(await station.locator('small').textContent(),10)<Number(count)){
      await kitchen.locator('[data-batch="'+key+'"]').click();
      await page.waitForFunction(({key,count})=>parseInt(document.querySelector(
       '.canteen-game [data-food="'+key+'"] small')?.textContent,10)>=count,{key,count:Number(count)},{timeout:5000});
     }
     for(let portion=0;portion<Number(count);portion++) await station.click();
    }
    await kitchen.locator('.canteen-serve').click();
    assert.match(await kitchen.locator('.canteen-progress').textContent(),new RegExp('^'+n+' / 5 served'));
   }
   await kitchen.getByRole('button',{name:'Close the window'}).click();
   assert.equal(await page.evaluate(()=>Boolean(s.f.canteenShiftDone)),true);
   return true;
  }
  const beats = new Set(), stages = new Set(), seen = new Map();
  let final;
  for(let i=0;i<1100;i++){
   if(await workCanteen()){beats.add('canteen-shift');continue;}
   const state=await page.evaluate(()=>{
    finishTyping();
    const screen=document.querySelector('.screen.active')?.id;
    const it=s.q?.[s.qi];
    const read=el=>el?.textContent.trim().replace(/\s+/g,' ');
    if(screen==='end') return {done:true,end:read($('endTitle')),stage:s.stageSeen,log:s.log.length};
    if (screen==="chapter") {const saved=readCareer(SAVE_KEY); if(saved)parseSave(saved); $("chBtn").click();return {stage:s.stageSeen,screen};}
    if (screen==='name'){
      $('nameIn').value=identityPrompt==='hood'?'Nightshift':'Bushido';
      $('beginBtn').click(); return {stage:s.stageSeen,screen,identity:identityPrompt};
    }
    const ava=sel=>[...document.querySelectorAll(sel)].filter(el=>!el.disabled&&el.getClientRects().length);
    const snapshot={stage:s.stageSeen,screen,scene:s.scene,step:s.step,qi:s.qi,month:s.monthN,t:it?.t,phase:it?.b?.phase,txt:read($('dialogue'))?.slice(0,100),mode:s.mode,body:s.bod,cash:s.mon};
    let button;
    const untimed=ava('#choices .untimed-choice,#choices .five-count-secondary,#choices .merch-close,#choices button')
      .find(el=>/^(Continue without timing|Untimed(?:: leave early)?|Skip timing|Skip drive(?: · No refund)?|Pack up without selling)$/i.test(read(el)));
    if(untimed) button=untimed;
    else if(s.mode==='board') button=$('lockBtn');
    else {
      const options=ava('#choices .choice-btn,#choices .act');
      if(it?.t==='gap') button=options.find(el=>el.dataset.k===(s.mon < 170?'work':s.bod<50?'rest':'gym')) || options.find(el=>el.dataset.k==='light');
      if(it?.t==='ot') button=options.find(el=>el.dataset.k!=='stay');
      if(it?.t==='bout') button=options.find(el=>/booked|agreed|work to the bell|simple sequence/i.test(el.getAttribute('aria-label') || read(el))) || options.find(el=>el.dataset.tactic==='safe');
      if(it?.t==='course') button=options.find(el=>/Don't pay|Don’t pay|Keep the cash/.test(read(el)));
      if(!button && !it) button=options.find(el=>/^(Pay (for parking|\$\d+)|Take an extra shift|Give up wrestling|Walk away)/.test(read(el))===false);
      button ||= options[0] || ava('#choices button[data-primary="cont"],#choices button.cont').at(0);
    }
    if(!button){
      const others=ava('#choices button').filter(el=>!el.closest('.week-choice-tabs'));
      button=others[0];
    }
    if(!button && document.querySelector('#choices .timing-beat')) return {...snapshot,settling:true};
    if(!button) return {...snapshot,blocked:true};
    const chosen=read(button);
    button.click();
    return {...snapshot,chosen};
   });
   if(state.done){final=state;break;}
   if(state.settling){
    await page.waitForFunction(()=>!document.querySelector('#choices .timing-beat') ||
      [...document.querySelectorAll('#choices button')].some(b=>!b.disabled && b.getClientRects().length));
    continue;
   }
   if(state.blocked)throw new Error('No available action: '+JSON.stringify(state));
   stages.add(state.stage);
   if(state.t)beats.add(state.t);
   const key=JSON.stringify(state), repeats=(seen.get(key)||0)+1;
   if(repeats>4)throw new Error('Loop: '+key);
   seen.set(key,repeats);
   if(i%100===0)console.log(i,state.stage,state.scene,state.chosen||state.screen);
  }
  assert.ok(final, 'No ending reached');
  assert.equal(final.stage,7,'Reached an early ending instead of Chapter 8');
  assert.deepEqual([...stages].sort(),[0,1,2,3,4,5,6,7]);
  await Promise.all([page.waitForNavigation({waitUntil:'load'}), page.locator('#againBtn').click()]);
  await page.getByRole('button',{name:'View career result',exact:true}).click();
  assert.equal(await page.locator('#endTitle').textContent(),final.end);
  assert.equal(await page.locator('#endLog li').count(),final.log);
  await Promise.all([page.waitForNavigation({waitUntil:'load'}), page.locator('#againBtn').click()]);
  await page.locator('#circuitBtn').click();
  await page.locator('#startCircuit').click();
  await page.locator('#nameIn').fill('Alex Circuit');
  await page.locator('#beginBtn').click();
  // Seed only the terminal month for the separate Circuit persistence check.
  await page.evaluate(()=>{
    s.monthN=CIRCUIT_MONTHS;s.circuit.shows=4;s.circuit.venues=['bcw','av','widebay'];
    s.mon=10;s.bod=50;s.mode=null;s.mo=null;s.q=null;s.qi=0;
    show();
  });
  assert.equal(await page.locator('#endTitle').textContent(),'Still getting booked');
  await Promise.all([page.waitForNavigation({waitUntil:'load'}), page.locator('#againBtn').click()]);
  await page.locator('#circuitBtn').click();
  await page.getByRole('button',{name:'View run result',exact:true}).click();
  assert.equal(await page.locator('#endTitle').textContent(),'Still getting booked');
  assert.equal(await page.evaluate(()=>loadSave(SAVE_KEY).completed),true);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({final,stages:[...stages],queueScreens:[...beats]}));
 } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
