const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const url=process.env.GAME_URL || pathToFileURL(resolve(__dirname,'../index.html')).href;

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height,reducedMotion,quick] of [[1366,768,'no-preference',false],[1024,576,'reduce',false],[1024,576,'reduce',true]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(url);
   const setup=await page.evaluate(quick=>{
    s=freshState();
    Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,mercName:'Merc',bod:90});
    s.scene=story.findIndex(sc=>sc.stage===5);s.stageSeen=5;
    const duty={t:'duty',opp:'Tex Wilde',v:'awf',ctx:{loc:'WAL',place:'The curtain',bg:'walHall'}};
    // Verify the actual promoter offer: the first hood duty is still a job.
    s.q=[duty];s.qi=0;showScreen('play');updateBars();buildTimeline();
    takeDuty(duty,'character');
    const debut=s.q.find(it=>it.t==='bout');
    const kept=debut.b.finish==='loss' && boutOptions({...debut.b,phase:3})[0][0]==='heel-finish-booked';
    s.f.heelRegular=true;s.f.mercCount=2;
    s.q=[duty];s.qi=0;
    takeDuty(duty,'character');
    const it=s.q.find(i=>i.t==='bout');
    const booked=it.b.finish==='win' && s.q.some(x=>x.txt?.includes('Chokeslam, cover, three'));
    s.q=[it];s.qi=0;
    Object.assign(it.b,{phase:3,wind:quick?1:3,heat:2,trust:2,position:'centre',ring:'standard'});
    renderQ();finishTyping();
    return {kept,booked,call:boutOptions(it.b)[0][0]};
   },quick);
   assert.deepEqual(setup,{kept:true,booked:true,call:quick?'safe-singles':'merc-chokeslam'});
   await page.evaluate(async()=>{for(const k of ['merc-chokeslam','merc-chokeslam-lift']){const im=new Image();im.src=matchPoseReady[k].url;await im.decode();}});
   await page.locator(quick?'[data-move="safe-singles"]':'[data-move="merc-chokeslam"]').click();
   await page.waitForFunction(()=>s.q[s.qi].b.last?.result?.won);
   if(!quick){
    assert.equal(await page.locator('#boutArt').getAttribute('data-action-pose'),'chokeslam');
    assert.match(await page.locator('#mercChokeslamLiftArt').getAttribute('href'),/merc-chokeslam-lift/);
    assert.match(await page.locator('#boutActionArt').getAttribute('href'),/merc-chokeslam\.webp/);
    if(reducedMotion==='no-preference'){
     const stages=await page.evaluate(async()=>{
      const art=$('boutArt'),limit=performance.now()+2300;
      let lift=false,drop=false,land=false;
      while(!art.dataset.coverScene && performance.now()<limit){
       const opacity=id=>getComputedStyle($(id)).opacity==='1';
       lift ||= opacity('mercChokeslamLiftArt') && !art.dataset.opponentDown;
       drop ||= opacity('boutActionArt');
       land ||= art.dataset.downLanding==='slam';
       await new Promise(requestAnimationFrame);
      }
      return [lift,drop,land,!!art.dataset.coverScene];
     });
     assert.deepEqual(stages,[true,true,true,true]);
    }
   }
   await page.waitForFunction(()=>$('pinCount').dataset.beat==='3');
   await page.waitForFunction(()=>$('choices').querySelector('button')?.disabled===false);
   const end=await page.evaluate(()=>{
    const it=s.q[s.qi];recordComicPanel(it);
    const stored=parseSave(localStorage.getItem(SAVE_KEY));
    return {wear:it.b.wear,move:it.b.last.move,booked:!it.b.last.result.changedFinish,save:!!stored?.s.q[stored.s.qi].b.last.result.won,panels:it.b.comicPanels.map(p=>p.kind)};
   });
   assert.deepEqual(end,{wear:quick?1:3,move:quick?'safe-singles':'merc-chokeslam',booked:true,save:true,panels:quick?['pin']:['chokeslam','pin']});
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': '+(quick?'tired Merc takes short cover':reducedMotion==='reduce'?'reduced-motion chokeslam and pin':'booked Merc victory, lift, drop, canvas, pin and replay'));
   await page.close();
  }
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
