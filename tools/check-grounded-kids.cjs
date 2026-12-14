const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  const p=await browser.newPage({viewport:{width:1366,height:768}});
  p.setDefaultNavigationTimeout(25000);
  await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
  await p.evaluate(()=>{
    s=freshState();s.name='Ari';s.ringName='Bushido';s.babyfaceNamed=true;s.bod=56;s.stageSeen=3;
    s.scene=story.findIndex(sc=>sc.stage===3);
    const item=makeBout({opp:'Kid Venom',caller:'showboat',finish:'loss',venue:'pcyc',w:2,
      ctx:{loc:'A kid’s birthday party',place:'On the lawn',bg:'partyLawn'}});
    Object.assign(item.b,{format:'sprint',carny:'party',position:'centre',wind:3,trust:3,heat:4});
    s.q=[item];s.qi=0;showScreen('play');buildTimeline();updateBars();show();finishTyping();
  });
  await p.locator('#boutArt[data-illustrated=party]').waitFor();
  const kids=p.locator('#venueSpectators [data-child]');
  assert.equal(await kids.count(),10);
  await kids.first().waitFor({state:'visible'});
  const measure=()=>kids.evaluateAll(rows=>rows.map(fan=>{
    const lane=fan.transform.baseVal.getItem(0).matrix;
    const sprite=fan.querySelector('image'), body=fan.querySelector('.venue-spectator-body');
    const animation=body.getAnimations()[0];
    const samples=[];
    for(const frac of [0,.27,.5,.75]){
      if(animation){animation.pause();animation.effect.updateTiming({delay:0});animation.currentTime=animation.effect.getTiming().duration*frac;}
      const t=getComputedStyle(body).translate;
      samples.push(t==='none'?[0,0]:t.split(' ').map(parseFloat));
    }
    return {x:lane.e,y:lane.f,foot:+sprite.getAttribute('y') + +sprite.getAttribute('height'),
      width:+sprite.getAttribute('width'),samples,occluded:Boolean(fan.compareDocumentPosition(document.querySelector('.canvas-foreground'))&Node.DOCUMENT_POSITION_FOLLOWING)};
  }));
  for(const [width,height] of [[1366,768],[1024,576],[390,844]]){
   await p.setViewportSize({width,height});
   const rows=await measure();
   for(const r of rows){
    const span=Math.max(...r.samples.map(a=>a[0]))-Math.min(...r.samples.map(a=>a[0]));
    assert.ok(span>=6,JSON.stringify({width,height,r,span}));
    assert.ok(r.samples.every(a=>(a[1]||0)===0),'no vertical movement');
    assert.equal(r.foot,0);
    assert.ok(r.y>=71&&r.y<=73&&r.occluded);
    assert.ok(r.x-r.width/2-span>=99 && r.x+r.width/2+span<=401,'all frames remain behind the straight back of the mat');
   }
   if(width===1366 && process.env.KIDS_SHOT){
    await p.waitForTimeout(750); // Let the scene fade finish before capturing it.
    await p.screenshot({path:'/tmp/ih-grounded-kids.png'});
   }
  }
  await p.emulateMedia({reducedMotion:'reduce'});
  assert.equal(await kids.locator('.venue-spectator-body').evaluateAll(k=>k.reduce((total,e)=>total+e.getAnimations().length,0)),0);
  await p.setViewportSize({width:1366,height:768});
  const lock=p.locator('button[data-move=lock]'), hi=p.locator('button[data-move=party-high-five]');
  assert.match(await lock.innerText(),/\+1 Trust/);
  assert.match(await lock.innerText(),/\+1 Crowd/);
  assert.match(await hi.innerText(),/\+2 Stamina/);
  assert.match(await hi.innerText(),/−1 Crowd/);
  const seed=await p.evaluate(()=>JSON.stringify(s.q[s.qi].b));
  await lock.click();
  assert.deepEqual(await p.evaluate(()=>{const b=s.q[s.qi].b;return [b.wind,b.heat,b.trust]}),[3,5,4]);
  await p.evaluate(saved=>{s.q[s.qi].b=JSON.parse(saved);show();finishTyping();},seed);
  await hi.click();
  assert.deepEqual(await p.evaluate(()=>{const b=s.q[s.qi].b;return [b.wind,b.heat,b.trust]}),[5,3,3]);
  console.log('Ten grounded kids tested across three sizes; reduced motion is static. Opener previews match the actual Trust, Crowd and Stamina trade-offs.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
