const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const path=require('node:path');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
 try {
  const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto((process.env.GAME_URL||'file://'+path.resolve(__dirname,'../index.html'))+'?fast=1');
  const test=await page.evaluate(()=>{
   s=freshState();
   Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,scene:story.findIndex(sc=>sc.stage===4),stageSeen:4,monthN:5,mode:'board'});
   s.f.calledTonight=true;
   const carnival={id:'carnival',v:'pcyc',name:'Showground Carnival Cup',w:0,carny:'carnival'};
   const swap={id:'swap',v:'pcyc',name:'A regular local show',w:0};
   const next={id:'next',v:'pcyc',name:'A second show',w:1};
   s.mo={n:5,wk:0,stage:4,offers:[carnival,swap,next],picked:[],played:0,cal:[{},{},{},{}]};
   s.mon=offerFare(carnival);
   buildTimeline();updateBars(null);renderBoard();
   return {fare:offerFare(carnival),extra:bookingExtra(carnival),coastExtra:bookingExtra({v:'widebay',carny:'party'})};
  });
  assert.ok(test.fare>0 && test.extra>0);
  assert.equal(test.coastExtra,0);
  const card=id=>page.locator('#offers button.offer[data-id="'+id+'"]');
  await page.evaluate(()=>document.fonts.ready);
  for(const [width,height] of [[1366,768],[1024,576],[1920,1080]]){
   await page.setViewportSize({width,height});
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   assert.match(await card('carnival').textContent(),new RegExp('earn \\$'+test.extra));
   const footer=await page.locator('#lockBtn').boundingBox();
   assert.ok(footer.y>=0 && footer.y+footer.height<=height);
   assert.equal(await page.evaluate(()=>document.scrollingElement.scrollHeight>innerHeight+1),false);
  }
  await card('carnival').focus();await page.keyboard.press('Enter');
  assert.equal(await card('carnival').getAttribute('aria-pressed'),'true');
  assert.equal(await page.locator('#boardReserve').textContent(),'$'+(test.fare+test.extra));
  assert.equal(await page.locator('#boardLeft').textContent(),'$'+test.extra+' short');
  assert.match(await page.locator('#boardPlanNote').textContent(),/Earn the shortfall/);
  await card('swap').click();
  assert.equal(await card('swap').getAttribute('aria-pressed'),'true');
  assert.equal(await card('carnival').getAttribute('aria-pressed'),'false');
  assert.equal(await page.locator('#boardLeft').textContent(),'$0');
  await page.evaluate(()=>{s.mon=0;updateBoardUI();});
  await card('next').click();
  assert.match(await page.locator('#boardMsg').textContent(),/cheaper booking/);
  assert.equal(await page.locator('#boardMsg button').count(),1);
  assert.equal(await page.getByRole('button',{name:/borrow|advance|covers .* now/}).count(),0);
  assert.equal(await card('swap').getAttribute('aria-pressed'),'true');
  await card('swap').click();
  await card('carnival').click();
  assert.equal(await card('carnival').getAttribute('aria-pressed'),'false');
  // An old save keeps its calendar and cash; it no longer grants borrowed travel.
  const migrated=await page.evaluate(()=>{
    const o=s.mo.offers[0];o.loan=true;s.mo.picked=[o.id];s.mo.cal[0].show=o.id;
    s.mode='month';s.f.loanOwe=16;s.f.loanWho='tnt';s.f.loanFavour='Sunday.';
    s.q=[L('tnt','I’ll cover the fuel. You owe me $16. The favour is separate: Sunday.','d',
      {ctx:{loc:'A favour',place:'Before the month starts',bg:'home'}}),{t:'show',w:0}];
    s.qi=0;
    s=parseSave(JSON.stringify({v:SAVE_V,s})).s;
    const oldLine=s.q[0].txt;
    const show=s.mo.cal[0].show;
    // Simulate an old save taken at the actual match call after arrival.
    s.mon=bookingExtra(o)+offerFare(o);
    const call=genShow(0).find(it=>it.t==='call');
    const frozen=JSON.parse(JSON.stringify(s));frozen.mo.offers[0].loan=true;
    frozen.q=[{...call,fare:0}];frozen.qi=0;
    const restored=parseSave(JSON.stringify({v:SAVE_V,s:frozen})).s;
    s.mon=0;
    return {oldLine,show,loan:s.mo.offers[0].loan,owing:s.f.loanOwe,restoredFare:restored.q[0].fare};
  });
  assert.doesNotMatch(migrated.oldLine,/owe|cover the fuel/);
  assert.equal(migrated.show,'carnival');
  assert.equal(migrated.loan,undefined);
  assert.equal(migrated.owing,undefined);
  assert.equal(migrated.restoredFare,test.fare);
  await page.evaluate(()=>{
   s.mode='month';s.mo.cal[0].show=s.mo.offers[0].id;
   s.q=[R({kind:'wage',speaker:'Day Job',head:'Payday',txt:'Pay clears.',amt:10,e:{mon:10},w:0})];s.qi=0;
   renderQ();finishTyping();
  });
  assert.match(await page.locator('.payday-next').textContent(),new RegExp((test.fare+test.extra)+' needed.*'+(test.fare+test.extra-10)+' short'));
  const show=await page.evaluate(()=>{
   s.mon=0;
   s.mode='month';const o=s.mo.offers[0];s.mo.cal[0].show=o.id;
   s.q=[{t:'show',w:0}];s.qi=0;
   const recap=recapGoal(s);
   renderQ();finishTyping();
   return {recap,missed:s.mo.cal[0].missed,head:s.q[0].head,cash:s.mon,body:s.bod};
  });
  assert.equal(show.missed,true);
  assert.match(show.head,/can’t cover the trip/);
  assert.equal(show.cash,0);
  assert.match(show.recap.join(' '),new RegExp('\\$'+(test.fare+test.extra)+' short'));
  const later=await page.evaluate(()=>{
   s.mo.cal[0].missed=false;s.mon=weekTripCost(s.mo.offers[0]);
   s.q=[{t:'show',w:0}];s.qi=0;
   renderQ();finishTyping();
   return {cash:s.mon,call:s.q.find(x=>x.t==='call').fare,count:s.q.filter(x=>x.e?.mon<0).length};
  });
  assert.deepEqual(later,{cash:test.fare,call:test.fare,count:1});
  assert.deepEqual(errors,[]);
  console.log('Booking board and keyboard at three PC sizes; same-week swap, shortfall, legacy loan retirement and show-day charge passed.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
