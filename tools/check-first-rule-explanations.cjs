const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const url=pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
 try {
  for(const [mode,width,height] of [['story',1366,768],['circuit',1280,480]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(url,{waitUntil:'domcontentloaded'});
   const reads=await page.evaluate(mode=>{
    if(mode==='circuit')startCircuitRun('Sam','Test Wrestler','cal');
    else {s=freshState();s.name='Sam';s.ringName='Bushido';}
    showScreen('play');buildTimeline();
    function fixture(patch){
     const it=makeBout({opp:'Tex Wilde',caller:'veteran',finish:'loss',venue:'bcw',ctx:{loc:'Match night',place:'In the ring',bg:'hall'}});
     Object.assign(it.b,{phase:0,heat:2,wind:5,trust:3,sixBeat:true,format:'feature',ring:'standard',position:'centre',production:'local',
      careerAccess:{condition:82,body:true,crowd:true,rep:true,restricted:false},...patch});
     it.entranced=true;s.q=[it];s.qi=0;busy=false;
     return it;
    }
    const show=(patch={})=>{const it=fixture(patch);renderQ();finishTyping();return $('matchJob').innerText;};
    const opening=show();
    const ropes=show({phase:3,position:'ropes'});
    const trust=show({phase:3,trust:0});
    const nearfall=show({phase:4});
    const audition=fixture({phase:3,hallAudition:true,heat:3,trust:2});
    if(!wrestleBeat(audition.b,'booked',{delivery:{kind:'timing',quality:'hit'}}))throw Error('Booked pin missing');
    if(audition.b.heat!==4)throw Error('Pin timing did not raise Crowd');
    renderQ();finishTyping();const auditionWhy=$('boutPayoff').innerText;
    const lost=fixture({phase:3});
    wrestleBeat(lost.b,'safe-singles');renderQ();finishTyping();const loss=$('boutPayoff').innerText;
    showScreen('kayfabe');
    kayfabeRun=newKayfabe('bushido',1);kayfabeAngle(kayfabeRun,'focus');kayfabeBell(kayfabeRun);renderKayfabe();
    const tvCopy=()=>$('ktvContent').querySelector('.ktv-copy').textContent;
    const tvOpening=tvCopy();
    Object.assign(kayfabeRun,{cover:true,position:'ropes',wind:2,kickouts:1,damage:{shoulder:2,legs:2,ribs:0}});
    renderKayfabe();const tvCover=tvCopy();
    kayfabeRun.active.rule='cage';renderKayfabe();const tvCage=tvCopy();
    return {opening,ropes,trust,nearfall,auditionWhy,loss,tvOpening,tvCover,tvCage};
   },mode);
   assert.match(reads.opening,/ending was set.*Crowd Appeal/s);
   assert.match(reads.ropes,/hand on the rope stops the count/);
   assert.match(reads.trust,/0 Trust.*simple cover/s);
   assert.match(reads.nearfall,/near-fall stops at two/i);
   assert.match(reads.auditionWhy,/reached 4 Crowd and 2 Trust.*earned the return/s);
   assert.match(reads.loss,/booked loss, not a failed timing cue/);
   assert.match(reads.tvOpening,/No one agreed the winner.*2 Health and build 2 Momentum/s);
   assert.match(reads.tvCover,/needs 4 Stamina; you have 2.*shoulder damage and earlier kick-outs.*leg damage/s);
   assert.match(reads.tvCage,/cage has no rope breaks/i);
   assert.deepEqual(errors,[]);
   await page.close();
   console.log(mode+' '+width+'×'+height+': opening, ropes, Trust, near-fall, exact result reason, and Kayfabe pin/escape rules.');
  }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
