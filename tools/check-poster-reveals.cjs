const assert=require('node:assert/strict'),{chromium}=require('playwright');
const {resolve}=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {for(const [width,height,motion] of [[1366,768,'no-preference'],[1024,576,'no-preference'],[390,844,'reduce']]){
  const p=await b.newPage({viewport:{width,height},reducedMotion:motion});
  p.setDefaultTimeout(7000);
  const errors=[];p.on('pageerror',error=>errors.push(error.message));
  await p.goto(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href);
  const seed=async(which)=>p.evaluate(which=>{
   const stage=which==='training'?1:5;
   s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:stage,
     scene:story.findIndex(sc=>sc.loc===(which==='training'?'WAL':'The Kitchen')),step:which==='training'?1:0});
   if(which==='wade'){s.q=firstTagOrigin();s.qi=0;}
   if(which==='paper'){s.q=[L('narr','The paper is on the counter.','h',{ctx:{loc:'Press',bg:'redgumFrontPage'}})];s.qi=0;}
   showScreen('play');buildTimeline();updateBars();show();finishTyping();
  },which);
  const splash=p.locator('#posterSplash'), read=p.getByRole('button',{name:'Read full size',exact:true});
  const next=p.getByRole('button',{name:'Continue',exact:true});
  await seed('wade');
  if(motion==='reduce') assert.equal(await splash.count(),0);
  else {
   const sheet=splash.locator('.poster-splash-sheet');
   assert.equal(await sheet.evaluate(el=>getComputedStyle(el).animationName),'poster-paper-spin');
   const sizes=await sheet.evaluate(el=>({width:el.offsetWidth,height:el.offsetHeight,viewport:innerHeight}));
   assert.ok(sizes.height>=sizes.viewport*.6 && sizes.width>=width*.52);
   assert.equal(await splash.getAttribute('aria-hidden'),'true');
   await p.keyboard.press('Escape');assert.equal(await splash.count(),0);
   assert.equal(await p.locator('dialog[open]').count(),0,'Escape skips the reveal, not the story');
   await p.evaluate(()=>show());
   assert.equal(await splash.count(),0,'same art does not replay after redraw');
  }
  await p.reload();await p.locator('#contBtn').click();await p.evaluate(()=>finishTyping());
  assert.equal(await splash.count(),0,'reload does not replay the splash');
  await read.click();
  const dlg=p.getByRole('dialog',{name:'One Night Only'});
  await dlg.waitFor();assert.equal(await dlg.getAttribute('data-turn'),null);
  if(process.env.POSTER_SHOT)await p.screenshot({path:"/tmp/ih-poster-reader-"+width+".png"});
  const img=dlg.locator('img');await img.evaluate(i=>i.decode());assert.ok((await img.boundingBox()).height>=height*.4);
  const priorClose=dlg.getByRole('button',{name:'Close poster'});
  assert.equal(await priorClose.evaluate(el=>document.activeElement===el),true);
  await p.keyboard.press('Escape');
  await p.waitForFunction(()=>document.activeElement?.textContent==='Read full size');
  await next.click();await p.evaluate(()=>finishTyping());
  assert.match(await p.locator('#dialogue').innerText(),/Fifty each/);

  await seed('paper');
  if(motion==='no-preference'){
   assert.match(await splash.innerText(),/Daily Chronicle/i);
   await splash.waitFor({state:'detached'});
  }
  assert.equal(await read.count(),1);

  await seed('training');
  assert.match(await p.locator('#dialogue').innerText(),/skinny kid of sixteen/);
  await next.click();await p.evaluate(()=>finishTyping());
  assert.match(await p.locator('#dialogue').innerText(),/unless you want me to win the championship.*big leagues/);
  const right=p.locator('#portSvgR img');
  assert.match(await right.getAttribute('src'),/big-league-trainee\.webp/);
  assert.ok(await right.evaluate(async i=>{await i.decode();return i.naturalWidth>100}));
  await p.reload();await p.locator('#contBtn').click();await p.evaluate(()=>finishTyping());
  assert.match(await p.locator('#dialogue').innerText(),/big leagues/);
  for(let i=0;i<4;i++){await next.click();await p.evaluate(()=>finishTyping());}
  assert.match(await p.locator('#dialogue').innerText(),/dozen people/);
  assert.equal(await p.evaluate(()=>validState(loadSave())),true);
  await p.evaluate(()=>{
   s.scene=story.findIndex(sc=>sc.loc==='The Bumps');s.step=0;s.q=null;s.qi=0;
   show();finishTyping();
  });
  assert.match(await p.locator('#dialogue').innerText(),/hits him back.*does it again/);
  await next.click();await p.evaluate(()=>finishTyping());
  assert.match(await p.locator('#dialogue').innerText(),/my livelihood.*face or my neck.*bills/);
  await next.click();await p.evaluate(()=>finishTyping());
  assert.match(await right.getAttribute('src'),/big-league-trainee-quiet\.webp/);
  assert.ok(await right.evaluate(async i=>{await i.decode();return i.naturalWidth>100}));
  assert.ok(await right.evaluate(img=>new DOMMatrixReadOnly(getComputedStyle(img).transform).a>0),'authored left-facing portrait must not be mirrored away');
  if(process.env.POSTER_SHOT){
   await p.screenshot({path:'/tmp/ih-trainee-quiet-'+width+'.png',animations:'disabled'});
  }
  await next.click();await p.evaluate(()=>finishTyping());
  assert.match(await p.locator('#dialogue').innerText(),/aren’t the same thing/);
  await next.click();await p.evaluate(()=>finishTyping());
  assert.match(await p.locator('#dialogue').innerText(),/don’t have to get back in/);
  assert.equal(await p.evaluate(()=>validState(loadSave())),true);
  assert.deepEqual(errors,[]);
  console.log(width+'×'+height+' '+motion+': reveal, skip, reader, reload, and the new training character passed');
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
