const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
 for(const [width,height] of [[1366,768],[1280,480]]){
  const p=await b.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));await p.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
  const card=k=>p.locator('#ktvControls [data-move='+k+']');
  const setup=(patch={})=>p.evaluate(patch=>{
   if(!$('kayfabe').classList.contains('active'))openKayfabe();
   kayfabeRun=newKayfabe('merc',1);kayfabeAngle(kayfabeRun,'focus');kayfabeBell(kayfabeRun);
   kayfabeRun.active.opponent='rocco';Object.assign(kayfabeRun,patch);renderKayfabe();
  },patch);
  await setup({wind:5});
  assert.equal(await card('recover').count(),0);
  const immutability=await p.evaluate(()=>{
   const before=JSON.stringify(kayfabeRun);
   return !kayfabeCall(kayfabeRun,'recover')&&JSON.stringify(kayfabeRun)===before;
  });
  assert.ok(immutability);
  await setup({wind:0,momentum:1});
  assert.match(await card('brace').innerText(),/−1 Momentum/);
  assert.doesNotMatch(await card('brace').innerText(),/−\d Health/);
  const body=await p.evaluate(()=>kayfabeRun.body);
  await card('brace').click();
  assert.deepEqual(await p.evaluate(()=>[kayfabeRun.body,kayfabeRun.wind,kayfabeRun.momentum,kayfabeRun.position]),[body,0,0,'centre']);
  await setup({wind:0,momentum:0});
  assert.equal(await card('brace').count(),0,'Cannot defend repeatedly on an empty Momentum meter');
  assert.match(await card('recover').innerText(),/\+2 Stamina/);

  await setup({other:0,wind:0,momentum:0,position:'centre'});
  assert.match(await card('pin').innerText(),/counts three/);
  await card('pin').click();
  assert.equal(await p.evaluate(()=>kayfabeRun.results.at(-1).won),true);
  await setup({other:0,wind:1,momentum:0,position:'centre'});
  assert.match(await card('recover').innerText(),/get back up/);
  assert.match(await card('recover').innerText(),/\+1 Rival Health/);
  await card('recover').click();
  assert.deepEqual(await p.evaluate(()=>[kayfabeRun.body,kayfabeRun.wind,kayfabeRun.other,kayfabeRun.lastVisual]),[body,3,1,'rival-rise']);

  await setup({cover:true,wind:3,momentum:1,body:1});
  assert.match(await card('kickout').innerText(),/−2 Stamina/);
  await card('kickout').click();
  await p.evaluate(()=>{kayfabeRun.body=1;kayfabeRun.turn=2;renderKayfabe();});
  await card('recover').click();
  assert.equal(await p.evaluate(()=>kayfabeRun.cover),true,'A second cover is interactive when there is still a legal escape');
  assert.match(await card('kickout').innerText(),/−3 Stamina/);
  await card('kickout').click();
  assert.deepEqual(await p.evaluate(()=>[kayfabeRun.wind,kayfabeRun.kickouts,kayfabeRun.cover]),[0,2,false]);
  await setup({cover:true,wind:4,position:'ropes'});
  await card('rope').click();
  assert.equal(await p.evaluate(()=>kayfabeKickCost(kayfabeRun)),2,'A rope break does not make the next kick-out more expensive');
  assert.ok(await p.evaluate(()=>{delete kayfabeRun.kickouts;kayfabeRun.escaped=true;kayfabeSave(kayfabeRun);
    const legacy=kayfabeRead();return legacy&&kayfabeKickCost(legacy)===3;}),'Existing saves remain playable');
  assert.deepEqual(errors,[]);await p.close();
  console.log(width+'×'+height+': full-bar rest removed, exhausted brace, low-Momentum KO cover, remount cost and two interactive kick-outs verified.');
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
