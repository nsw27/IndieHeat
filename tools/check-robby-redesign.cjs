const assert=require('node:assert/strict');
const {resolve}=require('node:path'),{existsSync}=require('node:fs');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const root=resolve(__dirname,'..');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(process.env.GAME_URL||pathToFileURL(resolve(root,'index.html')).href,{timeout:45000});
  const manifest=await page.evaluate(async()=>{
   const portraits=['n','d','a','h','s'].map(m=>castArt('johnny',m));
   const files=[...portraits,ROBBY_RING.ready,ROBBY_RING.hurt,NAMED_WRESTLER_REACTIONS.robbyTurn,
    MOMENTS.entranceDance.src,MOMENTS.entranceLaugh.src,'assets/wrestlers/downed/robby.webp','assets/minigames/robby-tag-hand.webp'];
   const decoded=await Promise.all(files.map(async f=>{
    const i = new Image();i.src=artworkURL(f);await i.decode();
    return [f,i.naturalWidth,i.naturalHeight];
   }));
   const old=['neutral','ready','angry','laughing','worried'].map(n=>'assets/robby/'+n+'.png');
   const stale=typeof OFFLINE_ART==='undefined'?[]:old.filter(path=>path in OFFLINE_ART);
   return {files,portraits,decoded,stale,framed:portraits.every(p=>PORTRAIT_FRAMES[p])};
  });
  assert.deepEqual(manifest.portraits,['neutral','ready','angry','laughing','worried'].map(n=>'assets/robby/'+n+'.webp'));
  assert.equal(manifest.files.length,12);
  assert.ok(manifest.framed);
  assert.deepEqual(manifest.stale,[]);
  assert.ok(manifest.decoded.every(([,w,h])=>w>280&&h>70),JSON.stringify(manifest.decoded));
  assert.ok(manifest.files.every(n=>existsSync(resolve(root,n))));
  const seed=(tag=true)=>page.evaluate(tag=>{
   s=freshState();
   Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,scene:story.findIndex(sc=>sc.stage===5),stageSeen:5,bod:90,sk:22,ca:20});
   const it=makeBout({opp:tag?'The Big Guy':'Robby',caller:'showboat',finish:'win',venue:'bcw',w:0,ctx:{loc:'Redgum',place:'In the ring',bg:'show'}});
   Object.assign(it.b,{phase:tag?0:2,sixBeat:true,format:'feature',production:null,position:'centre',ring:'standard',wind:6,heat:3,trust:4,
      tag:tag?{legal:'you',wind:6,sync:4,lane:false}:null,careerAccess:{condition:90,body:true,crowd:true,rep:true},bushidoGear:true});
   s.q=[it];s.qi=0;showScreen('play');buildTimeline();updateBars();show();finishTyping();
  },tag);
  await seed();
  const p=page.locator('#robbyPartnerArt');
  await page.waitForFunction(()=>$('robbyPartnerArt').dataset.ready==='true');
  assert.equal(await p.evaluate(el=>el.getAttribute('href')===artworkURL(ROBBY_RING.ready)),true,'Robby is illustrated even on the apron');
  const apron=page.locator('#pcard .vs-apron img');
  await apron.waitFor();
  assert.equal(await apron.evaluate(async el=>{await el.decode();return el.getAttribute('src')===artworkURL(castArt('johnny','n'))&&el.naturalWidth>0;}),true);
  const phase=await p.evaluate(el=>{
   const frame=PORTRAIT_FRAMES[ROBBY_RING.ready];
   return Number(el.getAttribute('y')) + Number(el.getAttribute('height'))*(frame[1]+frame[3]);
  });
  assert.ok(Math.abs(phase-141)<.06,'the opaque boots touch the arena mark');
  const inApron=await p.evaluate(el=>{
   const fighter=el.getBoundingClientRect(),camera=el.ownerSVGElement.getBoundingClientRect();
   return fighter.right>camera.left+10&&fighter.left<camera.right;
  });
  assert.equal(inApron,true,'the apron partner remains inside the wide camera');
  if(process.env.ROBBY_SHOTS) await page.screenshot({path:process.env.ROBBY_SHOTS+'/robby-apron.png'});
  await page.locator('#choices button[data-move="pair-johnny"]').click();
  await page.waitForFunction(()=>$('boutArt').dataset.legal==='johnny');
  assert.equal(await p.evaluate(el=>el.getAttribute('href')===artworkURL(ROBBY_RING.ready)),true);
  if(process.env.ROBBY_SHOTS) await page.screenshot({path:process.env.ROBBY_SHOTS+'/robby-legal.png'});
  for(const legal of ['you','johnny']){
   const result=await page.evaluate(legal=>{
    const it=s.q[s.qi];it.b.tag.legal=legal;it.b.phase=2;
    runHotTag($('choices'),it,()=>{},()=>{});
    const hand=artworkURL('assets/minigames/robby-tag-hand.webp');
    return document.querySelector(legal==='you'?'.hot-hand-in':'.hot-hand-out').getAttribute('src')===hand;
   },legal);
   assert.equal(result,true);
  }
  await seed(false);
  await page.waitForFunction(()=>$('oppGlow').dataset.ready==='true');
  assert.equal(await page.evaluate(()=>$('oppGlow').getAttribute('href')===artworkURL(ROBBY_RING.ready)&&$('oppGlow').dataset.fullFigure==='true'),true);
  const shot=await page.evaluate(()=>{
   const it=s.q[s.qi];if(!wrestleBeat(it.b,'slam'))throw Error('Test slam not offered');
   renderBout(it,true);return it.b.last.motion;
  });
  assert.equal(shot,'slam');
  await page.waitForFunction(()=>$('boutArt').dataset.opponentDownKey==='robby');
  assert.equal(await page.evaluate(()=>$('opponentDownArt').getAttribute('href')===artworkURL('assets/wrestlers/downed/robby.webp')),true);
  await seed();
  await page.evaluate(()=>{
   const it=s.q[s.qi]; it.b.johnnyAngle=true;it.b.turnDisplayed=true;
   it.b.last={motion:'pin-win',move:'pair-finish',result:{won:true,rep:3},heatBefore:3};
   renderBout(it);
  });
  await page.waitForFunction(()=>$('oppGlow').dataset.ready==='true'&&$('oppGlow').getAttribute('href')===artworkURL(NAMED_WRESTLER_REACTIONS.robbyTurn));
  assert.equal(await page.locator('.tag-johnny').evaluate(el=>getComputedStyle(el).display),'none','no second Robby left on apron during the turn');
  for(const key of ['entranceDance','entranceLaugh']){
   assert.equal(await page.evaluate(key=>{
    showBoutLayout(false);setBg(key);
    const i=$('momentPanel').querySelector('img');
    return i.getAttribute('src')===artworkURL(MOMENTS[key].src)&&!$('momentPanel').hidden;
   },key),true);
  }
  assert.deepEqual(errors,[]);
  console.log('Robby: approved faces, legal/apron boots, both hot-tag directions, singles knockdown and turn, entrance panels and no legacy bundle keys passed.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
