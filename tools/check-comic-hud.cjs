const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const {resolve} = require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
 for(const [width,height] of [[2048,1152],[1366,768],[1024,576],[390,844]]) {
  const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast');
  const states=await p.evaluate(()=>{
   const base={heat:3};return [
     ComicHud.crowdRead(base)[0],
     ComicHud.crowdRead({heat:5,last:{heatBefore:3}})[0],
     ComicHud.crowdRead({heat:3,last:{heatBefore:5}})[0],
     ComicHud.crowdRead({heat:4,mask:true})[0],
     ComicHud.crowdRead({heat:6,mask:true,heelCued:true,heelSupport:4})[0],
     ComicHud.crowdRead({heat:6,last:{result:{method:'medical'}}})[0],
   ];
  });
  assert.deepEqual(states,['clap','up','down','down','up','watch']);
  if(width===1366) {
   const routeProof=await p.evaluate(()=>[
     ComicHud.moveInk('extra-finish',{tag:{}}),ComicHud.moveInk('extra-finish',{}),
     ComicHud.moveInk('npc-receive-slam',{opponentStyle:'nate'}),
     ComicHud.moveInk('new-call-with-no-illustration',{})
   ]);
   assert.deepEqual(routeProof,['double-team','lift',null,null]);
   const loaded=await p.evaluate(async()=>{
    const cards=['booked','safe-singles','slam','rush','refuse-finish','rope-break','pair-hot','lock','guard','party-high-five','suplex','merc-powerbomb','expo-crossbody','take-two','audible','ask-ref','party-chop','breath','fire-stiff','body-rebound','pair-double','sell','frame-open','bell','party-hat','flash'].map(ComicHud.moveArt);
    const week=['work','collect','gym','mobility','weights','physio','promo','media','tape','travel','booking','crew','backstage','merch'].map(action=>{
      const button=document.createElement('button');ComicHud.careerArt(button,action);return button.firstElementChild;
    });
    return Promise.all([...cards,...week].map(async node=>{
      const img=node.querySelector('img');await img.decode();
      return {key:node.dataset.ink,ready:img.naturalWidth>=200};
    }));
   });
   assert.equal(new Set(loaded.map(row=>row.key)).size,40);
   assert.ok(loaded.every(row=>row.ready));
  }

  await p.evaluate(()=>{
   s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,bod:75,sk:15,stageSeen:3,scene:story.findIndex(sc=>sc.stage===3)});
   const it=makeBout({opp:'Brayden “The Bull” Hart',caller:'showboat',finish:'win',venue:'pcyc',w:2,ctx:{loc:'A kid’s birthday party',place:'On the lawn',bg:'partyLawn'}});
   Object.assign(it.b,{phase:3,format:'sprint',sixBeat:true,carny:'party',position:'centre',wind:4,trust:2,careerAccess:{condition:18,restricted:true},heat:3,wear:2,regional:{back:3},strain:{back:2},bushidoGear:true});
   s.q=[it];s.qi=0;showScreen('play');buildTimeline();updateBars();show();finishTyping();
  });
  const damage=p.locator('.comic-damage'), crowd=p.locator('.comic-crowd');
  assert.equal(await damage.isVisible(),true);
  if(width>=980) {
   assert.match(await damage.textContent(),/75\/100.*Match-ready 16\/100.*At bell: −4 Body.*Back 5\/12/s);
   const arena=await p.locator('#boutArt').boundingBox(), call=await p.locator('#dbox').boundingBox();
   assert.match(await p.locator('#finishBudget').textContent(),/Simple cover71\/100.*Grounded pin70\/100.*Full sequence69\/100/s);
   const view=await p.locator('#boutArt').evaluate(x=>x.viewBox.baseVal.width);
   assert.ok(view<=355 && arena.x+arena.width<=call.x,'Camera tightens and the briefing stays off the canvas');
   assert.equal(await p.locator('#choices [data-move=refuse-finish]').count(),0);
   for(const [id,text] of [['safe-singles','0 extra Body lost'],['technical-cover','−1 Body'],['booked','−2 Body']])
    assert.equal(await p.locator('#choices button[data-move='+id+'] .bout-body-cost').textContent(),text);
   assert.equal(await crowd.getAttribute('data-reaction'),'clap');
   assert.equal(await crowd.locator('.comic-crowd-stack .on').count(),3);
   assert.equal(await crowd.locator('img').first().evaluate(el=>getComputedStyle(el).animationName),'none');
   await crowd.locator('img').first().evaluate(el=>el.decode());
   await crowd.locator('.comic-clap-contact').evaluate(el=>el.decode());
   await p.emulateMedia({reducedMotion:'no-preference'});
   assert.equal(await crowd.locator('.comic-clap-contact').evaluate(el=>getComputedStyle(el).animationName),'comic-clap-frame');
   await p.emulateMedia({reducedMotion:'reduce'});
   const card=p.locator('#choices [data-move="safe-singles"]');
   await card.locator('.comic-move-art[data-ink="cover"]').waitFor({state:'visible'});
   await card.locator('.comic-move-art img').evaluate(el=>el.decode());
   assert.equal(await p.locator('#choices button[data-move=booked] .comic-move-art img').evaluate(el=>getComputedStyle(el).objectFit),'contain');
   const clipping=await p.locator('#choices button[data-move]:visible').evaluateAll(bs=>bs.some(e=>e.getBoundingClientRect().bottom>innerHeight));
   assert.equal(clipping,false,width+' choices are visible');
   if(process.env.COMIC_SHOT) {
     await p.waitForFunction(()=>document.querySelector('#boutArt')?.dataset.illustrated==='party');
     await p.screenshot({path:resolve(process.env.COMIC_SHOT,'Indie-Heat-comic-hud-'+width+'.png')});
   }
   await damage.click();assert.equal(await p.locator('dialog[open], [role="dialog"]:visible').count()>0,true);
  }
  assert.deepEqual(errors,[]);
  console.log(width+'×'+height+': crowd feedback, HUD values, format and reduced motion verified');
  await p.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
