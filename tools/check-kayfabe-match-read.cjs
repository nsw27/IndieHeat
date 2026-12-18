const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
 for(const [width,height] of [[1366,768],[1280,480]]){
  const p=await b.newPage({viewport:{width,height}}), errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
  const selector=k=>'#ktvControls [data-move='+k+']', click=k=>p.locator(selector(k)).click();
  const setup=(patch={},player='merc')=>p.evaluate(async ({patch,player})=>{
   if(!$('kayfabe').classList.contains('active'))openKayfabe();
   kayfabeRun=newKayfabe(player,1);
   if(patch.round===11){kayfabeRun.round=11;kayfabeRun.wonQualifier=true;}
   kayfabeAngle(kayfabeRun,'focus');kayfabeBell(kayfabeRun);
   Object.assign(kayfabeRun,{wind:5,momentum:2,other:8,position:'centre',...patch});
   kayfabeRun.active.opponent='rocco';renderKayfabe();
   await Promise.all([...document.querySelectorAll('.ktv-star > img')].map(e=>e.decode()));
  },{patch,player});
  const frame=ms=>p.locator('.ktv-board[data-ring]').evaluate((el,ms)=>{
   for(const a of el.getAnimations({subtree:true})){a.pause();a.currentTime=ms;}
   const visible=node=>Number(getComputedStyle(node).opacity)>.9;
   return [...el.querySelectorAll('.ktv-star')].map(fighter=>[fighter.dataset.corner,...[...fighter.querySelectorAll('[data-beat-cel]')].filter(visible).map(n=>n.dataset.beatCel)]);
  },ms);

  await setup({turn:0,other:8,momentum:1},'crimson');
  await click('strike');
  const turn=await p.evaluate(()=>kayfabeRun.turn);
  assert.deepEqual((await frame(470)).map(r=>r.slice(1)),[['call-first'],['call-sell-early']]);
  assert.deepEqual((await frame(760)).map(r=>r.slice(1)),[[],['call-reply']]);
  assert.ok(await p.locator(selector('recover')).isDisabled());
  await p.locator(selector('recover')).evaluate(el=>el.click());
  assert.equal(await p.evaluate(()=>kayfabeRun.turn),turn,'A rapid key cannot erase the reply');
  await p.waitForFunction(k=>!document.querySelector(k).disabled,selector('recover'));

  await setup({other:0,wind:1,momentum:3});
  assert.ok(await p.locator(selector('signature')).isVisible());
  assert.ok(await p.locator(selector('signature')).isDisabled());
  assert.match(await p.locator(selector('signature')).innerText(),/Needs 2 Stamina/);
  await setup({other:0,wind:3,momentum:3});
  await click('signature');
  assert.equal(await p.locator('.ktv-board[data-ring]').getAttribute('data-chokeslam'),'');
  assert.ok(await p.locator(selector('signature')).isDisabled());
  assert.match(await p.locator(selector('signature')).innerText(),/already used/);
  assert.deepEqual(await p.evaluate(()=>[kayfabeRun.signature,kayfabeRun.wind]),[true,1]);

  await setup({other:2,wind:0,momentum:3,position:'ropes'});
  assert.match(await p.locator(selector('pin')).innerText(),/\+1 Stamina/);
  assert.match(await p.locator(selector('pin')).innerText(),/Rival loses the rope escape/);
  await click('pin');
  assert.deepEqual(await p.evaluate(()=>[kayfabeRun.position,kayfabeRun.wind,kayfabeRun.other]),['centre',1,3]);

  await setup({round:11,other:0,wind:3,momentum:3,rivalResolve:0});
  await click('pin');
  assert.equal(await p.locator('#ktvContent').getAttribute('data-episode'),'recap','The title finale must not skip the closing cover');
  assert.equal(await p.locator('.ktv-copy h2').textContent(),'The cover');
  assert.deepEqual(await p.locator('.ktv-comic-count b').allTextContents(),['ONE!','TWO!','THREE!']);
  await p.waitForFunction(()=>$('ktvContent').dataset.episode==='finale' && !document.querySelector('.ktv-comic-count'));
  assert.deepEqual(errors,[]);await p.close();
  console.log(width+'×'+height+': opponent reply reads before another move, finisher at 0 HP, useful rope reset and full finale count.');
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
