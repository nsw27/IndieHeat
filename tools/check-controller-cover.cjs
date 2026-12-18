/* Only simulated pad input drives the game. The DOM is read to check results. */
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 try {
 for(const [width,height] of [[1366,768],[1280,480],[390,740]]){
  const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',offline:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(4000);
  await p.addInitScript(()=>{
    const pad=index=>({index,id:'Standard test pad '+index,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))});
    window.testPads=[pad(0),pad(1)];Object.defineProperty(navigator,'getGamepads',{value:()=>testPads});
    Math.random=()=>0;
  });
  const url=process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href;
  await p.goto(url+(url.includes('?')?'&':'?')+'fast=1');
  const control=(i,down,pad=1)=>p.evaluate(([i,down,pad])=>{testPads[pad].buttons[i].pressed=down;},[i,down,pad]);
  const press=async i=>{await control(i,true);await p.waitForTimeout(125);await control(i,false);await p.waitForTimeout(55);};
  const active=()=>p.evaluate(()=>({id:document.activeElement.id,text:document.activeElement.textContent.trim(),...document.activeElement.dataset}));
  const visible=selector=>p.waitForSelector(selector,{state:'visible'});
  const fits=async selector=>{
   const loc=p.locator(selector);
   for(let i=0;i<await loc.count();i++){
    const box=await loc.nth(i).boundingBox();
    assert.ok(box && box.x>=-1 && box.y>=-1 && box.x+box.width<=width+1 && box.y+box.height<=height+1,selector+' clipped '+JSON.stringify(box));
   }
  };
  // Pad two works while pad one is idle. Holding briefly must advance once.
  await press(15);
  assert.equal((await active()).id,'circuitBtn');
  await fits('#title .mode-panel');
  await fits('#title .title-tools button:visible');
  await visible('.cover-pad-help');
  assert.equal(new Set(await p.locator('.cover-mode-caption').evaluateAll(nodes=>nodes.map(e=>getComputedStyle(e).backgroundColor))).size,3);
  await press(0);await visible('#circuitMenu.active');
  await press(0);await visible('#circuitSelect:not([hidden])');
  assert.equal((await active()).circuitWrestler,'original');
  await press(15);
  const pick=await active();assert.ok(pick.circuitWrestler&&pick.circuitWrestler!=='original',JSON.stringify(pick));
  assert.equal(await p.locator('#circuitFeatured').getAttribute('data-fighter'),pick.circuitWrestler);
  await press(0);await visible('#name.active');
  await press(0);await visible('.controller-keyboard[open]');
  await fits('.controller-keyboard[open] .controller-key-actions button');
  await press(1);await p.waitForSelector('.controller-keyboard',{state:'detached'});
  await press(1);await visible('#circuitMenu.active');
  await press(0);await visible('#name.active');
  await press(13);assert.equal((await active()).id,'ringNameIn');
  await press(13);assert.equal((await active()).id,'circuitPath');
  await press(15);assert.equal(await p.locator('#circuitPath').inputValue(),'heat');
  await press(13);
  if((await active()).id!=='beginBtn')await press(14);
  assert.equal((await active()).id,'beginBtn');
  await press(0);await visible('#play.active');
  await press(9);await visible('#careerNotebook[open]');
  await press(15);assert.equal((await active()).id,'returnToTitle');
  await press(0);await visible('#title.active');

  await press(15);assert.equal((await active()).id,'kayfabeBtn');
  await press(0);await visible('#kayfabe.active');
  await press(0);await visible('.ktv-roster');
  await press(1);await visible('#ktvContent[data-episode=intro]');
  await press(0);await visible('.ktv-roster');
  await press(0);
  const k=await active();assert.ok(k.fighter);
  // The committed start has its own button, separate from roster browsing.
  for(let n=0;n<12 && !/Go live|Back to intro/.test((await active()).text);n++)await press(13);
  if((await active()).text==='Back to intro')await press(15);
  assert.match((await active()).text,/Go live as/);
  await press(0);await visible('#ktvContent[data-episode=backstage]');
  await press(9);await visible('#kayfabePause[open]');
  await press(1);await p.waitForSelector('#kayfabePause[open]',{state:'hidden'});
  for(let n=0;n<10 && await p.locator('#ktvContent[data-episode=backstage]').count();n++)await press(0);
  for(let n=0;n<6 && !await p.locator('#ktvControls [data-move]').count();n++)await press(0);
  await visible('#ktvControls [data-move]');
  const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('indieheat.kayfabe.season.v1')));
  const before=await read();
  await press(0);
  assert.notDeepEqual(await read(),before,'A did not play a move');
  await press(9);await visible('#kayfabePause[open]');
  await press(13);
  assert.match((await active()).text,/Save & return/i);
  await press(0);await visible('#title.active');

  await press(14);await press(14);
  assert.equal((await active()).id,'startBtn');
  await press(0);await visible('#name.active');
  await press(0);await visible('.controller-keyboard[open]');
  await press(0);await press(15);await press(0);await press(2);await press(9);
  assert.equal(await p.locator('#nameIn').inputValue(),'Q');
  for(let n=0;n<6 && (await active()).id!=='beginBtn';n++){
   if(n===0)await press(13);else if(n%2)await press(14);else await press(13);
  }
  assert.equal((await active()).id,'beginBtn');
  await press(0);await visible('#chapter.active');
  await press(0);await visible('#play.active');
  await press(9);await visible('#careerNotebook[open]');
  await press(1);await p.waitForSelector('#careerNotebook[open]',{state:'hidden'});
  assert.deepEqual(errors,[]);
  await p.close();
  console.log(width+'×'+height+': controller-only Story name/start/pause, Circuit roster/style/start/save, and Kayfabe wrestler/episode/move/save-to-menu');
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
