const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  const p=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(8000);
  await p.goto(pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast');
  const snapshot=await p.evaluate(()=>{
   s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,
    scene:story.findIndex(sc=>sc.stage===6),stageSeen:6,mon:60,rp:41,bod:79,mode:'month'});
   let w=2;
   for(s.monthN=1;s.monthN<30&&weekAsk(w)?.who!=='leroy';s.monthN++);
   if(weekAsk(w)?.who!=='leroy')throw Error('No scheduled Leroy week');
   weekMail(errandPool(w).find(m=>m.who==='wife'),1,true);
   const offer={id:'birthday',v:'widebay',name:'A kid’s birthday party',w,carny:'party',partyId:'balloons'};
   s.mo={n:s.monthN,wk:w,stage:6,offers:[offer],picked:[offer.id],played:0,cal:[{},{},{show:offer.id},{}]};
   s.q=[{t:'gap',w,ctx:weekCtx(w,'Your Week','home')}];s.qi=0;
   buildTimeline();updateBars();show();finishTyping();
   return [s.mon,s.bod,s.rp,s.qi,s.mo.cal[w].gap||null];
  });
  const trigger=p.locator('.week-inbox-open');
  assert.match(await trigger.innerText(),/Messages.*2 new.*Leroy.*Pick up my gear/is);
  await trigger.focus();await p.keyboard.press('Enter');
  assert.match(await p.locator('#inboxReader').innerText(),/Email.*Pick up my gear.*From: Leroy.*Unpaid request.*carport/is);
  await p.evaluate(()=>document.fonts.ready);
  if(process.env.INBOX_SHOT)await p.screenshot({path:process.env.INBOX_SHOT});
  await p.getByRole('button',{name:/Your Wife.*DM.*Plans with the kids/i}).click();
  assert.match(await p.locator('#inboxReader').innerText(),/DM.*Plans with the kids.*From: Your Wife/is);
  await p.keyboard.press('Escape');
  assert.equal(await p.locator('#careerInbox').evaluate(e=>e.open),false);
  assert.equal(await trigger.evaluate(e=>e===document.activeElement),true);
  assert.equal(await p.locator('#careerNotebook').evaluate(e=>e.open),false);
  assert.deepEqual(await p.evaluate(()=>[s.mon,s.bod,s.rp,s.qi,s.mo.cal[2].gap||null]),snapshot);
  await p.evaluate(()=>{s=parseSave(readCareer(SAVE_KEY)).s;show();finishTyping();});
  assert.equal(await p.evaluate(()=>s.inbox.length),2);
  assert.equal(await p.evaluate(()=>s.inbox.every(m=>m.read)),true);
  for(const [width,height] of [[1024,576],[390,844],[360,640]]){
   await p.setViewportSize({width,height});await trigger.click();
   const modal=p.locator('#careerInbox');
   assert.equal(await modal.evaluate(e=>e.scrollWidth<=e.clientWidth+1),true);
   assert.ok(await modal.getByRole('button',{name:'Close',exact:true}).isVisible());
   await modal.getByRole('button',{name:'Close',exact:true}).click();
   assert.equal(await p.evaluate(()=>document.scrollingElement.scrollWidth<=innerWidth+1),true);
  }
  await p.evaluate(()=>{
   s.q=genGap('outreach',2);s.qi=0;show();finishTyping();
  });
  await p.locator('.week-inbox-open').click();
  assert.match(await p.locator('#inboxReader').innerText(),/DM.*Another wrestler on the card.*Card’s full, mate/is);
  assert.equal(await p.locator('#inboxList .inbox-row').count(),4);
  assert.deepEqual(errors,[]);
  console.log('Leroy email, family and outreach DMs, saved read state, modal and no weeknight charge verified');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
