const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 const url=process.env.GAME_URL || pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast';
 async function withPage(width,height,run){
  const context=await browser.newContext({viewport:{width,height},offline:true,reducedMotion:'reduce'});
  const page=await context.newPage();
  page.setDefaultTimeout(8000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  try{
   await page.goto(url,{waitUntil:'domcontentloaded'});
   await run(page);
   assert.deepEqual(errors,[]);
  }finally{await context.close();}
 }
 const containing=(p,rx)=>p.locator('button:visible').filter({hasText:rx}).first();
 const click=(p,rx)=>containing(p,rx).click();
 async function walk(p,target,limit=90){
  for(let i=0;i<limit;i++){
   if(await containing(p,target).isVisible())return i;
   const advance=p.locator('button:visible:enabled').filter({hasText:/^(Continue|Begin chapter|Got it)$/i}).first();
   if(!await advance.isVisible())throw Error('Stalled while looking for '+target+': '+await p.locator('body').innerText());
   await advance.click();
  }
  throw Error('Route did not reach '+target);
 }
 async function checkInView(locator){
  const result=await locator.evaluate(e=>{
   const r=e.getBoundingClientRect();
   const top=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
   return {fit:r.width>0 && r.height>0 && r.top>=0 && r.bottom<=innerHeight+1,covered:!e.contains(top)};
  });
  assert.deepEqual(result,{fit:true,covered:false});
 }
 try{
  for(const [w,h] of [[1366,768],[1280,480]])await withPage(w,h,async p=>{
   await click(p,/start career/i);
   await p.locator('#nameIn').fill('Sam');
   await p.locator('#beginBtn').click();
   const first=await walk(p,/Ring the number from the car park/);
   assert.ok(first<=11,'The first decision arrives without the old one-line clicks: '+first);
   await click(p,/Ring the number from the car park/);
   await walk(p,/Pay \$50 and take a seat/);
   await click(p,/Pay \$50 and take a seat/);
   await walk(p,/Take two private sessions/);
   assert.match(await containing(p,/Take two private sessions/).innerText(),/return to this board.*first full practice match/s);
   await click(p,/Take two private sessions/);
   await walk(p,/Continue to open practice without a block/);
   assert.match(await p.locator('body').innerText(),/\$110/,'Trial fee is charged only once');
   await click(p,/Continue to open practice without a block/);
   await walk(p,/^choose move$/i);
   await click(p,/^choose move$/i);
   await click(p,/^next exchange$/i);
   await click(p,/^choose move$/i);
   const start=containing(p,/^start the count$/i);
   await start.waitFor();
   await checkInView(start);
   // New in the opening drill: an actual input and immediate feedback, not a simulated win.
   const startText=await p.locator('body').innerText();
   assert.match(startText,/press again when the marker hits gold/i);
   await p.keyboard.press('Space');
   await p.keyboard.press('Space');
   await containing(p,/^back to training$/i).waitFor();
   assert.match(await p.locator('body').innerText(),/Crowd\s+1\/6/i,'Early input changes Crowd but not the booked pin');
   assert.equal(await p.evaluate(()=>s.q[s.qi].b.last.result.won),false);
   console.log('Story '+w+'x'+h+': compact opening, paid trial and free follow-on, playable loss-preserving count.');
  });
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
