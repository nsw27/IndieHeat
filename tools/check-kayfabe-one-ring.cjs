const assert=require('node:assert/strict');const {chromium}=require('playwright');
const stage=process.env.TEST_STAGE||'after';
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});try{
 for(const [width,height] of [[1366,768],[1280,480]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
  await page.evaluate(()=>{
    openKayfabe();kayfabeRun=newKayfabe('damian',1);
    kayfabeAngle(kayfabeRun,'focus');renderKayfabe();
  });
  await page.locator('#ktvControls').getByRole('button',{name:'Start match'}).click();
  const walkout=page.locator('.ring-walkout[data-presentation=tv]');
  await walkout.locator('.walkout-ring[data-painted=true]').waitFor();
  const entrance=await walkout.locator('.walkout-ring').evaluate(e=>({
    drawn:getComputedStyle(e.querySelector('svg')).display,
    plate:getComputedStyle(e.querySelector('img')).display,
    source:e.querySelector('img').getAttribute('src')
  }));
  assert.equal(entrance.drawn,'none');assert.equal(entrance.plate,'block');
  assert.match(entrance.source,/assets\/entrances\/venue-tv\.webp$/);
  await walkout.getByRole('button',{name:'Skip entrance'}).click();
  await page.evaluate(()=>{
    Object.assign(kayfabeRun,{other:6,wind:5,momentum:2,position:'centre'});renderKayfabe();
  });
  await page.locator('#ktvControls [data-move=signature]').click();
  const signature=page.locator('.ktv-star[data-pose=signature] img');
  await signature.evaluate(e=>e.decode());
  assert.equal(await page.locator('.ktv-impact').textContent(),'SIGNATURE!');
  if(process.env.KTV_SHOTS)await page.screenshot({path:process.env.KTV_SHOTS+'/'+stage+'-damian-signature-'+width+'x'+height+'.png',animations:'disabled'});
  if(stage==='after'){
   async function assertRing(){
    const data=await page.evaluate(async()=>{
      const board=document.querySelector('.ktv-board[data-ring]');
      const ring=board.querySelector('.ktv-ring');
      const strip=ring.querySelector('.ktv-live-crowd');
      const layout=getComputedStyle(strip);
      const src=layout.backgroundImage.match(/^url\("(.*)"\)$/)?.[1];
      const art=new Image();art.src=src;await art.decode();
      const box=strip.getBoundingClientRect(),ringBox=ring.getBoundingClientRect();
      return {stripSource:new URL(src).pathname,
       visibleRows:box.height*art.naturalWidth/box.width,
       aboveMat:box.bottom<=ringBox.top+ringBox.height*.5125+1,
       stripAtTop:Math.abs(box.top-ringBox.top)<1,
       bgSize:layout.backgroundSize,bgPosition:layout.backgroundPosition,
       oldPlate:getComputedStyle(ring,'::before').backgroundImage,
       stands:getComputedStyle(ring.querySelector('.ktv-live-stands')).backgroundImage,
       liveRing:board.querySelectorAll('.ktv-ring svg').length,
       liveFront:board.querySelectorAll('.ktv-near-ropes svg').length,
       refOrder:getComputedStyle(board.querySelector('.ktv-near-ropes')).zIndex,
       projections:[...board.querySelectorAll(':is(.ktv-ring,.ktv-near-ropes) svg')].map(e=>e.getAttribute('viewBox'))
      };
    });
    assert.match(data.stripSource,/assets\/entrances\/venue-tv\.webp$/);
    assert.ok(data.visibleRows>20&&data.visibleRows<=230.1,JSON.stringify(data));
    assert.ok(data.aboveMat&&data.stripAtTop);
    assert.match(data.bgSize,/^100%(?: auto)?$/);assert.equal(data.bgPosition,'50% 0%');
    assert.equal(data.oldPlate,'none');assert.match(data.stands,/expo-crowd\.webp/);assert.doesNotMatch(data.stands,/venue-tv/);assert.equal(data.liveRing,1);assert.equal(data.liveFront,1);
    assert.equal(data.refOrder,'2');assert.equal(data.projections[0],data.projections[1]);
   }
   await assertRing();
   await page.evaluate(()=>{Object.assign(kayfabeRun,{other:0,momentum:3,rivalResolve:0});renderKayfabe();});
   await page.locator('#ktvControls [data-move=pin]').click();
   assert.equal(await page.locator('#ktvContent').getAttribute('data-episode'),'recap');
   await assertRing();
  }
  assert.deepEqual(errors,[]);
  await page.close();
 }
 console.log('Damian live signature and match recap at 1366×768 and 1280×480: painted entrance rig, single SVG match/recap ring and ring-free live backdrop.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
