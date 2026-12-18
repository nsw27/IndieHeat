const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  for(const [width,height] of (process.env.KTV_SIZE?[process.env.KTV_SIZE.split('x').map(Number)]:[[1366,768],[1280,480]])){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
   const board=page.locator('.ktv-board[data-ring]');
   const call=key=>page.locator('#ktvControls [data-move='+key+']').click();
   const setup=async(actor,stats={})=>{
    await page.evaluate(({actor,stats})=>{
     if(!document.querySelector('#kayfabe.active'))openKayfabe();
     kayfabeRun=newKayfabe(actor,1);kayfabeAngle(kayfabeRun,'focus');kayfabeBell(kayfabeRun);
     Object.assign(kayfabeRun,stats);renderKayfabe();
    },{actor,stats});
    await page.locator('.ktv-board[data-ring] > .ktv-star > img').evaluateAll(images=>Promise.all(images.map(img=>img.decode())));
   };
   const shot=async name=>{if(process.env.KTV_BEAT_SHOTS)await page.screenshot({path:process.env.KTV_BEAT_SHOTS+'/'+name+'-'+width+'x'+height+'.png'});};
   const progress=ms=>board.evaluate((el,ms)=>{
    const anims=el.getAnimations({subtree:true});
    for(const animation of anims){animation.pause();animation.currentTime=ms;}
    const opacity=(corner,selector)=>Number(getComputedStyle(el.querySelector('[data-corner='+corner+'] > '+selector)).opacity);
    const word=el.querySelector('.ktv-comic-sound');
    const refInfo=role=>{
      const ref=el.querySelector('.ktv-ref[data-ref-cel='+role+']');
      if(!ref)return null;
      const r=ref.getBoundingClientRect();
      const fit=Math.min(r.width,r.height*ref.naturalWidth/ref.naturalHeight);
      return {visible:getComputedStyle(ref).visibility==='visible',x:(r.left+r.right)/2,bottom:r.bottom,fit};
    };
    const deck=parseFloat(getComputedStyle(el.querySelector('.ktv-ring svg')).translate.split(' ')[1])||0;
    const nums=[...el.querySelectorAll('.ktv-comic-count b')];
    const data={deck,refStand:refInfo('stand'),refCount:refInfo('count'),word:word?.textContent||null,wordOpacity:word?+getComputedStyle(word).opacity:0,
     counts:nums.filter(n=>+getComputedStyle(n).opacity>.55).map(n=>n.textContent),finalBlue:opacity('blue','img'),finalRed:opacity('red','img'),anims:anims.length,
     soleRing:el.querySelectorAll('.ktv-ring svg,.ktv-near-ropes svg').length===2,
     ink:el.querySelector('.ktv-hit-ink')?getComputedStyle(el.querySelector('.ktv-hit-ink')).opacity:null};
    for(const corner of ['blue','red'])for(const cel of ['ready','pin','recoil']){
      if(el.querySelector('[data-corner='+corner+'] > [data-beat-cel='+cel+']'))data[corner+cel]=opacity(corner,'[data-beat-cel='+cel+']');
    }
    return data;
   },ms);
   await setup('damian',{other:6,wind:5,momentum:2,position:'centre'});
   await page.waitForTimeout(620);
   await call('signature');
   assert.equal(await board.getAttribute('data-hit-beat'),'signature');
   assert.deepEqual(await page.evaluate(()=>[kayfabeRun.other,kayfabeRun.wind,kayfabeRun.signature]),[2,3,true]);
   await page.locator('.ktv-star[data-pose=signature] img').evaluate(img=>img.decode());
   let f=await progress(75);
   assert.deepEqual([f.blueready,f.redready,f.finalBlue,f.finalRed,f.redrecoil],[1,1,0,0,0]);
   assert.ok(f.soleRing&&f.anims>4);await shot('signature-load');
   f=await progress(224);
   assert.deepEqual([f.blueready,f.redready,f.finalBlue,f.finalRed,f.redrecoil],[0,0,1,0,1]);
   assert.ok(Number(f.ink)>.5);assert.equal(f.word,'BOOM!');assert.ok(f.wordOpacity>.75);await shot('signature-impact');
   f=await progress(640);
   assert.deepEqual([f.finalBlue,f.finalRed,f.redrecoil],[1,1,0]);assert.equal(f.ink,'0');assert.equal(f.deck,0);await shot('signature-fall');
   assert.equal(await board.getAttribute('data-mat-impact'),null,'A kick finisher does not shake the ring on contact');

   await setup('merc',{other:6,wind:5,momentum:2,position:'centre'});
   await call('signature');
   assert.equal(await board.getAttribute('data-mat-impact'),'heavy');
   assert.equal((await progress(909)).deck,0);
   assert.ok((await progress(957)).deck>=4,'The chokeslam moves the mat on contact');
   assert.equal((await progress(1310)).deck,0);

   await setup('bushido',{wind:5,momentum:1});
   await call('counter');assert.equal(await board.getAttribute('data-hit-beat'),'counter');
   assert.equal(await board.getAttribute('data-hit-side'),'blue');
   f=await progress(190);assert.ok(Number(f.ink)>.5);assert.equal(f.word,'WHAM!');await shot('counter-hit');
   await setup('bushido',{wind:5,momentum:1});
   await call('recover');assert.equal(await board.getAttribute('data-hit-beat'),'strike');
   f=await progress(187);assert.equal(f.word,'CRACK!');assert.ok(f.wordOpacity>.75);await shot('strike-hit');

   await setup('bushido',{wind:5,momentum:1});
   await call('hold');assert.equal(await board.getAttribute('data-hit-beat'),'hold');
   f=await progress(280);assert.ok(Number(f.ink)>.5);assert.equal(f.word,'LOCKED!');assert.equal(f.finalBlue,1);
   await shot('hold-set');

   await setup('bushido',{other:0,momentum:3,rivalResolve:0});
   await call('pin');assert.equal(await page.locator('#ktvContent').getAttribute('data-episode'),'recap');
   assert.equal(await board.getAttribute('data-hit-beat'),'pin');
   assert.equal(await board.getAttribute('data-hit-count'),'3');
   await board.locator('.ktv-ref').evaluateAll(images=>Promise.all(images.map(img=>img.decode())));
   const refHome=(await progress(0)).refStand;
   assert.ok(refHome.visible);
   assert.ok((await progress(110)).refStand.x>refHome.x);
   f=await progress(220);assert.deepEqual(f.counts,['ONE!']);
   assert.ok(f.refCount.visible&&!f.refStand.visible&&f.refCount.fit>=55&&f.refCount.x>refHome.x&&f.refCount.bottom>refHome.bottom);
   assert.ok((await progress(800)).refStand.visible);
   await progress(220);
   // Match/recap surface transition is outside the ring; leave it time to finish.
   await page.waitForTimeout(620);
   assert.deepEqual([f.bluepin,f.redpin,f.finalBlue,f.finalRed],[1,1,0,0]);await shot('pin-count');
   assert.deepEqual((await progress(365)).counts,['TWO!']);
   assert.deepEqual((await progress(515)).counts,['THREE!']);
   f=await progress(695);assert.deepEqual([f.bluepin,f.redpin,f.finalBlue,f.finalRed],[0,0,1,1]);

   await setup('robby',{other:6,wind:5,momentum:2,position:'centre'});
   const fast=await page.evaluate(()=>{
     const oldPlay=playCues, seen=[];playCues=(c)=>seen.push(...c);
     document.querySelector('#ktvControls [data-move=signature]').click();
     const hero=document.querySelector('.ktv-board[data-ring]');
     document.querySelector('#ktvControls [data-move=recover]').click();
     const next=document.querySelector('.ktv-board[data-ring]');
     return new Promise(resolve=>setTimeout(()=>{
       playCues=oldPlay;resolve({disconnected:!hero.isConnected,newBeat:next.dataset.hitBeat||null,
         cues:seen,cels:next.querySelectorAll('[data-beat-cel]').length});
     },1280));
   });
   assert.ok(fast.disconnected);
   assert.ok(fast.cels<=3);
   assert.ok(!fast.cues.includes('slam')&&!fast.cues.includes('mat'),'Abandoned signature audio leaked: '+JSON.stringify(fast));
   await page.emulateMedia({reducedMotion:'reduce'});
   await setup('robby',{other:6,wind:5,momentum:2,position:'centre'});
   await call('signature');
   assert.equal(await board.getAttribute('data-hit-beat'),null);
   assert.equal(await board.locator('[data-beat-cel],.ktv-hit-ink').count(),0);
   await page.locator('.ktv-star[data-pose=signature] img').evaluate(img=>img.decode());
   assert.deepEqual(errors,[]);await page.close();
  }
  console.log('Kayfabe action beats at 1366x768 and 1280x480: staged load/contact/recoil, hold, pin, no stale rapid-input audio, and reduced motion preserves static poses.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
