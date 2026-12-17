/* Exercise real presentation of a completed TV match in the browser. */
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'no-preference'});
    await page.goto(process.env.GAME_URL+'?fast=1');
    const seed=(player,won,choice='focus')=>page.evaluate(({player,won,choice})=>{
      openKayfabe();
      kayfabeRun=newKayfabe(player,1);
      kayfabeAngle(kayfabeRun,choice);kayfabeBell(kayfabeRun);
      renderKayfabe();
      if(document.querySelector('.comic-confetti'))throw Error('Confetti during live action');
      if(getComputedStyle(document.querySelector('.ktv-ring'),'::before').backgroundImage.includes('title-night.webp'))throw Error('Static confetti plate in use');
      kayfabeFinish(kayfabeRun,won);
      renderKayfabe();
    },{player,won,choice});
    const layer=page.locator('.ktv-board .comic-confetti[data-cue=victory]');
    await seed('merc',true);assert.equal(await layer.count(),0);
    await seed('bushido',false);assert.equal(await layer.count(),0);
    await seed('bushido',true,'heel');assert.equal(await layer.count(),0);
    await seed('bushido',true);
    await layer.waitFor();
    const [anim,pointer]=await layer.evaluate(e=>[getComputedStyle(e.firstElementChild).animationName,getComputedStyle(e).pointerEvents]);
    assert.deepEqual([anim,pointer],['comic-confetti-drop','none']);
    await layer.waitFor({state:'detached',timeout:3500});
    await page.evaluate(()=>renderKayfabe());
    assert.equal(await layer.count(),0,'Do not replay the effect on a redraw');
    await page.emulateMedia({reducedMotion:'reduce'});
    await seed('bushido',true);assert.equal(await layer.count(),0);
    console.log('Confetti falls and clears only on a face win; heel wins, losses, live action and reduced motion stay clear.');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
