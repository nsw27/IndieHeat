const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  for(const [width,height] of [[1366,768],[1280,480]]){
   const page=await browser.newPage({viewport:{width,height}}), errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
   const setup=async (player,rival,under=false)=>page.evaluate(async ([player,rival,under])=>{
     if(!$('kayfabe').classList.contains('active'))openKayfabe();kayfabeRun=newKayfabe(player,1);kayfabeAngle(kayfabeRun,'focus');kayfabeBell(kayfabeRun);
     kayfabeRun.active.opponent=rival;
     Object.assign(kayfabeRun,{position:'centre',momentum:3,other:1,wind:4,cover:under,nearFall:true,rivalResolve:0});
     renderKayfabe();
     await Promise.all([...document.querySelectorAll('.ktv-star > img')].map(img=>img.decode()));
   },[player,rival,under]);
   const frame=ms=>page.locator('.ktv-board[data-ring]').evaluate((node,ms)=>{
     for(const a of node.getAnimations({subtree:true})){a.pause();a.currentTime=ms;}
     const visible=e=>getComputedStyle(e).visibility==='visible' && +getComputedStyle(e).opacity>.9;
     const refs=[...node.querySelectorAll('.ktv-ref')].filter(visible).map(e=>e.dataset.refCel);
     const visibleCover=[...node.querySelectorAll('[data-beat-cel=pin][data-cel-pose=cover]')].find(visible);
     return {refs, cover:visibleCover?.style.getPropertyValue('--ktv-cel'), mirror:visibleCover?.classList.contains('ktv-face-inward'),
       count:node.dataset.hitCount, phase:kayfabeRun.phase, screenOpacity:Number(getComputedStyle($('kayfabe')).opacity)};
   },ms);
   for(const player of ['crimson','leroy']){
    await setup(player,'tex');
    await page.waitForFunction(()=>Number(getComputedStyle(document.getElementById("kayfabe")).opacity)>.99);
    await page.locator('#ktvControls [data-move=pin]').click();
    const beat=await frame(420);
    assert.equal(beat.count,'3');assert.deepEqual(beat.refs,['slap']);assert.equal(beat.screenOpacity,1);
    assert.equal(await page.locator('.ktv-copy h2').textContent(),'The cover');
    const countTimes=await page.locator('.ktv-comic-count b').evaluateAll(nodes=>nodes.map(e=>parseFloat(e.style.getPropertyValue('--count-at'))));
    assert.deepEqual(countTimes,[.4,1.1,1.99]);
    assert.ok(beat.cover.includes('/'+player+'-cover.webp'),beat.cover);assert.equal(beat.mirror,false);
    assert.deepEqual((await frame(720)).refs,['count']);
    assert.deepEqual((await frame(1130)).refs,['slap']);
    const three=await frame(2020);
    assert.deepEqual(three.refs,['slap']);assert.equal(three.phase,'recap');assert.ok(three.cover);
    if(process.env.SHOT_DIR)await page.screenshot({path:process.env.SHOT_DIR+'/'+player+'-third-count-'+width+'.png'});
    const clear=await frame(2300);
    assert.deepEqual(clear.refs,['stand']);assert.equal(clear.cover,undefined);
    await page.getByRole('heading',{name:'Decision: victory',exact:true}).waitFor();
   }
   await setup('tex','leroy',true);
   const victim=page.locator('.ktv-star[data-corner=red][data-pose=cover] > img');
   assert.match(await victim.getAttribute('src'),/leroy-cover\.webp$/);
   assert.equal(await victim.evaluate(e=>getComputedStyle(e).scale),'-1 1');
   await page.locator('#ktvControls [data-move=stay]').click();
   const finalCount=await frame(550);
   assert.equal(finalCount.count,'3');assert.deepEqual(finalCount.refs,['slap']);
   assert.match(finalCount.cover,/leroy-cover\.webp/);assert.equal(finalCount.mirror,true);
   assert.deepEqual(await page.locator('.ktv-comic-count [data-slap]').allTextContents(),['THREE!']);
   assert.equal(await page.evaluate(()=>kayfabeRun.results.at(-1).won),false);
   assert.deepEqual(errors,[]);
   await page.close();
   console.log(width+'×'+height+' Kayfabe cover art, reversed rival, separate referee slaps and third-count hold.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
