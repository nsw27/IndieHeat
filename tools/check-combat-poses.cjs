const assert=require('node:assert/strict'),fs=require('node:fs');
const {resolve}=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:768}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href,{timeout:45000});
  const roster=await page.evaluate(()=>Object.entries(COMBAT_POSE_GEARS).flatMap(([gear,moves])=>moves.map(move=>combatPoseKey(gear,move))));
  assert.equal(roster.length,10);
  for(const key of roster)assert.ok(fs.existsSync(resolve(__dirname,'../assets/action-poses',key+'.webp')),key);
  const seed=(gear,phase,extras={})=>page.evaluate(({gear,phase,extras})=>{
   s=freshState();
   Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,scene:story.findIndex(sc=>sc.stage===3),stageSeen:3,bod:90,sk:22,ca:20});
   const it=makeBout({opp:'The Big Guy',caller:'showboat',finish:'loss',venue:'bcw',w:0,ctx:{loc:'Redgum',place:'In the ring',bg:'show'}});
   Object.assign(it.b,{phase,sixBeat:true,format:'feature',production:null,ring:'standard',position:'centre',wind:6,heat:3,trust:4,
    bushidoGear:gear==='bushido',mask:gear==='merc',heelCharacter:gear==='merc',heelLed:false,heelSupport:0,
    careerAccess:{condition:90,body:true,crowd:true,rep:true},...extras});
   s.q=[it];s.qi=0;showScreen('play');buildTimeline();updateBars();show();finishTyping();
  },{gear,phase,extras});
  await seed('bushido',0);
  await page.waitForFunction(keys=>keys.every(k=>matchPoseReady[k]?.aspect>0),roster);
  const run=move=>page.evaluate(move=>{
   const it=s.q[s.qi],b=it.b;
   if(!wrestleBeat(b,move))throw Error('Unavailable fixture: '+move+' '+JSON.stringify(boutOptions(b)));
   renderBout(it,true);return {state:b.last.motion,finish:b.finish,key:$('boutArt').dataset.actionPose,gear:$('boutArt').dataset.actionGear};
  },move);
  const art=page.locator('#boutArt');
  const routes=[
   ['bushido',0,'rush','dropkick'],
   ['bushido',2,'flash','clothesline'],
   ['bushido',2,'slam','slam'],
   ['bushido',2,'body-rebound','sidekick'],
   ['merc',0,'rush','dropkick',{heelCharacter:false}],
   ['merc',1,'heel-heat-shortcut','bigboot',{heelLed:true}],
   ['merc',1,'heel-heat-slam','slam',{heelLed:true}],
   ['merc',6,'cut-visible','clothesline',{heelLed:true}]
  ];
  for(const [gear,phase,move,key,extras] of routes){
   await seed(gear,phase,extras);
   await page.waitForFunction(g=>$('bushidoStance').getAttribute('href')===matchPoseReady[g+'-ready'].url,gear);
   let out;
   if (key==='sidekick'||key==='bigboot') {
    await page.locator('#choices button[data-move="'+move+'"]').click();
    out=await page.evaluate(()=>{
     const b=s.q[s.qi].b, art=$('boutArt');
     return {state:b.last?.motion,finish:b.finish,key:art.dataset.actionPose,gear:art.dataset.actionGear};
    });
   } else out=await run(move);
   assert.deepEqual(out,{state:key==='slam'?'slam':'strike',finish:'loss',key,gear});
   const details=await page.evaluate(({gear,key})=>{
    const svg=$('boutArt'), figure=$('boutActionArt');
    const use=figure.getAttribute('href');
    const isCorrect=use===matchPoseReady[gear+'-'+key].url;
    const view=svg.viewBox.baseVal;
    const x=+figure.getAttribute('x'), y=+figure.getAttribute('y'), width=+figure.getAttribute('width'), height=+figure.getAttribute('height');
    const show=svg.dataset.actionPose && getComputedStyle(figure).display!=='none';
    const continuousGuard=svg.dataset.bushidoPose==='stance' && svg.dataset.playerGround==='ready';
    const trail=$('slamOpponentTrail');
    return {isCorrect,show,continuousGuard,inside:x>=view.x&&x+width<=view.x+view.width&&y>=view.y&&y+height<=view.y+view.height,
      hasTrail:svg.hasAttribute('data-slam-trail'),trailRendered:getComputedStyle(trail).display!=='none' && trail.hasAttribute('href')};
   },{gear,key});
   assert.deepEqual(details,{isCorrect:true,show:true,continuousGuard:true,inside:true,hasTrail:key==='slam',trailRendered:key==='slam'},gear+' '+key);
   if(process.env.POSE_CAPTURE_DIR) {
    await page.evaluate(key=>{
     const frame=$('ringFrame'), art=$('boutArt'), move=MOVE_BEATS[key];
     for(const a of frame.getAnimations({subtree:true})){
      if(!a.animationName)continue;
      const target=a.effect.target;
      if(target===art||art.contains(target)||target?.classList?.contains('ring-sfx')){
       a.pause();a.currentTime=1000*move.delay+22;
      }
     }
    },key);
    await page.screenshot({path:process.env.POSE_CAPTURE_DIR+'/'+gear+'-'+key+'.png'});
   }
  }
  await page.setViewportSize({width:1024,height:576});
  await seed('merc',1,{heelLed:true,wind:2,trust:1});
  assert.deepEqual(await page.evaluate(()=>matchMoveRequirements(s.q[0].b,'heel-heat-slam')),['Stamina 2/3','Trust 1/2']);
  assert.equal(await page.evaluate(()=>wrestleBeat(s.q[0].b,'heel-heat-slam')),false);
  await seed('merc',1,{heelLed:true});
  await page.emulateMedia({reducedMotion:'reduce'});
  await run('heel-heat-slam');
  assert.equal(await page.locator('#boutActionFigure').evaluate(el=>getComputedStyle(el).display),'none');
  assert.equal(await page.locator('#slamOpponent').evaluate(el=>getComputedStyle(el).display),'none');
  assert.equal(await art.getAttribute('data-opponent-down-key'),'purple-mohawk','reduced motion still shows the outcome');
  await page.emulateMedia({reducedMotion:'no-preference'});
  await seed('bushido',3,{tag:{legal:'johnny',wind:6,sync:4,lane:false},pinRoll:0});
  const tag=await run('extra-finish');
  assert.equal(tag.state,'slam');assert.equal(tag.key,undefined,'no Bushido body art substituted for Robby');
  assert.deepEqual(errors,[]);
  console.log('All eight action routes picked the correct gear and art; grounded guards, strike/finish gates, blurred slam trail, tag identity and reduced motion passed.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
