const assert=require('node:assert/strict');
const {chromium}=require('playwright');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  for(const [width,height] of [[1366,768],[1280,480]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
   const board=page.locator('.ktv-board[data-ring]');
   const seed=async actor=>{
    await page.evaluate(actor=>{
      if(!document.querySelector('#kayfabe.active'))openKayfabe();
      kayfabeRun=newKayfabe(actor,1);kayfabeAngle(kayfabeRun,'focus');kayfabeBell(kayfabeRun);
      Object.assign(kayfabeRun,{wind:5,other:9,momentum:0,position:'centre'});
      if(kayfabeRun.active.opponent!=='rocco')throw Error('Need Rocco as the test opponent');
      renderKayfabe();
    },actor);
    await board.locator('.ktv-star > img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
   };
   const grip=()=>page.locator('#ktvControls [data-move=hold]').click();
   const frame=ms=>board.evaluate((el,ms)=>{
     for(const anim of el.getAnimations({subtree:true})){anim.pause();anim.currentTime=ms;}
     const r=el.getBoundingClientRect();
     const data=[...el.querySelectorAll(':scope > .ktv-star')].map(star=>{
       const img=star.querySelector('img'), a=img.getBoundingClientRect(), p=kayfabeGripPoint(star.dataset.fighter,star.dataset.corner);
       const h=Math.min(a.height-22,(a.width-10)*img.naturalHeight/img.naturalWidth);
       return {pose:star.dataset.pose,src:img.getAttribute('src'),opacity:+getComputedStyle(img).opacity,
        x:a.left+a.width/2,wristX:a.left+a.width/2+h*p[0],wristY:a.bottom-2-h*p[1],bottom:a.bottom,
        load:star.querySelector('[data-beat-cel=grip-load]')&&+getComputedStyle(star.querySelector('[data-beat-cel=grip-load]')).opacity};
     });
     return {data,top:r.top,bottom:r.bottom,ink:+getComputedStyle(el.querySelector('.ktv-hit-ink')).opacity,
      text:el.querySelector('.ktv-comic-sound')?.textContent};
   },ms);
   for(const actor of ['merc','robby','bushido']){
    await seed(actor);
    const expectation=await page.evaluate(()=>{const x=structuredClone(kayfabeRun);kayfabeCall(x,'hold');return [x.other,x.wind,x.holds,x.theirDamage];});
    await grip();
    assert.deepEqual(await page.evaluate(()=>[kayfabeRun.other,kayfabeRun.wind,kayfabeRun.holds,kayfabeRun.theirDamage]),expectation);
    assert.equal(await board.getAttribute('data-hit-beat'),'hold');
    await board.locator('.ktv-star > img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
    const windup=await frame(0), lock=await frame(490), held=await frame(1010);
    assert.deepEqual(windup.data.map(x=>[x.opacity,x.load]),[[0,1],[0,1]]);
    assert.deepEqual(held.data.map(x=>[x.opacity,x.load]),[[1,0],[1,0]]);
    assert.ok(windup.data[0].x<lock.data[0].x-12 && windup.data[1].x>lock.data[1].x+12);
    assert.equal(lock.text,'LOCKED!'); assert.ok(lock.ink>.5);
    const [blue,red]=held.data;
    assert.ok(blue.x<red.x && Math.abs(blue.wristX-red.wristX)<=5,JSON.stringify(held));
    assert.ok(Math.abs(blue.wristY-red.wristY)<=5,JSON.stringify(held));
    assert.ok(blue.bottom>red.bottom && blue.bottom-red.bottom<=21 && red.bottom<held.bottom);
    assert.match(blue.src,new RegExp(actor+'-grip\\.webp$'));assert.match(red.src,/rocco-caught-wrist\.webp$/);
    assert.ok(held.data.every((x,i)=>Math.abs(x.x-lock.data[i].x)<1));
    if(process.env.SHOT_DIR&&actor!=='bushido')await page.screenshot({path:process.env.SHOT_DIR+'/grip-'+actor+'-'+width+'x'+height+'.png'});
   }
   await page.emulateMedia({reducedMotion:'reduce'});
   await seed('merc');await grip();
   await board.locator('.ktv-star > img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
   assert.equal(await board.getAttribute('data-hit-beat'),null);
   assert.equal(await board.locator('[data-pose=caught]').count(),1);
   assert.deepEqual(errors,[]);await page.close();
  }
  console.log('Kayfabe holds: Merc, Robby and Bushido meet Rocco wrist-to-wrist under the ropes at 1366×768 and 1280×480. Approach, match stats and reduced motion verified.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
