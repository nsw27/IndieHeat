const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 for(const [width,height,mode] of [[1366,768,'story'],[1280,480,'circuit'],[1024,576,'kayfabe'],[1920,1080,'kayfabe']]){
  const page=await b.newPage({viewport:{width,height},reducedMotion:'reduce'}), errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(6000);
  await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>{try{return typeof entranceRun!=='undefined'}catch{return false;}}).catch(e=>{throw Error(errors.join("; ")+" / "+e.message)});
  await page.evaluate(mode=>{
   if(mode==='kayfabe'){
    openKayfabe(); kayfabeRun=newKayfabe('merc',1); kayfabeAngle(kayfabeRun,'focus');kayfabeBell(kayfabeRun);
    kayfabeRun.active.opponent='rocco'; renderKayfabe();return;
   }
   if(mode==='circuit')startCircuitRun('Andrew','Card Test','cal');
   else {s=freshState();s.name='Card Test';s.ringName='Bushido';}
   showScreen('play');buildTimeline();
   const it=makeBout({opp:'Shane Danger',caller:'showboat',finish:'win',venue:'bcw',ctx:{loc:'Match night',place:'In the ring',bg:'show'}});
   Object.assign(it.b,{phase:2,shaneCue:'offered',ringPersona:'shane',liveRingTactics:true,
     wind:4,trust:3,heat:4,sixBeat:true,format:'feature',ring:'standard',position:'centre',production:'local',
     careerAccess:{condition:75,body:true,crowd:true,rep:true,restricted:false}});
   it.entranced=true;s.mode='month';s.q=[it];s.qi=0;busy=false;show();finishTyping();
  },mode);
  const preview=page.locator(mode==='kayfabe'?'#ktvControls .choice-silhouette':'#choices .move-slide-card:not([hidden]) .comic-move-art');
  assert.ok(await preview.count());
  for(const tile of await preview.all()){
   const result=await tile.evaluate(async el=>{
    const img=el.querySelector('img');await img.decode();
    const x=el.getBoundingClientRect(), vo=getComputedStyle(el,'::after');
    return {width:x.width,height:x.height,label:vo.content,hidden:el.getAttribute('aria-hidden')};
   });
   assert.equal(result.label,'"PREVIEW"');
   assert.equal(result.hidden,'true');
   assert.ok(result.width>25&&result.height>36,JSON.stringify(result));
  }
  const stage=mode==='kayfabe'?'#ktvContent .ktv-board':'#ringFrame';
  assert.equal(await page.locator(stage+' [data-move-preview]').count(),0);
  const ringDiagrams=await page.locator(stage+' img[src*="/comic-choices/"]:visible, '+stage+' img[src*="/comic-buttons/"]:visible').evaluateAll(imgs=>imgs.map(i=>i.getAttribute("src")));assert.deepEqual(ringDiagrams,[]);
  assert.deepEqual(errors,[]);
  console.log(mode+' '+width+'×'+height+': previews decode, fit and stay out of the live ring.');
  await page.close();
 }
 await b.close();
})().catch(e=>{console.error(e);process.exit(1);});
