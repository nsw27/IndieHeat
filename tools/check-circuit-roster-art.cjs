const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
 for(const [style,opp,width,height,guard] of [
  ['cal','Shane Danger',1366,768,'cal-sell'],['damian','Rocco Steel',1280,480,'damian-sell'],
  ['duke','Tex Wilde',1366,768,'duke-sell'],['crimson','Cal Mercer',1280,480,'crimson-sell'],
  ['original','Cal Mercer',1366,768,'circuit-original/sell']
 ]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
  const matrix=await page.evaluate(()=>Object.entries(CIRCUIT_ROSTER).filter(([key])=>!['bushido','merc'].includes(key)).map(([key,entry])=>{
   const path=circuitWrestlerPose(entry,'guard');
   return {key,path,ready:circuitWrestlerStand(entry)};
  }));
  assert.equal(matrix.length,15);
  assert.ok(matrix.every(({path,ready})=>path!==ready),JSON.stringify(matrix));
  await page.evaluate(({style,opp})=>{
   startCircuitRun('Andrew','Careers Test',style); showScreen('play'); buildTimeline();
   const it=makeBout({opp,caller:'veteran',finish:'win',venue:'bcw',ctx:{loc:'Match night',place:'In the ring',bg:'show'}});
   Object.assign(it.b,{phase:2,wind:6,trust:4,heat:3,sixBeat:true,bushidoGear:true,format:'feature',ring:'standard',position:'centre'});
   s.mode='month';s.q=[it];s.qi=0;show();finishTyping();
  },{style,opp});
  const skip=page.getByRole('button',{name:'Skip entrance',exact:true});if(await skip.count())await skip.click();
  await page.evaluate(()=>{
   const it=s.q[0];it.b.last={move:'reel-let-go',motion:'bump',text:'He catches you.',windBefore:6,heatBefore:3,wearBefore:0,trustBefore:4};
   renderBout(it,true);finishTyping();
  });
  await page.waitForFunction(()=>$('boutArt').dataset.bushidoPose==='guard', {}, {timeout:2400}).catch(async e=>{console.log(await page.evaluate(()=>({art:{...$('boutArt').dataset},guard:$('bushidoGuard').outerHTML,player:s.circuit.wrestler,last:s.q[0].b.last})));throw e;});
  assert.match(await page.locator('#bushidoGuard').getAttribute('href'),new RegExp(guard+'\\.webp'));
  if(style==='crimson'){
   await page.evaluate(()=>beginRingCover(s.q[0],'over','near'));
   await page.waitForFunction(()=>$('boutArt').dataset.coverScene==='near');
   assert.match(await page.locator('#coverPressArt').getAttribute('href'),/crimson-cover\.webp/);
  }
  if(style==='cal'){
   const act=await page.evaluate(()=>{
    const it=s.q[0];it.b.last={move:'slam',motion:'slam'};recordComicPanel(it);
    it.comicPanels=it.b.comicPanels;openComicReplay(it,$('ringFrame'));
    return it.comicPanels[0];
   });
   assert.equal(act.kind,'slam');
   assert.equal(act.partner,'cal');
   const img=page.locator('.comic-replay-actor.named-throw');
   assert.match(await img.getAttribute('src'),/cal-slam\.webp/);
   assert.equal(await img.evaluate(el=>getComputedStyle(el).transform),'matrix(-1, 0, 0, 1, 0, 0)');
  }
  const visuals=await page.evaluate(()=>{
   const damian='assets/wrestlers/mismatched-punk.png', rocco='assets/wrestlers/bcw-brace.png';
   return [
    signaturePlate('suplex','bushido',damian),signaturePlate('suplex','cal',damian),
    signaturePlate('crossbody','bushido',damian),signaturePlate('crossbody','nate',damian),
    signaturePlate('powerbomb','merc',rocco),signaturePlate('powerbomb','merc',damian)
   ];
  });
  assert.match(visuals[0],/suplex/);assert.equal(visuals[1],'');
  assert.match(visuals[2],/crossbody/);assert.equal(visuals[3],'');
  assert.match(visuals[4],/powerbomb/);assert.equal(visuals[5],'');
  assert.deepEqual(errors,[]);console.log(style+' '+width+'x'+height+' identity art passed');await page.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
