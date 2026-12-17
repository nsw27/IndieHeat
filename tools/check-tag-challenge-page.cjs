const assert=require('node:assert/strict');
const {chromium}=require('playwright');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try {
  for(const [width,height] of (process.env.TAG_CHALLENGE_SIZE?[process.env.TAG_CHALLENGE_SIZE.split('x').map(Number)]:[[1366,768],[1024,576],[1280,480]])){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   const epoch=Date.UTC(2026,11,17);
   await page.clock.install({time:new Date(epoch)});
   await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
   async function open(move,heat=2){
    await page.evaluate(({move,heat})=>{
     s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,scene:story.findIndex(r=>r.stage===5),stageSeen:5});
     s.f.sheetLesson=true;showScreen('play');buildTimeline();updateBars();preloadMatchPoses();
     const it=makeBout({opp:'Ternhaven Challengers',caller:'veteran',finish:'loss',venue:'bcw',ctx:{loc:'Tag challenge',place:'Comeback',bg:'show'}});
     Object.assign(it.b,{phase:2,wind:5,trust:3,heat,sixBeat:true,bushidoGear:true});
     startTag(it.b,3,'signal');it.b.tag.wind=5;it.b.tag.legal=move==='pair-hot'?'johnny':'you';
     s.q=[it];s.qi=0;renderQ();
     const card=document.querySelector('[data-move="'+move+'"]');
     document.querySelector('.match-call-pages').reveal(card);
    },{move,heat});
    if(move==='pair-hot'&&heat<5)assert.match(await page.locator('.move-slide-card[data-current-call]').textContent(),/Timed miss.*0 Crowd.*−1 Robby’s Stamina/);
    await page.locator('.move-slide-confirm').click();
    await page.locator('#vn[data-tag-challenge]').waitFor();
    const stage=await page.locator('.bout-stage').boundingBox();
    const panel=await page.locator('#choices > :is(.hot-tag-beat,.five-count-beat)').boundingBox();
    assert.ok(stage?.height>=128,'Ring stage squeezed to '+stage?.height+'px');
    assert.ok(panel?.x>=stage.x+stage.width-1,'Challenge should stay alongside the ring');
    for(const ctl of await page.locator('#choices button:visible').all()){
      const c=await ctl.boundingBox();
      assert.ok(c.y>=panel.y-1 && c.y+c.height<=Math.min(height,panel.y+panel.height+1),'Challenge control is clipped');
    }
   }
   await open('pair-hot');
   await page.getByRole('button',{name:/Timed tag.*Miss: 0 Crowd.*−1 Robby’s Stamina/}).click();
   await page.getByRole('button',{name:'Tag (wait for palm up)'}).click();
   await page.locator('.hot-tag-beat[data-stage=blocked]').waitFor();
   assert.match(await page.locator('.hot-tag-sign').textContent(),/TOO EARLY/);
   assert.match(await page.locator('.hot-tag-read p').textContent(),/0 Crowd.*−1 Robby’s Stamina/);
   await page.waitForFunction(()=>s.q[s.qi].b.last?.move==='pair-hot');
   assert.deepEqual(await page.evaluate(()=>{const b=s.q[s.qi].b;return [b.heat,b.tag.wind,b.tag.legal,b.tag.hotRun];}),[2,4,'you',undefined]);
   await open('pair-hot',5);
   assert.equal(await page.getByRole('button',{name:/Timed tag/}).isDisabled(),true);
   assert.match(await page.locator('.hot-tag-read p').textContent(),/Timed tag unavailable/);
   await open('pair-double');
   await page.waitForFunction(()=>$('tagApronHomeArt').dataset.ready==='true');
   const helper=()=>page.locator('#tagApronHome').evaluate(el=>{const m=new DOMMatrixReadOnly(getComputedStyle(el).transform);return [m.e,m.f];});
   const [idleX,idleY]=await helper();
   const depth=()=>page.evaluate(()=>{
    const ref=$('boutRefArt'), robby=$('tagApronHomeArt');
    return !!(ref.compareDocumentPosition(robby)&Node.DOCUMENT_POSITION_FOLLOWING);
   });
   assert.equal(await depth(),false,'A waiting apron partner stays behind the referee');
   await page.clock.pauseAt(new Date(epoch+Math.ceil((await page.evaluate(()=>Date.now())-epoch)/10)*10+20));
   await page.evaluate(()=>{Math.random=()=>.5;});
   const action=page.getByRole('button',{name:'Start the double-team'});
   await action.click();await page.locator('.five-count-beat[data-count="1"]').waitFor();
   await page.waitForFunction(()=>new DOMMatrixReadOnly(getComputedStyle(document.getElementById('tagApronHome')).transform).e>=60,{},{timeout:2500});
   const [insideX,insideY]=await helper();
   assert.equal(await depth(),true,'The wrestler on the nearer plane paints over the referee');
   assert.ok(insideX>=idleX+60&&insideY>=idleY+55,'The helper is visible stepping into the live ring: '+[idleX,idleY,insideX,insideY]);
   await page.clock.runFor(1951);
   await page.locator('.five-count-beat[data-count="4"]').waitFor();
   const opponent=await page.locator('#paintedOpponent').evaluate(el=>getComputedStyle(el).translate);
   assert.notEqual(opponent,'none','The live opponent should react to the tag spot');
   if(process.env.TAG_CHALLENGE_SHOT && width===1366)await page.screenshot({path:process.env.TAG_CHALLENGE_SHOT,timeout:400});
   await page.getByRole('button',{name:'Robby out!'}).click();
   await page.clock.runFor(530);
   await page.waitForFunction(()=>s.q[s.qi].b.last?.tagCount===4);
   assert.equal(await depth(),false,'The reduced-motion result returns the helper behind the referee');
   assert.deepEqual(await page.evaluate(()=>{const b=s.q[s.qi].b;return [b.heat,b.wind,b.tag.legal];}),[5,3,'you']);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': in-ring double-team and handoff, honest timing states, all controls visible');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
