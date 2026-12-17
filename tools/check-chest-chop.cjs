const assert=require('node:assert/strict');
const {chromium}=require('playwright');

(async()=>{
 for(const [width,height,onBeat] of [[1366,768,true],[1280,480,false]]){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--single-process']});
  try {
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'});
   page.setDefaultTimeout(12000);
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>{
    const url=r.request().url();
    if(r.request().resourceType()!=='image'||/assets\/(action-poses\/bushido-(?:chop|ready)|arenas\/framehouse|wrestlers\/shane|referee\/club|comic-moves\/bushido-chest|crowd-inserts\/chop-wince)/.test(url))return r.continue();
    return r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"/>'});
   });
   await page.goto(process.env.GAME_URL||'http://localhost:8935/index.html',{waitUntil:'domcontentloaded'});
   await page.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,scene:story.findIndex(r=>r.stage===4),stageSeen:4,bod:80});
    showScreen('play');buildTimeline();
    const ctx={loc:'Framehouse',place:'In the ring',bg:'framehouse'};
    const match=makeBout({opp:'Shane Danger',caller:'showboat',finish:'loss',venue:'av',ctx});
    Object.assign(match.b,{bushidoGear:true,heat:0,wind:5,liveMicAnswer:'work'});
    s.q=[match];s.qi=0;renderQ();finishTyping();
   });
   await page.waitForFunction(()=>matchPoseReady['bushido-chop-windup']?.aspect>0&&matchPoseReady['bushido-chop']?.aspect>0);
   const choose=async()=>{
    await page.evaluate(()=>{const key=$('choices').querySelector('[data-move="chest-chop"]');$('choices').querySelector('.match-call-pages').reveal(key);});
    await page.locator('.move-slide-confirm').evaluate(e=>e.click());
   };
   await choose();
   const timing=page.locator('.timing-beat[data-tag=chop]');
   await timing.getByRole('button',{name:'Raise arm'}).evaluate(e=>e.click());
   assert.equal(await page.locator('#boutArt').getAttribute('data-chop-aim'),'');
   assert.match(await page.locator('#boutSetupArt').getAttribute('href'),/bushido-chop-windup\.webp$/);
   let btn=await timing.locator('.timing-hit').boundingBox();
   assert.ok(btn&&btn.y>=0&&btn.y+btn.height<=height+1);
   // Cancelling a timing cue doesn't spend the chop or leave a raised-arm cel.
   await timing.getByRole('button',{name:'Back to calls'}).evaluate(e=>e.click());
   assert.equal(await page.locator('#boutArt').getAttribute('data-chop-aim'),null);
   assert.deepEqual(await page.evaluate(()=>[s.q[0].b.wind,s.q[0].b.last]),[5,null]);
   await choose();await timing.getByRole('button',{name:'Raise arm'}).evaluate(e=>e.click());
   if(process.env.CHOP_SHOT && onBeat)await page.screenshot({path:process.env.CHOP_SHOT+'-windup.png'});
   await timing.evaluate((beat,onBeat)=>{
    const needle=beat.querySelector('.timing-marker');
    needle.style.animation='none';needle.style.left=onBeat?'50%':'8%';
    beat.querySelector('.timing-hit').dispatchEvent(new KeyboardEvent('keydown',{key:' ',bubbles:true,cancelable:true}));
   },onBeat);
   await page.waitForFunction(()=>s.q[0].b.last?.move==='chest-chop');
   assert.equal(await page.locator('#boutArt').getAttribute('data-action-pose'),'chop');
   assert.equal(await page.locator("#exchangePanel").getAttribute("data-reaction"),"chop-crowd");
   assert.match(await page.locator("#exchangePanel img").getAttribute("src"),/chop-wince\.webp$/);
   assert.equal(await page.evaluate(()=>groundDropWindow(s.q[0].b)),false,"A standing chop cannot unlock a mat move");
   assert.match(await page.locator('#boutActionArt').getAttribute('href'),/bushido-chop\.webp$/);
   assert.deepEqual(await page.evaluate(()=>[s.q[0].b.heat,s.q[0].b.wind,s.q[0].b.wear,s.q[0].b.finish,!!s.q[0].b.last.chopOnBeat]),[onBeat?2:1,4,0,'loss',onBeat]);
   await page.waitForFunction(expected=>$('boutArt').dataset.opponentSell===expected,onBeat?'chop-stun':'chop-reel');
   assert.equal(await page.locator("#boutSetupArt").evaluate(e=>getComputedStyle(e).visibility),"hidden","No double pose at contact");
   const paintOrder=await page.evaluate(()=>$('boutActionFigure').compareDocumentPosition($('boutArt').querySelector('.depth-front-ropes')));
   assert.ok(paintOrder&4,'Foreground ropes paint over the contact sprite');
   if(process.env.CHOP_SHOT && onBeat)await page.screenshot({path:process.env.CHOP_SHOT+'-contact.png'});
   await page.waitForFunction(()=>!$('boutArt').dataset.opponentSell);
   assert.equal(await page.evaluate(()=>{save();return loadSave()?.q?.[0]?.b?.last?.move}),'chest-chop');
   await page.evaluate(()=>finishTyping());
   await page.locator('#choices [data-primary=cont]').evaluate(e=>e.click());
   assert.equal(await page.locator('#boutArt').getAttribute('data-action-pose'),null);
   assert.equal(await page.evaluate(()=>s.q[0].b.last),null);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': '+(onBeat?'strong chop, extra Crowd and stunned hold':'off-beat chop still lands')+'; back, save and rope layers verified');
  }finally{await browser.close();}
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
