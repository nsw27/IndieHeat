const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const profiles=[
 {name:'Rocco Steel',key:'rocco',venue:'bcw',prep:'strike-prep',impact:'strike',matY:141,width:1366,height:768},
 {name:'Shane Danger',key:'shane',venue:'av',prep:'strike',impact:'strike-contact-pivot',matY:133,width:1366,height:768},
 {name:'Shane Danger',key:'shane',venue:'av',prep:'strike',impact:'strike-contact-pivot',matY:133,width:1280,height:480},
 {name:'Cal Mercer',key:'cal',venue:'av',prep:'strike-prep',impact:'strike-contact-drive',matY:131,width:1366,height:768},
 {name:'Cal Mercer',key:'cal',venue:'av',prep:'strike-prep',impact:'strike-contact-drive',matY:131,width:1280,height:480,circuit:true},
 {name:'Mister Clean',key:'clean',venue:'widebay',prep:'strike-prep',impact:'strike-contact-sweep',matY:124,width:1366,height:768},
 {name:'Mister Clean',key:'clean',venue:'widebay',prep:'strike-prep',impact:'strike-contact-sweep',matY:124,width:1280,height:480,circuit:true},
 {name:'Tex Wilde',key:'tex',venue:'widebay',prep:'strike',impact:'strike-contact-forearm',matY:132,timingMs:900,width:1366,height:768},
 {name:'Tex Wilde',key:'tex',venue:'widebay',prep:'strike',impact:'strike-contact-forearm',matY:132,timingMs:900,width:1280,height:480,circuit:true},
 {name:'Gabe Ward',key:'gabe',venue:'bcw',prep:'strike-prep',impact:'strike-contact-forearm',matY:130,timingMs:1100,width:1366,height:768},
 {name:'Gabe Ward',key:'gabe',venue:'bcw',prep:'strike-prep',impact:'strike-contact-forearm',matY:130,timingMs:1100,width:1280,height:480,circuit:true},
 {name:'Gabe Ward',key:'gabe',venue:'bcw',width:1366,height:768,fallback:true},
];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  for(const profile of profiles){
   if(process.env.ONLY_NPC && profile.key!==process.env.ONLY_NPC)continue;
   const page=await browser.newPage({viewport:{width:profile.width,height:profile.height},reducedMotion:'no-preference'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.clock.install();
   if(profile.fallback)await page.route('**/gabe-strike-contact-forearm.webp',route=>route.abort());
   await page.goto(process.env.GAME_URL||'http://127.0.0.1:8966/index.html',{waitUntil:'domcontentloaded'});
   const fixture=await page.evaluate(({name,venue,circuit})=>{
    if(circuit)startCircuitRun('Andrew','Bushido','bushido');
    else{s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,scene:story.findIndex(r=>r.stage===4),stageSeen:4,bod:85});}
    showScreen('play');buildTimeline();
    const ctx={loc:'In the ring',place:'Centre ring',bg:'framehouse'};
    const match=makeBout({opp:name,caller:'veteran',finish:'loss',venue,ctx});
    Object.assign(match.b,{phase:1,bushidoGear:true,format:'feature',heat:2,wind:5,trust:3,production:'normal',position:'centre'});
    if(circuit)s.mode='month';
    s.q=[match];s.qi=0;show();finishTyping();
    return {style:match.b.opponentStyle,moves:boutOptions(match.b).map(([key])=>key),circuit:!!s.circuit};
   },profile);
   assert.equal(fixture.style,profile.key);
   assert.equal(fixture.circuit,!!profile.circuit);
   assert.ok(fixture.moves.includes('sell'),JSON.stringify(fixture));
   await page.waitForFunction(({key,fallback})=>fallback?!!NPC_POSE_CACHE[key]?.strike?.aspect:preparedNpcStrike(key),profile,{timeout:9000});
   await page.evaluate(()=>{const key=$('choices').querySelector('[data-move="sell"]');$('choices').querySelector('.match-call-pages').reveal(key);});
   await page.clock.pauseAt((await page.evaluate(()=>Date.now()))+75);
   await page.locator('.move-slide-confirm').evaluate(e=>e.click());
   if(profile.fallback){
    assert.equal(await page.locator('#boutArt').getAttribute('data-npc-setup'),null);
    assert.match(await page.locator('#npcActionArt').getAttribute('href'),/gabe-strike\.webp$/);
    assert.equal(await page.locator('#npcActionArt').evaluate(e=>getComputedStyle(e).scale),'-1 1');
    assert.deepEqual(errors,[]);
    await page.close();
    console.log(profile.name+': missing staged asset uses correctly facing original fallback.');
    continue;
   }
   assert.equal(await page.locator('#boutArt').getAttribute('data-npc-setup'),'turn');
   const total=profile.timingMs||1000;
   const cue=Math.round(total*.42);
   const actual=await page.evaluate(()=>{
    const art=$('boutArt'),prep=$('npcStrikePrepArt'),hit=$('npcActionArt');
    const floor=n=>Number(n.getAttribute('y'))+Number(n.getAttribute('height'));
    const frame=art.closest('.ring-frame');
    return {pose:art.dataset.npcPose,kit:art.dataset.npcKit,prep:prep.getAttribute('href'),impact:hit.getAttribute('href'),
     floor:[floor(prep),floor(hit)],fore:!!($('npcActionLayer').compareDocumentPosition(art.querySelector('.depth-front-ropes'))&4),
     move:s.q[0].b.last.move,finish:s.q[0].b.finish,delay:frame.style.getPropertyValue('--move-contact'), mirrored:getComputedStyle(hit).scale==='-1 1'};
   });
   assert.deepEqual([actual.pose,actual.kit,actual.move,actual.finish,actual.delay],['strike',profile.key,'sell','loss',`${cue/1000}s`]);
   assert.ok(actual.prep.endsWith(profile.key+'-'+profile.prep+'.webp'),actual.prep);
   assert.ok(actual.impact.endsWith(profile.key+'-'+profile.impact+'.webp'),actual.impact);
   assert.deepEqual(actual.floor,[profile.matY,profile.matY]);
   assert.ok(actual.fore,'Action cels must paint before the foreground rope layer');
   assert.equal(actual.mirrored,false,'A prepared left-facing contact cel must not inherit the fallback flip');
   let elapsed=0;
   for(const [time,expected,label] of [[Math.round(total*.15),[1,0,0],'windup'],[cue+1,[0,1,0],'contact'],[cue+70,[0,1,0],'sell'],[Math.round(total*.90),[0,0,1],'recovery']]){
    await page.clock.runFor(time-elapsed);
    elapsed=time;
    const opacity=await page.evaluate(ms=>{
     const art=$('boutArt'), sticker=art.closest('.ring-frame').querySelector('.ring-sfx');
     for(const a of [...art.getAnimations({subtree:true}),...(sticker?.getAnimations({subtree:true})||[])]){
      a.pause();a.currentTime=ms;
     }
     return ['npcStrikePrepArt','npcActionArt','paintedOpponent','npcPrepFootprints','npcContactFootprints'].map(k=>+getComputedStyle($(k)).opacity);
    },time);
    assert.deepEqual(opacity,[...expected,expected[0],expected[1]],`${profile.name}: at ${time}ms`);
    if(process.env.SHOT_DIR&&['windup','contact','sell'].includes(label))await page.screenshot({path:process.env.SHOT_DIR+'/'+profile.key+'-'+label+'-'+profile.width+'x'+profile.height+'.png',animations:'allow'});
    if(['contact','sell'].includes(label) && ['shane','cal','clean','tex','gabe'].includes(profile.key)){
     const clearance=await page.evaluate(async()=>{
      // Compare the actual visible alpha silhouettes, not rectangles:
      // the shoulder/elbow should be able to overlap without the boots doing it.
      const bootPixels=async(id,start)=>{
       const element=$(id), bbox=element.getBoundingClientRect(), img=new Image();
       img.src=element.getAttribute('href');
       await img.decode();
       const scale=Math.min(bbox.width/img.naturalWidth,bbox.height/img.naturalHeight);
       const width=img.naturalWidth*scale,height=img.naturalHeight*scale;
       const canvas=document.createElement('canvas');
       canvas.width=innerWidth;canvas.height=innerHeight;
       const ctx=canvas.getContext('2d',{willReadFrequently:true});
       const x=bbox.left+(bbox.width-width)/2;
       const y=bbox.top+(element.getAttribute('preserveAspectRatio').includes('YMax')?bbox.height-height:0);
       ctx.drawImage(img,0,img.naturalHeight*start,img.naturalWidth,img.naturalHeight*(1-start),
        x,y+height*start,width,height*(1-start));
       return ctx.getImageData(0,0,canvas.width,canvas.height).data;
      };
      const recoil=$('boutArt').dataset.playerSell==='painted-recoil';
      const player=recoil?'boutResultArt':'bushidoGuard';
      const mark=$('npcContactFootprints').firstElementChild;
      const fore=recoil?$('boutResultShadow'):$('paintedPlayerShadow').lastElementChild;
      const depth=+fore.getAttribute('cy')-+mark.getAttribute('cy');
      const [blue,white]=await Promise.all([bootPixels(player,.80),bootPixels('npcActionArt',.925)]);
      let shared=0,whiteCount=0,blueCount=0;
      for(let i=3;i<blue.length;i+=4) {
       if(white[i]>180)whiteCount++;
       if(blue[i]>180){blueCount++;if(white[i]>180)shared++;}
      }
      return {shared,whiteCount,blueCount,depth,player};
     });
     assert.ok(clearance.whiteCount>30 && clearance.blueCount>30,'Both boots remain visible: '+JSON.stringify(clearance));
     assert.ok(clearance.shared===0 && clearance.depth>=7,`${profile.name} at ${time}ms: contact boots cross or share a mat lane: ${JSON.stringify(clearance)}`);
     if(!profile.circuit)assert.equal(clearance.player,label==='contact'?'bushidoGuard':'boutResultArt',
      `${profile.name} should hit the guard, then cut to the scheduled recoil`);
    }
   }
   assert.deepEqual(errors,[]);
   await page.close();
   console.log(profile.name+(profile.circuit?' (Circuit)':' (Story)')+': live Heat choice, matching action cels on canvas, timed swap, stable booked finish and foreground ropes.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
