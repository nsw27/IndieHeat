const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  const p=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast');
  const start=(o={})=>p.evaluate(o=>{
    s=freshState();
    Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,scene:story.findIndex(row=>row.stage===5),stageSeen:5,mon:100});
    s.f.paidInRing=true;s.owed={widebay:10};
    const ctx={loc:'Ternhaven',place:'By the trailer after the match',bg:'coastHall'};
    s.q=[{t:'pay',v:'widebay',w:0,ctx,travelAdvance:8,...o}];s.qi=0;showScreen('play');show();finishTyping();
  },o);
  const money=key=>p.locator('.show-envelope [data-pay-line="'+key+'"] dd').textContent();
  await start();
  assert.equal(await money('quoted'),'$50');
  assert.equal(await money('balance'),'$10');
  assert.equal(await money('withheld'),'$8');
  await p.locator('[data-pay-approach=quiet]').click();
  await p.getByRole('button',{name:'Continue',exact:true}).click();
  assert.equal(await money('gross'),'$25');
  assert.equal(await money('received'),'$17');
  assert.equal(await money('short'),'$25');
  assert.equal(await money('balance'),'$35');
  assert.equal(await money('wallet'),'$117');
  const load=await p.evaluate(()=>{
    const x=parseSave(careerSnapshot()).s;
    s=x;updateBars(null);showScreen('play');show();finishTyping();
    return [s.mon,s.owed.widebay,s.q[s.qi].done];
  });
  assert.deepEqual(load,[117,35,true],'Reopening the receipt must not apply the pay twice');
  for(const [width,height] of [[1366,768],[1024,576],[390,844]]){
    await p.setViewportSize({width,height});
    for(const sel of ['.show-envelope','#choices button']){
      const b=await p.locator(sel).first().boundingBox();
      assert.ok(b && b.x>=0 && b.y>=0 && b.x+b.width<=width+1 && b.y+b.height<=height+1,sel+' clipped '+width+'×'+height+': '+JSON.stringify(b));
    }
    if(process.env.PAY_SHOT && width===1366)await p.screenshot({path:process.env.PAY_SHOT});
  }
  await start({v:'awf',travelAdvance:0});
  assert.equal(await money('quoted'),'No set amount');
  await p.locator('[data-pay-approach=quiet]').click();
  assert.equal(await money('received'),'$0');
  assert.equal(await p.locator('.show-envelope img').count(),0,'No image of a banknote on an empty envelope');
  assert.equal(await p.locator('.show-envelope [data-pay-line=short]').count(),0,'No fictional shortfall when nothing was promised');
  assert.deepEqual(errors,[]);
  console.log('Pay envelope shows actual cash, deductions and both debt totals; unpaid and save/resume paths preserve the accounting.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
