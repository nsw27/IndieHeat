const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'no-preference'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href,{timeout:50000});
  const Duke='Al “The Duke” Mercer', Bull='Brayden “The Bull” Hart', Nate='Nate Vale';
  const board=page.locator('#boutArt');
  const button=key=>page.locator('#choices button[data-move="'+key+'"]');
  const shot=async name=>{if(process.env.CHARACTER_SHOTS) await page.screenshot({path:resolve(process.env.CHARACTER_SHOTS,name+'.png')});};
  async function seed(opp,phase,opts={}){
   return page.evaluate(({opp,phase,opts})=>{
    s=freshState(); Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,scene:story.findIndex(sc=>sc.stage===3),stageSeen:3,bod:92,sk:21,ca:22});
    const it=makeBout({opp,caller:OPP_CALLERS[opp]||'showboat',finish:'loss',venue:'bcw',w:0,ctx:{loc:'Redgum',place:'In the ring',bg:'show'}});
    Object.assign(it.b,{phase,sixBeat:true,format:'feature',production:null,position:'centre',ring:'standard',wind:6,heat:2,trust:3,bushidoGear:true},opts);
    s.q=[it];s.qi=0;showScreen('play');buildTimeline();show();finishTyping();
    window.seenCount=[];
    window.testCount?.disconnect();
    window.testCount=new MutationObserver(()=>{ const el=$('pinCount');if(!el.hidden&&el.dataset.beat)seenCount.push(+el.dataset.beat); });
    window.testCount.observe($('pinCount'),{attributes:true});
    return it.b.opponentStyle;
   },{opp,phase,opts});
  }
  const read=()=>page.evaluate(()=>{const b=s.q[s.qi].b;return [b.wind,b.heat,b.trust,b.wear,b.position,b.finish,b.last?.moveStrain]});
  await seed(Bull,1);
  await page.waitForFunction(()=>NPC_POSE_CACHE.bull?.strike?.aspect>0);
  const kick=button('sell');
  assert.match(await kick.innerText(),/cutoff kick.*corner/s);
  await kick.click();
  assert.deepEqual(await read(),[5,3,3,1,'corner','loss',undefined]);
  assert.equal(await page.locator('#ringFrame').evaluate(el=>el.style.getPropertyValue('--move-contact')),'0.14s');
  await page.waitForFunction(()=>$('boutArt').dataset.npcLanding==='strike');
  await shot('brayden-cutoff');
  await seed(Duke,1,{wind:2});
  assert.match(await button('npc-receive-slam').innerText(),/Stamina 2 now · needs 3/);
  await seed(Duke,1);
  await page.waitForFunction(()=>NPC_POSE_CACHE.duke?.slam?.aspect>0);
  const big=button('npc-receive-slam');
  assert.match(await big.innerText(),/heavy body slam.*−2 Stamina.*−3 Body/s);
  await big.click();
  assert.deepEqual(await read(),[4,6,3,3,'centre','loss',{back:3}]);
  assert.equal(await page.locator('#ringFrame').evaluate(el=>el.style.getPropertyValue('--move-contact')),'0.48s');
  await page.waitForFunction(()=>$('boutArt').dataset.npcLanding==='slam');
  await shot('duke-slam');
  await seed(Nate,1,{wind:1,trust:1,position:'ropes'});
  await page.waitForFunction(()=>NPC_POSE_CACHE.nate?.slam?.aspect>0);
  const toss=button('npc-receive-slam');
  assert.notEqual(await toss.getAttribute('aria-disabled'),'true');
  assert.match(await toss.innerText(),/hip toss back to centre.*\+1 Trust/s);
  assert.doesNotMatch(await toss.innerText(),/−[0-9]+ Stamina/);
  await toss.click();
  assert.deepEqual(await read(),[1,3,2,1,'centre','loss',{tailbone:1}]);
  assert.equal(await page.locator('#ringFrame').evaluate(el=>el.style.getPropertyValue('--move-contact')),'0.32s');
  await page.waitForFunction(()=>$('boutArt').dataset.npcLanding==='slam');
  await shot('nate-toss');

  async function finishPin(move,style,name,gear){
   await page.waitForFunction(()=>Object.keys(PIN_POSES).every(k=>ringCoverCache[k]?.aspect>0));
   await page.evaluate(move=>{
    const it=s.q[s.qi]; if(!wrestleBeat(it.b,move))throw Error("Finish is not a legal call");
    renderBout(it,true);
   },move);
   await page.waitForFunction(style=>$('boutArt').dataset.coverStyle===style&&!$('pinCount').hidden,style);
   if(gear){
    assert.equal(await page.locator('#coverPairArt').isVisible(),true);
    assert.equal(await page.locator('#coverVictimArt').isVisible(),false,'no duplicated legal wrestler');
    assert.equal(await page.locator('#coverPairArt').evaluate((el,k)=>el.getAttribute('href')===ringCoverCache['nate-'+k+'-lateral'].url,gear),true);
   }
   await shot(name);
   await page.waitForFunction(()=>seenCount.includes(3)&&$('pinCount').hidden);
   assert.deepEqual(await page.evaluate(()=>[...new Set(seenCount)]),[1,2,3]);
   assert.deepEqual(await page.evaluate(()=>[s.q[s.qi].b.finish,s.q[s.qi].b.last.result.won]),['loss',false]);
   assert.equal(await board.getAttribute('data-cover-style'),null);
  }
  await seed(Nate,3);
  await finishPin('booked','lateral','nate-bushido-pin','bushido');
  await page.evaluate(()=>{ keepWideView=true; });
  await seed(Nate,3,{mask:true,bushidoGear:false});
  await finishPin('booked','lateral','nate-merc-pin-wide','merc');
  await page.evaluate(()=>{ keepWideView=false; });
  await seed(Duke,3);
  await finishPin('booked','heavy','duke-pin');

  // Use a tag card whose legal right-hand wrestler has Brayden’s actual
  // kit while their apron partner has different gear.
  const tag=await page.evaluate(()=>[...OPPS,...Array.from({length:24},(_,i)=>'Visiting team '+i)].find(opp=>{
   const art=tagTeamArt({opp,b:{phase:3,tag:{legal:'johnny'}}});
   return npcStyleForStance(art.oppLegal)==='bull' && npcStyleForStance(art.oppApron)!=='bull';
  }));
  assert.ok(tag,'an actual opposing tag pairing uses the quick cover');
  await seed(tag,3,{tag:{legal:'johnny',wind:6,sync:4,lane:true},format:'tag'});
  await page.waitForFunction(()=>NPC_POSE_CACHE.bull?.cover?.aspect>0);
  await finishPin('pair-finish','quick','brayden-quick-tag-pin');
  assert.equal(await board.getAttribute('data-result-pose'),'robby-loss','the pin lands on the legal teammate');

  await seed(Nate,4);
  await button('give-two').click();
  const timing=page.locator('.nearfall-beat button.timing-hit');
  await timing.click();
  await page.waitForFunction(()=>$('pinCount').dataset.beat==='1' && $('boutArt').dataset.coverStyle==='lateral');
  await page.waitForFunction(()=>$('pinCount').dataset.beat==='2');
  await timing.click();
  await page.waitForFunction(()=>$('boutArt').dataset.coverState==='escape');
  assert.equal(await page.locator('#coverPairArt').isVisible(),false,'the pair is replaced by the shoulder-up pose');
  await page.waitForFunction(()=>s.q[s.qi].b.last?.motion==='near-you');
  assert.equal(await page.evaluate(()=>s.q[s.qi].b.last.result),null);
  await page.setViewportSize({width:1024,height:576});
  await page.emulateMedia({reducedMotion:'reduce'});
  await seed(Duke,3);
  await page.evaluate(()=>{const it=s.q[s.qi];wrestleBeat(it.b,'booked');renderBout(it,true);});
  await page.waitForFunction(()=>$('boutArt').dataset.coverStyle==='heavy');
  assert.equal(await page.locator('#coverPress').evaluate(el=>getComputedStyle(el).animationName),'none');
  assert.deepEqual(errors,[]);
  console.log('Three distinct ring trades, real-time singles/tag finishes, Bushido/Merc lateral covers, shoulder-up and reduced motion passed.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
