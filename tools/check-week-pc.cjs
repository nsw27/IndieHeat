const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
 try {
  const p=await b.newPage({viewport:{width:2048,height:1152},reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto((process.env.GAME_URL || 'file://'+require('node:path').resolve(__dirname,'../index.html'))+'?fast=1');
  await p.evaluate(()=>{
   s=freshState();
   Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,
    scene:story.findIndex(sc=>sc.stage===3),stageSeen:3,monthN:2,mon:222,bod:16,rp:42,ca:9,mode:'month'});
   s.f.sheetLesson=true;s.owed.awf=20;
   const w=2,offer={id:'birthday',v:'pcyc',name:'A kid’s birthday party',w,carny:'party'};
   s.mo={n:2,wk:w,stage:3,offers:[offer],picked:[offer.id],played:0,cal:[{},{},{show:offer.id},{}]};
   setBg('dayJob');s.q=[{t:'gap',w,ctx:{loc:'Your Week',place:'Third week',bg:'dayJob'}}];s.qi=0;
   buildTimeline();updateBars(null);show();finishTyping();
  });
  await p.evaluate(()=>document.fonts.ready);
  assert.match(await p.locator('.week-request-note summary').textContent(),/Separate unpaid request · Crimson Star/);
  await p.locator('.week-booking-art').evaluate(img=>img.decode());
  assert.match(await p.locator('.week-trip-charge[data-charge=show]').textContent(),/\$18 show-day costs/);
  assert.match(await p.locator('.week-trip-charge[data-charge=travel]').textContent(),/\$8 travel/);
  for(const [width,height] of [[2048,1152],[1366,768],[1280,720],[1024,576],[390,844]]){
   await p.setViewportSize({width,height});
   await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r)))));

   const layout=width>=1024?'rows':'tabs';
   await p.waitForFunction(layout=>document.getElementById('choices').dataset.weekLayout===layout,layout);
   assert.equal(await p.locator('body').getAttribute('data-scene'),'home');
   assert.doesNotMatch(await p.locator('#place').textContent(),/Day Job/);
   if(layout==='rows'){
    const boxes=await p.locator('#acts button:visible').all();
    assert.ok(boxes.length>=8);
    for(const button of boxes){
     const rect=await button.boundingBox();
     assert.ok(rect.y>=0&&rect.y+rect.height<=height,JSON.stringify({width,height,rect}));
    }
    if(width===1280){
     const [rest,promo,work]=await Promise.all(['rest','promo','work'].map(key=>p.locator('#acts [data-k='+key+']').boundingBox()));
     assert.ok(Math.abs(rest.y-promo.y)<1 && Math.abs(rest.width-promo.width)<1);
     assert.ok(rest.width>work.width*1.4,'Two remaining cards should fill the row');
    }
    assert.equal(await p.locator('.week-choice-tabs').isVisible(),false);
    assert.deepEqual(await p.locator('.week-choice-heading:visible').allTextContents(),['Routine','Requests & Prep']);
    if(process.env.SCREENSHOT && width===1280) await p.screenshot({path:process.env.SCREENSHOT});
   }else{
    await p.getByRole('button',{name:/Requests & prep/i}).click();
    assert.equal(await p.locator('#acts button:visible:not([data-week-extra])').count(),0);
    const extras=p.locator('#acts button[data-week-extra]:visible');
    assert.equal(await extras.count(),2);
    await p.getByRole('button',{name:'More actions',exact:true}).click();
    assert.equal(await extras.count(),1);
    await p.getByRole('button',{name:'Routine',exact:true}).click();
   }
   assert.equal(await p.evaluate(()=>document.scrollingElement.scrollHeight>innerHeight+1),false);
   console.log(width+'×'+height+': '+layout+', correct home heading and choices accessible');
  }
  await p.setViewportSize({width:1280,height:720});
  await p.waitForFunction(()=>document.getElementById('choices').dataset.weekLayout==='rows');
  await p.locator('#acts button[data-k=collect]').focus();
  await p.setViewportSize({width:390,height:844});
  await p.waitForFunction(()=>document.getElementById('choices').dataset.weekLayout==='tabs' &&
    document.getElementById('acts').dataset.choicePage==='extra');
  assert.equal(await p.evaluate(()=>document.activeElement?.dataset.k),'collect');
  // A legacy party offer has separate costs, which count toward the same trip.
  await p.setViewportSize({width:1366,height:768});
  const budget=await p.evaluate(()=>{
   const offer=s.mo.offers[0], total=weekTripCost(offer), fare=dueFare(offer);
   s.mon=total+5;s.bod=80;s.f.loanOwe=0;
   s.mo.cal[0].gap='promo';s.mo.cal[1].gap='rest';s.mo.wk=2;
   show();finishTyping();
   return {total, fare, fee:WEIGHTS_FEE, 
    workHint:weekTripImpact(offer,100)};
  });
  assert.ok(budget.total>budget.fare);
  assert.match(await p.locator('.week-brief-prep').textContent(),new RegExp(budget.total+' needed.*5 left'));
  assert.match(await p.locator('.week-brief-banked').textContent(),/starting Stamina.*opening Crowd/);
  await p.evaluate(()=>{s.mon=WEIGHTS_FEE;show();finishTyping();});
  const showCosts=budget.total-budget.fare;
  assert.match(await p.locator('.act[data-k=weights]').textContent(),new RegExp('Show costs \\$'+showCosts+' short'));
  await p.evaluate(()=>{s.mon=0;show();finishTyping();});
  assert.match(await p.locator('.act[data-k=work]').textContent(),/Covers the trip/);
  assert.equal(await p.locator('.week-brief-prep').getAttribute('data-short'),'true');
  await p.locator('.act[data-k=work]').click();
  await p.waitForFunction(()=>s.q[s.qi].t==='res');
  assert.equal(await p.evaluate(()=>s.q[s.qi].e.mon),100);
  console.log('Trip extras, banked prep, spending warnings and paycheck verified');
  await p.evaluate(()=>{
   const w=2,offer=s.mo.offers[0];
   Object.assign(offer,{v:'widebay',name:'Ternhaven · A kid’s birthday party',partyId:'balloons'});
   s.q=[{t:'gap',w,ctx:weekCtx(w,'Your Week','home')}];s.qi=0;
   s.scene=story.findIndex(sc=>sc.stage===6);s.stageSeen=6;s.mo.stage=6;buildTimeline();
   s.mon=60;updateBars();show();finishTyping();
  });
  const trip=p.locator('.week-brief-prep');
  assert.match(await p.locator('.week-booking-party').textContent(),/Coastal League.*birthday party/);
  assert.match(await trip.textContent(),/\$80 needed.*\$20 short/);
  assert.equal(await trip.locator('[data-charge=travel]').textContent(),'$80 fuel');
  assert.equal(await trip.locator('[data-charge=show]').count(),0,'Never double charge the Wide Bay party');
  assert.equal(await trip.locator('.week-trip-meter').evaluate(x=>x.style.getPropertyValue('--trip-funded')),'75%');
  const routine=p.locator('#acts .act:not([data-week-extra]):visible');
  const rows=await routine.evaluateAll(cards=>{
   const grid=cards[0].parentElement.getBoundingClientRect(), ys=new Map();
   for(const card of cards) {
    const r=card.getBoundingClientRect(), y=Math.round(r.top);
    const row=ys.get(y)||{count:0,right:0};
    row.count++;row.right=Math.max(row.right,r.right);ys.set(y,row);
   }
   return [...ys.values()].map(({count,right})=>[count,Math.round(grid.right-right)]);
  });
  assert.deepEqual(rows.map(([count])=>count),[4,3],'Seven routine cards fill both rows, including the last one');
  assert.ok(rows.every(([,gap])=>gap>=0 && gap<=5),'Each row reaches the inner edge of the card grid');
  if(process.env.TRIP_SHOT){
   await p.locator('.week-booking-art').evaluate(img=>img.decode());
   await p.screenshot({path:process.env.TRIP_SHOT});
  }
  await p.evaluate(()=>{s.mon=145;updateBars();show();finishTyping();});
  assert.match(await trip.textContent(),/\$80 needed.*\$65 left/);
  assert.equal(await trip.locator('.week-trip-meter').evaluate(x=>x.style.getPropertyValue('--trip-funded')),'100%');
  await p.evaluate(()=>{s.f.holdAfterFinish_widebay=s.monthN;show();finishTyping();});
  assert.match(await trip.textContent(),/Off the card.*No travel charge/);
  assert.equal(await trip.locator('.week-trip-meter').count(),0);
  console.log('Wide Bay birthday attribution, fuel, funding bar and off-card state verified');
  assert.deepEqual(errors,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
