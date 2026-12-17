const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
  async function start(patch={}){
   await page.evaluate(patch=>{
    openKayfabe();kayfabeRun=newKayfabe('bushido',1);
    kayfabeAngle(kayfabeRun,'focus');kayfabeBell(kayfabeRun);
    Object.assign(kayfabeRun,patch);renderKayfabe();
   },patch);
  }
  async function click(key){await page.locator('#ktvControls [data-move='+key+']').click();}
  async function card(key){return page.locator('#ktvControls [data-move='+key+']').textContent();}
  async function state(){return page.evaluate(()=>({cover:kayfabeRun.cover,body:kayfabeRun.body,phase:kayfabeRun.phase,visual:kayfabeRun.lastVisual,won:kayfabeRun.results.at(-1)?.won,pos:kayfabeRun.position}));}
  async function moment(){return page.locator('.ktv-impact').textContent();}
  const options={counter:'CHARGE STOPPED!',hold:'HOLD APPLIED!',strike:'TRADING SHOTS!',recover:'RIVAL CUTS YOU OFF!'};
  for(const [key,caption] of Object.entries(options)){
   await start();
   if(key==='strike'||key==='recover')assert.match(await card(key),/\+1 Ribs damage/);
   await click(key);assert.equal(await moment(),caption);
  }
  await start();
  for(let i=0;i<6 && !(await state()).cover;i++)await click('recover');
  const pressured=await state();
  assert.ok(pressured.cover && pressured.body>0,'A rival actively covers before zero Health');
  const cover=page.locator('.ktv-star[data-corner=red][data-pose=cover] img');
  await cover.evaluate(img=>img.decode());
  assert.match(await cover.getAttribute('src'),/rocco-cover/);
  assert.match(await card('kickout'),/Stamina/);await click('kickout');
  assert.equal((await state()).visual,'kickout');
  await start();
  while(!(await state()).cover)await click('recover');
  await click('stay');assert.equal((await state()).won,false);
  await start({other:1,momentum:3,signature:true});
  assert.match(await card('pin'),/Decisive cover/);await click('pin');assert.equal((await state()).won,true);
  await start({other:2,momentum:2,rivalResolve:2});
  assert.match(await card('pin'),/Kickout at two/);
  await click('pin');assert.equal(await moment(),'SHOULDER UP!');
  await click('pin');assert.equal(await moment(),'SHOULDER UP!');
  assert.match(await card('pin'),/Decisive cover/);await click('pin');assert.equal((await state()).won,true);
  await start({other:3,momentum:1});
  assert.match(await card('strike'),/\+2 Momentum/);
  assert.match(await card('counter'),/\+1 Momentum/);
  assert.deepEqual(errors,[]);
  console.log('Rocco charges, takes a real cover above zero Health, allows a kickout; all four replies, ribs and low-health trade stakes, immediate and repeated kickouts verified in the live broadcast UI.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
