const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const sizes=[[1366,768],[1280,480],[2560,720],[1024,768],[390,844]];

(async()=>{
 for(const [width,height] of process.env.STORY_ASPECT_SIZE?[process.env.STORY_ASPECT_SIZE.split('x').map(Number)]:sizes){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
  try{
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   // Keep the actual assets under test, not every optional portrait/background preloaded by the game.
   if(!process.env.FULL_ART)await page.route('**/*',r=>{
    const url=r.request().url();
    if(r.request().resourceType()!=='image'||(process.env.ENTRANCE_ART_ONLY ? /assets\/(entrances|rings)\// : /assets\/(entrances|rings|arenas|referee|bushido|wrestlers|action-poses|comic-moves|move-art|crowd-inserts|match-calls|move-cards)\//).test(url))return r.continue();
    return r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"/>'});
   });
   const now=new Date();await page.clock.install({time:now});await page.clock.pauseAt(new Date(+now+25));
   await page.goto(process.env.GAME_URL||'http://localhost:8921/index.html',{waitUntil:'domcontentloaded'});
   await page.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,scene:story.findIndex(r=>r.stage===4),stageSeen:4,bod:80});
    showScreen('play');buildTimeline();
    const ctx={loc:'Framehouse',place:'Ring · Before the bell',bg:'framehouse'};
    const match=makeBout({opp:'Shane Danger',caller:'showboat',finish:'loss',venue:'av',ctx});
    match.b.bushidoGear=true;s.q=[match];s.qi=0;renderQ();
   });
   const stage=page.locator('.ring-walkout[open]');
   await stage.locator('.ring-walkout-art[data-painted]').waitFor({state:'attached',timeout:15000});
   const first=await stage.locator('.ring-walkout-name strong').textContent();
   assert.equal(first,'Shane Danger');
   await stage.getByRole('button',{name:'Next wrestler'}).evaluate(e=>e.click());
   await stage.locator('.ring-walkout-art[data-painted]').waitFor({state:'attached',timeout:15000});
   await page.waitForFunction(expected=>{const r=document.querySelector(".walkout-camera")?.getBoundingClientRect();return r&&Math.abs(r.width/r.height-expected)<.012;},width>=700?1920/819:960/490,{polling:100,timeout:6500});
   const check=await stage.evaluate((el)=>{
    const camera=el.querySelector('.walkout-camera'),r=camera.getBoundingClientRect(),ref=camera.querySelector('.walkout-ref'),
      front=camera.querySelector('.walkout-foreground'),ring=camera.querySelector('.walkout-ring'),actor=camera.querySelector('.walkout-active');
    const after=(x,y)=>!!(x.compareDocumentPosition(y)&Node.DOCUMENT_POSITION_FOLLOWING);
    const skip=el.querySelector('.ring-walkout-skip').getBoundingClientRect(),svg=front.querySelector('svg'),m=svg.getScreenCTM();
    return {capt:el.querySelector('.ring-walkout-name strong').textContent,geometry:r.width/r.height,
      layers:after(ring,actor)&&after(actor,front)&&after(ref,front)&&+getComputedStyle(front).zIndex>+getComputedStyle(actor).zIndex,
      nearInView:r.y+r.height*.944<=camera.parentElement.getBoundingClientRect().bottom+2,
      fit:getComputedStyle(ring.querySelector('.walkout-venue-plate')).objectFit,
      fgSize:getComputedStyle(front).backgroundSize,vectorScale:[m.a,m.d],
      skip:skip.width>0&&skip.bottom<=innerHeight+1&&skip.right<=innerWidth+1};
   });
   assert.equal(check.capt,'Bushido');assert.ok(check.layers&&check.skip,JSON.stringify(check));
   assert.ok(Math.abs(check.geometry-(width>=700?1920/819:960/490))<.012,JSON.stringify(check));
   if(height<=480||width>=2400)assert.ok(check.nearInView,'Short/wide camera must not cut off the painted near ropes');
   assert.equal(check.fit,'contain');assert.equal(check.fgSize,width>=700?'contain':'auto');
   if(width<700)assert.ok(Math.abs(check.vectorScale[0]-check.vectorScale[1])<.006,JSON.stringify(check));
   if(process.env.STORY_ASPECT_SHOT){
    await stage.locator('.walkout-active .walkout-arrive').evaluate(e=>e.decode());
    await page.screenshot({path:process.env.STORY_ASPECT_SHOT+'-entrance-'+width+'.png'});
   }
   await stage.getByRole('button',{name:'Skip entrance'}).evaluate(e=>e.click());
   assert.equal(await stage.count(),0);
   const priority=await page.evaluate(()=>{
    const art=$('boutArt'),group=art.querySelector('.painted-pair'),rear=$('tagRearRope'),side=art.querySelector('.arena-side-ropes'),
      near=art.querySelector('.depth-front-ropes'),wide=art.querySelector('.arena-ropes.wide-only');
    const before=(a,b)=>!!(a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING);
    const m=art.getScreenCTM();return {matrix:[m.a,m.d],order:before(rear,group)&&before(side,group)&&before(group,near)&&before(group,wide)};
   });
   assert.ok(priority.order&&Math.abs(priority.matrix[0]-priority.matrix[1])<.006,JSON.stringify(priority));
   assert.ok(await page.locator('#choices button:enabled').count());
   await page.evaluate(()=>Promise.allSettled(['bushidoStance','paintedOpponent'].map(id=>{const url=$(id)?.getAttribute('href');if(!url)return;const img=new Image();img.src=url;return img.decode();})));
   if(process.env.STORY_ASPECT_SHOT)await page.screenshot({path:process.env.STORY_ASPECT_SHOT+'-ring-'+width+'.png'});
   await page.evaluate(()=>{
    const ctx={loc:'Training',place:'Practice match',bg:'trainingYard'};
    const drill=makeBout({opp:'Ollie Pike',caller:'veteran',finish:'loss',drill:true,ctx});
    s.q=[drill];s.qi=0;renderQ();updateBoutCamera();
   });
   const practice=await page.evaluate(()=>{
    const art=$('boutArt'),m=art.getScreenCTM(),view=art.viewBox.baseVal;
    return [art.dataset.plate,$('ringPlate').getAttribute('preserveAspectRatio'),m.a,m.d,view.width];
   });
   assert.deepEqual(practice.slice(0,2),['on','xMidYMid meet']);
   assert.ok(Math.abs(practice[2]-practice[3])<.006&&practice[4]>=355&&practice[4]<=500,JSON.stringify(practice));
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': real Story entrance uses a shared proportional court; live ring has ordered layers');
  }finally{await browser.close();}
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
