const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  const p=await browser.newPage({viewport:{width:1366,height:768}});
  p.setDefaultNavigationTimeout(25000);
  await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
  await p.evaluate(()=>{
   s=freshState();s.name='Ari';s.ringName='Bushido';s.babyfaceNamed=true;s.bod=72;s.stageSeen=3;
   s.scene=story.findIndex(sc=>sc.stage===3);
   const item=makeBout({opp:'Lucky Lachlan',caller:'showboat',finish:'loss',venue:'bcw',w:0,
     ctx:{loc:'Redgum',place:'At the bell',bg:'show'}});
   Object.assign(item.b,{format:'feature',position:'centre',wind:3,trust:3,heat:4});
   s.q=[item];s.qi=0;showScreen('play');buildTimeline();updateBars();show();finishTyping();
  });
  await p.locator('#boutArt[data-illustrated=shed]').waitFor();
  const check=()=>p.evaluate(()=>{
   const count={}; const errors=[];
   const art=document.getElementById('boutArt');
   for(const [key,[front,rear]] of Object.entries(ARENA_STANDS)){
    composeVenueSpectators(key);art.dataset.illustrated=key;
    const fans=[...art.querySelectorAll('#venueSpectators .venue-spectator')];count[key]=fans.length;
    if(fans.length!==(key==='party'?13:front+rear))errors.push(key+' row count');
    for(const fan of fans){
     const sprite=fan.querySelector('image'),body=fan.firstElementChild;
     const xy=fan.transform.baseVal.getItem(0).matrix;
     const w=+sprite.getAttribute('width');
     const bottom=+sprite.getAttribute('y') + +sprite.getAttribute('height');
     if(Math.abs(bottom)>.01||xy.f<70||xy.f>77)errors.push(key+' invalid vertical anchor');
     if(xy.e-w/2-7<99||xy.e+w/2+7>401)errors.push(key+' crosses behind-side boundary');
     if(!(fan.compareDocumentPosition(document.querySelector('.canvas-foreground')) & Node.DOCUMENT_POSITION_FOLLOWING))errors.push(key+' painted in front of canvas');
     if(sprite.getAnimations().length)errors.push(key+' detached sprite motion');
     for(const anim of body.getAnimations()) {
      anim.pause();anim.effect.updateTiming({delay:0});
      for(const t of [.27,.42,.67,.75]){
       anim.currentTime=t*anim.effect.getTiming().duration;
       const parts=getComputedStyle(body).translate.split(' ');
       if(parts.length>1&&parseFloat(parts[1])!==0)errors.push(key+' lifts feet');
      }
     }
    }
   }
   composeVenueSpectators('shed');art.dataset.illustrated='shed';
   return {count,errors};
  });
  const result=await check();
  assert.deepEqual(result.errors,[]);
  assert.equal(Object.keys(result.count).length,15);
  await p.waitForTimeout(600);
  if(process.env.FAN_SHOT)await p.screenshot({path:'/tmp/ih-redgum-grounding.png'});
  await p.locator('#boutCamera').click();
  assert.ok(await p.locator('#venueSpectators image').first().isVisible());
  assert.deepEqual((await check()).errors,[]);
  await p.emulateMedia({reducedMotion:'reduce'});
  assert.equal(await p.locator('#venueSpectators').evaluate(el=>el.getAnimations({subtree:true}).length),0);
  console.log('Ground line, occlusion order and zero vertical movement verified for all 15 illustrated venues in both camera modes.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
