const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
 try{
 for(const [width,height] of [[2048,1040],[1366,693],[390,844]]){
  const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto((process.env.GAME_URL||'file://'+require('node:path').resolve('index.html'))+'?fast');
  const scene=()=>p.locator('body').getAttribute('data-scene');
  const text=id=>p.locator('#'+id).textContent();
  const next=()=>p.getByRole('button',{name:'Continue',exact:true}).click();
  await p.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',mercName:'The Black Flag',babyfaceNamed:true,mon:240,bod:48,ca:11,monthN:2,stageSeen:3,scene:story.findIndex(sc=>sc.stage===3),mode:'month'});
    const offer={id:'birthday',v:'pcyc',name:'A kid’s birthday party',w:0,carny:'party'};
    s.mo={n:2,wk:0,offers:[offer],picked:[offer.id],cal:[{show:offer.id},{},{},{}],played:0};
    s.q=[{t:'show',w:0}];s.qi=0;show();
  });
  assert.equal(await scene(),'partySetup');assert.equal(await text('nm'),'Bushido');
  await next();
  assert.equal(await scene(),'partyLawn');assert.equal(await text('pname'),'Bushido');
  assert.equal(await p.locator('#locLogo').isVisible(),false);
  assert.doesNotMatch(await text('dialogue'),/basketball|caretaker|curfew|court/);
  assert.match(await text('dialogue'),/cake/);
  await p.evaluate(()=>{s.q[s.qi].bout.b.wind=3;renderQ();});
  await p.getByRole('button',{name:/Warm up and check the ropes/}).click();
  assert.equal(await scene(),'partyLawn');
  assert.equal(await p.evaluate(()=>s.q[s.qi+1].b.wind),4);
  assert.equal(await text('pname'),'Bushido');
  await next();
  assert.equal(await p.locator('#boutArt').getAttribute('data-house'),'party');
  await p.locator('#boutArt[data-illustrated=party] .venue-spectator').first().waitFor({state:'attached'});
  const children=await p.locator('#venueSpectators [data-depth=front]').count();
  assert.ok(children>=8&&children<=14,'A lawn party should read as a small front row');
  assert.equal(await scene(),'partyLawn');
  await p.evaluate(()=>{
    const it=s.q[s.qi];
    s.q=finishBout(it,{won:true,draw:false,rep:3});s.qi=0;show();
  });
  assert.equal(await scene(),'partyLawn');assert.equal(await text('nm'),'Bushido');
  assert.match(await text('loc'),/birthday party/i);
  assert.match(await p.locator('.recap-verdict').textContent(),/Bushido|win/i);
  await next();
  const buttons=p.locator('[data-party-choice]');assert.equal(await buttons.count(),3);
  assert.equal(await scene(),'partyPack');assert.doesNotMatch(await text('place'),/curtain/);
  const saved=await p.evaluate(()=>JSON.stringify(s));
  for(const [key,body,appeal,rel,mistake] of [['rest',0,0,0],['crew',-2,0,2,true],['crew',-1,0,2,false],['photos',-1,2,0]]){
    await p.evaluate(raw=>{s=JSON.parse(raw);show();},saved);
    const initial=await p.evaluate(()=>[s.mon,s.bod,s.ca,s.rel.pcyc||0]);
    await p.locator('[data-party-choice='+key+']').click();
    if(key==='crew'){
      // Pack-down mini-game: one wrong grab keeps the full Body cost.
      if(mistake) await p.locator('.pack-job[data-job="steel"]').click();
      for(const job of ['ropes','canvas','boards','steel']) await p.locator('.pack-job[data-job="'+job+'"]').click();
      await p.waitForFunction(()=>!document.querySelector('.pack-beat'));
    }
    assert.equal(await scene(),key==='photos'?'partySide':'partyPack');
    assert.deepEqual(await p.evaluate(a=>[s.mon-a[0],s.bod-a[1],s.ca-a[2],(s.rel.pcyc||0)-a[3]],initial),[20,body,appeal,rel]);
    const paid=await p.evaluate(()=>s.mon);
    await p.evaluate(()=>show());
    assert.equal(await p.evaluate(()=>s.mon),paid,'re-rendering the result never pays twice');
  }
  await p.evaluate(()=>{
    s.q=[L('you','That was for the front row.','h',{ctx:{loc:'A kid’s birthday party',place:'Ringside',bg:'show'},look:'wrestler'})];s.qi=0;show();
  });
  assert.equal(await scene(),'partyLawn');assert.equal(await text('speaker'),'Bushido');assert.equal(await text('pname'),'Bushido');
  assert.doesNotMatch(await p.locator('#portSvg img').getAttribute('src'),/belly/);
  await p.evaluate(()=>{
    s.q=[L('you','I’ll send the quote.','n',{ctx:{loc:'Day Job',place:'Monday',bg:'dayJob'}})];s.qi=0;show();
  });
  assert.equal(await text('speaker'),'Andrew');assert.equal(await scene(),'dayJob');
  assert.deepEqual(errs,[]);
  console.log(width+'×'+height+': outdoor setup/prep/live ring/recap/pay, saved scene repair, honest options and gimmick names passed.');
  await p.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
