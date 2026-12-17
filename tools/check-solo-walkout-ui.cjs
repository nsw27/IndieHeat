/* Verify the no-aisle walkout through the actual broadcast menu. */
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 try {
  for(const [width,height] of [[1366,768],[1024,576],[390,844]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:width===1366?'no-preference':'reduce'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.GAME_URL||'http://localhost:8897/index.html');
   await page.locator('#kayfabeBtn').click();
   await page.getByRole('button',{name:'Select your wrestler'}).click();
   await page.locator('#ktvContent [data-fighter=bushido]').click();
   await page.getByRole('button',{name:'Go live as Bushido'}).click();
   await page.getByRole('button',{name:/Let your wrestling answer/}).click();
   {
    // A fixture with three prior wins lets us capture a strong reception too.
    await page.evaluate(()=>{kayfabeRun.results=[{won:true},{won:true},{won:true}];});
   }
   await page.getByRole('button',{name:'Start match',exact:true}).click();
   const entry=page.locator('.ring-walkout[open]');
   const caption=entry.locator('.ring-walkout-name strong');
   const skip=entry.getByRole('button',{name:'Skip entrance'});
   const inView=async el=>{
    const r=await el.boundingBox();assert.ok(r&&r.x>=-1&&r.y>=-1&&r.x+r.width<=width+1&&r.y+r.height<=height+1,JSON.stringify(r));
   };
   assert.equal(await entry.locator('.ring-walkout-lane').count(),1);
   const rival=await page.evaluate(()=>kayfabeRun.active.opponent);
   assert.equal(await entry.locator('.ring-walkout-lane').getAttribute('data-heel'),String(['merc','leroy','cleric','rocco','bull','accountant'].includes(rival)));
   const whole=await entry.boundingBox();
   assert.ok(whole.width>=width-1&&whole.height>=height-1&&whole.x<=1&&whole.y<=1,JSON.stringify(whole));
   assert.notEqual(await caption.textContent(),'Bushido');
   if(['merc','leroy','cleric','rocco','bull','accountant'].includes(rival))
    assert.equal(await entry.locator('.comic-confetti').count(),0,'No confetti on a heel');
   await inView(skip);
   const rail=entry.locator('.walkout-reactions');
   assert.ok(await rail.isVisible());
   await inView(rail);
   await entry.locator('.walkout-ref').evaluate(img=>img.decode());
   assert.ok(await entry.locator('.walkout-ref').isVisible());
   const motion=await rail.locator('.walkout-reaction-hands img').evaluate(el=>getComputedStyle(el).animationName);
   if(width!==1366) assert.equal(motion,'none','Reduced motion uses static panels');
   const moods=await page.evaluate(()=>[0,2,4,6].map(rating=>ComicHud.crowdMood(rating)));
   assert.deepEqual(moods.map(m=>m.pose),['watch','clap','up','up']);
   assert.deepEqual(moods.map(m=>m.cue),[null,null,'ringRise','ringRoar']);
   const cuts=await page.evaluate(()=>{
    const cheer=ComicHud.crowdMood(5), boo=ComicHud.crowdMood(5,{heel:true});
    const event={};
    return {cheers:[ComicHud.crowdArt(cheer,event),ComicHud.crowdArt(cheer,{}),ComicHud.crowdArt(cheer,event)],
      boos:[ComicHud.crowdArt(boo,{}),ComicHud.crowdArt(boo,{})],
      party:ComicHud.crowdArt(ComicHud.crowdMood(5,{party:true}),{},'yard')};
   });
   assert.notEqual(cuts.cheers[0],cuts.cheers[1]);
   assert.equal(cuts.cheers[0],cuts.cheers[2],'The same shot must not change faces on repaint');
   assert.notEqual(cuts.boos[0],cuts.boos[1]);
   assert.match(cuts.party,/(birthday|kid-chant)[.]webp/);
   const ring=entry.locator('.walkout-ring');
   assert.equal(await ring.locator('.walkout-rope').count(),3,'Three closed ropes at four corners in the fallback');
   assert.ok((await ring.locator('.walkout-rope').evaluateAll(paths=>paths.every(p=>p.getAttribute('d').endsWith('Z')))));
   const actor=entry.locator('.walkout-actor');
   assert.deepEqual(await actor.evaluate(el=>[getComputedStyle(el).opacity,getComputedStyle(el).zIndex]),['1','1']);
   assert.equal(await entry.locator('.walkout-foreground').evaluate(el=>getComputedStyle(el).zIndex),'2','Near ropes must render after the wrestler');
   const mark=await actor.boundingBox();
   assert.ok(mark.width>30&&mark.height>50,'Wrestler actually occupies the spotlight: '+JSON.stringify(mark));
   if(width>=700){
    await page.waitForFunction(()=>document.querySelector('.ring-walkout .walkout-venue-plate')?.naturalWidth>0);
    assert.ok(await ring.locator('.walkout-venue-plate').isVisible());
    assert.equal(await ring.locator('svg').isVisible(),false);
    const near=entry.locator('.walkout-foreground');
    assert.notEqual(await near.evaluate(el=>getComputedStyle(el).maskImage),'none');
    const scale=await actor.evaluate(el=>el.offsetHeight/el.parentElement.clientHeight);
    assert.ok(scale>=.49&&scale<=.53,'TV wrestler height is tied to the ring at the standing mark: '+scale);
   }

   const shot=async name=>{
    const dir=process.env.ENTRANCE_SHOTS;
    if(dir&&width===1366){
     await page.waitForFunction(()=>document.querySelector('.ring-walkout [data-pose-ready] .walkout-salute')?.naturalWidth>0);
     await page.waitForTimeout(1420);
     await page.screenshot({path:resolve(dir,name+'.png')});
    }
   };
   await entry.getByRole('button',{name:'Next wrestler'}).click();
   assert.equal(await entry.locator('.ring-walkout-lane').count(),1);
   assert.equal(await caption.textContent(),'Bushido');
   assert.equal(await entry.locator('.comic-confetti[data-cue=entrance]').count(),width===1366?1:0);
   assert.ok(await rail.locator('.walkout-reaction-close').evaluate(el=>{
    const [art,caption]=el.children;
    // offset coordinates ignore the one-shot camera push.
    return art.offsetTop+art.offsetHeight<=caption.offsetTop+1;
   }),'Reaction captions must not sit over the illustration');
   if(width===1366){
    const piece=entry.locator('.comic-confetti i').last();
    assert.equal(await piece.evaluate(el=>getComputedStyle(el).animationName),'comic-confetti-drop');
   }
   const billing=entry.locator('.ring-walkout-name'), lane=entry.locator('.ring-walkout-lane');
   const bounds=await lane.boundingBox(), nameBounds=await billing.evaluate(el=>{
    const area=el.parentElement.getBoundingClientRect();
    return {x:area.x+el.offsetLeft,y:area.y+el.offsetTop,width:el.offsetWidth,height:el.offsetHeight};
   });
   assert.ok(Math.abs((bounds.x+bounds.width/2)-(nameBounds.x+nameBounds.width/2))<3,'The lettering is centred on the ring, not the whole window');
   assert.ok(nameBounds.y>bounds.y+bounds.height*.60,'The name stays below the pose');
   assert.ok(nameBounds.y+nameBounds.height<bounds.y+bounds.height);
   assert.equal(await billing.evaluate(el=>getComputedStyle(el).animationName),width===1366?'entry-name-hit':'none');
   assert.equal(await entry.locator('.ring-walkout-lane').getAttribute('data-heel'),'false');
   {
    const fan=rail.locator('.walkout-reaction-hands img');
    assert.match(await fan.getAttribute('src'),/fan-thumbs-up[.]webp/);
    await fan.evaluate(img=>img.decode());
    assert.equal(await fan.evaluate(img=>getComputedStyle(img).objectFit),'contain');
    assert.equal(await fan.evaluate(img=>getComputedStyle(img).animationName),width===1366?'entry-fan-arrive':'none');
   }
   await shot('spotlight-second');
   const parked=entry.locator('.walkout-parked[data-corner=red] img');
   assert.equal(await parked.count(),1);
   await parked.evaluate(img=>img.decode());
   const ref=entry.locator('.walkout-ref');
   assert.equal(await ref.getAttribute('data-mirror'),'true','The ref on the right looks inward');
   assert.equal(await ref.evaluate(el=>getComputedStyle(el).scale),'-1 1');
   if(width===1366){
    const idle=entry.locator('.walkout-active .walkout-idle');
    assert.match(await idle.getAttribute('src'),/bushido-ready[.]webp/);
    assert.equal(await idle.getAttribute('data-mirror'),'false','Bushido on the left faces right');
    await idle.evaluate(img=>img.decode());
    const actors=entry.locator('.ring-walkout-lane');
    const refDepth=await ref.evaluate(async el=>{
     const scene=el.closest('.walkout-camera'), actor=scene.querySelector('.walkout-active');
     const pose=actor.querySelector('.walkout-salute'), arrive=actor.querySelector('.walkout-arrive');
     await Promise.all([el.decode(),pose.decode(),arrive.decode()]);
     const animations=scene.getAnimations({subtree:true}).filter(a=>a.animationName?.startsWith('walkout-') || a.animationName==='entry-pose-camera');
     const sample=t=>{
      animations.forEach(a=>{a.pause();a.currentTime=t;});
      const ink=img=>{
       const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
       const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);
       const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
       let top=canvas.height,bottom=0;
       for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++){
        if(pixels[4*(y*canvas.width+x)+3]>90){top=Math.min(top,y);bottom=Math.max(bottom,y);}
       }
       const r=img.getBoundingClientRect(),fit=Math.min(r.width/canvas.width,r.height/canvas.height);
       const offset=getComputedStyle(img).objectPosition.endsWith('100%') ? r.height-fit*canvas.height : (r.height-fit*canvas.height)/2;
       return {height:(bottom-top)*fit,bottom:r.top+offset+bottom*fit};
      };
      return {ref:ink(el),lead:ink([arrive,pose,actor.querySelector('.walkout-idle')].find(img=>Number(getComputedStyle(img).opacity)>.5))};
     };
     return {start:sample(100),salute:sample(1110),mid:sample(1580),back:sample(2220)};
    });
    assert.ok(refDepth.salute.ref.bottom<refDepth.salute.lead.bottom-30,'The official stands visibly behind the wrestler during the salute');
    for(const [moment,{ref,lead}] of Object.entries(refDepth))
      assert.ok(ref.height<lead.height*.96,'The actual visible referee must not dwarf Bushido at '+moment+': '+JSON.stringify(refDepth));
    assert.ok(refDepth.back.ref.height<refDepth.salute.ref.height*.78,'The same official shrinks as they step back');
    assert.ok(refDepth.back.ref.bottom<refDepth.salute.ref.bottom-20,'The ref should step backwards onto the rear canvas');
    await actors.evaluate(el=>el.getAnimations({subtree:true}).forEach(a=>{
     if(a.animationName?.startsWith('walkout-')||a.animationName==='entry-pose-camera'){a.pause();a.currentTime=2220;}
    }));
    assert.equal(await idle.evaluate(el=>getComputedStyle(el).opacity),'1','Idle is visible on the approach to the corner');
    assert.ok(await idle.evaluate(el=>{
     const scene=el.closest('.ring-walkout-art').getBoundingClientRect(), slot=el.getBoundingClientRect();
     const width=Math.min(slot.width,slot.height*el.naturalWidth/el.naturalHeight);
     return ((slot.left+slot.width/2-width/2)-scene.left)/scene.width >.13;
    }), 'The entire idle cel should stay off the angled side ropes');
    assert.equal(await entry.locator('.walkout-active .walkout-salute').evaluate(el=>getComputedStyle(el).opacity),'0');
    if(process.env.ENTRANCE_SHOTS)await page.screenshot({path:resolve(process.env.ENTRANCE_SHOTS,'entrance-corners.png')});
   }
   await page.keyboard.press('Escape');
   assert.equal(await entry.count(),0);
   assert.equal(await page.locator('#ktvContent').getAttribute('data-episode'),'match');
   if(width===1366){
    await page.evaluate(()=>{
      s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:3,scene:story.findIndex(sc=>sc.stage===3)});
      const ctx={loc:'A kid’s birthday party',place:'On the lawn',bg:'partySetup'};
      const it=makeBout({opp:'Mister Clean',caller:'veteran',finish:'win',venue:'widebay',ctx});
      Object.assign(it.b,{carny:'party',phase:0,heat:2,wind:5,trust:1,format:'sprint'});
      s.q=[it];s.qi=0;show();
    });
    await entry.waitFor();
    assert.equal(await entry.getAttribute('data-presentation'),'story');
    assert.notEqual(await caption.textContent(),'Bushido');
    assert.match(await entry.locator('.walkout-venue-plate').getAttribute('src'),/venue-yard/);
    assert.equal(await rail.getAttribute('data-level'),'building');
    await shot('spotlight-birthday');
    await skip.click();
    assert.equal(await entry.count(),0);
    assert.ok(await page.locator('#ringFrame').isVisible());
   }

   assert.deepEqual(errors,[]);
   await page.close();
   console.log(width+'×'+height+': solo opponent then Bushido, skip visible, Escape hands off to match');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
