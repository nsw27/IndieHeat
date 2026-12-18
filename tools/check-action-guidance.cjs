const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const url=process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href;
const run=(p,fn,...args)=>p.evaluate(fn,args[0]);
async function timing(page,input,tag='pin') {
  await run(page,tag=>runTimingBeat($('choices'),'Press when the needle reaches gold.',()=>{}, {tag,speed:4,zone:[.16,.84]}),tag);
  const btn=page.locator('.timing-hit'), beat=page.locator('.timing-beat');
  if(input==='mouse'){
    await btn.hover();
    await page.mouse.down();
    assert.equal(await beat.getAttribute('data-ready'),'true','Starts on mouse-down');
    await page.mouse.up();
  }else if(input==='pad'){
    await page.waitForTimeout(40);
    await run(page,()=>{window.padButton=true;});
    await page.waitForFunction(()=>document.querySelector('.timing-beat').dataset.ready==='true');
    await run(page,()=>{window.padButton=false;});
    await page.waitForTimeout(40);
  }else{await page.keyboard.down('Space');assert.equal(await beat.getAttribute('data-ready'),'true');await page.keyboard.up('Space');}
  assert.equal(await beat.getAttribute('data-quality'),null,'Release did not score');
  await page.waitForSelector('.timing-beat[data-hit-window]');
  if(input==='mouse')await page.mouse.down();
  else if(input==='pad')await run(page,()=>{window.padButton=true;});
  else await page.keyboard.down('Space');
  await page.waitForSelector('.timing-beat[data-result=hit]');
  const frozen=await page.locator('.timing-marker').evaluate(el=>el.style.left);
  await page.waitForTimeout(430);
  assert.equal(await page.locator('.timing-marker').evaluate(el=>el.style.left),frozen);
  if(input==='mouse')await page.mouse.up();
  else if(input==='pad')await run(page,()=>{window.padButton=false;});
  else await page.keyboard.up('Space');
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
 try{
  for(const [width,height,reducedMotion] of [[1366,768,'no-preference'],[1280,480,'no-preference'],[1024,576,'reduce']]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(()=>{
     window.padButton=false;
     Object.defineProperty(navigator,'getGamepads',{value:()=>[{index:0,connected:true,mapping:'standard',axes:[0,0],buttons:Array.from({length:17},(_,i)=>({pressed:i===0&&window.padButton}))}]});
   });
   await p.goto(url);
   await run(p,()=>{
    s=freshState();const index=story.findIndex(sc=>sc.stage===4);
    Object.assign(s,{name:'Sam',ringName:'Bushido',babyfaceNamed:true,mon:160,bod:85,stageSeen:4,scene:index,step:0});
    const it=makeBout({opp:'Cal Mercer',caller:'veteran',finish:'loss',venue:'bcw',ctx:{loc:'Club show',place:'In the ring',bg:'hall'}});
    Object.assign(it.b,{format:'feature',phase:2,sixBeat:true,wind:4,trust:3,ropeRunEnabled:true,reboundRun:'incoming',bushidoGear:true});
    s.q=[it];s.qi=0;showScreen('play');buildTimeline();show();
   });
   const next=p.locator('.move-slide-next');
   const confirm=p.locator('.move-slide-confirm');
   await next.waitFor();
   const motion=el=>el.evaluate(el=>getComputedStyle(el).animationName);
   const animate=reducedMotion==='no-preference';
   assert.equal(await motion(next),animate?'ih-browse-cue':'none');
   assert.equal(await motion(next.locator('span')),animate?'ih-arrow-throb':'none');
   assert.equal(await motion(confirm),animate?'ih-confirm-cue':'none');
   const call=await confirm.getAttribute('aria-label');
   await next.click();
   assert.notEqual(await confirm.getAttribute('aria-label'),call,'Arrow changed selected move');
   await run(p,()=>{
     const choices=$('choices');choices.replaceChildren(contButton('Continue',()=>{}));
     delete choices.dataset.callDeck;delete choices.dataset.moveSpread;
     holdBoutExchange(s.q[s.qi],choices.querySelector('button'),1600);
   });
   const cont=p.locator('#choices [data-primary=cont]');
   assert.equal(await cont.textContent(),'Watch the exchange…');
   assert.equal(await motion(cont),'none');
   await p.locator('#choices [data-primary=cont]:enabled').waitFor();
   assert.equal(await cont.textContent(),'Continue');
   assert.equal(await motion(cont),animate?'ih-confirm-cue':'none');
   await timing(p,'mouse','');
   await timing(p,'key');
   await timing(p,'pad','promo');

   // A paused pin does not silently keep sweeping behind the notebook.
   await run(p,()=>runTimingBeat($('choices'),'Pin on gold',()=>{}, {tag:'pin',speed:3}));
   await p.keyboard.press('Enter');
   await p.waitForSelector('.timing-beat[data-hit-window]');
   await p.keyboard.press('Escape');
   await p.waitForSelector('#careerNotebook[open]');
   await p.waitForTimeout(40);
   const marker=p.locator('.timing-marker');
   const paused=await marker.evaluate(el=>el.style.left);
   await p.waitForTimeout(480);
   assert.equal(await marker.evaluate(el=>el.style.left),paused);
   await run(p,()=>$('careerNotebook').close());
   // A formerly release-triggered top-rope move scores as soon as pressed.
   await run(p,()=>runCrossbodyCue($('choices'),s.q[s.qi],()=>{},()=>{}));
   const leap=p.locator('.crossbody-go');
   await leap.hover();
   await p.mouse.down();
   assert.equal(await p.locator('.crossbody-beat').getAttribute('data-pose'),'waiting');
   await p.mouse.up();
   await p.waitForSelector('.crossbody-beat[data-pose=turn]');
   await p.mouse.down();
   assert.equal(await p.locator('.crossbody-beat').getAttribute('data-pose'),'hit');
   await p.waitForTimeout(600);
   await p.mouse.up();
   await run(p,()=>runComebackClap($('choices'),()=>{},{gap:210}));
   await p.keyboard.down('Space');
   assert.equal(await p.locator('.clap-beat').getAttribute('data-phase'),'counting');
   await p.keyboard.up('Space');
   // Trigger the scoring key in the browser when GO is painted, avoiding
   // automation transport latency inside this half-second reaction window.
   await run(p,()=>new Promise((resolve,reject)=>{
     const beat=document.querySelector('.clap-beat');
     const key=beat.querySelector('.clap-go');
     const watcher=new MutationObserver(()=>{
       if(beat.dataset.phase!=='go')return;
       watcher.disconnect();
       clearTimeout(deadline);
       key.dispatchEvent(new KeyboardEvent('keydown',{key:' ',bubbles:true,cancelable:true}));
       resolve();
     });
     const deadline=setTimeout(()=>{watcher.disconnect();reject(Error('No clap cue'));},2400);
     watcher.observe(beat,{attributes:true,attributeFilter:['data-phase']});
   }));
   const clap=await p.locator('.clap-beat').evaluate(e=>({...e.dataset}));
   assert.equal(clap.result,'hit',JSON.stringify(clap));
   assert.deepEqual(errors,[]);
   console.log(width+'x'+height+' '+reducedMotion+': browse / confirm / continue cues, mouse & keyboard down, controller rising edge, pause freeze, crossbody and clap');
   await p.close();
  }
 }finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
