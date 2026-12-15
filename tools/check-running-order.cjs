const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast');
  async function setUp(variant){
   await page.evaluate(variant=>{
    s=freshState();
    Object.assign(s,{name:'Andrew',ringName:'Bushido',scene:story.findIndex(sc=>sc.stage===3),stageSeen:3,
      monthN:2,mon:250,mode:'month'});
    s.mo={n:2,wk:0,stage:3,offers:[],picked:[],played:0,cal:[{},{},{},{}]};
    const ctx={loc:'WAL community hall',place:'Before the bell',bg:'walHall'};
    const bout=makeBout({opp:'Damian',caller:'showboat',finish:'loss',venue:'awf',ctx,w:0});
    Object.assign(bout.b,{trust:2,wind:4,heat:3,production:'community',reelAgenda:variant==='reel'});
    if(variant==='changed')bout.b.politics='finish';
    if(variant==='draw'){bout.b.finish='draw';bout.b.format='timed';}
    s.q=[{t:'call',w:0,ctx,bout,fare:variant==='short'?300:0}];s.qi=0;show();finishTyping();
   },variant);
  }
  await setUp('reel');
  const sheet=page.locator('.running-order');
  await sheet.locator('img').evaluate(i=>i.decode());
  assert.equal(await sheet.locator('[data-read=finish] span').textContent(),'your opponent wins.');
  assert.match(await sheet.locator('[data-read=request]').textContent(),/Booker’s call/);
  assert.equal(await sheet.locator('[data-read=pressure] span').textContent(),'Get his moves on camera');
  assert.match(await page.locator('[data-show-approach=reel-trade]').textContent(),/He might keep the camera on himself/);
  if(process.env.PLAN_SHOT)await page.screenshot({path:process.env.PLAN_SHOT});
  for(const [width,height] of [[1366,768],[1024,576],[390,844]]){
   await page.setViewportSize({width,height});
   await setUp('reel');
   for(const sel of ['.running-order','[data-show-approach=reel-trade]']){
    const b=await page.locator(sel).boundingBox();
    assert.ok(b && b.x>=0 && b.y>=0 && b.x+b.width<=width+1 && b.y+b.height<=height+1,sel+' clipped '+width+'×'+height+': '+JSON.stringify(b));
   }
  }
  await page.locator('[data-show-approach=reel-trade]').click();
  assert.deepEqual(await page.evaluate(()=>[s.q.find(x=>x.t==='bout').b.reelPlan,s.q.find(x=>x.t==='bout').b.finish]),['trade','loss']);
  await setUp('changed');
  assert.equal(await sheet.locator('[data-read=disputed] span').textContent(),'Under discussion');
  assert.equal(await sheet.locator('[data-read=finish]').count(),0);
  await setUp('draw');
  assert.equal(await sheet.locator('[data-read=finish] span').textContent(),'draw at the bell.');
  await setUp('short');
  assert.equal(await sheet.count(),0);
  assert.match(await page.locator('.match-card-line').textContent(),/\$300 upfront/);
  assert.deepEqual(errors,[]);
  console.log('Running order artwork and choices fit; actual finish, promoter request, disputed finish and travel stay distinct. Reel arrangement keeps booked result.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
