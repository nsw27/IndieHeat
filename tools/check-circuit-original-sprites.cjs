const assert=require('node:assert/strict');
const {chromium}=require('playwright');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
  await page.locator('#circuitBtn').click();
  await page.locator('#showCircuitRoster').click();
  assert.match(await page.locator('[data-circuit-wrestler=original] img').getAttribute('src'),/circuit-original\/ready/);
  await page.locator('#startCircuit').click();
  await page.locator('#nameIn').fill('River Ward');
  await page.locator('#beginBtn').click();
  await page.waitForFunction(()=>s.circuit?.wrestler==='original');
  await page.evaluate(()=>{
   const ctx={loc:'Circuit · First card',place:'Local ring',bg:'show'};
   const it=makeBout({opp:'Gabe Ward',caller:'veteran',finish:'win',venue:'bcw',w:0,ctx});
   Object.assign(it.b,{phase:2,wind:6,trust:3,heat:4,position:'centre',ring:'standard'});
   s.mode='month';s.q=[it];s.qi=0;show();
  });
  const expectArt=async (node,cel)=>page.waitForFunction(({node,cel})=>document.querySelector(node)?.getAttribute('href')?.endsWith('/circuit-original/'+cel+'.webp'),{node,cel});
  const pose=async (motion,expected,move='counter')=>{
   await page.evaluate(({motion,move})=>{
    const it=s.q[s.qi],b=it.b;
    b.last={move,motion,text:'The exchange lands.',windBefore:b.wind,heatBefore:b.heat,trustBefore:b.trust,wearBefore:b.wear};
    renderBout(it,true);
   },{motion,move});
   await expectArt(motion==='strike'?'#bushidoReach':'#bushidoGuard',expected);
   await page.waitForFunction(motion=>$('boutArt').dataset.bushidoPose===(motion==='strike'?'reach':'guard'),motion);
  };
  await expectArt('#bushidoStance','ready');
  await pose('bump','sell');
  await pose('strike','strike');
  await pose('strike','dropkick','rush');
  await pose('strike','clothesline','flash');
  if(process.env.ORIGINAL_SPRITE_SHOT){
   await page.waitForFunction(()=>$('boutArt').getBoundingClientRect().width>620);
   await page.screenshot({path:process.env.ORIGINAL_SPRITE_SHOT});
  }
  await page.evaluate(()=>{
   const it=s.q[s.qi],b=it.b;b.last=null;b.phase=3;
   if(!wrestleBeat(b,'safe-singles'))throw Error('No booked cover');
   renderBout(it,true);
  });
  await expectArt('#coverPressArt','cover');
  await page.getByRole('button',{name:'Through the curtain'}).waitFor();
  await expectArt('#boutResultArt','victory');
  await page.waitForFunction(()=>$('boutArt').dataset.resultPose==='original-win'&&!$('boutArt').dataset.coverScene);
  const replay=await page.evaluate(()=>{
   const it=s.q[s.qi];
   it.b.comicPanels=[];
   recordComicPanel(it);
   const rows=it.b.comicPanels;
   return {style:rows.at(-1)?.partner,art:comicActors(rows.at(-1)),saved:validComicPanels(rows,s),
     foreign:validComicPanels(rows,{circuit:{wrestler:'cal'}}),
     start:entranceFighter('original','River Ward')};
  });
  assert.equal(replay.style,'original');assert.equal(replay.saved,true);assert.equal(replay.foreign,false);
  assert.ok(replay.art.some(row=>row[1]==='assets/circuit-original/cover.webp'));
  assert.match(replay.start.portrait,/circuit-original\/ready/);
  assert.match(replay.start.salute,/circuit-original\/victory/);
  await page.evaluate(()=>{
   const it=s.q[s.qi],b=it.b;b.last=null;b.finish='loss';b.phase=3;
   if(!wrestleBeat(b,'safe-singles'))throw Error('No booked loss');
   renderBout(it,true);
  });
  await expectArt('#coverVictimArt','down');
  assert.deepEqual(errors,[]);
  console.log('Create Your Own uses eight original cels, including a move-matched dropkick and clothesline. Pin, victory, and replay validation passed.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
