const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  let p=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
  await p.goto(process.env.GAME_URL+'?fast=1',{waitUntil:'domcontentloaded'});
  const report=await p.evaluate(()=>{
   s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:2,scene:story.findIndex(r=>r.stage===2)});
   s.f.rushedDebut=true;
   showScreen('play');buildTimeline();updateBars();
   const it=makeBout({opp:'Mister Clean',caller:'veteran',finish:'loss',venue:'awf',ctx:{loc:'WAL',place:'First bell',bg:'show'}});
   Object.assign(it.b,{trainingDebut:true,phase:3,trust:3,wind:4,heat:4});
   s.q=[it];s.qi=0;renderQ();
   const card=$('choices').querySelector('[data-move=booked]');
   const view=document.querySelector('.match-call-pages')?.detailsFor(card)||card;
   const preview=view.textContent;
   if(!wrestleBeat(it.b,'booked',{random:()=>.99}))throw Error('No booked finish');
   const result=finishBout(it,it.b.last.result).find(row=>row.kind==='match');
   return [preview,result?.e?.rp];
  });
  assert.match(report[0],/0 Rep.*Rushed debut/);
  assert.equal(report[1],0);
  await p.close();
  for(const [move,pose] of [['lock','open'],['play','fist']]){
   p=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
   await p.goto(process.env.GAME_URL+'?fast=1',{waitUntil:'domcontentloaded'});
   const rendered=await p.evaluate(move=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',stageSeen:1,scene:story.findIndex(r=>r.stage===1)});showScreen('play');resetPlayUI();
    const it=makeEarlyYardBout('opening');s.q=[it];s.qi=0;renderQ();finishTyping();
    if(!wrestleBeat(it.b,move))throw Error('No '+move);
    renderBout(it,true);
    const art=$('boutArt');
    return [art.dataset.yardVisual,art.dataset.trainPose];
   },move);
   assert.deepEqual(rendered,[move,pose]);
   if(move==='lock'){
    await p.waitForFunction(()=>getComputedStyle($('yardLockPair')).display==='inline');
    assert.equal(await p.locator('#trainTrainee').evaluate(n=>getComputedStyle(n).display),'none');
    if(process.env.PRACTICE_LOCK_SHOT)await p.screenshot({path:process.env.PRACTICE_LOCK_SHOT});
   }
   await p.evaluate(()=>toName('face'));
   assert.doesNotMatch(await p.locator('#nameIntro').textContent(),/first practice match/i);
   await p.close();
  }
  console.log('Rushed debut preview and actual Rep agree; drill choices use different cels; billing no longer says first practice.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
