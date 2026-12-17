const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const url=new URL(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')));
url.searchParams.set('fast','1');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  for(const [width,height] of [[2048,1152],[1366,768],[1280,720],[1280,480]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const issues=[];p.on('pageerror',e=>issues.push(e.message));
   if(url.protocol==='file:')await p.context().setOffline(true);
   await p.goto(url.href);
   await p.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,bod:20,stageSeen:3,scene:story.findIndex(sc=>sc.stage===3),injuries:{back:4}});
    const ctx={loc:'A kid’s birthday party',place:'Front lawn',bg:'partySetup'};
    const it=makeBout({opp:'Damian',caller:'showboat',finish:'win',venue:'pcyc',ctx});
    Object.assign(it.b,{carny:'party',phase:0,heat:2,wind:4,trust:2,format:'sprint',ring:'tight',sixBeat:true,bushidoGear:true,liveMicAnswer:true});
    s.q=[it];s.qi=0;show();finishTyping();
   });
   await p.evaluate(()=>document.fonts.ready);
   const open=key=>p.locator('.match-call-pages').evaluate((nav,k)=>nav.reveal(document.querySelector('button[data-move="'+k+'"]')),key);
   const fit=()=>p.locator('#choices .move-slide-card:not([hidden])').evaluateAll(cards=>cards.map(card=>{
    const r=card.getBoundingClientRect();
    const text=[...card.querySelectorAll('.match-call-full-name,.move-slide-stats strong,.match-timing-hint')].filter(n=>n.getClientRects().length);
    return [card.getAttribute('aria-label'),text.every(n=>{
     const b=n.getBoundingClientRect();return b.top>=r.top-1 && b.bottom<=r.bottom+1;
    })];
   }));
   for(const key of ['lock','party-chop','party-high-five']){
    await open(key);
    assert.ok((await fit()).every(([,v])=>v),width+'×'+height+' '+JSON.stringify(await fit()));
   }
   const spot=p.locator('#boutArt');
   if(await p.locator('#choices[data-move-spread]').count()){
    const chop=p.locator('.move-slide-card[aria-label*="kid’s chop"]');
    await chop.hover({position:{x:10,y:10}});
    await chop.and(p.locator('[data-current-call]')).waitFor();
    await p.waitForFunction(()=>document.querySelector('.move-slide-confirm').getAttribute('aria-label').includes('kid’s chop'));
    await p.waitForFunction(()=>getComputedStyle(document.querySelector('.move-slide-card[data-current-call]')).backgroundColor==='rgb(237, 246, 250)');
   }else await open('party-chop');
   const choose=p.locator('.move-slide-confirm');
   await choose.click();
   await p.waitForFunction(()=>document.querySelector('#boutArt').hasAttribute('data-birthday-rival-cel'));
   await p.waitForFunction(()=>document.querySelector('#birthdayRivalKnee').getAttribute('href').includes('damian-knee'));
   assert.match(await p.locator('#birthdayKidChop').getAttribute('href'),/kid-chop/);
   assert.deepEqual(await p.evaluate(()=>{let l=s.q[s.qi].b.last;return [l.move,s.q[s.qi].b.heat-l.heatBefore,s.q[s.qi].b.wind-l.windBefore];}),['party-chop',3,-1]);
   assert.equal(await spot.evaluate(e=>{const kid=e.querySelector('#birthdaySpot'),ropes=e.querySelector('.depth-front-ropes');return !!(kid.compareDocumentPosition(ropes)&Node.DOCUMENT_POSITION_FOLLOWING);}),true);
   if(process.env.BIRTHDAY_SHOT && width===1366)await p.screenshot({path:'/tmp/ih-birthday-chop-proof.png'});
   await p.evaluate(()=>finishTyping());
   await p.locator('#choices button[data-primary=cont]').click();
   await p.waitForFunction(()=>document.querySelector('#boutArt').getAttribute('data-bushido-pose')==='guard');
   assert.equal(await spot.getAttribute('data-birthday-spot'),null);
   assert.match(await p.locator('#bushidoGuard').getAttribute('href'),/bushido-fightback\.webp/);
   assert.deepEqual(await spot.evaluate(e=>{
    const g=e.querySelector('#boutBushido'), sprite=g.querySelector('#bushidoGuard'), shadow=g.querySelector('#paintedPlayerShadow ellipse:last-child');
    const r=sprite.getBoundingClientRect(), frame=e.getBoundingClientRect();
    return [r.bottom<=frame.bottom+1,shadow.getBoundingClientRect().height>0 && Math.abs(r.bottom-shadow.getBoundingClientRect().bottom)<5*e.getScreenCTM().a];
   }),[true,true]);
   await open('party-chant');
   const timing=p.locator('.move-slide-card[data-current-call] .match-timing-hint');
   assert.ok(await timing.isVisible());
   assert.ok(['rgb(34, 58, 74)','rgb(46, 34, 34)'].includes(await timing.evaluate(e=>getComputedStyle(e).color)));
   for(const key of ['party-chant','party-gentle','party-big-bump']){
    await open(key);
    assert.ok((await fit()).every(([,v])=>v),width+'×'+height+' '+JSON.stringify(await fit()));
   }
   await p.evaluate(()=>{
    const it=s.q[s.qi];Object.assign(it.b,{phase:3,last:null,wind:5,trust:4,heat:4,production:'curfew'});
    renderBout(it);finishTyping();
   });
   for(const key of ['booked','safe-singles','technical-cover']){
    const card=p.locator('button[data-move="'+key+'"]');
    assert.ok(await card.count(),'Missing finishing choice '+key);
    if(await p.locator('.match-call-pages').count())await open(key);
    assert.ok((await fit()).every(([,v])=>v),width+'×'+height+' '+JSON.stringify(await fit()));
   }
   const pace=await p.evaluate(()=>{
    const sample=structuredClone(s.q[s.qi].b);Object.assign(sample,{phase:0,last:null,wind:2,heat:2,trust:3});
    wrestleBeat(sample,'party-high-five');return [sample.heat,sample.wind,sample.trust];
   });
   assert.deepEqual(pace,[2,4,2]);assert.deepEqual(issues,[]);
   console.log(width+'×'+height+': move card text fits, kid’s staged chop and Damian’s sell, full boots and attached shadows, distinct high-five reward');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
