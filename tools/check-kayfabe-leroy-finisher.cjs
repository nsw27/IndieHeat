const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  for(const [width,height] of [[1366,768],[1280,480]]){
   const p=await b.newPage({viewport:{width,height}}),errors=[];
   p.on('pageerror',e=>errors.push(e.message));await p.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
   await p.evaluate(async()=>{
    openKayfabe();kayfabeRun=newKayfabe('leroy',1);kayfabeAngle(kayfabeRun,'focus');kayfabeBell(kayfabeRun);
    kayfabeRun.active.opponent='cal';Object.assign(kayfabeRun,{wind:4,momentum:2,other:5,position:'centre'});renderKayfabe();
    await Promise.all([...document.querySelectorAll('.ktv-star > img')].map(e=>e.decode()));
   });
   const signature=p.locator('#ktvControls [data-move=signature]');
   assert.match(await signature.innerText(),/The Blind Spot · Low blow/i);
   assert.match(await signature.innerText(),/ref misses the low blow/);
   assert.match(await signature.locator('img').getAttribute('src'),/blind-spot.webp$/);
   await p.evaluate(()=>{window.leroyCues=[];playCues=cues=>window.leroyCues.push(...cues);});
   await signature.click();
   assert.deepEqual(await p.evaluate(()=>[kayfabeRun.wind,kayfabeRun.other,kayfabeRun.signature]),[2,1,true]);
   const ring=p.locator('.ktv-board[data-dirty-finish]');
   const frames=ms=>ring.evaluate((el,ms)=>{
    for(const a of el.getAnimations({subtree:true})){a.pause();a.currentTime=ms;}
    const visible=node=>+getComputedStyle(node).opacity>.9;
    return {ref:[...el.querySelectorAll('.ktv-ref')].filter(visible).map(node=>node.dataset.refCel),
      blue:[...el.querySelectorAll('[data-corner=blue] [data-beat-cel]')].filter(visible).map(node=>node.style.getPropertyValue('--ktv-cel')),
      red:[...el.querySelectorAll('[data-corner=red] [data-beat-cel]')].filter(visible).map(node=>node.style.getPropertyValue('--ktv-cel'))};
   },ms);
   await ring.locator('.ktv-ref[data-ref-cel=turned]').evaluate(e=>e.decode());
   assert.deepEqual((await frames(50)).ref,['stand']);
   const hit=await frames(500);
   assert.deepEqual(hit.ref,['turned']);
   assert.ok(hit.blue.some(src=>src.endsWith('leroy-blind-spot.webp")')),JSON.stringify(hit));
   assert.ok(hit.red.some(src=>src.endsWith('cal-sell.webp")')),JSON.stringify(hit));
   if(process.env.SHOT_DIR&&width===1366)await p.screenshot({path:process.env.SHOT_DIR+'/leroy-blind-spot.png'});
   assert.deepEqual((await frames(1080)).ref,['stand']);
   await p.waitForFunction(()=>leroyCues.includes('comicChop')&&leroyCues.includes('boo'));
   const pin=p.locator('#ktvControls [data-move=pin]');await pin.click();
   await p.waitForFunction(()=>kayfabeRun.phase==='recap');
   assert.equal(await p.evaluate(()=>kayfabeRun.results.at(-1).won),true);
   assert.deepEqual(errors,[]);await p.close();
   console.log(width+'×'+height+': Leroy card and motion, referee away on contact, boos and a legal count after the low blow.');
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
