const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  for(const [width,height,reducedMotion] of [[1366,768,'no-preference'],[1024,576,'reduce']]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.GAME_URL||'http://localhost:8897/index.html');
   await page.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,bod:74,stageSeen:5,scene:story.findIndex(sc=>sc.stage===5)});
    showScreen('play');s.mode='';
    const it=makeBout({opp:'Lucky Lachlan',caller:'showboat',finish:'loss',venue:'bcw',ctx:{loc:'Redgum',place:'In the ring',bg:'show'}});
    Object.assign(it.b,{phase:4,format:'feature',heat:4,wind:5,trust:3,position:'centre'});
    s.q=[it];s.qi=0;buildTimeline();updateTimeline(5);show();
    const pin=$('pinCount'); window.liveSlaps=[];
    new MutationObserver(()=>{if(!pin.hidden && pin.dataset.comicCount==='')window.liveSlaps.push(pin.dataset.beat);})
      .observe(pin,{attributes:true,attributeFilter:['data-beat']});
    const release=$('ringCoverRelease');window.liveRelease=null;
    new MutationObserver(()=>{if(!release.hidden)window.liveRelease=[release.querySelector('strong')?.textContent,release.querySelector('small')?.textContent];})
      .observe(release,{attributes:true,attributeFilter:['hidden']});
   });
   const give=page.locator('button[data-move=give-two]');
   const current=await give.evaluate(el=>document.querySelector('.match-call-pages').detailsFor(el).id);
   const confirm=page.locator('.move-slide-confirm');
   for(let i=0;i<6&&await confirm.getAttribute('aria-describedby')!==current;i++)await page.locator('.move-slide-next').click();
   assert.equal(await confirm.getAttribute('aria-describedby'),current);
   await confirm.click();
   const hit=page.locator('.nearfall-hit'), pin=page.locator('#pinCount');
   assert.equal(await page.locator('.nearfall-beat button').count(),1,'Only the actual timing control is available');
   await hit.click();
   assert.equal(await page.locator('.nearfall-beat button').count(),1,'No assist during the count');
   await page.waitForSelector('#pinCount[data-beat="1"]');
   assert.equal(await pin.locator('span:visible').textContent(),'ONE!');
   const comic=await pin.boundingBox(), play=await hit.boundingBox();
   assert.ok(comic.x>=0&&comic.y>=0&&comic.y+comic.height<=play.y,'The count must stay in the ring above the control');
   await page.waitForSelector('#pinCount[data-beat="2"]');
   assert.equal(await pin.locator('span:visible').textContent(),'TWO!');
   assert.equal(await page.locator('#boutArt[data-pin-close] use[href="#arenaCorner"]:visible').count(),0);
   if(width>=1120){
    assert.ok(await page.locator('#pinComicAside').isVisible(),'Keep the agreed comic layout for near falls');
    assert.equal(await page.locator('#pinComicAside .pin-comic-read strong').textContent(),'Kick out on two!');
   }
   if(reducedMotion==='no-preference' && process.env.COUNT_SHOTS)await page.screenshot({path:resolve(process.env.COUNT_SHOTS,'two-count.png')});
   // Let the input window settle. A missed cue still gives the booked false finish.
   await page.waitForFunction(()=>window.liveRelease!==null);
   assert.deepEqual(await page.evaluate(()=>window.liveRelease),['SHOULDER UP!','NO FALL']);
   assert.deepEqual(await page.evaluate(()=>window.liveSlaps),['1','2']);
   await page.waitForFunction(()=>s.q[s.qi].b.last?.motion==='near-you');
   assert.equal(await page.evaluate(()=>s.q[s.qi].b.last?.result||null),null);
   assert.deepEqual(errors,[]);
   await page.close();
   console.log(width+'×'+height+': comic ONE and TWO, no third slap, release and live match state intact');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
