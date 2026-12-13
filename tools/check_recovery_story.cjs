const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
 try {
  for(const [width,height] of [[360,640],[1366,768]]) {
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   page.setDefaultTimeout(8000);
   const errors=[]; page.on('pageerror',e=>errors.push(e.message));
   await page.goto((process.env.GAME_URL||'http://127.0.0.1:8768/')+'?fast');
   const seed=()=>page.evaluate(()=>{
    s=freshState(); s.name='Logan West'; s.mon=300;
    s.scene=story.findIndex(sc=>sc.loc==='Ternhaven'); s.stageSeen=6;
    s.step=story[s.scene].steps.findIndex(st=>st.label==='Petrol money');
    show();
   });
   const click = (name) => page.getByRole('button',{name}).click();
   const lead=async()=>{
    assert.match(await page.locator('#dialogue').textContent(),/operate soon/);
    await click('Take it in'); await click('Sit with it'); await click('Keep going');
    for(let j=0;j<3;j++) await click('Continue');
   };
   await seed(); await lead();
   await click(/^Send a seated promo/);
   assert.equal(await page.evaluate(()=>s.ca),2);
   await click('Continue'); await click('Continue'); await click('Hear the offer');
   await page.reload(); await click('Continue');
   await click(/^Work one short heel match/);
   await click('Continue');
   assert.match(await page.locator('#boutExchange').textContent(),/without a fall/);
   await click(/^Keep pulling out/);
   await click('Next exchange');
   await click(/^Reach for the rope behind/);
   await click('Next exchange');
   assert.equal(await page.locator('#choices .choice-btn').count(),1);
   await click(/^Call the agreed mat cover/);
   await click('Through the curtain');
   assert.equal(await page.evaluate(()=>s.bod),75);
   assert.equal(await page.evaluate(()=>s.mon),300);
   await click('Continue');
   assert.match(await page.locator('#choices').textContent(),/Petrol money/);
   await seed(); await lead();
   await click(/^Try the full standing angle/);
   assert.equal(await page.evaluate(()=>s.bod),71);
   assert.equal(await page.evaluate(()=>s.ca),0);
   await click('Continue'); await click('Continue'); await click('Hear the offer');
   assert.equal(await page.getByRole('button',{name:/Work one short heel match/}).count(),0);
   await click(/^Take the microphone/);
   assert.equal(await page.evaluate(()=>s.ca),2);
   await click('Continue');
   assert.match(await page.locator('#choices').textContent(),/Petrol money/);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': recovery story, saved choice, low-impact comeback and overreach-to-ringside route passed.');
   await page.close();
  }
 } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
