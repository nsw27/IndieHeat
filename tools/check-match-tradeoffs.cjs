const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height] of [[2048,1152],[1366,768],[1024,576],[390,844],[360,640]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   const got=await p.evaluate(()=>{
    const start=extra=>Object.assign(startBout({body:60,finish:'loss',caller:'showboat'}),
      {carny:'party',format:'sprint',heat:2,wind:1,trust:2},extra);
    const play=(b,k)=>{
      const a=structuredClone(b);
      if(!wrestleBeat(a,k,{random:()=>.99}))return null;
      return [a.heat-b.heat,a.wind-b.wind,a.trust-b.trust,a.wear-b.wear,a.partyOpenedWithKid||false];
    };
    const normal=start({carny:null,format:'standard',wind:3,heat:1});
    const veteran=start({carny:null,format:'standard',phase:1,caller:'veteran',wind:2,heat:2,checked:true});
    const later=start({phase:1,heat:3,wind:2,trust:3});
    const hurt=start({sixBeat:true,phase:3,wind:1,trust:3,careerAccess:{condition:16,restricted:true}});
    wrestleBeat(hurt,'safe-singles',{random:()=>.99});
    return {
      clip:[matchCrowdAppeal({heat:6,partyRough:true},{won:false,rep:3}),matchCrowdAppeal({heat:6,partyRough:true},{won:false,fumbled:true})],
      safe:[hurt.last.result.won,hurt.last.result.rep,hurt.takenBumps||0],
      opener:['lock','party-chop','party-high-five'].map(k=>play(start(),k)),
      heat:['party-kid-help','party-gentle','party-big-bump'].map(k=>play(later,k)),
      later:boutOptions({...later,partyOpenedWithKid:true}).map(([k])=>k),
      locked:matchMoveRequirements(start({wind:0,trust:1}),'party-chop'),
      singles:['lock','rush','play'].map(k=>play(normal,k)),
      veteran:['sell','ropes'].map(k=>play(veteran,k))
    };
   });
   if(width===2048)console.log(JSON.stringify(got));
   assert.deepEqual(got.clip,[4,3]);
   assert.deepEqual(got.safe,[false,1,0]);
   assert.deepEqual(got.opener,[[1,0,2,0,false],[3,-1,0,0,true],[1,2,0,0,false]]);
   assert.deepEqual(got.heat,[[3,-1,0,0,false],[1,1,1,0,false],[3,-1,-1,2,false]]);
   assert.ok(got.later.includes('party-chant')&&!got.later.includes('party-kid-help'));
   assert.ok(JSON.stringify(got.locked).match(/Stamina/));
   assert.ok(got.singles[1][0]>got.singles[0][0]&&got.singles[1][1]<got.singles[0][1]);
   assert.deepEqual(got.veteran,[[2,1,1,1,false],[0,2,0,0,false]]);
   await p.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:3,bod:16,sk:1});
    const it=makeBout({opp:'Brayden “The Bull” Hart',caller:'bully',finish:'loss',venue:'pcyc',ctx:{loc:'A kid’s birthday party',place:'Front lawn',bg:'birthdayLawn'}});
    Object.assign(it.b,{carny:'party',format:'sprint',phase:1,heat:4,wind:2,trust:3});
    s.q=[it];s.qi=0;buildTimeline();updateBars();show();finishTyping();
   });
   const visible=()=>p.locator('#choices button[data-move]:visible').evaluateAll(els=>els.map(e=>{
    const b=e.getBoundingClientRect(),p=e.closest('#choices').getBoundingClientRect();
    return [e.dataset.move,b.top>=p.top-1&&b.bottom<=Math.min(p.bottom,innerHeight)+1,Math.round(b.bottom),Math.round(p.bottom)];
   }));
   const cards=await visible();
   assert.ok(cards.every(c=>c[1]),JSON.stringify(cards));
   if(width>=1180) {
     assert.equal(cards.length,4);
     const gap=await p.evaluate(()=>document.querySelector('#choices').getBoundingClientRect().top-
       document.querySelector('#dbox').getBoundingClientRect().bottom);
     assert.ok(gap>=0&&gap<27,'match calls sit directly below the prompt: '+gap);
   }
   else {
     assert.equal(cards.length,2);
     const next=p.locator('.match-call-pages button').last();
     await next.click();
     const rest=await visible();
     assert.equal(rest.length,2);assert.ok(rest.every(c=>c[1]),JSON.stringify(rest));
     assert.equal(new Set([...cards,...rest].map(c=>c[0])).size,4);
   }
   if(width===2048&&process.env.CAPTURE) await p.screenshot({path:process.env.CAPTURE});
   console.log(width+'×'+height+': distinct payoffs and all four choices reachable without scrolling');
   await p.close();
  }
 } finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
