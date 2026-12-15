const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const url=process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [gear,width,height,reduced] of [['bushido',1366,768,false],['merc',1024,576,false],['bushido',1024,576,true]]) {
   const p=await browser.newPage({viewport:{width,height},reducedMotion:reduced?'reduce':'no-preference'});
   p.setDefaultTimeout(8000);
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(url);
   await p.evaluate(gear=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',mercName:'Merc',babyfaceNamed:true,stageSeen:3,
      scene:story.findIndex(row=>row.stage===3),bod:63,sk:4,rp:38,ca:17});
    const it=makeBout({opp:'Shane Danger',caller:'showboat',finish:'loss',venue:'pcyc',
      ctx:{loc:'Kestrel Youth Hall',place:'Before the bell',bg:'show'}});
    Object.assign(it.b,{mask:gear==='merc',wind:4,bushidoGear:true});
    s.q=[it];s.qi=0;buildTimeline();updateBars();showScreen('play');show();finishTyping();
   },gear);
   const ring=p.locator('#boutArt');
   await p.evaluate(()=>{
    window.ringRecoveryFrames=[];
    const art=$('boutArt');
    new MutationObserver(()=>{
      const kind=art.dataset.getUp;
      if(!kind)return;
      const svg=$('boutResultArt');
      window.ringRecoveryFrames.push({kind,href:svg.getAttribute('href'),
        hidden:getComputedStyle($('boutBushido')).display==='none',
        height:+svg.getAttribute('height'),
        floor:+svg.getAttribute('y') + +svg.getAttribute('height')});
    }).observe(art,{attributes:true,attributeFilter:['data-get-up']});
   });

   await p.waitForFunction(gear=>['ready','kneel','seated'].every(key=>matchPoseReady[gear+'-'+key]?.aspect>0),gear);
   assert.equal(await ring.getAttribute('data-ring-life'),'circle');
   assert.equal(await p.locator('#boutBushido').evaluate(el=>getComputedStyle(el).animationName),reduced?'none':'ring-feel-out');
   const stage=async(motion,move,phase=1,countShown=false)=>p.evaluate(({motion,move,phase,countShown})=>{
    const it=s.q[s.qi];
    if(move==='give-two') {
     Object.assign(it.b,{phase,last:null,wind:4,trust:2,heat:3});
     if(!wrestleBeat(it.b,move) || it.b.last.motion!==motion)throw Error('Expected a real under-cover near fall');
    } else Object.assign(it.b,{phase,last:{motion,move,text:'Stay with the call.',heatBefore:it.b.heat,trustBefore:it.b.trust,windBefore:it.b.wind}});
    renderBout(it,true,{countShown});finishTyping();
    return $('boutArt').dataset.getUp ?? null;
   },{motion,move,phase,countShown});
   await stage('reset','audible');
   assert.equal(await ring.getAttribute('data-ring-life'),'reset');
   assert.equal(await p.locator('#paintedOpponent').evaluate(el=>getComputedStyle(el).animationName),reduced?'none':'ring-give-space');
   const reaction=p.locator('#exchangePanel');
   assert.equal(await reaction.getAttribute('data-speaker'),'you');
   await p.evaluate(()=>{
    const it=s.q[s.qi];
    Object.assign(it.b,{phase:2,last:null,reelAgenda:true,reelPlan:'trade',reelDelivered:false,heat:3,trust:1,wind:5});
    if(!wrestleBeat(it.b,'reel-take-back'))throw Error('Expected the comeback to be playable');
    renderBout(it,true);finishTyping();
   });
   const loss=p.locator('label:has(#boutWind) .match-stat-delta');
   const gain=p.locator('label:has(#boutHeat) .match-stat-delta');
   assert.equal(await loss.textContent(),'−2');
   assert.equal(await gain.textContent(),'+2');
   assert.equal(await loss.evaluate(el=>getComputedStyle(el).animationName),reduced?'none':'match-delta-hit');
   if(gear==='bushido') {
     assert.equal(await reaction.getAttribute('data-reaction'),'rally');
     assert.match(await reaction.locator('img').getAttribute('src'),/bushido-crowd-rally\.webp$/);
     await p.waitForFunction(()=>$('boutArt').hasAttribute('data-fightback-pose') &&
       $('bushidoReach').getAttribute('href')?.endsWith('bushido-fightback.webp'));
     assert.equal(await reaction.locator('blockquote').textContent(),'Let me hear you!');
     await p.waitForFunction(()=>$('exchangePanel').querySelector('img').complete && $('exchangePanel').querySelector('img').naturalWidth>0);
     if(process.env.CAPTURE_PLAYER && !reduced) {
       await p.waitForTimeout(880);
       await p.screenshot({path:process.env.CAPTURE_PLAYER});
     }
   }else {
     assert.doesNotMatch(await reaction.locator('img').getAttribute('src'),/bushido-(comeback-close|crowd-rally)/);
     assert.equal(await ring.getAttribute('data-fightback-pose'),null);
   }
   assert.equal(await reaction.locator('img').evaluate(el=>getComputedStyle(el).animationName),reduced?'none':'exchange-comic-pan');
   assert.equal(await reaction.locator('blockquote').evaluate(el=>getComputedStyle(el).animationName),reduced?'none':'exchange-comic-throb');
   await p.waitForTimeout(1450);
   assert.equal(await loss.textContent(),'−2','receipt remains visible after its glow finishes');
   await stage('strike','flash',1);
   if(gear==='bushido')assert.equal(await reaction.getAttribute('data-reaction'),'fightback','ordinary strike does not get the crowd rally splash');
   await stage('lock','breath');
   assert.equal(await loss.count(),0,'next exchange clears the old delta');
   if(gear==='bushido') {
     assert.equal(await reaction.getAttribute('data-reaction'),'breath');
     assert.equal(await reaction.locator('blockquote').textContent(),'Breathe. Listen.');
     assert.match(await reaction.locator('img').getAttribute('src'),/bushido-seated\.webp$/);
   }
   await stage('bump','sell');
   assert.equal(await reaction.getAttribute('data-speaker'),'other');
   assert.equal(await reaction.getAttribute('data-closeup'),'');
   assert.match(await reaction.locator('img').getAttribute('src'),/shane-ring-taunt-close\.webp$/);
   assert.equal(await p.locator('.main > #boutScore').count(),1,'the real phase bar spans the spread');
   assert.equal(await reaction.locator('figcaption').textContent(),'Shane Danger');
   assert.equal(await reaction.locator('blockquote').textContent(),'Can’t hear ya!');
   await p.waitForFunction(()=>$('exchangePanel').querySelector('img').naturalWidth>0);
   const stats=await p.locator('.bout-meters').boundingBox(), panel=await reaction.boundingBox();
   const call=await p.locator('#dbox').boundingBox();
   assert.ok(panel.y+panel.height<=call.y+1,'art stays entirely above the call text');
   assert.equal(await reaction.evaluate(el=>getComputedStyle(el,'::before').content),'none','no diagonal gutter across dialogue');
   assert.ok(stats && panel && stats.width>panel.width*1.9,'meters span both sides of the spread');
   await p.waitForFunction(()=>$('boutArt').clientWidth < $('ringBoard').parentElement.clientWidth*.73);
   const resultWidth=await ring.evaluate(el=>el.clientWidth);
   const controls=await p.locator('#choices').boundingBox();
   const arena=await p.locator('#ringFrame').boundingBox();
   assert.ok(controls.x>=arena.x+arena.width-1,'controls stay alongside the ring');
   assert.equal(await p.locator('#ringFrame').getAttribute('data-reaction-shot'),null);
   const nextBox=await p.locator('#choices button').first().boundingBox();
   assert.ok(nextBox && nextBox.y+nextBox.height<=height+1,'next exchange is visible without scrolling');
   if(reduced) {
    assert.equal(await ring.getAttribute('data-get-up'),null);
    assert.equal(await p.evaluate(()=>ringRecovery),null);
   }else{
    await p.locator('#boutArt[data-bump-down=true]').waitFor();
    await p.waitForFunction(()=>ringRecoveryFrames.some(x=>x.kind==='bump'));
    const frame=await p.evaluate(()=>ringRecoveryFrames.find(x=>x.kind==='bump'));
    assert.match(frame.href,new RegExp(gear+'-kneel\\.webp$'));
    assert.equal(frame.hidden,true);
    assert.equal(frame.floor,143);
    assert.ok(frame.height>=95,'foreground kneeling player retains his larger build');
    if(process.env.CAPTURE_RING && gear==='bushido' &&
       await ring.getAttribute('data-get-up')==='bump')await p.screenshot({path:process.env.CAPTURE_RING});
    await p.waitForFunction(()=>!$('boutArt').dataset.resultPose);
    assert.equal(await ring.evaluate(el=>el.clientWidth),resultWidth,'getting up does not resize the arena');
    assert.equal(await ring.getAttribute('data-result-pose'),null);
    await stage('near-you','give-two',4);
    assert.equal(await p.locator('#ringFrame > #boutScore').count(),1,'count keeps its original phase bar');
    assert.equal(await reaction.isVisible(),false,'the official cannot signal two before the count');
    await p.locator('#boutArt[data-cover-state=escape]').waitFor();
    await p.waitForFunction(()=>ringRecoveryFrames.some(x=>x.kind==='kickout'));
    assert.equal(await reaction.getAttribute('data-reaction'),'two');
    assert.equal(await reaction.locator('blockquote').textContent(),'Only two!');
    assert.match(await reaction.locator('img').getAttribute('src'),/hall-two-close\.webp$/);
    assert.equal(await p.locator('#pinCount').isVisible(),false);
    if(process.env.CAPTURE_TWO && gear==='bushido'){
     await p.waitForFunction(()=>$('exchangePanel').querySelector('img').naturalWidth>0);
     await p.waitForTimeout(1000);
     await p.screenshot({path:process.env.CAPTURE_TWO});
    }
    assert.equal(await p.locator('#choices button').first().isEnabled(),true,'get-up does not extend the input lock');
    await stage('reset','audible');
    assert.equal(await ring.getAttribute('data-get-up'),null);
    await p.waitForTimeout(540);
    assert.equal(await ring.getAttribute('data-result-pose'),null,'stale recovery never overwrites a later beat');
    const interactivePose=await stage('near-you','give-two',4,true);
    assert.equal(await ring.getAttribute('data-cover-scene'),null,'interactive count is not repeated');
    assert.equal(await reaction.getAttribute('data-reaction'),'two');
    assert.equal(interactivePose,'kickout','the interactive release takes the transitional pose on its first frame');
    assert.equal(await p.locator('#choices button').first().isEnabled(),true);
    await p.evaluate(()=>s.q[s.qi].b.position='corner');
    await stage('bump','sell');
    await p.waitForFunction(()=>ringRecoveryFrames.some(x=>x.href?.includes('-seated.webp')));
    await stage('rope-break','ropes',2);
    assert.equal(await ring.getAttribute('data-result-pose'),gear+'-seated');
    assert.equal(await ring.getAttribute('data-get-up'),'rope');
    assert.equal(await reaction.getAttribute('data-speaker'),'ref');
    assert.equal(await p.locator('#choices button').first().isEnabled(),true);
    await stage('rope-break','booked',3);
    assert.equal(await ring.getAttribute('data-result-pose'),null,'an opponent’s rope break does not seat the player');
   }
   assert.deepEqual(errors,[]);
   console.log(gear,width+'×'+height,reduced?'reduced motion':'grounded mat to knee, then stand; near fall and fast input verified');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
