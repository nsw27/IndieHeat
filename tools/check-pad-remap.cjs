const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const url=process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
 for(const [width,height] of [[1366,768],[1280,480],[390,740]]){
  const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',offline:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(6500);
  await p.addInitScript(()=>{
   const buttons=window.fixtureButtons=Array.from({length:17},()=>({pressed:false,value:0}));
   Object.defineProperty(navigator,'getGamepads',{value:()=>[{index:0,mapping:'standard',connected:true,axes:[0,0],buttons}]});
  });
  await p.goto(url);
  const frames=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  const set=(i,pressed)=>p.evaluate(([i,pressed])=>{fixtureButtons[i].pressed=pressed;},[i,pressed]);
  const press=async i=>{await set(i,true);await frames();await set(i,false);await frames();};
  const modal=p.locator('.controller-mappings[open]');
  const status=()=>modal.locator('.pad-map-status').textContent();
  const accept=modal.locator('[data-remap=accept]');
  const back=modal.locator('[data-remap=back]');
  const verifyFit=async el=>{
   const box=await el.boundingBox();
   assert.ok(box && box.x>=0 && box.y>=0 && box.x+box.width<=width+1 && box.y+box.height<=height+1,JSON.stringify(box));
  };
  await p.locator('#title [data-controller-settings]').click();
  await modal.waitFor();await verifyFit(modal);await verifyFit(modal.locator('[data-pad-done]'));
  // With the first row focused, A begins capture. The same held press
  // cannot become a binding, and swapping with B keeps Back reachable.
  await set(0,true);await frames();
  await modal.locator('[data-remap=accept][data-listening]').waitFor();
  await frames();await set(0,false);await frames();
  assert.match(await status(),/Press a button for/);
  await press(1);
  assert.equal(await accept.locator('kbd').textContent(),'B');
  assert.equal(await back.locator('kbd').textContent(),'A');
  assert.match(await status(),/Back \/ cancel moved to A/);
  assert.equal(await p.locator('#coverModeHeading + .cover-pad-help [data-pad-binding=accept]').textContent(),'B');
  // Unused buttons can be assigned; a D-pad press cancels without undoing.
  await modal.locator('[data-remap=next]').click();await press(7);
  assert.equal(await modal.locator('[data-remap=next] kbd').textContent(),'RT');
  await accept.click();await press(14);
  assert.match(await status(),/Binding unchanged/);
  await modal.locator('[data-pad-test]').click();await press(7);
  assert.match(await status(),/RT · Next move/);
  await press(1);assert.match(await status(),/B · Select \/ timing input/);
  await press(13);assert.match(await status(),/Test finished/);
  // The original A is now Back and closes the mapping modal. A reload
  // cannot restore old prompts or old gameplay dispatch.
  await press(0);await modal.waitFor({state:'hidden'});
  await p.reload();
  assert.equal(await p.locator('.cover-pad-help [data-pad-binding=accept]').textContent(),'B');
  await press(1);await p.locator('#name.active').waitFor();
  await press(1);await p.locator('.controller-keyboard[open]').waitFor();
  assert.match(await p.locator('.controller-key-tip').innerText(),/B select.*A cancel/);
  await press(0);await p.locator('.controller-keyboard').waitFor({state:'detached'});
  await press(0);await p.locator('#title.active').waitFor();
  await p.evaluate(()=>{
   showScreen('play');s=freshState();s.name='Test';window.remapTiming=null;
   runTimingBeat($('choices'),'Pin on gold',(hit,quality)=>window.remapTiming={hit,quality},{tag:'pin',speed:4});
  });
  await press(1);await p.locator('.timing-beat[data-ready=true]').waitFor();
  await p.locator('.timing-marker').evaluate(node=>{node.style.animation='none';node.style.left='calc(50% - 4px)';});
  await p.waitForSelector('.timing-beat[data-hit-window]');
  await press(1);await p.waitForFunction(()=>remapTiming?.hit);
  await p.evaluate(()=>{
   Object.assign(s,{scene:story.findIndex(x=>x.stage===4),ringName:'Bushido',babyfaceNamed:true});
   const it=makeBout({opp:'Tex Wilde',caller:'veteran',venue:'bcw',finish:'win',ctx:{loc:'Club night',place:'In the ring',bg:'hall'}});
   Object.assign(it.b,{phase:0,wind:4,heat:4,trust:3,sixBeat:true,format:'feature',bushidoGear:true,liveMicAnswer:true});
   s.q=[it];s.qi=0;busy=false;renderQ();finishTyping();
  });
  const move=p.locator('#choices .move-slide-confirm');
  await move.waitFor();
  const first=await move.getAttribute('aria-label');
  assert.equal(await p.locator('#choices .move-slide-next kbd').textContent(),'RT');
  await press(5);assert.equal(await move.getAttribute('aria-label'),first);
  await press(7);assert.notEqual(await move.getAttribute('aria-label'),first);
  // Every pause surface reaches the same device-wide bindings.
  await p.evaluate(()=>{showScreen('chapter');openNotebook();});
  await p.locator('#careerNotebook [data-controller-settings]').click();await modal.waitFor();await verifyFit(modal);
  await modal.locator('[data-pad-reset]').click();
  assert.equal(await accept.locator('kbd').textContent(),'A');
  assert.equal(await modal.locator('[data-remap=next] kbd').textContent(),'RB');
  await modal.locator('[data-pad-done]').click();
  assert.equal(await p.locator('#careerNotebook').evaluate(el=>el.open),true);
  await p.evaluate(()=>{$('careerNotebook').close();openKayfabe();kayfabeRun=newKayfabe('merc',0);renderKayfabe();openKayfabePause();});
  await p.locator('#kayfabePause [data-controller-settings]').click();await modal.waitFor();
  await modal.locator('[data-pad-done]').click();
  assert.equal(await p.locator('#kayfabePause').evaluate(el=>el.open),true);
  await p.evaluate(()=>localStorage.setItem('indieheat.controller-bindings.v1','{"accept":15}'));
  await p.reload();
  assert.equal(await p.locator('.cover-pad-help [data-pad-binding=accept]').textContent(),'A');
  assert.deepEqual(errors,[]);
  console.log(width+'×'+height+': pad-only rebinding, collisions, cancel, test, restart, live timing, defaults and both pause menus');
  await p.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
