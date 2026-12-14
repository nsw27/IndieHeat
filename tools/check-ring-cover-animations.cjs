const assert=require('node:assert/strict'),{chromium}=require('playwright');
const {resolve}=require('node:path'),{pathToFileURL}=require('node:url'),{existsSync}=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  const page=await browser.newPage({viewport:{width:1366,height:768}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href,{timeout:45000});
  const art=page.locator('#boutArt'), next=page.locator('#choices button').first();
  const count=page.locator('#pinCount'), release=page.locator('#ringCoverRelease');
  async function seed(gear,finish,phase=3,opp='Lucky Lachlan'){
   await page.evaluate(({gear,finish,phase,opp})=>{
    s=freshState();
    Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,scene:story.findIndex(sc=>sc.stage===3),stageSeen:3,bod:90,sk:25,ca:28});
    const it=makeBout({opp,caller:'showboat',finish,venue:'bcw',w:0,ctx:{loc:'Redgum',place:'In the ring',bg:'show'}});
    Object.assign(it.b,{phase,sixBeat:true,format:'feature',production:null,position:'centre',ring:'standard',wind:6,heat:4,trust:4,
      mask:gear==='merc',careerAccess:{condition:90,body:true,crowd:true,rep:true},bushidoGear:gear!=='merc'});
    if(gear==='robby')it.b.tag={legal:'johnny',wind:6,sync:4,lane:true};
    s.q=[it];s.qi=0;showScreen('play');buildTimeline();updateBars();show();finishTyping();
    window.coverObserved?.disconnect();
    window.coverObservedBeats=[];
    window.coverObservedHands=new Set();
    window.coverFirstBeat=null;
    window.coverObserved=new MutationObserver(()=>{
     const count=$('pinCount'), ref=$('coverRefArt').getAttribute('href');
     if($('boutArt').dataset.coverScene && ref){
      window.coverObservedHands.add(ref);
      if(!count.hidden&&count.dataset.beat){
       const beat=+count.dataset.beat;
       window.coverObservedBeats.push(beat);
       if(beat===1&&!window.coverFirstBeat){
        const stage=$('boutArt'), button=$('choices').querySelector('button');
        window.coverFirstBeat={
         scene:stage.dataset.coverScene, side:stage.dataset.coverSide, gear:stage.dataset.coverGear,
         slap:ref===artworkURL(PIN_POSES['ref-slap']),disabled:button.disabled,
         opponent:getComputedStyle($('paintedOpponent')).display,
         bushido:getComputedStyle($('boutBushido')).display,
         down:getComputedStyle($('opponentDownPose')).display,
         partner:!!$('boutJohnny').getClientRects().length
        };
       }
      }
     }
    });
    window.coverObserved.observe($('pinCount'),{attributes:true});
    window.coverObserved.observe($('coverRefArt'),{attributes:true});
   },{gear,finish,phase,opp});
  }
  await seed('bushido','win');
  const supplied=await page.evaluate(()=>Object.values(PIN_POSES).filter(p=>p.includes('/pin/')));
  assert.equal(supplied.length,9);
  assert.ok(supplied.every(path=>existsSync(resolve(__dirname,'..',path))));
  await page.waitForFunction(()=>Object.keys(PIN_POSES).every(key=>ringCoverCache[key]?.aspect>0));
  const resolveFinish=move=>page.evaluate(move=>{
    const it=s.q[s.qi];
    if(!wrestleBeat(it.b,move))throw Error('Pin fixture is not legal: '+move);
    const resolution=JSON.stringify(it.b.last.result);
    renderBout(it,true);
    return resolution;
  },move);
  const waitBeat=n=>page.waitForFunction(n=>!$('pinCount').hidden&&$('pinCount').dataset.beat===String(n),n);
  async function pin(gear,finish,opp){
   await seed(gear,finish,3,opp);
   const resolved=await resolveFinish(gear==='robby'?'pair-finish':'booked');
   assert.equal(JSON.parse(resolved).won,finish==='win');
   await page.waitForFunction(()=>window.coverFirstBeat,null,{timeout:5000}).catch(async e=>{
    const record=await page.evaluate(()=>({beats:window.coverObservedBeats,cover:$('boutArt').dataset.coverScene,
      figures:Object.fromEntries(Object.entries(ringCoverCache).map(([k,v])=>[k,v.aspect])),dialogue:$('dialogue').textContent}));
    throw Error(gear+' '+finish+' '+String(e)+' '+JSON.stringify(record));
   });
   const first=await page.evaluate(()=>window.coverFirstBeat);
   assert.equal(first.scene,'finish');
   assert.equal(first.side,finish==='win'?'over':'under');
   const coverGear=await page.evaluate(()=>coverOpponent(s.q[s.qi]));
   assert.equal(first.gear,finish==='win'?gear:coverGear);
   assert.equal(first.slap,true);
   assert.equal(first.disabled,true);
   assert.deepEqual([first.opponent,first.bushido,first.down],['none','none','none'],'no upright or duplicated bodies');
   if(gear==='robby') assert.equal(first.partner,false);
   if(process.env.PIN_COVER_SHOTS)await page.screenshot({path:process.env.PIN_COVER_SHOTS+'/'+gear+'-'+finish+'.png'});
   await page.waitForFunction(()=>window.coverObservedBeats.includes(3));
   assert.deepEqual(await page.evaluate(()=>[...new Set(window.coverObservedBeats)]),[1,2,3]);
   assert.equal(await page.evaluate(()=>['ref-ready','ref-slap'].every(k=>window.coverObservedHands.has(artworkURL(PIN_POSES[k])))),true);
   assert.equal(await release.isVisible(),false,'no kick out from a completed pin');
   await page.waitForFunction(()=>$('pinCount').hidden && !$('boutOutcome').hidden);
   assert.equal(await art.getAttribute('data-cover-scene'),null);
   assert.equal(await next.isDisabled(),false);
   if(gear==='robby'&&finish==='loss'){
    assert.equal(await art.getAttribute('data-result-pose'),'robby-loss','the legal wrestler stays down after the bell');
    assert.equal(await page.locator('#boutJohnny').isVisible(),false);
   }
   assert.equal(await page.evaluate(()=>JSON.stringify(s.q[s.qi].b.last.result)),resolved,'visual count does not change the result');
  }
  await pin('bushido','win');
  await pin('merc','win');
  await pin('robby','win');
  await pin('bushido','loss','Robby');
  await pin('robby','loss');
  await pin('merc','loss');
  for(const under of [false,true]){
   await seed('bushido','win',4);
   const key=under?'give-two':'take-two';
   await page.locator('#choices button[data-move="'+key+'"]').click();
   const start=page.locator('.nearfall-beat button.timing-hit');
   await start.click();
   await waitBeat(1);
   if(!under)await page.locator('.nearfall-beat[data-live="true"]').waitFor();
   if(!under)await start.click();
   await waitBeat(2);
   if(under)await start.click();
   await release.waitFor();
   assert.match(await release.innerText(),/ONLY TWO.*KICK OUT!/s);
   assert.equal(await art.getAttribute('data-cover-state'),'escape');
   assert.equal(await art.getAttribute('data-cover-side'),under?'under':'over');
   assert.equal(await count.getAttribute('data-total'),'2');
   assert.equal(await count.isVisible(),false);
   assert.equal(await page.evaluate(()=>s.q[s.qi].b.last),null,'animation plays before unchanged delivery is applied');
   if(process.env.PIN_COVER_SHOTS)await page.screenshot({path:process.env.PIN_COVER_SHOTS+'/kickout-'+(under?'under':'over')+'.png'});
   await page.waitForFunction(()=>!!s.q[s.qi].b.last);
   assert.equal(await page.evaluate(()=>s.q[s.qi].b.last.motion),under?'near-you':'near-opp');
   assert.equal(await page.evaluate(()=>s.q[s.qi].b.last.result),null);
   assert.equal(await release.isVisible(),false,'no replay of a count already shown');
  }
  await seed('bushido','win',4);
  await page.locator('#choices button[data-move="take-two"]').click();
  await page.getByRole('button',{name:'Continue without timing',exact:true}).click();
  await waitBeat(1);await waitBeat(2);await release.waitFor();
  await page.waitForFunction(()=>$('ringCoverRelease').hidden);
  assert.equal(await page.evaluate(()=>s.q[s.qi].b.last.motion),'near-opp');
  await page.setViewportSize({width:1024,height:576});
  await page.emulateMedia({reducedMotion:'reduce'});
  await seed('merc','win');
  await resolveFinish('booked');
  await waitBeat(1);
  assert.equal(await art.getAttribute('data-cover-gear'),'merc');
  assert.equal(await page.locator('#coverVictimArt').evaluate(el=>getComputedStyle(el).animationName),'none');
  await waitBeat(3);
  assert.deepEqual(errors,[]);
  console.log('Covers: all three gear sets, wins/losses, knee-level referee on one/two/three, both kick-out directions, untimed, tag identity, and reduced motion passed.');
 }finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
