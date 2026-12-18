const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  for(const [width,height] of [[1366,768],[1280,480]]){
   const page=await browser.newPage({viewport:{width,height}});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
   const ring=page.locator('.ktv-board[data-ring]');
   const setup=async(other)=>{await page.evaluate(other=>{
    if(!document.querySelector('#kayfabe.active'))openKayfabe();
    kayfabeRun=newKayfabe('merc',1);kayfabeAngle(kayfabeRun,'focus');kayfabeBell(kayfabeRun);
    Object.assign(kayfabeRun.active,{opponent:'duke'});Object.assign(kayfabeRun,{other,wind:5,momentum:2,position:'centre'});
    renderKayfabe();
   },other);await ring.locator('.ktv-star > img').evaluateAll(images=>Promise.all(images.map(img=>img.decode())));};
   await setup(6);await page.waitForTimeout(400);
   await page.locator('#ktvControls [data-move=signature]').click();
   assert.equal(await ring.getAttribute('data-hit-beat'),'signature');
   assert.equal(await ring.getAttribute('data-chokeslam'),'');
   assert.equal(await ring.getAttribute('data-mat-impact'),'heavy');
   const frame=ms=>ring.evaluate((el,ms)=>{
    for(const animation of el.getAnimations({subtree:true})){animation.pause();animation.currentTime=ms;}
    const read=name=>{
     const node=el.querySelector('[data-beat-cel='+name+']'),r=node.getBoundingClientRect();
     return {opacity:+getComputedStyle(node).opacity,y:r.top,bottom:node.offsetTop+node.offsetHeight,path:node.style.getPropertyValue('--ktv-cel')};
    };
    const y=n=>parseFloat(getComputedStyle(n).translate.split(' ')[1])||0;
    return {height:el.getBoundingClientRect().height,lift:read('choke-lift'),drive:read('choke-drive'),air:read('choke-air'),floor:read('choke-mat'),deck:y(el.querySelector('.ktv-ring svg')),ink:+getComputedStyle(el.querySelector('.ktv-hit-ink')).opacity};
   },ms);
   const load=await frame(110),apex=await frame(590),held=await frame(745),fall=await frame(860),hit=await frame(946),settled=await frame(1420);
   assert.ok(apex.lift.opacity===1 && apex.lift.path.includes('merc-chokeslam-lift.webp'));
   assert.equal(apex.air.opacity,1);assert.match(apex.air.path,/duke|scarred|bcw/, JSON.stringify(apex));
   assert.ok(load.air.bottom-apex.air.bottom>apex.height*.17,'Duke rises off the mat');
   assert.ok(Math.abs(held.air.bottom-apex.air.bottom)<apex.height*.055,'Duke held visibly before the fall');
   assert.ok(fall.air.opacity===1 && fall.air.bottom>held.air.bottom+apex.height*.075,'Duke drops before swapping to the mat');
   assert.ok(apex.ink===0 && apex.deck===0 && fall.deck===0,'No landing cue during the lift');
   assert.ok(hit.drive.opacity===1 && hit.floor.opacity===1 && hit.floor.path.includes('downed/bcw-scarred'));
   assert.ok(hit.deck>4 && hit.ink>.5 && settled.deck===0);
   assert.deepEqual(await page.evaluate(()=>[kayfabeRun.other,kayfabeRun.wind]),[2,3]);
   if(process.env.SHOT_DIR)for(const [name,t] of [['lift',620],['mat',946]]){await frame(t);await page.screenshot({path:process.env.SHOT_DIR+'/chokeslam-'+width+'x'+height+'-'+name+'.png'});}
   await page.emulateMedia({reducedMotion:'reduce'});await setup(6);await page.locator('#ktvControls [data-move=signature]').click();
   assert.equal(await ring.locator('.ktv-beat-cel').count(),0);assert.deepEqual(errors,[]);
   console.log('Merc chokeslam '+width+'x'+height+': lift, held apex, separate drop and mat contact');await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
