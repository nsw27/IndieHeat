const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const path=require('node:path');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 try {
  for(const [width,height] of [[1366,768],[1280,480]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   page.setDefaultTimeout(6000);
   page.setDefaultNavigationTimeout(10000);
   await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
   await page.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',stageSeen:5,scene:story.findIndex(r=>r.stage===5)});
    s.f.sheetLesson=true;showScreen('play');buildTimeline();updateBars();preloadMatchPoses();
    const it=makeBout({opp:'Ternhaven Challengers',caller:'veteran',finish:'loss',venue:'bcw',ctx:{loc:'Ternhaven',place:'Comeback',bg:'show'}});
    Object.assign(it.b,{phase:2,wind:5,trust:3,heat:2,sixBeat:true,bushidoGear:true});
    startTag(it.b,3,'signal');it.b.tag.legal='johnny';it.b.tag.wind=5;
    s.q=[it];s.qi=0;renderQ();finishTyping();
   });
   await page.waitForFunction(()=>matchPoseReady['robby-forearm']?.aspect>0);
   await page.waitForTimeout(980);
   const open=async()=>{
    await page.evaluate(()=>{
      const card=document.querySelector('[data-move=pair-double]');
      document.querySelector('.match-call-pages').reveal(card);
    });
    await page.locator('.move-slide-confirm').click();
    await page.locator('.five-count-beat').waitFor();
    await page.evaluate(()=>{Math.random=()=>.5;});
    await page.getByRole('button',{name:'Start the double-team'}).click();
   };
   await page.clock.install();
   await open();
   await page.clock.runFor(1951);
   await page.locator('.five-count-beat[data-count="4"]').waitFor();
   await page.getByRole('button',{name:/Bushido out/}).evaluate(el=>el.click());
   await page.clock.runFor(540);
   await page.waitForFunction(()=>$('boutArt').dataset.actionPose==='forearm');
   const snapshot=await page.evaluate(()=>{
    const art=$('boutArt'), b=s.q[s.qi].b, figure=$('boutActionFigure'), pose=$('boutActionArt'), rope=art.querySelector('.depth-front-ropes');
    for(const node of [figure,$('boutJohnny'),$('boutKickShadow')])
      for(const anim of node.getAnimations()){anim.pause();anim.currentTime=191;}
    const bounds=pose.getBoundingClientRect(), view=art.getBoundingClientRect();
    return {legal:b.tag.legal,move:b.last.move,count:b.last.tagCount,bWind:b.wind,tagWind:b.tag.wind,heat:b.heat,
      path:pose.getAttribute('href'),boots:+pose.getAttribute('y')+ +pose.getAttribute('height'),
      inside:bounds.left>=view.left-1 && bounds.right<=view.right+1 && bounds.bottom<=view.bottom+1 && bounds.top>=view.top-1,
      beforeRope:!!(figure.compareDocumentPosition(rope)&Node.DOCUMENT_POSITION_FOLLOWING),
      opacity:+getComputedStyle(figure).opacity,hiddenIdle:+getComputedStyle($('boutJohnny')).opacity};
   });
   assert.deepEqual([snapshot.legal,snapshot.move,snapshot.count,snapshot.bWind,snapshot.tagWind,snapshot.heat],['johnny','pair-double',4,5,3,5]);
   assert.match(snapshot.path,/robby-forearm\.webp$/);
   assert.equal(snapshot.boots,141);
   assert.equal(snapshot.inside,true);
   assert.equal(snapshot.beforeRope,true,'Near rope should paint over the cel');
   assert.deepEqual([snapshot.opacity,snapshot.hiddenIdle],[1,0],'Only one Robby cel should read at contact');
   if(process.env.SHOT_DIR) await page.screenshot({path:path.join(process.env.SHOT_DIR,`robby-tag-forearm-${width}x${height}.png`)});
   const controls=await page.evaluate(()=>{
    const it=s.q[s.qi];Object.assign(it.b,{phase:2,wind:5,trust:3,heat:2,last:null});
    it.b.tag.wind=5;it.b.tag.legal='you';it.b.tag.sync=3;
    const got=wrestleBeat(it.b,'pair-double',{delivery:{kind:'five-count',count:4}});
    renderBout(it,true);
    return [!!got,$('boutArt').dataset.actionPose||'',it.b.tag.legal];
   });
   assert.deepEqual(controls,[true,'','you'],'An apron Robby must not trigger the legal-wrestler forearm');
   assert.deepEqual(errors,[]);await page.close();console.log(width+'x'+height+': live count-of-four result, unchanged stats/legality, single planted in-ring Robby cel beneath ropes');
  }
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
