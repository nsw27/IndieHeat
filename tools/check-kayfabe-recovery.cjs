const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  for(const [width,height] of [[1366,768],[1280,480]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
   const board=page.locator('.ktv-board[data-ring]');
   const act=key=>page.locator('#ktvControls [data-move='+key+']').click();
   const roster=await page.evaluate(()=>Object.keys(KAYFABE_CAST));
   const seed=async(player,rival,patch={})=>{
    await page.evaluate(({player,rival,patch})=>{
      if(!$('kayfabe').classList.contains('active'))openKayfabe();
      kayfabeRun=newKayfabe(player,1);kayfabeAngle(kayfabeRun,'focus');kayfabeBell(kayfabeRun);
      kayfabeRun.active.opponent=rival;
      Object.assign(kayfabeRun,{wind:5,position:'centre'},patch);renderKayfabe();
    },{player,rival,patch});
    await board.locator('.ktv-star > img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
   };
   const frame=ms=>board.evaluate((el,ms)=>{
    for(const a of el.getAnimations({subtree:true})){a.pause();a.currentTime=ms;}
    const opacity=n=>n?+getComputedStyle(n).opacity:0;
    const slaps=[...el.querySelectorAll('.ktv-comic-count b')].filter(x=>opacity(x)>.6).map(x=>x.textContent);
    const actors=[...el.querySelectorAll(':scope > .ktv-star')].map(v=>{
      const img=v.querySelector('img'), r=img.getBoundingClientRect(), figure=v.getBoundingClientRect(), cel=v.querySelector('[data-beat-cel=escape-load],[data-beat-cel=pin]');
      return {fighter:v.dataset.fighter,pose:v.dataset.pose,src:img.getAttribute('src'),stage:cel?.dataset.celPose,celOn:opacity(cel),
        imgOn:opacity(img),flip:img.classList.contains('ktv-face-inward'),kneel:v.hasAttribute('data-kneeling'),
        ratio:parseFloat(getComputedStyle(img).height)/figure.height,feet:Math.abs(r.bottom-(figure.bottom-figure.height*.15)),
        centre:(figure.left+figure.right)/2};
    });
    return {slaps,actors,phase:kayfabeRun.phase,position:kayfabeRun.position};
   },ms);
   const ownKnee=async(corner,k)=>{
    const blue=corner==='blue';
    const img=board.locator('.ktv-star[data-corner='+corner+'][data-kneeling][data-pose=rise] > img');
    await img.evaluate(n=>n.decode());
    const f=(await frame(720)).actors[blue?0:1];
    const expected=await page.evaluate(k=>KAYFABE_RISE[k],k);
    assert.ok(expected && f.src.endsWith(expected),JSON.stringify(f));
    assert.equal(f.flip,blue?['cal','lucky'].includes(k):!['cal','lucky'].includes(k),JSON.stringify(f));
    assert.equal(f.imgOn,1);
    assert.ok(f.kneel && Math.abs(f.ratio-.51)<.015 && f.feet<3,JSON.stringify(f));
    return f;
   };
   for(const [i,k] of roster.entries()){
    const opponent=roster[(i+3)%roster.length];
    await seed(k,opponent,{body:0,cover:true});
    await act('kickout');
    assert.equal(await board.getAttribute('data-release-pin'),'');
    const prone=(await frame(75)).actors;
    assert.deepEqual(prone.map(x=>[x.stage,x.celOn,x.imgOn]),[['down',1,0],['cover',1,0]]);
    const breakFree=(await frame(150)).actors;
    assert.deepEqual(breakFree.map(x=>[x.celOn,x.imgOn]),[[1,0],[0,1]]);
    const knee=await ownKnee('blue',k);
    assert.ok(knee.centre<prone[0].centre-5,'Kick-out should create space without switching sides');
    assert.equal(await page.evaluate(()=>kayfabeRun.phase),'match');

    await seed(opponent,k,{other:2,momentum:2,rivalResolve:1});
    await act('pin');
    assert.equal(await board.getAttribute('data-hit-count'),'2');
    assert.deepEqual((await frame(211)).slaps,['ONE!']);
    assert.deepEqual((await frame(385)).slaps,['TWO!']);
    const two=(await frame(385)).actors;
    assert.deepEqual(two.map(x=>[x.stage,x.celOn,x.imgOn]),[['cover',1,0],['down',1,0]]);
    await ownKnee('red',k);
    if(process.env.SHOT_DIR&&['robby','crimson','cleric'].includes(k)){
      await page.screenshot({path:process.env.SHOT_DIR+'/rise-'+k+'-'+width+'x'+height+'.png'});
    }
   }
   await seed('nate','cal',{turn:1});
   await act('recover');
   assert.equal(await page.evaluate(()=>kayfabeRun.lastVisual),'recover');
   assert.equal(await board.locator('.ktv-star[data-corner=blue][data-pose=ready]').count(),1);

   await seed('damian','rocco',{body:1,retreat:2});
   await act('recover');
   assert.equal(await page.evaluate(()=>kayfabeRun.cover),true);
   await act('kickout');
   await ownKnee('blue','damian');
   await page.emulateMedia({reducedMotion:'reduce'});
   await seed('cleric','cal',{cover:true,body:0});await act('kickout');
   assert.equal(await board.getAttribute('data-release-pin'),null);
   assert.equal(await board.locator('[data-beat-cel]').count(),0);
   await ownKnee('blue','cleric');
   assert.deepEqual(errors,[]);await page.close();
   console.log(width+'×'+height+': all 18 recoveries on both sides of the actual kick-out controls; two slaps, grounded kneel, standing rest and reduced motion.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
