const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const url = process.env.GAME_URL || pathToFileURL(resolve(__dirname, '../index.html')).href;

(async () => {
 const browser = await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  const page = await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
  const errors=[]; page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url+'?fast');
  const flag = () => page.evaluate(() => !!s.f.lacedBoots);
  await page.evaluate(() => {
   s=freshState();
   Object.assign(s,{name:'Alex',ringName:'Bushido',babyfaceNamed:true});
   s.scene=story.findIndex(sc=>sc.stage===4);s.step=1;s.stageSeen=4;
   s.q=firstTagOrigin();
   s.qi=s.q.findIndex(it=>it.nm==='Mick “The Rig” Doyle');
   showScreen('play');updateBars();buildTimeline();renderQ();finishTyping();
  });
  assert.match(await page.locator('#dialogue').textContent(),/Could you do the laces/);
  assert.equal(await flag(),false,'Asking is not the same as having been helped');
  await page.getByRole('button',{name:'Continue',exact:true}).click();
  assert.match(await page.locator('#dialogue').textContent(),/You finish the second boot/);
  assert.equal(await flag(),true);
  await page.reload(); await page.locator('#contBtn').click();
  assert.equal(await flag(),true,'The completed favour survives reload');
  const names=await page.evaluate(() => [
   ownCardPlan(s).crew?.name,
   ownCardPlan({...s,f:{oneOffReturnedRing:true}}).crew?.name,
   ownCardPlan({...s,f:{lacedBoots:true}}).crew?.name,
   ownCardPlan({...s,f:{}}).crew,
   ownCardPlan({...s,f:{tnt:true,oneOffReturnedRing:true}}).crew?.name
  ]);
  assert.deepEqual(names,['Mick Doyle','Mick Doyle','Mick Doyle',null,'Crimson Star']);
  assert.deepEqual(errors,[]);
  console.log('Mick’s favour is saved at the lacing scene and recalled at WAR, including older one-off saves');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
