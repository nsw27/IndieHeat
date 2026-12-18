const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const tests=[
 {move:'lock',family:'hold',cue:250,phase:0,w:1366,h:768},
 {move:'rush',family:'strike',cue:200,phase:0,w:1366,h:768},
 {move:'ground-leg-drop',family:'mat',cue:520,phase:0,w:1366,h:768,grounded:true},
 {move:'slam',family:'mat',cue:400,phase:2,w:1280,h:480,circuit:true},
 {move:'ground-elbow-drop',family:'mat',cue:440,phase:0,w:1280,h:480,grounded:true},
 {move:'bushido-360',family:'strike',cue:520,phase:3,w:1366,h:768,signature:true},
 {move:'bushido-360',family:'strike',cue:520,phase:3,w:1280,h:480,signature:true},
 {move:'rush',family:'strike',cue:200,phase:0,w:1280,h:480,reduced:true}
];
(async()=>{
 for(const t of tests){
  if(process.env.ONLY_MOVE&&t.move!==process.env.ONLY_MOVE)continue;
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
  try{
   const page=await browser.newPage({viewport:{width:t.w,height:t.h},reducedMotion:t.reduced?'reduce':'no-preference'});
   page.setDefaultTimeout(9500);
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.clock.install();
   await page.goto(process.env.GAME_URL||'http://127.0.0.1:8969/index.html',{waitUntil:'domcontentloaded'});
   await page.evaluate(({phase,circuit,signature})=>{
    if(circuit)startCircuitRun('Andrew','Bushido','bushido');
    else{s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,scene:story.findIndex(sc=>sc.stage===4),stageSeen:4,bod:85});}
    showScreen('play');buildTimeline();
    const it=makeBout(signature?{opp:'Damian',caller:'showboat',finish:'win',venue:'pcyc',ctx:{loc:'Birthday',place:'In the ring',bg:'partyLawn'}}:
      {opp:'Shane Danger',caller:'showboat',finish:'loss',venue:'av',ctx:{loc:'Framehouse',place:'In the ring',bg:'framehouse'}});
    Object.assign(it.b,{phase,bushidoGear:true,format:'feature',heat:3,wind:6,trust:4,production:'normal',position:'centre'});
    if(signature)Object.assign(it.b,{carny:'party',production:'curfew',format:'sprint',ring:'tight',sixBeat:true});
    if(circuit)s.mode='month';
    s.q=[it];s.qi=0;show();finishTyping();
   },t);
   const skip=page.getByRole('button',{name:'Skip entrance',exact:true});
   if(await skip.count())await skip.click();
   await page.waitForFunction(()=>!!ringDownEntry?.aspect && !!matchPoseReady['bushido-dropkick']?.aspect);
   if(t.signature)await page.waitForFunction(()=>['heel360','heel360-launch','heel360-spin','kneel'].every(p=>matchPoseReady['bushido-'+p]?.aspect>0));
   assert.equal(await skip.count(),0,'The shot must show live match, not walkout');
   const choose=async key=>{
    await page.evaluate(key=>{
     const root=$('choices'), btn=root.querySelector('[data-move="'+key+'"]');
     if(!btn)throw Error('Expected actual move '+key);
     const pages=root.querySelector('.match-call-pages');
     if(pages){pages.reveal(btn);root.querySelector('.move-slide-confirm').click();}
     else btn.click();
    },key);
   };
   if(t.grounded){
    await choose('rush');
    await page.locator('button[data-primary="cont"]').filter({hasText:/next|continue|choose a follow-up/i}).evaluate(e=>e.click());
    await page.waitForFunction(()=>document.querySelector('#boutArt').dataset.opponentDown==='ground');
   }
   await page.clock.pauseAt((await page.evaluate(()=>Date.now()))+50);
   await choose(t.move);
   if(t.signature){
    const beat=page.locator('.timing-beat[data-tag=heel360]');
    await beat.locator('.timing-hit').evaluate(e=>e.click());
    await beat.evaluate(n=>{
     const needle=n.querySelector('.timing-marker');
     needle.style.animation='none';needle.style.left='50%';
     n.querySelector('.timing-hit').dispatchEvent(new KeyboardEvent('keydown',{key:' ',bubbles:true,cancelable:true}));
    });
    assert.match(await beat.getAttribute('data-quality'),/^(hit|perfect)$/);
    await page.clock.runFor(640);
   }
   if(t.move==='slam'){
    const tap=page.getByRole('button',{name:'Tap to lift'}), n=await page.locator('.lift-ticks i').count();
    assert.ok(n>0,'Lift timing is required');
    for(let i=0;i<n;i++){
     await tap.evaluate(e=>e.click());
     if(i+1<n)await page.clock.runFor(56);
    }
    assert.equal(await page.locator('.lift-game').getAttribute('data-result'),'hit');
    await page.clock.runFor(480);
   }
   assert.equal(await skip.count(),0);
   assert.ok(await page.locator('#ringFrame').isVisible(),'Actual match ring is visible');
   assert.deepEqual(await page.evaluate(()=>{
    const ring=$('ringFrame'),art=$('boutArt'),ink=$('boutContactInk');
    const m=ink.transform.baseVal.numberOfItems ? ink.transform.baseVal.getItem(0).matrix : {e:NaN,f:NaN};
    const r=art.viewBox.baseVal;
    return {move:s.q[0].b.last.move,finish:s.q[0].b.finish,family:ring.dataset.contactInk??'',signature:ring.dataset.contactSignature??'',delay:Math.round(parseFloat(ring.style.getPropertyValue('--contact-ink-at'))*1000),
      layers:!!(ink.compareDocumentPosition(art.querySelector('.depth-front-ropes'))&4),
      inFrame:m.e>r.x&&m.e<r.x+r.width&&m.f>r.y&&m.f<r.y+r.height};
   }),{move:t.move,finish:t.signature?'win':'loss',family:t.family,signature:t.signature?'strike':'',delay:t.cue,layers:true,inFrame:true});
   if(t.signature)assert.equal(await page.evaluate(()=>s.q[0].b.last.result.heelKick),true);
   const evalInk=ms=>page.evaluate(({ms,family})=>{
    const art=$('boutArt'), n=$('boutContactInk');
    const stage=art.closest('.bout-stage'), sticker=stage?.querySelector('.ring-sfx');
    for(const a of [...art.getAnimations({subtree:true}),...(sticker?.getAnimations({subtree:true})||[])]){
     a.pause();a.currentTime=ms;
    }
    const e=n.querySelector({mat:'.contact-mat-ring',hold:'.contact-hold-grip',strike:'.contact-strike-snap'}[family]);
    const accent=n.querySelector('.contact-ink-signature');
    const translateY=e=>parseFloat(getComputedStyle(e).translate.split(' ')[1])||0;
    const ring=art.querySelector('.arena-ring'),rope=art.querySelector('.depth-front-ropes');
    return {alpha:+getComputedStyle(e).opacity,hidden:getComputedStyle(n).display==='none',y:n.transform.baseVal.getItem(0).matrix.f,
     core:n.getBoundingClientRect().toJSON(),accentAlpha:getComputedStyle(accent).display==='none'?0:+getComputedStyle(accent).opacity,
     result:art.dataset.opponentSell||null,deck:translateY(ring),rope:translateY(rope)};
   },{ms,family:t.family});
   const before=await evalInk(t.cue-1);
   assert.equal(before.deck,0,'Ring is still before contact');
   assert.equal(before.rope,0,'Ropes are still before contact');
   if(t.reduced) {
    assert.ok(before.hidden,'No new decoration with reduced motion');
   }else{
    assert.equal(before.alpha,0);
    let landedAt=0;
    if(t.signature){
     // Sample the actual kick arc and its heel-tip contact before decorative
     // ink can cover the boot. Both use the recorded move in the live ring.
     const atPose=async (time,id)=>{
      await page.clock.runFor(time-landedAt);landedAt=time;
      await evalInk(time);
      return page.evaluate(async id=>{
       const cel=$(id), shadow=$('boutKickShadow'), target=$('oppGlow'), art=$('boutArt');
       const bbox=cel.getBoundingClientRect(), mat=shadow.getBoundingClientRect();
       const layout=art.getBoundingClientRect();
       const active=+getComputedStyle(cel).opacity===1;
       const a=n=>+cel.getAttribute(n);
       const tip=new DOMPoint(a('x')+a('width')*.978,a('y')+a('height')*.132).matrixTransform(cel.getScreenCTM());
       const torso=new DOMPoint(a('x')+a('width')*.39,a('y')+a('height')*.49).matrixTransform(cel.getScreenCTM());
       const ringScale=Math.hypot(cel.getScreenCTM().a,cel.getScreenCTM().b);
       let tipDistance=null;
       if(id==='boutActionArt'){
        const image=new Image();
        image.src=target.getAttribute('href');
        await image.decode();
        const c=document.createElement('canvas');
        c.width=image.naturalWidth;c.height=image.naturalHeight;
        const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0);
        const cell=target.getScreenCTM();
        const fit=Math.min(+target.getAttribute('width')/c.width,+target.getAttribute('height')/c.height);
        const left=+target.getAttribute('x')+(+target.getAttribute('width')-c.width*fit)/2;
        const top=+target.getAttribute('y'); // xMidYMin meet
        for(let dx=-20;dx<=20;dx+=2)for(let dy=-20;dy<=20;dy+=2){
         const ray=new DOMPoint(tip.x+dx,tip.y+dy).matrixTransform(cell.inverse());
         const x=Math.floor((ray.x-left)/fit),y=Math.floor((ray.y-top)/fit);
         if(x<0||y<0||x>=c.width||y>=c.height||ctx.getImageData(x,y,1,1).data[3]<140)continue;
         tipDistance=Math.min(tipDistance??Infinity,Math.hypot(dx,dy));
        }
       }
       return {active,shadowVisible:+getComputedStyle(shadow).opacity>0,gap:(mat.top-bbox.bottom)/ringScale,groundScale:ringScale,
        span:a('width'),align:(mat.left+mat.width/2-torso.x)/ringScale,tipDistance,wellFramed:bbox.top>=layout.top&&bbox.left>=layout.left&&bbox.right<=layout.right};
      },id);
     };
     const peak=await atPose(410,'heel360SpinArt');
     if(process.env.SHOT_DIR)await page.screenshot({path:process.env.SHOT_DIR+'/heel-arc-'+t.w+'x'+t.h+'.png',animations:'allow'});
     assert.ok(peak.active && peak.shadowVisible && peak.gap>=18 && peak.wellFramed,JSON.stringify(peak));
     const heel=await atPose(t.cue,'boutActionArt');
     if(process.env.SHOT_DIR)await page.screenshot({path:process.env.SHOT_DIR+'/heel-contact-clear-'+t.w+'x'+t.h+'.png',animations:'allow'});
     assert.ok(heel.active && heel.shadowVisible && heel.gap>=16 && heel.wellFramed && heel.span<=117 && Math.abs(heel.align)<=4,JSON.stringify(heel));
     assert.ok(heel.tipDistance!==null && heel.tipDistance<=8*heel.groundScale,JSON.stringify(heel));
    }
    await page.clock.runFor(t.cue+65-landedAt);
    const during=await evalInk(t.cue+65);
    assert.ok(during.alpha>.4 && !during.hidden && during.core.width>0,`${t.move}: ${JSON.stringify(during)}`);
    if(t.signature)assert.ok(during.accentAlpha>.45,'The signature accent reaches peak only after the hit');
    if(t.family==='mat'){
     assert.ok(during.y>=141,'Mat ink uses the real canvas, not the upper-body hit mark');
     assert.ok(during.deck>1 && during.rope>0,'The deck drops at contact and the ropes follow');
     const settling=await evalInk(t.cue+118),ropeReturn=await evalInk(t.cue+177);
     assert.ok(settling.deck<0 && ropeReturn.rope<0,'The deck and ropes recoil in the other direction');
     const still=await evalInk(t.cue+460);
     assert.equal(still.deck,0);assert.equal(still.rope,0);
    }else{
     assert.equal(during.deck,0,'Only landings flex the deck');
     assert.equal(during.rope,0,'Only landings rattle the ropes');
    }
    if(t.grounded)assert.equal(await page.locator('#boutArt').getAttribute('data-opponent-down'),'ground');
    assert.equal(await page.locator('#boutArt').evaluate(n=>getComputedStyle(n).overflow),'hidden','FX clip to the ring SVG');
    if(process.env.SHOT_DIR)await page.screenshot({path:process.env.SHOT_DIR+'/'+t.move+'-'+t.w+'x'+t.h+'.png',animations:'allow'});
    if(t.signature){
     await page.clock.runFor(118);
     await evalInk(t.cue+183);
     const lettering=await page.evaluate(()=>{
      const stage=$('boutArt').closest('.bout-stage'),el=stage.querySelector('.ring-sfx');
      const b=el.getBoundingClientRect(),panel=stage.getBoundingClientRect();
      return {text:el.textContent,alpha:+getComputedStyle(el).opacity,inRing:b.left>=panel.left && b.right<=panel.right && b.top>=panel.top && b.bottom<=panel.bottom};
     });
     assert.match(lettering.text,/360° HEEL KICK/);
     assert.ok(lettering.alpha>.45 && lettering.inRing,JSON.stringify(lettering));
     if(process.env.SHOT_DIR)await page.screenshot({path:process.env.SHOT_DIR+'/signature-lettering-'+t.w+'x'+t.h+'.png',animations:'allow'});
     // Complete the real CSS recoil on the same virtual clock before
     // checking the bridge, just as the unpaused browser does at .76s.
     const recoilEnd=t.cue+240;
     await page.clock.runFor(recoilEnd-(t.cue+183));
     await page.evaluate(()=>{
      const recoil=$('paintedOpponent').getAnimations().find(a=>a.animationName==='heel360-recoil');
      if(recoil)recoil.finish();
     });
     await page.clock.runFor(990-recoilEnd);
     await evalInk(990);
     const bridge=await page.evaluate(()=>{
      const a=$('boutArt'),land=$('heel360LandArt');
      return [a.dataset.coverScene??'',+getComputedStyle(land).opacity,getComputedStyle($('boutBushido')).visibility,
       Number(land.getAttribute('y'))+Number(land.getAttribute('height')),s.q[0].b.last.result.won];
     });
     assert.deepEqual(bridge,['',1,'hidden',141,true],'The landed knee bridges the handoff without flashing the idle sprite');
     if(process.env.SHOT_DIR)await page.screenshot({path:process.env.SHOT_DIR+'/heel-landing-'+t.w+'x'+t.h+'.png',animations:'allow'});
     // The original cover can wait until the prone cel has shown for a
     // moment. Observe its first slap rather than forging a count.
     let coverAt=990;
     do{await page.clock.runFor(32);coverAt+=32;}
     while(coverAt<1950&&await page.locator('#pinCount').getAttribute('data-beat')===null);
     await evalInk(coverAt);
     const cover=await page.evaluate(()=>{
      const a=$('boutArt');
      return [a.dataset.coverScene??'',a.dataset.coverState??'',getComputedStyle($('boutActionFigure')).display,
       getComputedStyle($('ringCoverTableau')).display,getComputedStyle(a.closest('.bout-stage').querySelector('.ring-sfx')).display,$('pinCount').dataset.beat];
     });
     assert.deepEqual(cover,['finish','cover','none','inline','none','1'],'The existing count takes over without the airborne layers or lettering');
     if(process.env.SHOT_DIR)await page.screenshot({path:process.env.SHOT_DIR+'/heel-cover-'+t.w+'x'+t.h+'.png',animations:'allow'});
    }
    assert.equal((await evalInk(t.cue+700)).alpha,0);
   }
   assert.deepEqual(errors,[]);
   await page.close();
   console.log(t.move+' at '+t.w+'×'+t.h+(t.circuit?' Circuit':t.reduced?' reduced motion':' Story')+': real contact action passed');
  }finally{await browser.close();}
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
